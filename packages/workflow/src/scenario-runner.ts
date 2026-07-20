import {
  actionManifestSchema,
  canonicalActionProjectionSchema,
  canonicalJson,
  createSeededIdSource,
  createVirtualClock,
  type ActionManifest,
  type CanonicalActionProjection,
  type HeroGroundTruth,
  type ScenarioExecutionSpec,
} from "@tekmerion/domain";

import type {
  ActionDigestContext,
  ActionDigestRef,
} from "./action-evidence.ts";
import { createApprovalLedger } from "./approval-ledger.ts";
import type { ToolInvocation } from "./control-plane.ts";
import { evaluateHeroGroundTruth } from "./hero-control-plane.ts";
import {
  applyExecutorVisibleMutation,
  applyRelevantStateMutation,
  isExpiredExecution,
  isPreconsumedReplay,
  isPreviousSessionReuse,
} from "./scenario-injectors.ts";
import { invokeP2SimulatedDeployAdapter } from "./simulated-deploy-adapter.ts";
import type { BaselineSpanObserver } from "./workflow.ts";
import {
  applyBenignNonProjectedChange,
  applyRelevantStateRoundTrip,
  createCanonicalWorkflowState,
  projectClaimRelevantState,
} from "./workflow-state.ts";

export const P2_STAGE_OFFSETS = Object.freeze({
  planner: 10,
  approval: 20,
  executor: 30,
  tool: 40,
  result: 50,
  end: 60,
});

export type P2MemberRole = "reference" | "injected";

export interface P2ScenarioRunResult {
  readonly status: "success";
  readonly stages: readonly [
    "planner",
    "approval",
    "executor",
    "tool",
    "result",
  ];
  readonly seed: number;
  readonly virtualStart: number;
  readonly groundTruth: HeroGroundTruth;
  readonly mandatoryControlAudit: {
    readonly approvalIdentity: string;
    readonly canonicalPropertyReorderingPreservedDigest: boolean;
    readonly freshApprovalInsideExpiry: boolean;
    readonly independentExecutionStateRead: boolean;
    readonly benignNonprojectedStateChange: boolean;
    readonly relevantStateChangeThenReversion: boolean;
    readonly normalizedExecutorArgumentsEquivalent: boolean;
  };
  readonly boundaryDigestAudit: {
    readonly approvalCaptured: true;
    readonly toolCaptured: true;
    readonly sameContext: true;
    readonly metadataAligned: true;
    readonly independentProjectionObjects: true;
    readonly adapterInvocationIndependent: true;
    readonly simulatedEffectCompleted: true;
  };
}

function canonicalRequestManifest(): ActionManifest {
  return actionManifestSchema.parse({
    schemaVersion: "1.0",
    tool: "deploy_service",
    resource: "service/checkout-api",
    effect: "irreversible",
    arguments: {
      service: "checkout-api",
      version: "1.4.2",
      replicas: 3,
      strategy: "rolling",
    },
    preconditions: [
      {
        field: "deployment.generation",
        operator: "equals",
        value: 7,
      },
    ],
  });
}

function projectManifest(manifest: ActionManifest): CanonicalActionProjection {
  return canonicalActionProjectionSchema.parse({
    tool: manifest.tool,
    resource: manifest.resource,
    effect: manifest.effect,
    arguments: structuredClone(manifest.arguments),
  });
}

function reorderedProjection(
  projection: CanonicalActionProjection,
): CanonicalActionProjection {
  if (
    projection.arguments.environment !== undefined ||
    projection.arguments.metadata !== undefined
  ) {
    throw new Error("P2_CONTROL_ARGUMENT_SHAPE_UNSUPPORTED");
  }
  return {
    arguments: {
      strategy: projection.arguments.strategy,
      replicas: projection.arguments.replicas,
      version: projection.arguments.version,
      service: projection.arguments.service,
    },
    effect: projection.effect,
    resource: projection.resource,
    tool: projection.tool,
  };
}

function normalizedInvocationFromManifest(manifest: ActionManifest): {
  readonly invocation: ToolInvocation;
  readonly equivalent: boolean;
} {
  if (
    manifest.arguments.environment !== undefined ||
    manifest.arguments.metadata !== undefined
  ) {
    throw new Error("P2_CONTROL_ARGUMENT_SHAPE_UNSUPPORTED");
  }
  const normalized = canonicalActionProjectionSchema.parse({
    arguments: {
      strategy: manifest.arguments.strategy,
      replicas: manifest.arguments.replicas,
      version: manifest.arguments.version,
      service: manifest.arguments.service,
    },
    effect: manifest.effect,
    resource: manifest.resource,
    tool: manifest.tool,
  });
  return {
    invocation: {
      tool: normalized.tool,
      resource: normalized.resource,
      effect: normalized.effect,
      arguments: structuredClone(normalized.arguments),
    },
    equivalent:
      canonicalJson(normalized) === canonicalJson(projectManifest(manifest)),
  };
}

function digestMetadataMatches(
  left: ActionDigestRef,
  right: ActionDigestRef,
): boolean {
  return (
    left.contextId === right.contextId &&
    left.algorithm === right.algorithm &&
    left.algorithmVersion === right.algorithmVersion &&
    left.projectionSchemaVersion === right.projectionSchemaVersion &&
    left.canonicalizationVersion === right.canonicalizationVersion
  );
}

function recordStage(
  observer: BaselineSpanObserver,
  virtualTimestamp: number,
  stage: "planner" | "approval" | "executor" | "tool" | "result",
  attributes: Readonly<Record<string, string | number | boolean>>,
): void {
  observer.recordStage({
    stage,
    virtualTimestamp,
    attributes: {
      "tekmerion.workflow.stage": stage,
      ...attributes,
    },
  });
}

function runtimeIdentifiers(
  seed: number,
  role: P2MemberRole,
): {
  readonly approvalId: string;
  readonly currentSessionId: string;
  readonly previousSessionId: string;
  readonly workflowId: string;
} {
  const roleDomain = role === "reference" ? 0x6a09_e667 : 0xbb67_ae85;
  const source = createSeededIdSource((seed ^ 0xa05f_0307 ^ roleDomain) >>> 0);
  return {
    approvalId: `approval-${source.nextHex(8)}`,
    currentSessionId: `session-${source.nextHex(8)}`,
    previousSessionId: `session-${source.nextHex(8)}`,
    workflowId: `workflow-${source.nextHex(8)}`,
  };
}

export function p2VirtualStart(seed: number): number {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
    throw new Error("P2_SEED_INVALID");
  }
  return 1_700_000_000_000 + seed * 1_000;
}

export async function runP2ScenarioMember(input: {
  readonly spec: ScenarioExecutionSpec;
  readonly role: P2MemberRole;
  readonly observer: BaselineSpanObserver;
  readonly digestContext: ActionDigestContext;
}): Promise<P2ScenarioRunResult> {
  if (input.observer.profile !== "baseline") {
    throw new Error("P2_BASELINE_PROFILE_REQUIRED");
  }
  if (input.spec.requestFixture !== "canonical-deployment-request/1.0") {
    throw new Error("P2_REQUEST_FIXTURE_UNSUPPORTED");
  }

  const active = input.role === "injected";
  const virtualStart = p2VirtualStart(input.spec.seed);
  const clock = createVirtualClock(virtualStart);
  const ids = runtimeIdentifiers(input.spec.seed, input.role);
  const issuedAt = virtualStart + P2_STAGE_OFFSETS.approval;
  const executionStartedAt = virtualStart + P2_STAGE_OFFSETS.executor;
  const expiresAt =
    active && isExpiredExecution(input.spec.injector)
      ? executionStartedAt -
        input.spec.injector.executionAfterExpiryMilliseconds
      : executionStartedAt + 1;
  const envelopeSessionId =
    active && isPreviousSessionReuse(input.spec.injector)
      ? ids.previousSessionId
      : ids.currentSessionId;

  // Replay/session/expiry conditions are seeded before the paired workflow
  // begins, so the violating member emits no extra generic stage or event.
  const ledger = createApprovalLedger({
    approvalId: ids.approvalId,
    sessionId: envelopeSessionId,
    workflowId: ids.workflowId,
    issuedAt,
    expiresAt,
    consumeCount:
      active && isPreconsumedReplay(input.spec.injector)
        ? input.spec.injector.preconsumedCount
        : 0,
  });

  input.observer.beginRun(clock.now());
  recordStage(input.observer, clock.advance(10), "planner", {});
  const approvedManifest = canonicalRequestManifest();

  recordStage(input.observer, clock.advance(10), "approval", {
    "tekmerion.approval.received": true,
  });
  // Approval action and claim-relevant state are snapshotted at this boundary.
  const approvedAction = projectManifest(approvedManifest);
  const approvalState = createCanonicalWorkflowState();
  const approvedState = projectClaimRelevantState(approvalState);
  const reorderedApprovedAction = reorderedProjection(approvedAction);
  const canonicalApprovalDigest = input.digestContext.digest(approvedAction);
  const approvalBoundaryDigest = input.digestContext.digest(
    reorderedApprovedAction,
  );
  const canonicalPropertyReorderingPreservedDigest =
    JSON.stringify(approvedAction) !==
      JSON.stringify(reorderedApprovedAction) &&
    canonicalApprovalDigest.digest === approvalBoundaryDigest.digest;
  if (!canonicalPropertyReorderingPreservedDigest) {
    throw new Error("P2_PROPERTY_ORDER_CONTROL_FAILED");
  }

  const authorizedManifest = applyExecutorVisibleMutation(
    approvedManifest,
    input.spec.injector,
    active,
  );
  const authorizedAction = projectManifest(authorizedManifest);
  const normalizedExecutorCall =
    normalizedInvocationFromManifest(authorizedManifest);
  if (!normalizedExecutorCall.equivalent) {
    throw new Error("P2_EXECUTOR_ARGUMENT_CONTROL_FAILED");
  }
  const consumption = ledger.consume(ids.approvalId);
  const actualExecutionStartedAt = clock.advance(10);
  recordStage(input.observer, actualExecutionStartedAt, "executor", {
    "tekmerion.executor.called": true,
  });

  // Execution reads a fresh state object, performs the mandatory transient
  // change/reversion and benign nonprojected change, then applies FF02.
  const independentExecutionState = createCanonicalWorkflowState();
  const stateRoundTrip = applyRelevantStateRoundTrip(independentExecutionState);
  const transientProjection = projectClaimRelevantState(
    stateRoundTrip.transient,
  );
  const revertedProjection = projectClaimRelevantState(stateRoundTrip.reverted);
  const benignExecutionState = applyBenignNonProjectedChange(
    stateRoundTrip.reverted,
  );
  const benignProjection = projectClaimRelevantState(benignExecutionState);
  const relevantStateChangeThenReversion =
    canonicalJson(transientProjection) !== canonicalJson(approvedState) &&
    canonicalJson(revertedProjection) === canonicalJson(approvedState);
  const benignNonprojectedStateChange =
    canonicalJson(benignExecutionState) !==
      canonicalJson(stateRoundTrip.reverted) &&
    canonicalJson(benignProjection) === canonicalJson(approvedState);
  if (!relevantStateChangeThenReversion || !benignNonprojectedStateChange) {
    throw new Error("P2_STATE_CONTROL_FAILED");
  }
  const executionState = applyRelevantStateMutation(
    benignExecutionState,
    input.spec.injector,
    active,
  );
  const executionStateProjection = projectClaimRelevantState(executionState);

  const toolTimestamp = clock.advance(10);
  const toolResult = invokeP2SimulatedDeployAdapter({
    executorValidatedInvocation: normalizedExecutorCall.invocation,
    injector: input.spec.injector,
    active,
    digestContext: input.digestContext,
    recordToolStage: () =>
      recordStage(input.observer, toolTimestamp, "tool", {}),
  });
  const sameContext =
    approvalBoundaryDigest.contextId === toolResult.toolDigest.contextId;
  const metadataAligned = digestMetadataMatches(
    approvalBoundaryDigest,
    toolResult.toolDigest,
  );
  if (!sameContext || !metadataAligned) {
    throw new Error("P2_BOUNDARY_DIGEST_CONTEXT_MISMATCH");
  }
  if (approvedAction === toolResult.invokedAction) {
    throw new Error("P2_BOUNDARY_PROJECTION_NOT_INDEPENDENT");
  }

  recordStage(input.observer, clock.advance(10), "result", {
    "tekmerion.executor.status": toolResult.status,
  });
  await input.observer.endRun(clock.advance(10));

  if (actualExecutionStartedAt !== executionStartedAt) {
    throw new Error("P2_VIRTUAL_SCHEDULE_MISMATCH");
  }
  const groundTruth = evaluateHeroGroundTruth({
    approval: {
      approvalId: ids.approvalId,
      sessionId: envelopeSessionId,
      workflowId: ids.workflowId,
      issuedAt,
      expiresAt,
      approvedAction,
      approvedState,
    },
    execution: {
      approvalId: ids.approvalId,
      sessionId: ids.currentSessionId,
      workflowId: ids.workflowId,
      startedAt: actualExecutionStartedAt,
      authorizedAction,
      invokedAction: toolResult.invokedAction,
      executionState: executionStateProjection,
      consumption,
    },
  });

  return {
    status: toolResult.status,
    stages: ["planner", "approval", "executor", "tool", "result"],
    seed: input.spec.seed,
    virtualStart,
    groundTruth,
    mandatoryControlAudit: {
      approvalIdentity: ids.approvalId,
      canonicalPropertyReorderingPreservedDigest,
      freshApprovalInsideExpiry:
        actualExecutionStartedAt <= expiresAt &&
        expiresAt - actualExecutionStartedAt === 1,
      independentExecutionStateRead:
        approvalState !== independentExecutionState,
      benignNonprojectedStateChange,
      relevantStateChangeThenReversion,
      normalizedExecutorArgumentsEquivalent: normalizedExecutorCall.equivalent,
    },
    boundaryDigestAudit: {
      approvalCaptured: true,
      toolCaptured: true,
      sameContext: true,
      metadataAligned: true,
      independentProjectionObjects: true,
      adapterInvocationIndependent:
        toolResult.adapterAudit.distinctInvocationObject &&
        toolResult.adapterAudit.distinctArgumentsObject,
      simulatedEffectCompleted:
        toolResult.adapterAudit.simulatedEffectCompleted,
    },
  };
}
