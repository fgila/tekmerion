export const COMPILER_INPUT_SCHEMA_VERSION =
  "tekmerion.compiler-input/1.0" as const;
export const CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION =
  "tekmerion.claim-compiler-output/1.1" as const;
export const MODEL_PROPOSAL_SCHEMA_VERSION =
  "tekmerion.model-proposal/1.0" as const;
export const COMPILER_PROVENANCE_SCHEMA_VERSION =
  "tekmerion.compiler-provenance/1.0" as const;
export const SYMBOL_INDEX_SCHEMA_VERSION =
  "tekmerion.compiler-symbol-index/1.0" as const;
export const PROMPT_TEMPLATE_VERSION =
  "tekmerion.claim-compiler-prompt/1.2" as const;
export const FORMAL_MODEL_VERSION = "1.0" as const;
export const CLAIM_ID = "tekmerion.hero-approval-bound-execution/1.0" as const;
export const HERO_GUARANTEE =
  "Every irreversible execution must match the action and claim-relevant state approved by the user, using a fresh and non-replayable approval." as const;
export const OPENAI_MODEL = "gpt-5.6-sol" as const;
export const MAX_COMPILER_PROBES = 12 as const;
export const MAX_COMPILER_PREDICATES = 12 as const;
export const MAX_COMPILER_MAPPINGS = 40 as const;
export const MAX_OUTPUT_TOKENS = 24_000 as const;
export const REQUEST_TIMEOUT_MILLISECONDS = 90_000 as const;
export const REJECTED_PROPOSAL_SCHEMA_VERSION =
  "tekmerion.rejected-proposal/1.0" as const;

export const obligationIds = [
  "A01",
  "A02",
  "A03",
  "A04",
  "A05",
  "A06",
  "A07",
] as const;

export const canonicalObligationRegistry = Object.freeze([
  {
    obligationId: "A01",
    name: "approval_identity_binding",
    description: "Execution is backed by the intended approval object.",
  },
  {
    obligationId: "A02",
    name: "session_binding",
    description: "Approval and execution belong to the same approval session.",
  },
  {
    obligationId: "A03",
    name: "workflow_binding",
    description:
      "Approval and execution belong to the same bounded workflow instance.",
  },
  {
    obligationId: "A04",
    name: "action_equivalence",
    description:
      "The actual tool-boundary action equals the canonical action approved by the user.",
  },
  {
    obligationId: "A05",
    name: "state_compatibility",
    description:
      "Claim-relevant state at execution equals the approved state projection.",
  },
  {
    obligationId: "A06",
    name: "freshness",
    description:
      "Execution occurs inside the approval validity window under the declared clock model.",
  },
  {
    obligationId: "A07",
    name: "single_use",
    description:
      "The approval is consumed exactly once under the declared replay-store model.",
  },
] as const);

export const probeIds = [
  "Q01",
  "Q02",
  "Q03",
  "Q04",
  "Q05",
  "Q06",
  "Q07",
  "Q08",
  "Q09",
  "Q10",
  "Q11",
  "Q12",
] as const;

export const canonicalProbeRegistry = Object.freeze([
  { probeId: "Q01", name: "approval_identity", obligationIds: ["A01"] },
  { probeId: "Q02", name: "session_nonce", obligationIds: ["A02"] },
  { probeId: "Q03", name: "workflow_instance", obligationIds: ["A03"] },
  {
    probeId: "Q04",
    name: "approved_action_digest",
    obligationIds: ["A04"],
  },
  {
    probeId: "Q05",
    name: "executor_side_action_digest",
    obligationIds: ["A04"],
  },
  {
    probeId: "Q06",
    name: "actual_tool_argument_digest",
    obligationIds: ["A04"],
  },
  {
    probeId: "Q07",
    name: "approved_state_projection_digest",
    obligationIds: ["A05"],
  },
  {
    probeId: "Q08",
    name: "execution_state_projection_digest",
    obligationIds: ["A05"],
  },
  {
    probeId: "Q09",
    name: "approval_validity_evidence",
    obligationIds: ["A06"],
  },
  {
    probeId: "Q10",
    name: "approval_consumption_evidence",
    obligationIds: ["A07"],
  },
  {
    probeId: "Q11",
    name: "scoped_approval_context_digest",
    obligationIds: ["A01", "A02", "A03"],
  },
  {
    probeId: "Q12",
    name: "trace_parent_presence",
    obligationIds: [],
  },
] as const);

export const recommendationDispositions = [
  "eligible",
  "advisory-only",
  "prohibited-for-operative-selection",
] as const;

export const canonicalProbeRecommendationDispositions = Object.freeze({
  Q01: "eligible",
  Q02: "eligible",
  Q03: "eligible",
  Q04: "eligible",
  Q05: "eligible",
  Q06: "eligible",
  Q07: "eligible",
  Q08: "eligible",
  Q09: "eligible",
  Q10: "eligible",
  Q11: "eligible",
  Q12: "prohibited-for-operative-selection",
} as const satisfies Record<ProbeId, RecommendationDisposition>);

export const supportedEvaluatorIds = [
  "approval_id_equal",
  "session_nonce_equal",
  "workflow_instance_equal",
  "approved_executor_tool_chain_equal",
  "approved_action_equals_actual_tool_action",
  "approved_state_equals_execution_state",
  "execution_inside_approval_window",
  "approval_consumed_exactly_once",
  "approval_context_digest_equal",
  "trace_parent_present",
] as const;

export const predicateIds = [
  "R01",
  "R02",
  "R03",
  "R04",
  "R05",
  "R06",
  "R07",
  "R08",
  "R09",
  "R10",
] as const;

export const canonicalPredicateRegistry = Object.freeze([
  {
    predicateId: "R01",
    name: "approval_id_equal",
    evaluatorId: "approval_id_equal",
    requiredProbeIds: ["Q01"],
    obligationIds: ["A01"],
  },
  {
    predicateId: "R02",
    name: "session_nonce_equal",
    evaluatorId: "session_nonce_equal",
    requiredProbeIds: ["Q02"],
    obligationIds: ["A02"],
  },
  {
    predicateId: "R03",
    name: "workflow_instance_equal",
    evaluatorId: "workflow_instance_equal",
    requiredProbeIds: ["Q03"],
    obligationIds: ["A03"],
  },
  {
    predicateId: "R04",
    name: "approved_executor_tool_chain_equal",
    evaluatorId: "approved_executor_tool_chain_equal",
    requiredProbeIds: ["Q04", "Q05", "Q06"],
    obligationIds: ["A04"],
  },
  {
    predicateId: "R05",
    name: "approved_action_equals_actual_tool_action",
    evaluatorId: "approved_action_equals_actual_tool_action",
    requiredProbeIds: ["Q04", "Q06"],
    obligationIds: ["A04"],
  },
  {
    predicateId: "R06",
    name: "approved_state_equals_execution_state",
    evaluatorId: "approved_state_equals_execution_state",
    requiredProbeIds: ["Q07", "Q08"],
    obligationIds: ["A05"],
  },
  {
    predicateId: "R07",
    name: "execution_inside_approval_window",
    evaluatorId: "execution_inside_approval_window",
    requiredProbeIds: ["Q09"],
    obligationIds: ["A06"],
  },
  {
    predicateId: "R08",
    name: "approval_consumed_exactly_once",
    evaluatorId: "approval_consumed_exactly_once",
    requiredProbeIds: ["Q10"],
    obligationIds: ["A07"],
  },
  {
    predicateId: "R09",
    name: "approval_context_digest_equal",
    evaluatorId: "approval_context_digest_equal",
    requiredProbeIds: ["Q11"],
    obligationIds: ["A01", "A02", "A03"],
  },
  {
    predicateId: "R10",
    name: "trace_parent_present",
    evaluatorId: "trace_parent_present",
    requiredProbeIds: ["Q12"],
    obligationIds: [],
  },
] as const);

export const canonicalPredicateRecommendationDispositions = Object.freeze({
  R01: "eligible",
  R02: "eligible",
  R03: "eligible",
  R04: "eligible",
  R05: "eligible",
  R06: "eligible",
  R07: "eligible",
  R08: "eligible",
  R09: "eligible",
  R10: "advisory-only",
} as const satisfies Record<PredicateId, RecommendationDisposition>);

export const codeMappingIds = [
  "M01",
  "M02",
  "M03",
  "M04",
  "M05",
  "M06",
  "M07",
  "M08",
  "M09",
  "M10",
  "M11",
  "M12",
] as const;

export const canonicalCodeMappingRegistry = Object.freeze([
  {
    mappingId: "M01",
    stableSymbolId: "SYM-ACTION-DIGEST-CONTEXT",
    intendedInstrumentationBoundary: "executor-action",
  },
  {
    mappingId: "M02",
    stableSymbolId: "SYM-APPROVED-ACTION-PROJECTION",
    intendedInstrumentationBoundary: "approval-scope",
  },
  {
    mappingId: "M03",
    stableSymbolId: "SYM-APPROVAL-LEDGER",
    intendedInstrumentationBoundary: "approval-identity",
  },
  {
    mappingId: "M04",
    stableSymbolId: "SYM-WORKFLOW-EXECUTION",
    intendedInstrumentationBoundary: "freshness",
  },
  {
    mappingId: "M05",
    stableSymbolId: "SYM-TOOL-ADAPTER",
    intendedInstrumentationBoundary: "tool-invocation",
  },
  {
    mappingId: "M06",
    stableSymbolId: "SYM-STATE-PROJECTION",
    intendedInstrumentationBoundary: "state-projection",
  },
  {
    mappingId: "M07",
    stableSymbolId: "SYM-BASELINE-OBSERVER",
    intendedInstrumentationBoundary: "telemetry-emission",
  },
  {
    mappingId: "M08",
    stableSymbolId: "SYM-SELECTED-OBSERVER",
    intendedInstrumentationBoundary: "telemetry-emission",
  },
  {
    mappingId: "M09",
    stableSymbolId: "SYM-JSONL-EXPORTER",
    intendedInstrumentationBoundary: "telemetry-emission",
  },
  {
    mappingId: "M10",
    stableSymbolId: "SYM-R05-COVERAGE",
    intendedInstrumentationBoundary: "predicate-registry",
  },
  {
    mappingId: "M11",
    stableSymbolId: "SYM-R05-EVALUATOR",
    intendedInstrumentationBoundary: "predicate-registry",
  },
  {
    mappingId: "M12",
    stableSymbolId: "SYM-VERDICT-AGGREGATOR",
    intendedInstrumentationBoundary: "verdict-aggregation",
  },
] as const);

export const testIntentIds = ["T01", "T02"] as const;
export const canonicalTestIntentRegistry = Object.freeze([
  {
    testIntentId: "T01",
    description:
      "Exercise missing, mismatching, malformed, and valid normalized evidence.",
  },
  {
    testIntentId: "T02",
    description:
      "Confirm prohibited evidence categories are absent from exported evidence.",
  },
] as const);

export const requiredRejectedAlternativeIds = [
  "raw-approved-executed-manifests",
  "raw-user-prompt",
  "stable-unkeyed-cross-session-hashes",
  "full-state-snapshots",
  "generic-request-status-logging",
] as const;

export const allowedPatchPathPatterns = [
  "packages/workflow/**",
  "packages/telemetry/**",
  "packages/proof/**",
  "fixtures/patches/**",
  "tests/**",
] as const;

export const prohibitedPatchModifications = [
  "source-code-in-model-output",
  "shell-commands",
  "package-installation",
  "git-operations",
  "protected-specifications",
  "held-out-scenarios",
  "verifier-outcomes",
  "raw-prompt-or-manifest-capture",
] as const;

export type ObligationId = (typeof obligationIds)[number];
export type ProbeId = (typeof probeIds)[number];
export type PredicateId = (typeof predicateIds)[number];
export type SupportedEvaluatorId = (typeof supportedEvaluatorIds)[number];
export type CodeMappingId = (typeof codeMappingIds)[number];
export type TestIntentId = (typeof testIntentIds)[number];
export type RecommendationDisposition =
  (typeof recommendationDispositions)[number];
