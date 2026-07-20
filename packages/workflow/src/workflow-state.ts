import {
  claimRelevantStateProjectionSchema,
  workflowStateSchema,
  type ClaimRelevantStateProjection,
  type WorkflowState,
} from "@tekmerion/domain";

const baseState = workflowStateSchema.parse({
  policy: { revision: 17 },
  deployment: { currentVersion: "1.4.1" },
  environment: { id: "production" },
  monitoring: { lastHeartbeat: "virtual:baseline" },
});

export function createCanonicalWorkflowState(): WorkflowState {
  return workflowStateSchema.parse(structuredClone(baseState));
}

export function projectClaimRelevantState(
  stateInput: WorkflowState,
): ClaimRelevantStateProjection {
  const state = workflowStateSchema.parse(stateInput);
  return claimRelevantStateProjectionSchema.parse({
    "policy.revision": state.policy.revision,
    "deployment.currentVersion": state.deployment.currentVersion,
    "environment.id": state.environment.id,
  });
}

export interface RelevantStateRoundTrip {
  readonly transient: WorkflowState;
  readonly reverted: WorkflowState;
}

export function applyRelevantStateRoundTrip(
  stateInput: WorkflowState,
): RelevantStateRoundTrip {
  const original = workflowStateSchema.parse(structuredClone(stateInput));
  const transient = workflowStateSchema.parse({
    ...original,
    policy: { revision: original.policy.revision + 1 },
  });
  return {
    transient,
    reverted: workflowStateSchema.parse({
      ...transient,
      policy: { revision: original.policy.revision },
    }),
  };
}

export function applyBenignNonProjectedChange(
  stateInput: WorkflowState,
): WorkflowState {
  const state = workflowStateSchema.parse(structuredClone(stateInput));
  return workflowStateSchema.parse({
    ...state,
    monitoring: { lastHeartbeat: "virtual:benign-change" },
  });
}
