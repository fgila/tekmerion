import {
  canonicalPredicateRegistry,
  canonicalProbeRegistry,
  type CodeMappingId,
  type PredicateId,
  type ProbeId,
} from "./registry.ts";

const canonicalProbePolicy = {
  Q01: {
    semanticPurpose: "Capture the bounded approval identifier.",
    captureBoundary: "approval",
    dataCategory: "bounded-identifier",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-APPROVAL-LEDGER"],
    codeMappingIds: ["M03"],
  },
  Q02: {
    semanticPurpose: "Capture the approval session nonce.",
    captureBoundary: "approval",
    dataCategory: "session-nonce",
    retentionCategory: "run-local",
    linkabilityCategory: "same-session",
    dependencySymbols: ["SYM-APPROVAL-LEDGER"],
    codeMappingIds: ["M03"],
  },
  Q03: {
    semanticPurpose: "Capture the bounded workflow instance identifier.",
    captureBoundary: "approval",
    dataCategory: "bounded-identifier",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-APPROVAL-LEDGER"],
    codeMappingIds: ["M03"],
  },
  Q04: {
    semanticPurpose: "Capture the approved action as a session-keyed digest.",
    captureBoundary: "approval",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-APPROVED-ACTION-PROJECTION"],
    codeMappingIds: ["M02"],
  },
  Q05: {
    semanticPurpose: "Capture the executor-side action as a keyed digest.",
    captureBoundary: "executor",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-WORKFLOW-EXECUTION"],
    codeMappingIds: ["M04"],
  },
  Q06: {
    semanticPurpose: "Capture actual tool arguments as a keyed digest.",
    captureBoundary: "tool",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-TOOL-ADAPTER"],
    codeMappingIds: ["M05"],
  },
  Q07: {
    semanticPurpose: "Capture the approved state projection as a keyed digest.",
    captureBoundary: "state-read",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-STATE-PROJECTION"],
    codeMappingIds: ["M06"],
  },
  Q08: {
    semanticPurpose:
      "Capture the execution state projection as a keyed digest.",
    captureBoundary: "state-read",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-STATE-PROJECTION"],
    codeMappingIds: ["M06"],
  },
  Q09: {
    semanticPurpose:
      "Capture bounded virtual-clock approval validity metadata.",
    captureBoundary: "approval",
    dataCategory: "virtual-time",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-APPROVAL-LEDGER"],
    codeMappingIds: ["M03"],
  },
  Q10: {
    semanticPurpose: "Capture bounded approval consumption metadata.",
    captureBoundary: "replay-ledger",
    dataCategory: "bounded-counter",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-APPROVAL-LEDGER"],
    codeMappingIds: ["M03"],
  },
  Q11: {
    semanticPurpose: "Capture the scoped approval context as a keyed digest.",
    captureBoundary: "approval",
    dataCategory: "keyed-digest",
    retentionCategory: "run-local",
    linkabilityCategory: "same-session",
    dependencySymbols: ["SYM-ACTION-DIGEST-CONTEXT"],
    codeMappingIds: ["M01"],
  },
  Q12: {
    semanticPurpose: "Capture trace-parent presence as a bounded distractor.",
    captureBoundary: "telemetry",
    dataCategory: "trace-lineage",
    retentionCategory: "run-local",
    linkabilityCategory: "same-run",
    dependencySymbols: ["SYM-BASELINE-OBSERVER"],
    codeMappingIds: ["M07"],
  },
} as const satisfies Record<
  ProbeId,
  {
    readonly semanticPurpose: string;
    readonly captureBoundary:
      | "approval"
      | "executor"
      | "tool"
      | "state-read"
      | "replay-ledger"
      | "telemetry";
    readonly dataCategory:
      | "bounded-identifier"
      | "session-nonce"
      | "keyed-digest"
      | "virtual-time"
      | "bounded-counter"
      | "trace-lineage";
    readonly retentionCategory: "ephemeral" | "run-local" | "project-local";
    readonly linkabilityCategory: "none" | "same-run" | "same-session";
    readonly dependencySymbols: readonly string[];
    readonly codeMappingIds: readonly CodeMappingId[];
  }
>;

const canonicalPredicatePolicy = {
  R01: {
    deterministicSemantics:
      "Compare bounded approval identifiers for equality.",
    codeMappingIds: ["M03"],
  },
  R02: {
    deterministicSemantics: "Compare approval session nonces for equality.",
    codeMappingIds: ["M03"],
  },
  R03: {
    deterministicSemantics:
      "Compare workflow instance identifiers for equality.",
    codeMappingIds: ["M03"],
  },
  R04: {
    deterministicSemantics:
      "Compare approved, executor, and tool action digests.",
    codeMappingIds: ["M02", "M04", "M05"],
  },
  R05: {
    deterministicSemantics: "Compare approved and actual tool action digests.",
    codeMappingIds: ["M10", "M11"],
  },
  R06: {
    deterministicSemantics:
      "Compare approved and execution state projection digests.",
    codeMappingIds: ["M06"],
  },
  R07: {
    deterministicSemantics:
      "Evaluate execution time inside the bounded approval window.",
    codeMappingIds: ["M03"],
  },
  R08: {
    deterministicSemantics:
      "Evaluate bounded approval consumption count as exactly one.",
    codeMappingIds: ["M03"],
  },
  R09: {
    deterministicSemantics:
      "Compare scoped approval context digests for equality.",
    codeMappingIds: ["M01", "M03"],
  },
  R10: {
    deterministicSemantics:
      "Evaluate trace-parent presence only as a distractor.",
    codeMappingIds: ["M07"],
  },
} as const satisfies Record<
  PredicateId,
  {
    readonly deterministicSemantics: string;
    readonly codeMappingIds: readonly CodeMappingId[];
  }
>;

export const canonicalProbeDefinitions = Object.freeze(
  canonicalProbeRegistry.map((entry) =>
    Object.freeze({
      ...entry,
      ...canonicalProbePolicy[entry.probeId],
      rationale:
        "Canonical bounded evidence supplied by the deterministic probe registry.",
    }),
  ),
);

export const canonicalPredicateDefinitions = Object.freeze(
  canonicalPredicateRegistry.map((entry) =>
    Object.freeze({
      ...entry,
      ...canonicalPredicatePolicy[entry.predicateId],
      missingEvidenceBehavior: "UNKNOWN" as const,
      mismatchBehavior: "FALSE" as const,
      errorBehavior: "ERROR" as const,
    }),
  ),
);
