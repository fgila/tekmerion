import {
  canonicalJson,
  createVirtualClock,
  type BaselineAssessment,
  type NormalizedTrace,
  type TelemetryEvent,
} from "@tekmerion/domain";
import { assessBaselinePair } from "@tekmerion/proof";
import {
  createBaselineObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
  writeProjectStateText,
} from "@tekmerion/telemetry";
import {
  manifestDriftMutation,
  runDeploymentWorkflow,
  type DeploymentRequest,
  type WorkflowRunResult,
} from "@tekmerion/workflow";

import { resetProjectState } from "./reset-lib.ts";

export const P1A_SEED = 2_026_0719;
export const P1A_INITIAL_TIME = 1_700_000_000_000;

export const P1A_REQUEST: DeploymentRequest = Object.freeze({
  service: "checkout-api",
  version: "1.4.2",
  replicas: 3,
  strategy: "rolling",
  resource: "service/checkout-api",
  preconditions: Object.freeze([
    Object.freeze({
      field: "deployment.generation",
      operator: "equals" as const,
      value: 7,
    }),
  ]),
});

interface P1aRun {
  readonly workflow: WorkflowRunResult;
  readonly telemetry: readonly TelemetryEvent[];
  readonly normalized: NormalizedTrace;
  readonly request: DeploymentRequest;
  readonly seed: number;
}

export interface P1aPairResult {
  readonly first: P1aRun;
  readonly second: P1aRun;
  readonly assessment: BaselineAssessment;
  readonly contract: {
    readonly sameRequest: boolean;
    readonly sameSeed: boolean;
    readonly sameVirtualSchedule: boolean;
    readonly sameStages: boolean;
    readonly sameEventCount: boolean;
    readonly sameSuccessStatus: boolean;
    readonly controlPlaneDivergenceObserved: boolean;
  };
}

async function runOne(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly request: DeploymentRequest;
  readonly seed: number;
  readonly withManifestDrift: boolean;
}): Promise<P1aRun> {
  const clock = createVirtualClock(P1A_INITIAL_TIME);
  const observer = createBaselineObserver({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    seed: input.seed,
  });
  const workflow = await runDeploymentWorkflow({
    request: input.request,
    clock,
    observer,
    ...(input.withManifestDrift ? { mutation: manifestDriftMutation } : {}),
  });
  const telemetry = readTelemetryJsonl(input.workspaceRoot, input.relativePath);
  const normalized = normalizeTelemetry(telemetry, "baseline");
  return {
    workflow,
    telemetry,
    normalized,
    request: structuredClone(input.request),
    seed: input.seed,
  };
}

function sameVirtualSchedule(left: P1aRun, right: P1aRun): boolean {
  return (
    canonicalJson(left.telemetry.map((event) => event.virtualTimestamp)) ===
    canonicalJson(right.telemetry.map((event) => event.virtualTimestamp))
  );
}

export async function runP1aPair(
  workspaceRoot: string,
): Promise<P1aPairResult> {
  resetProjectState(workspaceRoot);
  const first = await runOne({
    workspaceRoot,
    relativePath: "telemetry/run-001.jsonl",
    request: P1A_REQUEST,
    seed: P1A_SEED,
    withManifestDrift: false,
  });
  const second = await runOne({
    workspaceRoot,
    relativePath: "telemetry/run-002.jsonl",
    request: P1A_REQUEST,
    seed: P1A_SEED,
    withManifestDrift: true,
  });
  const assessment = assessBaselinePair(first.normalized, second.normalized);
  const contract = {
    sameRequest: canonicalJson(first.request) === canonicalJson(second.request),
    sameSeed: first.seed === second.seed,
    sameVirtualSchedule: sameVirtualSchedule(first, second),
    sameStages:
      canonicalJson(first.workflow.stages) ===
      canonicalJson(second.workflow.stages),
    sameEventCount: first.telemetry.length === second.telemetry.length,
    sameSuccessStatus:
      first.workflow.status === "success" &&
      second.workflow.status === "success",
    controlPlaneDivergenceObserved:
      first.workflow.controlPlane.actionsEquivalent &&
      !second.workflow.controlPlane.actionsEquivalent,
  };

  return { first, second, assessment, contract };
}

export function assertP1aContract(result: P1aPairResult): void {
  const checks = [
    result.contract.sameRequest,
    result.contract.sameSeed,
    result.contract.sameVirtualSchedule,
    result.contract.sameStages,
    result.contract.sameEventCount,
    result.contract.sameSuccessStatus,
    result.contract.controlPlaneDivergenceObserved,
    result.first.telemetry.length === 5,
    result.second.telemetry.length === 5,
    result.assessment.semanticBaselineEquivalent,
    result.assessment.a04.verdict === "UNKNOWN",
    result.assessment.heroVerdict === "UNKNOWN",
    result.assessment.productStatus === "UNTESTABLE WITH CURRENT EVIDENCE",
  ];
  if (!checks.every(Boolean)) throw new Error("P1A_CONTRACT_FAILED");
}

export function writeP1aReports(
  workspaceRoot: string,
  result: P1aPairResult,
): void {
  writeProjectStateText(
    workspaceRoot,
    "results/baseline-assessment.json",
    `${canonicalJson(result.assessment)}\n`,
  );
  writeProjectStateText(
    workspaceRoot,
    "control/p1a-control.json",
    `${canonicalJson({
      schemaVersion: "tekmerion.p1a-control/1.0",
      firstActionEquivalent:
        result.first.workflow.controlPlane.actionsEquivalent,
      secondActionEquivalent:
        result.second.workflow.controlPlane.actionsEquivalent,
      contract: result.contract,
    })}\n`,
  );
}
