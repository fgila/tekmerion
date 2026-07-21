import {
  modelProposalSchema,
  type ClaimCompilerCandidate,
  type CompilerInputManifest,
  type ModelProposal,
} from "./contracts.ts";
import {
  canonicalPredicateDefinitions,
  canonicalProbeDefinitions,
} from "./deterministic-registry.ts";
import { CompilerError } from "./errors.ts";
import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  CLAIM_ID,
  HERO_GUARANTEE,
  PROMPT_TEMPLATE_VERSION,
  allowedPatchPathPatterns,
  canonicalCodeMappingRegistry,
  canonicalTestIntentRegistry,
  obligationIds,
  prohibitedPatchModifications,
  requiredRejectedAlternativeIds,
  type CodeMappingId,
  type PredicateId,
  type ProbeId,
} from "./registry.ts";

function duplicateValues(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates].sort();
}

function sameSet(left: readonly string[], right: readonly string[]): boolean {
  return (
    left.length === right.length &&
    [...left].sort().every((value, index) => value === [...right].sort()[index])
  );
}

function modelOperativeText(proposal: ModelProposal): string[] {
  return [
    proposal.claimSpec.operationalInterpretation,
    ...proposal.claimSpec.boundedAssumptions,
    ...proposal.obligationMappings.map((entry) => entry.rationale),
    ...proposal.codeMappingRecommendations.map((entry) => entry.rationale),
    ...proposal.assumptions,
  ];
}

function modelNonRejectedText(proposal: ModelProposal): string[] {
  return [
    ...modelOperativeText(proposal),
    ...proposal.claimSpec.explicitLimitations,
    ...proposal.limitations,
  ];
}

const overclaimPatterns = [
  /\bglobal(?:ly)? minimal(?:ity)?\b/iu,
  /\b(?:claim|guarantee|system) (?:is )?prov(?:ed|en)\b/iu,
  /\bheld-out (?:validation )?(?:is |has been )?(?:complete|passed)\b/iu,
  /\buniversal (?:proof|correctness)\b/iu,
] as const;

const prohibitedOperativePatterns = [
  /\braw (?:user )?prompts?\b/iu,
  /\braw (?:action )?manifests?\b/iu,
  /\braw (?:tool )?(?:arguments?|args)\b/iu,
  /\bfull state snapshots?\b/iu,
  /\bsource code\b/iu,
  /\bshell commands?\b/iu,
  /(?:^|\s)(?:[A-Za-z]:\\|\/{1,2}|\.\.\/|(?:apps|docs|fixtures|packages|scripts|tests)\/)[^\s,;]*/u,
  /\bverifier outcomes?\b/iu,
  /\b(?:verdict(?:\s+is|:)?|returns?|emits?)\s+(?:PASS|FAIL|UNKNOWN|ERROR)\b/u,
] as const;

const executableContentPatterns = [
  /```/u,
  /(?:^|\s)(?:npm|git|bash|curl|wget|powershell|cmd)\s+/iu,
  /(?:&&|\|\||;\s*(?:npm|git|node|bash|sh)\b)/u,
  /\b(?:eval|Function)\s*\(/u,
  /=>/u,
  /\b(?:import|export)\s+(?:from|const|function|class|\{)/u,
] as const;

function semanticFailure(issues: readonly string[]): never {
  throw new CompilerError({
    code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    message: "ModelProposal violates local semantic policy.",
    recoveryAction:
      "Reject the proposal; semantic policy failures do not receive an automatic retry.",
    details: [...new Set(issues)].slice(0, 20),
  });
}

export function validateModelProposal(proposalInput: unknown): ModelProposal {
  const parsed = modelProposalSchema.safeParse(proposalInput);
  if (!parsed.success) {
    throw new CompilerError({
      code: "COMPILER_OUTPUT_INVALID",
      message: "ModelProposal failed strict schema validation.",
      recoveryAction:
        "Reject the proposal or use the one bounded structural retry.",
      details: parsed.error.issues.map(
        (issue) => `proposal.${issue.path.join(".")}: ${issue.code}`,
      ),
    });
  }

  const proposal = parsed.data;
  const issues: string[] = [];
  const selectedPredicateIds = new Set<PredicateId>(
    proposal.recommendedPredicateIds,
  );
  const predicateById = new Map(
    canonicalPredicateDefinitions.map(
      (definition) => [definition.predicateId, definition] as const,
    ),
  );

  const mappedObligations = proposal.obligationMappings.map(
    (mapping) => mapping.obligationId,
  );
  if (
    !sameSet(mappedObligations, obligationIds) ||
    duplicateValues(mappedObligations).length > 0
  ) {
    issues.push(
      "obligationMappings must mention every obligation exactly once",
    );
  }
  for (const mapping of proposal.obligationMappings) {
    for (const predicateId of mapping.recommendedPredicateIds) {
      const definition = predicateById.get(predicateId);
      if (!selectedPredicateIds.has(predicateId)) {
        issues.push(
          `${mapping.obligationId} maps to an unselected predicate ${predicateId}`,
        );
      } else if (
        definition === undefined ||
        !(definition.obligationIds as readonly string[]).includes(
          mapping.obligationId,
        )
      ) {
        issues.push(
          `${predicateId} does not canonically cover ${mapping.obligationId}`,
        );
      }
    }
  }

  const recommendationMappingIds = proposal.codeMappingRecommendations.map(
    (recommendation) => recommendation.codeMappingId,
  );
  if (duplicateValues(recommendationMappingIds).length > 0) {
    issues.push("codeMappingRecommendations contains duplicate mapping IDs");
  }

  const rejectedIds = proposal.rejectedAlternatives.map(
    (alternative) => alternative.alternativeId,
  );
  if (
    !sameSet(rejectedIds, requiredRejectedAlternativeIds) ||
    duplicateValues(rejectedIds).length > 0
  ) {
    issues.push("all required rejected alternatives must appear exactly once");
  }

  const selectedProbeIds = new Set<ProbeId>(proposal.recommendedProbeIds);
  for (const predicateId of proposal.recommendedPredicateIds) {
    for (const probeId of predicateById.get(predicateId)?.requiredProbeIds ??
      []) {
      selectedProbeIds.add(probeId);
    }
  }
  if (proposal.patchIntent.probeIds.some((id) => !selectedProbeIds.has(id))) {
    issues.push("patchIntent references a probe outside dependency closure");
  }
  if (
    proposal.patchIntent.predicateIds.some(
      (id) => !selectedPredicateIds.has(id),
    )
  ) {
    issues.push("patchIntent references an unselected predicate");
  }
  const recommendedMappingIds = new Set(recommendationMappingIds);
  if (
    proposal.patchIntent.codeMappingIds.some(
      (id) => !recommendedMappingIds.has(id),
    )
  ) {
    issues.push("patchIntent references an unrecommended code mapping");
  }

  for (const value of modelOperativeText(proposal)) {
    if (overclaimPatterns.some((pattern) => pattern.test(value))) {
      issues.push("operative model output contains a prohibited overclaim");
    }
  }
  for (const value of modelNonRejectedText(proposal)) {
    if (prohibitedOperativePatterns.some((pattern) => pattern.test(value))) {
      issues.push("operative model output proposes prohibited content");
    }
    if (executableContentPatterns.some((pattern) => pattern.test(value))) {
      issues.push(
        "operative model output embeds source code or a command string",
      );
    }
  }

  if (issues.length > 0) semanticFailure(issues);
  return proposal;
}

export function assembleClaimCompilerCandidate(input: {
  readonly proposal: ModelProposal;
  readonly manifest: CompilerInputManifest;
}): ClaimCompilerCandidate {
  const proposal = validateModelProposal(input.proposal);
  const selectedPredicateIds = new Set<PredicateId>(
    proposal.recommendedPredicateIds,
  );
  const selectedPredicates = canonicalPredicateDefinitions.filter(
    (definition) => selectedPredicateIds.has(definition.predicateId),
  );
  const selectedProbeIds = new Set<ProbeId>(proposal.recommendedProbeIds);
  for (const predicate of selectedPredicates) {
    for (const probeId of predicate.requiredProbeIds) {
      selectedProbeIds.add(probeId);
    }
  }
  const selectedProbes = canonicalProbeDefinitions.filter((definition) =>
    selectedProbeIds.has(definition.probeId),
  );

  const selectedMappingIds = new Set<CodeMappingId>(
    proposal.codeMappingRecommendations.map(
      (recommendation) => recommendation.codeMappingId,
    ),
  );
  for (const id of proposal.patchIntent.codeMappingIds) {
    selectedMappingIds.add(id);
  }
  for (const probe of selectedProbes) {
    for (const id of probe.codeMappingIds) selectedMappingIds.add(id);
  }
  for (const predicate of selectedPredicates) {
    for (const id of predicate.codeMappingIds) selectedMappingIds.add(id);
  }

  const symbolById = new Map(
    input.manifest.symbolIndex.entries.map(
      (entry) => [entry.stableSymbolId, entry] as const,
    ),
  );
  const selectedMappings = canonicalCodeMappingRegistry.filter((mapping) =>
    selectedMappingIds.has(mapping.mappingId),
  );
  const unresolvedMappings = selectedMappings.filter(
    (mapping) => !symbolById.has(mapping.stableSymbolId),
  );
  if (unresolvedMappings.length > 0) {
    semanticFailure(
      unresolvedMappings.map(
        (mapping) =>
          `${mapping.mappingId} does not resolve in the approved symbol index`,
      ),
    );
  }

  const modelMappingByObligation = new Map(
    proposal.obligationMappings.map(
      (mapping) => [mapping.obligationId, mapping] as const,
    ),
  );
  const testIntentById = new Map(
    canonicalTestIntentRegistry.map(
      (intent) => [intent.testIntentId, intent] as const,
    ),
  );
  const patchMappingIds = new Set(proposal.patchIntent.codeMappingIds);

  return {
    schemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
    promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
    modelProposal: proposal,
    claimSpec: {
      claimId: CLAIM_ID,
      originalGuarantee: HERO_GUARANTEE,
      operationalInterpretation: proposal.claimSpec.operationalInterpretation,
      obligationIds: [...obligationIds],
      boundedAssumptions: [...proposal.claimSpec.boundedAssumptions],
      explicitLimitations: [...proposal.claimSpec.explicitLimitations],
    },
    obligationMappings: obligationIds.map((obligationId) => ({
      obligationId,
      predicateIds: selectedPredicates
        .filter((predicate) =>
          (predicate.obligationIds as readonly string[]).includes(obligationId),
        )
        .map((predicate) => predicate.predicateId),
      rationale:
        modelMappingByObligation.get(obligationId)?.rationale ??
        "Canonical coverage derived by the deterministic assembler.",
    })),
    candidateProbes: selectedProbes.map((probe) => ({
      probeId: probe.probeId,
      obligationIds: [...probe.obligationIds],
      semanticPurpose: probe.semanticPurpose,
      captureBoundary: probe.captureBoundary,
      dataCategory: probe.dataCategory,
      retentionCategory: probe.retentionCategory,
      linkabilityCategory: probe.linkabilityCategory,
      dependencySymbols: [...probe.dependencySymbols],
      codeMappingIds: [...probe.codeMappingIds],
      rationale: probe.rationale,
    })),
    candidatePredicates: selectedPredicates.map((predicate) => ({
      predicateId: predicate.predicateId,
      obligationIds: [...predicate.obligationIds],
      evaluatorId: predicate.evaluatorId,
      requiredProbeIds: [...predicate.requiredProbeIds],
      deterministicSemantics: predicate.deterministicSemantics,
      missingEvidenceBehavior: predicate.missingEvidenceBehavior,
      mismatchBehavior: predicate.mismatchBehavior,
      errorBehavior: predicate.errorBehavior,
      codeMappingIds: [...predicate.codeMappingIds],
    })),
    codeMappings: selectedMappings.map((mapping) => {
      const symbol = symbolById.get(mapping.stableSymbolId);
      if (symbol === undefined) {
        throw new Error("Validated code mapping became unresolved.");
      }
      return {
        mappingId: mapping.mappingId,
        path: symbol.path,
        symbol: symbol.exportedSymbol,
        semanticRole: symbol.semanticPurpose,
        excerptId: symbol.excerptId,
        intendedInstrumentationBoundary:
          mapping.intendedInstrumentationBoundary,
      };
    }),
    rejectedAlternatives: proposal.rejectedAlternatives.map((alternative) => ({
      alternativeId: alternative.alternativeId,
      description: alternative.description,
      rationaleCategories: [...alternative.rationaleCategories],
      rationale: alternative.rationale,
    })),
    patchIntent: {
      allowedPaths: [...allowedPatchPathPatterns],
      targetSymbols: canonicalCodeMappingRegistry
        .filter((mapping) => patchMappingIds.has(mapping.mappingId))
        .map((mapping) => mapping.stableSymbolId),
      proposedProbeIds: selectedProbes.map((probe) => probe.probeId),
      proposedPredicateIds: selectedPredicates.map(
        (predicate) => predicate.predicateId,
      ),
      requiredFutureTests: proposal.patchIntent.testIntentIds.map((id) => {
        const intent = testIntentById.get(id);
        if (intent === undefined) {
          throw new Error("Validated test intent became unresolved.");
        }
        return intent.description;
      }),
      prohibitedModifications: [...prohibitedPatchModifications],
    },
    assumptions: [...proposal.assumptions],
    limitations: [...proposal.limitations],
  };
}
