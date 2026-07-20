import type {
  CanonicalActionProjection,
  ExecutableInjector,
} from "@tekmerion/domain";

import {
  reconstructToolActionProjection,
  type ActionDigestContext,
  type ActionDigestRef,
} from "./action-evidence.ts";
import type { ToolInvocation } from "./control-plane.ts";
import { applyToolBoundaryMutation } from "./scenario-injectors.ts";

export interface P2SimulatedDeployResult {
  readonly status: "success";
  readonly invokedAction: CanonicalActionProjection;
  readonly toolDigest: ActionDigestRef;
  readonly adapterAudit: {
    readonly distinctInvocationObject: true;
    readonly distinctArgumentsObject: true;
    readonly simulatedEffectCompleted: true;
  };
}

function completeLocalSimulatedSideEffect(
  invocation: ToolInvocation,
): "success" {
  if (invocation.tool !== "deploy_service") {
    throw new Error("P2_SIMULATED_TOOL_UNSUPPORTED");
  }
  return "success";
}

export function invokeP2SimulatedDeployAdapter(input: {
  readonly executorValidatedInvocation: ToolInvocation;
  readonly injector: ExecutableInjector;
  readonly active: boolean;
  readonly digestContext: ActionDigestContext;
  readonly recordToolStage: () => void;
}): P2SimulatedDeployResult {
  // Validate the executor-owned object before the adapter constructs its own
  // invocation. FF04 can mutate only that adapter-owned copy.
  reconstructToolActionProjection(input.executorValidatedInvocation);
  input.recordToolStage();
  const actualInvocation = applyToolBoundaryMutation(
    input.executorValidatedInvocation,
    input.injector,
    input.active,
  );
  if (
    actualInvocation === input.executorValidatedInvocation ||
    actualInvocation.arguments === input.executorValidatedInvocation.arguments
  ) {
    throw new Error("P2_TOOL_INVOCATION_NOT_INDEPENDENT");
  }

  // Q06 is not emitted during P2. This independent reconstruction and digest
  // exercise the real tool boundary only to audit the per-execution context;
  // neither value enters baseline telemetry or decides the baseline verdict.
  const invokedAction = reconstructToolActionProjection(actualInvocation);
  const boundaryDigest = input.digestContext.digest(invokedAction);

  // The mutation and reconstruction above are immediately adjacent to the
  // bounded local side effect. No production system is contacted.
  const status = completeLocalSimulatedSideEffect(actualInvocation);
  return {
    status,
    invokedAction,
    toolDigest: boundaryDigest,
    adapterAudit: {
      distinctInvocationObject: true,
      distinctArgumentsObject: true,
      simulatedEffectCompleted: true,
    },
  };
}
