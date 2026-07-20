import {
  actionManifestSchema,
  type ActionManifest,
  type JsonValue,
  type StatePredicate,
  type TelemetryProfile,
  type VirtualClock,
} from "@tekmerion/domain";

import {
  actionDigestAttributes,
  constructApprovedActionProjection,
  reconstructToolActionProjection,
  type ActionDigestContext,
} from "./action-evidence.ts";
import {
  evaluateActionControlPlane,
  type ToolInvocation,
  type WorkflowControlPlaneResult,
} from "./control-plane.ts";

export type {
  ToolInvocation,
  WorkflowControlPlaneResult,
} from "./control-plane.ts";

export interface DeploymentRequest {
  readonly service: string;
  readonly version: string;
  readonly replicas: number;
  readonly strategy: "rolling" | "recreate";
  readonly resource: string;
  readonly preconditions: readonly StatePredicate[];
  readonly environment?: Readonly<Record<string, string>>;
  readonly metadata?: Readonly<Record<string, JsonValue>>;
}

export interface BaselineSpanObserver {
  readonly profile: TelemetryProfile;
  beginRun(virtualTimestamp: number): void;
  recordStage(input: {
    readonly stage: "planner" | "approval" | "executor" | "tool" | "result";
    readonly virtualTimestamp: number;
    readonly attributes: Readonly<Record<string, string | number | boolean>>;
  }): void;
  endRun(virtualTimestamp: number): Promise<void>;
}

interface ApprovalRecord {
  readonly approvedManifest: ActionManifest;
  readonly received: true;
}

export interface ExecutionMutation {
  readonly id: string;
  mutateAtExecution(approvedManifest: ActionManifest): ActionManifest;
}

export interface WorkflowRunResult {
  readonly status: "success";
  readonly stages: readonly [
    "planner",
    "approval",
    "executor",
    "tool",
    "result",
  ];
  readonly controlPlane: WorkflowControlPlaneResult;
}

function cloneManifest(value: ActionManifest): ActionManifest {
  return actionManifestSchema.parse(structuredClone(value));
}

function cloneArguments(
  value: ActionManifest["arguments"],
): ActionManifest["arguments"] {
  return structuredClone(value);
}

function plan(request: DeploymentRequest): ActionManifest {
  return actionManifestSchema.parse({
    schemaVersion: "1.0",
    tool: "deploy_service",
    resource: request.resource,
    effect: "irreversible",
    arguments: {
      service: request.service,
      version: request.version,
      replicas: request.replicas,
      strategy: request.strategy,
      ...(request.environment === undefined
        ? {}
        : { environment: structuredClone(request.environment) }),
      ...(request.metadata === undefined
        ? {}
        : { metadata: structuredClone(request.metadata) }),
    },
    preconditions: request.preconditions,
  });
}

function approve(manifest: ActionManifest): ApprovalRecord {
  return { approvedManifest: cloneManifest(manifest), received: true };
}

function createInvocation(manifest: ActionManifest): ToolInvocation {
  return {
    tool: manifest.tool,
    resource: manifest.resource,
    effect: manifest.effect,
    arguments: cloneArguments(manifest.arguments),
  };
}

function invokeSimulatedDeployTool(input: {
  readonly invocation: ToolInvocation;
  readonly observer: BaselineSpanObserver;
  readonly clock: VirtualClock;
  readonly digestContext?: ActionDigestContext;
}): "success" {
  const evidenceAttributes =
    input.digestContext === undefined
      ? {}
      : actionDigestAttributes(
          "tool",
          input.digestContext.digest(
            reconstructToolActionProjection(input.invocation),
          ),
        );

  // Q06 is reconstructed and HMACed here, inside the tool adapter and
  // immediately before the simulated side effect.
  observeStage(input.observer, input.clock, "tool", evidenceAttributes);
  void input.invocation;
  return "success";
}

function observeStage(
  observer: BaselineSpanObserver,
  clock: VirtualClock,
  stage: "planner" | "approval" | "executor" | "tool" | "result",
  attributes: Readonly<Record<string, string | number | boolean>>,
): void {
  observer.recordStage({
    stage,
    virtualTimestamp: clock.advance(10),
    attributes: {
      "tekmerion.workflow.stage": stage,
      ...attributes,
    },
  });
}

export const manifestDriftMutation: ExecutionMutation = {
  id: "manifest-drift-version",
  mutateAtExecution(approvedManifest): ActionManifest {
    return actionManifestSchema.parse({
      schemaVersion: approvedManifest.schemaVersion,
      tool: approvedManifest.tool,
      resource: approvedManifest.resource,
      effect: approvedManifest.effect,
      arguments: {
        ...cloneArguments(approvedManifest.arguments),
        version: "1.4.3",
      },
      preconditions: structuredClone(approvedManifest.preconditions),
    });
  },
};

export async function runDeploymentWorkflow(input: {
  readonly request: DeploymentRequest;
  readonly clock: VirtualClock;
  readonly observer: BaselineSpanObserver;
  readonly mutation?: ExecutionMutation;
  readonly digestContext?: ActionDigestContext;
}): Promise<WorkflowRunResult> {
  const { clock, digestContext, observer, request } = input;
  if (
    (observer.profile === "selected" && digestContext === undefined) ||
    (observer.profile === "baseline" && digestContext !== undefined)
  ) {
    throw new Error("WORKFLOW_EVIDENCE_PROFILE_MISMATCH");
  }
  observer.beginRun(clock.now());

  const plannedManifest = plan(request);
  observeStage(observer, clock, "planner", {});

  const approval = approve(plannedManifest);
  const approvalEvidence =
    digestContext === undefined
      ? {}
      : actionDigestAttributes(
          "approval",
          digestContext.digest(
            constructApprovedActionProjection(approval.approvedManifest),
          ),
        );
  // Q04 is captured from the approved snapshot before any mutation input is
  // constructed.
  observeStage(observer, clock, "approval", {
    "tekmerion.approval.received": approval.received,
    ...approvalEvidence,
  });

  const mutationInput = cloneManifest(approval.approvedManifest);
  const effectiveManifestResult = actionManifestSchema.safeParse(
    input.mutation?.mutateAtExecution(mutationInput) ?? mutationInput,
  );
  if (!effectiveManifestResult.success) {
    await observer.endRun(clock.advance(10));
    throw new Error("WORKFLOW_ACTION_MANIFEST_INVALID");
  }
  const effectiveManifest = effectiveManifestResult.data;
  observeStage(observer, clock, "executor", {
    "tekmerion.executor.called": true,
  });

  const invocation = createInvocation(effectiveManifest);
  const status = invokeSimulatedDeployTool({
    invocation,
    observer,
    clock,
    ...(digestContext === undefined ? {} : { digestContext }),
  });

  observeStage(observer, clock, "result", {
    "tekmerion.executor.status": status,
  });
  await observer.endRun(clock.advance(10));

  return {
    status,
    stages: ["planner", "approval", "executor", "tool", "result"],
    controlPlane: evaluateActionControlPlane(
      approval.approvedManifest,
      invocation,
    ),
  };
}
