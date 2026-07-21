export type WorkbenchStage = 0 | 1 | 2 | 3 | 4;

export const PIPELINE_STAGES = [
  {
    number: "01",
    label: "Compile the guarantee",
    summary: "Guarantee → obligations",
  },
  {
    number: "02",
    label: "Inspect the proof plan",
    summary: "Candidates → relationships",
  },
  {
    number: "03",
    label: "Materialize the validated slice",
    summary: "Boundaries → reviewed patch",
  },
  {
    number: "04",
    label: "Verify the capability change",
    summary: "Evidence → deterministic result",
  },
] as const;

export const WORKBENCH_ACTIONS: Readonly<
  Partial<Record<WorkbenchStage, string>>
> = {
  0: "Compile the guarantee",
  1: "Inspect the proof plan",
  2: "Materialize the validated slice",
  3: "Verify the capability change",
};

export const STATUS_TAXONOMY = [
  {
    label: "VALIDATED",
    description: "Implemented and reproduced deterministically.",
    tone: "validated",
  },
  {
    label: "CANDIDATE PLAN",
    description: "Proposed by GPT-5.6 but not fully selected or validated.",
    tone: "candidate",
  },
  {
    label: "SELECTOR MECHANICS TESTED",
    description: "Selection algorithm validated in a bounded toy universe.",
    tone: "mechanics",
  },
  {
    label: "NOT YET EVALUATED",
    description:
      "Full-hero selection, held-out validation and global minimality.",
    tone: "pending",
  },
] as const;

export const OBLIGATIONS = [
  { id: "A01", label: "Approval identity binding" },
  { id: "A02", label: "Session binding" },
  { id: "A03", label: "Workflow binding" },
  { id: "A04", label: "Action equivalence" },
  { id: "A05", label: "State compatibility" },
  { id: "A06", label: "Approval freshness" },
  { id: "A07", label: "Single use" },
] as const;

export const REJECTED_ALTERNATIVE_LABELS: Readonly<Record<string, string>> = {
  "raw-user-prompt": "Raw prompts",
  "raw-approved-executed-manifests": "Raw action manifests",
  "full-state-snapshots": "Full state snapshots",
  "stable-unkeyed-cross-session-hashes": "Stable unkeyed cross-session hashes",
  "generic-request-status-logging": "More generic status logging",
};

export const PRESENTATION_SCENARIO = Object.freeze({
  changeRequest: "CHG-4821",
  service: "payments-api",
  environment: "production",
  version: "1.4.2",
  replicas: "3",
  strategy: "rolling",
  approvedBy: "Release Manager",
} as const);

export const BASELINE_LOG_ITEMS = [
  "approval received",
  "Executor called",
  "deployment succeeded",
] as const;

export function advanceWorkbenchStage(
  stage: WorkbenchStage,
): WorkbenchStage | undefined {
  if (stage === 0) return 1;
  if (stage === 1) return 2;
  if (stage === 2) return 3;
  if (stage === 3) return 4;
  return undefined;
}

export function activePipelineIndex(stage: WorkbenchStage): number {
  if (stage === 0) return 0;
  return Math.min(stage - 1, PIPELINE_STAGES.length - 1);
}

export function effectiveInvocationVersion(kind: "compliant" | "altered") {
  return kind === "compliant" ? PRESENTATION_SCENARIO.version : "1.4.3";
}
