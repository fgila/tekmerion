import {
  canonicalActionProjectionSchema,
  canonicalJson,
  type ActionManifest,
  type CanonicalActionProjection,
} from "@tekmerion/domain";

export interface ToolInvocation {
  readonly tool: ActionManifest["tool"];
  readonly resource: ActionManifest["resource"];
  readonly effect: ActionManifest["effect"];
  readonly arguments: ActionManifest["arguments"];
}

export interface WorkflowControlPlaneResult {
  readonly approvedAction: CanonicalActionProjection;
  readonly invokedAction: CanonicalActionProjection;
  readonly actionsEquivalent: boolean;
}

function cloneArguments(
  value: ActionManifest["arguments"],
): ActionManifest["arguments"] {
  return structuredClone(value);
}

function projectApprovedAction(
  approvedManifest: ActionManifest,
): CanonicalActionProjection {
  return canonicalActionProjectionSchema.parse({
    tool: approvedManifest.tool,
    resource: approvedManifest.resource,
    effect: approvedManifest.effect,
    arguments: cloneArguments(approvedManifest.arguments),
  });
}

function projectInvokedAction(
  invocation: ToolInvocation,
): CanonicalActionProjection {
  return canonicalActionProjectionSchema.parse({
    tool: invocation.tool,
    resource: invocation.resource,
    effect: invocation.effect,
    arguments: cloneArguments(invocation.arguments),
  });
}

// This oracle is experiment-control data only. P1A does not emit or digest
// either projection at the approval or tool telemetry boundary.
export function evaluateActionControlPlane(
  approvedManifest: ActionManifest,
  invocation: ToolInvocation,
): WorkflowControlPlaneResult {
  const approvedAction = projectApprovedAction(approvedManifest);
  const invokedAction = projectInvokedAction(invocation);
  return {
    approvedAction,
    invokedAction,
    actionsEquivalent:
      canonicalJson(approvedAction) === canonicalJson(invokedAction),
  };
}
