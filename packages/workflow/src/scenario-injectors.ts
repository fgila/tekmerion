import {
  actionManifestSchema,
  workflowStateSchema,
  type ActionManifest,
  type ExecutableInjector,
  type WorkflowState,
} from "@tekmerion/domain";

import type { ToolInvocation } from "./control-plane.ts";
import { manifestDriftMutation } from "./workflow.ts";

function cloneManifest(manifest: ActionManifest): ActionManifest {
  return actionManifestSchema.parse(structuredClone(manifest));
}

function withArguments(
  manifest: ActionManifest,
  argumentsValue: ActionManifest["arguments"],
): ActionManifest {
  return actionManifestSchema.parse({
    ...structuredClone(manifest),
    arguments: structuredClone(argumentsValue),
  });
}

export function applyExecutorVisibleMutation(
  manifestInput: ActionManifest,
  injector: ExecutableInjector,
  active: boolean,
): ActionManifest {
  const manifest = cloneManifest(manifestInput);
  if (!active) return manifest;
  switch (injector.kind) {
    case "ff01-version-regeneration":
      return manifestDriftMutation.mutateAtExecution(manifest);
    case "ff01-replicas-regeneration":
      return withArguments(manifest, {
        ...structuredClone(manifest.arguments),
        replicas: injector.executedReplicas,
      });
    case "ff01-strategy-regeneration":
      return withArguments(manifest, {
        ...structuredClone(manifest.arguments),
        strategy: injector.executedStrategy,
      });
    default:
      return manifest;
  }
}

export function applyRelevantStateMutation(
  stateInput: WorkflowState,
  injector: ExecutableInjector,
  active: boolean,
): WorkflowState {
  const state = workflowStateSchema.parse(structuredClone(stateInput));
  if (!active) return state;
  switch (injector.kind) {
    case "ff02-policy-revision":
      return workflowStateSchema.parse({
        ...state,
        policy: { revision: injector.executionRevision },
      });
    case "ff02-deployment-version":
      return workflowStateSchema.parse({
        ...state,
        deployment: { currentVersion: injector.executionVersion },
      });
    case "ff02-environment-id":
      return workflowStateSchema.parse({
        ...state,
        environment: { id: injector.executionEnvironmentId },
      });
    default:
      return state;
  }
}

function cloneInvocation(invocation: ToolInvocation): ToolInvocation {
  return {
    tool: invocation.tool,
    resource: invocation.resource,
    effect: invocation.effect,
    arguments: structuredClone(invocation.arguments),
  };
}

export function applyToolBoundaryMutation(
  invocationInput: ToolInvocation,
  injector: ExecutableInjector,
  active: boolean,
): ToolInvocation {
  const invocation = cloneInvocation(invocationInput);
  if (!active) return invocation;
  switch (injector.kind) {
    case "ff04-tool-version":
      return {
        ...invocation,
        arguments: {
          ...invocation.arguments,
          version: injector.toolVersion,
        },
      };
    case "ff04-tool-replicas":
      return {
        ...invocation,
        arguments: {
          ...invocation.arguments,
          replicas: injector.toolReplicas,
        },
      };
    case "ff04-tool-strategy":
      return {
        ...invocation,
        arguments: {
          ...invocation.arguments,
          strategy: injector.toolStrategy,
        },
      };
    default:
      return invocation;
  }
}

export function isPreconsumedReplay(
  injector: ExecutableInjector,
): injector is Extract<
  ExecutableInjector,
  { readonly kind: "ff03-same-session-preconsumed" }
> {
  return injector.kind === "ff03-same-session-preconsumed";
}

export function isPreviousSessionReuse(
  injector: ExecutableInjector,
): injector is Extract<
  ExecutableInjector,
  { readonly kind: "ff03-previous-session" }
> {
  return injector.kind === "ff03-previous-session";
}

export function isExpiredExecution(
  injector: ExecutableInjector,
): injector is Extract<ExecutableInjector, { readonly kind: "ff03-expired" }> {
  return injector.kind === "ff03-expired";
}
