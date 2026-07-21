import {
  type ClaimCompilerCandidate,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
  computeOutputSemanticDigest,
  allowedPatchPathPatterns,
  canonicalPredicateRegistry,
  canonicalProbeRegistry,
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  CLAIM_ID,
  HERO_GUARANTEE,
  PROMPT_TEMPLATE_VERSION,
  prohibitedPatchModifications,
  requiredRejectedAlternativeIds,
} from "../../packages/compiler/src/index.ts";

const boundaryBySymbol = {
  "SYM-ACTION-DIGEST-CONTEXT": "executor-action",
  "SYM-APPROVED-ACTION-PROJECTION": "approval-scope",
  "SYM-APPROVAL-LEDGER": "approval-identity",
  "SYM-WORKFLOW-EXECUTION": "freshness",
  "SYM-TOOL-ADAPTER": "tool-invocation",
  "SYM-STATE-PROJECTION": "state-projection",
  "SYM-BASELINE-OBSERVER": "telemetry-emission",
  "SYM-SELECTED-OBSERVER": "telemetry-emission",
  "SYM-JSONL-EXPORTER": "telemetry-emission",
  "SYM-R05-COVERAGE": "predicate-registry",
  "SYM-R05-EVALUATOR": "predicate-registry",
  "SYM-VERDICT-AGGREGATOR": "verdict-aggregation",
} as const;

const probeSymbol = {
  Q01: "SYM-APPROVAL-LEDGER",
  Q02: "SYM-APPROVAL-LEDGER",
  Q03: "SYM-APPROVAL-LEDGER",
  Q04: "SYM-APPROVED-ACTION-PROJECTION",
  Q05: "SYM-WORKFLOW-EXECUTION",
  Q06: "SYM-TOOL-ADAPTER",
  Q07: "SYM-STATE-PROJECTION",
  Q08: "SYM-STATE-PROJECTION",
  Q09: "SYM-APPROVAL-LEDGER",
  Q10: "SYM-APPROVAL-LEDGER",
  Q11: "SYM-ACTION-DIGEST-CONTEXT",
  Q12: "SYM-BASELINE-OBSERVER",
} as const;

const probeBoundary = {
  Q01: "approval",
  Q02: "approval",
  Q03: "approval",
  Q04: "approval",
  Q05: "executor",
  Q06: "tool",
  Q07: "state-read",
  Q08: "state-read",
  Q09: "approval",
  Q10: "replay-ledger",
  Q11: "approval",
  Q12: "telemetry",
} as const;

const probeCategory = {
  Q01: "bounded-identifier",
  Q02: "session-nonce",
  Q03: "bounded-identifier",
  Q04: "keyed-digest",
  Q05: "keyed-digest",
  Q06: "keyed-digest",
  Q07: "keyed-digest",
  Q08: "keyed-digest",
  Q09: "virtual-time",
  Q10: "bounded-counter",
  Q11: "keyed-digest",
  Q12: "trace-lineage",
} as const;

const predicateMapping = {
  R01: ["M03"],
  R02: ["M03"],
  R03: ["M03"],
  R04: ["M02", "M04", "M05"],
  R05: ["M10", "M11"],
  R06: ["M06"],
  R07: ["M03"],
  R08: ["M03"],
  R09: ["M01", "M03"],
  R10: ["M07"],
} as const;

export function makeValidCandidate(
  manifest: CompilerInputManifest,
): ClaimCompilerCandidate {
  const mappingIdBySymbol = new Map<string, string>();
  const codeMappings = manifest.symbolIndex.entries.map((entry, index) => {
    const mappingId = `M${String(index + 1).padStart(2, "0")}`;
    mappingIdBySymbol.set(entry.stableSymbolId, mappingId);
    return {
      mappingId,
      path: entry.path,
      symbol: entry.exportedSymbol,
      semanticRole: entry.semanticPurpose,
      excerptId: entry.excerptId,
      intendedInstrumentationBoundary:
        boundaryBySymbol[entry.stableSymbolId as keyof typeof boundaryBySymbol],
    };
  });

  return {
    schemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
    promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
    claimSpec: {
      claimId: CLAIM_ID,
      originalGuarantee: HERO_GUARANTEE,
      operationalInterpretation:
        "Evaluate the bounded approval, action, state, freshness, and single-use obligations from normalized semantic evidence.",
      obligationIds: manifest.obligationRegistry.map(
        (entry) => entry.obligationId,
      ),
      boundedAssumptions: [
        "The simulated deploy adapter is the only irreversible boundary in scope.",
        "The virtual clock and run-local replay ledger are authoritative within one run.",
      ],
      explicitLimitations: [
        "This candidate does not establish universal correctness or human comprehension.",
        "Human review is required before any patch is materialized.",
      ],
    },
    obligationMappings: manifest.obligationRegistry.map((obligation) => ({
      obligationId: obligation.obligationId,
      predicateIds: canonicalPredicateRegistry
        .filter((predicate) =>
          (predicate.obligationIds as readonly string[]).includes(
            obligation.obligationId,
          ),
        )
        .map((predicate) => predicate.predicateId),
      rationale:
        "Canonical deterministic predicates cover this declared operational obligation.",
    })),
    candidateProbes: canonicalProbeRegistry.map((probe) => {
      const symbol = probeSymbol[probe.probeId];
      const mappingId = mappingIdBySymbol.get(symbol);
      if (mappingId === undefined)
        throw new Error("Fixture mapping is absent.");
      return {
        probeId: probe.probeId,
        obligationIds: [...probe.obligationIds],
        semanticPurpose:
          "Capture bounded semantic evidence at an approved local workflow boundary.",
        captureBoundary: probeBoundary[probe.probeId],
        dataCategory: probeCategory[probe.probeId],
        retentionCategory: "run-local",
        linkabilityCategory:
          probe.probeId === "Q02" || probe.probeId === "Q11"
            ? "same-session"
            : "same-run",
        dependencySymbols: [symbol],
        codeMappingIds: [mappingId],
        rationale:
          "The evidence is scenario-minimal input to an allowlisted deterministic predicate.",
      };
    }),
    candidatePredicates: canonicalPredicateRegistry.map((predicate) => ({
      predicateId: predicate.predicateId,
      obligationIds: [...predicate.obligationIds],
      evaluatorId: predicate.evaluatorId,
      requiredProbeIds: [...predicate.requiredProbeIds],
      deterministicSemantics:
        "Evaluate the declared equality, bounded-time, count, or presence relation after normalization.",
      missingEvidenceBehavior: "UNKNOWN",
      mismatchBehavior: "FALSE",
      errorBehavior: "ERROR",
      codeMappingIds: [...predicateMapping[predicate.predicateId]],
    })),
    codeMappings,
    rejectedAlternatives: requiredRejectedAlternativeIds.map(
      (alternativeId) => ({
        alternativeId,
        description:
          "A higher-risk evidence alternative excluded from the candidate.",
        rationaleCategories:
          alternativeId === "generic-request-status-logging"
            ? (["insufficiency"] as const)
            : (["privacy", "storage", "linkability"] as const),
        rationale:
          "The alternative is unnecessary for the bounded semantic predicate library.",
      }),
    ),
    patchIntent: {
      allowedPaths: [...allowedPatchPathPatterns],
      targetSymbols: manifest.symbolIndex.entries.map(
        (entry) => entry.stableSymbolId,
      ),
      proposedProbeIds: canonicalProbeRegistry.map((entry) => entry.probeId),
      proposedPredicateIds: canonicalPredicateRegistry.map(
        (entry) => entry.predicateId,
      ),
      requiredFutureTests: [
        "Exercise missing, mismatching, malformed, and valid normalized evidence.",
        "Confirm prohibited evidence categories are absent from exported evidence.",
      ],
      prohibitedModifications: [...prohibitedPatchModifications],
    },
    assumptions: [
      "Only the declared candidate universe and approved local symbols are in scope.",
    ],
    limitations: [
      "Selection, verdicts, held-out evaluation, and patch approval remain outside this compiler candidate.",
    ],
  };
}

export function clone<T>(value: T): T {
  return structuredClone(value);
}

export function reseal(output: ClaimCompilerOutput): ClaimCompilerOutput {
  const copy = clone(output);
  const { provenance: _provenance, ...candidate } = copy;
  copy.provenance.outputSemanticDigest = computeOutputSemanticDigest(candidate);
  void _provenance;
  return copy;
}
