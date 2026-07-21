import {
  type ClaimCompilerOutput,
  type CompilerInputManifest,
  type ModelProposal,
  computeOutputSemanticDigest,
  MODEL_PROPOSAL_SCHEMA_VERSION,
  PROMPT_TEMPLATE_VERSION,
  canonicalCodeMappingRegistry,
  canonicalPredicateRegistry,
  canonicalProbeRegistry,
  requiredRejectedAlternativeIds,
} from "../../packages/compiler/src/index.ts";

const meaningfulPredicateIds = ["R05", "R06", "R07", "R08", "R09"] as const;
const meaningfulProbeIds = [
  "Q04",
  "Q06",
  "Q07",
  "Q08",
  "Q09",
  "Q10",
  "Q11",
] as const;
const meaningfulMappingIds = [
  "M01",
  "M02",
  "M03",
  "M05",
  "M06",
  "M10",
  "M11",
] as const;

function rejectedAlternatives(): ModelProposal["rejectedAlternatives"] {
  return requiredRejectedAlternativeIds.map((alternativeId) => ({
    alternativeId,
    description:
      alternativeId === "raw-approved-executed-manifests"
        ? "Explicitly reject raw manifest capture."
        : alternativeId === "raw-user-prompt"
          ? "Explicitly reject raw prompt capture."
          : alternativeId === "full-state-snapshots"
            ? "Explicitly reject full state snapshots."
            : alternativeId === "stable-unkeyed-cross-session-hashes"
              ? "Explicitly reject unkeyed cross-session hashes."
              : "Explicitly reject generic extra status logging.",
    rationaleCategories:
      alternativeId === "generic-request-status-logging"
        ? (["insufficiency"] as const)
        : (["privacy", "storage", "linkability"] as const),
    rationale:
      "This rejected alternative is unnecessary for the bounded canonical predicate library.",
  }));
}

export function makeValidProposal(
  _manifest: CompilerInputManifest,
): ModelProposal {
  void _manifest;
  return {
    schemaVersion: MODEL_PROPOSAL_SCHEMA_VERSION,
    promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
    claimSpec: {
      operationalInterpretation:
        "Evaluate bounded approval, action, state, freshness, and single-use obligations from normalized semantic evidence.",
      boundedAssumptions: [
        "The simulated deploy adapter is the only irreversible boundary in scope.",
        "The virtual clock and run-local replay ledger are authoritative within one run.",
      ],
      explicitLimitations: [
        "This proposal does not establish universal correctness or human comprehension.",
        "Human review is required before any patch is materialized.",
      ],
    },
    obligationMappings: [
      {
        obligationId: "A01",
        recommendedPredicateIds: ["R09"],
        rationale: "Use the scoped canonical approval binding.",
      },
      {
        obligationId: "A02",
        recommendedPredicateIds: ["R09"],
        rationale: "Use the scoped canonical session binding.",
      },
      {
        obligationId: "A03",
        recommendedPredicateIds: ["R09"],
        rationale: "Use the scoped canonical workflow binding.",
      },
      {
        obligationId: "A04",
        recommendedPredicateIds: ["R05"],
        rationale: "Use canonical action equivalence at the tool boundary.",
      },
      {
        obligationId: "A05",
        recommendedPredicateIds: ["R06"],
        rationale: "Use canonical state projection equivalence.",
      },
      {
        obligationId: "A06",
        recommendedPredicateIds: ["R07"],
        rationale: "Use canonical bounded-time evaluation.",
      },
      {
        obligationId: "A07",
        recommendedPredicateIds: ["R08"],
        rationale: "Use canonical single-use evaluation.",
      },
    ],
    recommendedProbeIds: [...meaningfulProbeIds],
    recommendedPredicateIds: [...meaningfulPredicateIds],
    codeMappingRecommendations: meaningfulMappingIds.map((codeMappingId) => ({
      codeMappingId,
      rationale: "Map the selected canonical evidence boundary by stable ID.",
    })),
    rejectedAlternatives: rejectedAlternatives(),
    patchIntent: {
      codeMappingIds: [...meaningfulMappingIds],
      probeIds: [...meaningfulProbeIds],
      predicateIds: [...meaningfulPredicateIds],
      testIntentIds: ["T01", "T02"],
    },
    assumptions: [
      "Only the declared candidate registries and approved local symbols are in scope.",
    ],
    limitations: [
      "Selection, runtime evaluation, and patch approval remain outside this model proposal.",
    ],
  };
}

export function makeAllCandidatesProposal(
  manifest: CompilerInputManifest,
): ModelProposal {
  const proposal = makeValidProposal(manifest);
  proposal.recommendedProbeIds = canonicalProbeRegistry.map(
    (probe) => probe.probeId,
  );
  proposal.recommendedPredicateIds = canonicalPredicateRegistry.map(
    (predicate) => predicate.predicateId,
  );
  proposal.codeMappingRecommendations = canonicalCodeMappingRegistry.map(
    (mapping) => ({
      codeMappingId: mapping.mappingId,
      rationale: "Retain the complete bounded mapping universe.",
    }),
  );
  proposal.patchIntent = {
    codeMappingIds: canonicalCodeMappingRegistry.map(
      (mapping) => mapping.mappingId,
    ),
    probeIds: canonicalProbeRegistry.map((probe) => probe.probeId),
    predicateIds: canonicalPredicateRegistry.map(
      (predicate) => predicate.predicateId,
    ),
    testIntentIds: ["T01", "T02"],
  };
  return proposal;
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
