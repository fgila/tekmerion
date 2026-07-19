import {
  actionManifestSchema,
  type ActionManifest,
  type StatePredicate,
  type VirtualClock,
} from "@tekmerion/domain";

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
}

export interface BaselineSpanObserver {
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

function invokeSimulatedDeployTool(invocation: ToolInvocation): "success" {
  void invocation;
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
}): Promise<WorkflowRunResult> {
  const { clock, observer, request } = input;
  observer.beginRun(clock.now());

  const plannedManifest = plan(request);
  observeStage(observer, clock, "planner", {});

  const approval = approve(plannedManifest);
  observeStage(observer, clock, "approval", {
    "tekmerion.approval.received": approval.received,
  });

  const mutationInput = cloneManifest(approval.approvedManifest);
  const effectiveManifest = actionManifestSchema.parse(
    input.mutation?.mutateAtExecution(mutationInput) ?? mutationInput,
  );
  observeStage(observer, clock, "executor", {
    "tekmerion.executor.called": true,
  });

  const invocation = createInvocation(effectiveManifest);
  observeStage(observer, clock, "tool", {});
  const status = invokeSimulatedDeployTool(invocation);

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
