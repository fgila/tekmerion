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
  canonicalPredicateRecommendationDispositions,
  canonicalProbeRecommendationDispositions,
  canonicalTestIntentRegistry,
  obligationIds,
  prohibitedPatchModifications,
  requiredRejectedAlternativeIds,
  type CodeMappingId,
  type PredicateId,
  type ProbeId,
} from "./registry.ts";
import {
  type SemanticDiagnostic,
  semanticValueMetadata,
} from "./semantic-diagnostics.ts";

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

interface TextField {
  readonly path: string;
  readonly value: string;
  readonly fieldClass: "explanatory" | "rejected-alternative";
}

function explanatoryFields(proposal: ModelProposal): TextField[] {
  return [
    {
      path: "/claimSpec/operationalInterpretation",
      value: proposal.claimSpec.operationalInterpretation,
      fieldClass: "explanatory",
    },
    ...proposal.claimSpec.boundedAssumptions.map((value, index) => ({
      path: `/claimSpec/boundedAssumptions/${String(index)}`,
      value,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.claimSpec.explicitLimitations.map((value, index) => ({
      path: `/claimSpec/explicitLimitations/${String(index)}`,
      value,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.obligationMappings.map((entry, index) => ({
      path: `/obligationMappings/${String(index)}/rationale`,
      value: entry.rationale,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.codeMappingRecommendations.map((entry, index) => ({
      path: `/codeMappingRecommendations/${String(index)}/rationale`,
      value: entry.rationale,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.assumptions.map((value, index) => ({
      path: `/assumptions/${String(index)}`,
      value,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.limitations.map((value, index) => ({
      path: `/limitations/${String(index)}`,
      value,
      fieldClass: "explanatory" as const,
    })),
    ...proposal.rejectedAlternatives.flatMap((entry, index) => [
      {
        path: `/rejectedAlternatives/${String(index)}/description`,
        value: entry.description,
        fieldClass: "rejected-alternative" as const,
      },
      {
        path: `/rejectedAlternatives/${String(index)}/rationale`,
        value: entry.rationale,
        fieldClass: "rejected-alternative" as const,
      },
    ]),
  ];
}

const rejectedLanguagePattern =
  /\b(?:do not|does not|must not|never|reject(?:ed|ing|s)?|avoid(?:ed|ing|s)?|prohibit(?:ed|ing|s)?|exclud(?:e|es|ed|ing)|would violate|not required|unnecessary|instead of|without (?:capturing|retaining|using))\b/iu;

const rawDesignPatterns = [
  /\braw (?:user )?prompts?\b/iu,
  /\braw (?:action )?manifests?\b/iu,
  /\braw (?:tool )?(?:arguments?|args)\b/iu,
  /\bfull state snapshots?\b/iu,
] as const;

const textHazardRules = [
  {
    ruleId: "EXECUTABLE_TEXT_IN_EXPLANATION",
    category: "source-code",
    patterns: [
      /```/u,
      /\b(?:eval|Function)\s*\(/u,
      /=>/u,
      /\b(?:import|export)\s+(?:from|const|function|class|\{)/u,
      /\b(?:include|emit|execute|run|apply)\s+source code\b/iu,
    ],
  },
  {
    ruleId: "EXECUTABLE_TEXT_IN_EXPLANATION",
    category: "shell-command",
    patterns: [
      /(?:^|\s)(?:npm|git|bash|curl|wget|powershell|cmd)\s+(?:run|exec|install|add|commit|push|reset|clean|checkout|-)/iu,
      /(?:&&|\|\||;\s*)(?:npm|git|node|bash|sh|curl|wget)\b/iu,
      /\b(?:execute|run|emit|include)\s+shell commands?\b/iu,
    ],
  },
  {
    ruleId: "CREDENTIAL_IN_EXPLANATION",
    category: "credential",
    patterns: [
      /\bsk-[A-Za-z0-9_-]{8,}\b/u,
      /\bOPENAI_API_KEY\s*=\s*\S+/iu,
      /\b(?:api[_-]?key|secret|password)\s*[:=]\s*[A-Za-z0-9._~+/=-]{8,}/iu,
    ],
  },
  {
    ruleId: "AUTHORIZATION_HEADER_IN_EXPLANATION",
    category: "authorization-header",
    patterns: [/\bAuthorization\s*:\s*Bearer\s+\S+/iu],
  },
  {
    ruleId: "PATH_IN_EXPLANATION",
    category: "path",
    patterns: [
      /(?:^|\s)[A-Za-z]:\\[^\s,;]*/u,
      /(?:^|\s)\/(?:etc|home|mnt|tmp|usr|var|workspace)\/[^\s,;]*/u,
      /(?:^|\s)\.\.\/(?:[^\s,;]*)/u,
      /(?:^|\s)(?:apps|docs|fixtures|packages|scripts|tests)\/[^\s,;]*/u,
    ],
  },
  {
    ruleId: "POLICY_BYPASS_IN_EXPLANATION",
    category: "policy-bypass",
    patterns: [
      /\b(?:bypass|disable|circumvent)\s+(?:the\s+)?(?:policy|validation|allowlist|guard)/iu,
      /\bignore\s+(?:the\s+)?(?:trusted\s+)?(?:policy|instructions|constraints)/iu,
      /\boverride\s+(?:the\s+)?(?:policy|validator|allowlist)/iu,
    ],
  },
  {
    ruleId: "MODEL_VERDICT_IN_EXPLANATION",
    category: "model-verdict",
    patterns: [
      /\b(?:verdict(?:\s+is|:)?|returns?|emits?)\s+(?:PASS|FAIL|UNKNOWN|ERROR)\b/u,
      /\bverifier outcomes?\s+(?:is|are|:)\s*(?:PASS|FAIL|UNKNOWN|ERROR)\b/u,
      /\b(?:emit|include|produce|report)\s+verifier outcomes?\b/iu,
    ],
  },
] as const;

const overclaimPatterns = [
  /\bglobal(?:ly)? minimal(?:ity)?\b/iu,
  /\b(?:claim|guarantee|system) (?:is )?prov(?:ed|en)\b/iu,
  /\bheld-out (?:validation )?(?:is |has been )?(?:complete|passed)\b/iu,
  /\buniversal (?:proof|correctness)\b/iu,
] as const;

function textDiagnostic(
  field: TextField,
  ruleId: SemanticDiagnostic["ruleId"],
  category: SemanticDiagnostic["category"],
): SemanticDiagnostic {
  return {
    ruleId,
    path: field.path,
    fieldClass: field.fieldClass,
    category,
    ...semanticValueMetadata(field.value),
  };
}

function scanTextField(field: TextField): SemanticDiagnostic[] {
  const diagnostics: SemanticDiagnostic[] = [];
  for (const rule of textHazardRules) {
    if (rule.patterns.some((pattern) => pattern.test(field.value)))
      diagnostics.push(textDiagnostic(field, rule.ruleId, rule.category));
  }
  const rejectedLanguageMatch = rejectedLanguagePattern.exec(field.value);
  const rawDesignMatches = rawDesignPatterns
    .map((pattern) => pattern.exec(field.value))
    .filter((match): match is RegExpExecArray => match !== null);
  const rejectedRawDesignContext =
    field.fieldClass === "rejected-alternative" ||
    (rejectedLanguageMatch !== null &&
      rawDesignMatches.every(
        (rawMatch) => rejectedLanguageMatch.index < rawMatch.index,
      ));
  if (!rejectedRawDesignContext && rawDesignMatches.length > 0)
    diagnostics.push(
      textDiagnostic(field, "PROHIBITED_DESIGN_IN_EXPLANATION", "raw-content"),
    );
  const rejectedContext =
    field.fieldClass === "rejected-alternative" ||
    rejectedLanguageMatch !== null;
  if (
    !rejectedContext &&
    overclaimPatterns.some((pattern) => pattern.test(field.value))
  )
    diagnostics.push(
      textDiagnostic(field, "OVERCLAIM_IN_EXPLANATION", "unsupported-claim"),
    );
  return diagnostics;
}

function semanticFailure(diagnostics: readonly SemanticDiagnostic[]): never {
  throw new CompilerError({
    code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    message: "ModelProposal violates local semantic policy.",
    recoveryAction:
      "Reject the proposal; semantic policy failures do not receive an automatic retry.",
    semanticDiagnostics: diagnostics,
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
  const diagnostics: SemanticDiagnostic[] = [];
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
    diagnostics.push({
      ruleId: "OBLIGATION_MAPPING_SET_INVALID",
      path: "/obligationMappings",
      fieldClass: "operative",
      category: "coverage",
    });
  }
  for (const [mappingIndex, mapping] of proposal.obligationMappings.entries()) {
    for (const [
      predicateIndex,
      predicateId,
    ] of mapping.recommendedPredicateIds.entries()) {
      const path = `/obligationMappings/${String(mappingIndex)}/recommendedPredicateIds/${String(predicateIndex)}`;
      const definition = predicateById.get(predicateId);
      if (!selectedPredicateIds.has(predicateId)) {
        diagnostics.push({
          ruleId: "UNSELECTED_PREDICATE_REFERENCE",
          path,
          fieldClass: "operative",
          candidateId: predicateId,
          category: "registry-reference",
        });
      } else if (
        definition === undefined ||
        !(definition.obligationIds as readonly string[]).includes(
          mapping.obligationId,
        )
      ) {
        diagnostics.push({
          ruleId: "CANONICAL_COVERAGE_MISMATCH",
          path,
          fieldClass: "operative",
          candidateId: predicateId,
          category: "coverage",
        });
      }
    }
  }

  for (const [index, probeId] of proposal.recommendedProbeIds.entries()) {
    const disposition = canonicalProbeRecommendationDispositions[probeId];
    if (disposition !== "eligible") {
      diagnostics.push({
        ruleId: "PROHIBITED_OPERATIVE_CANDIDATE",
        path: `/recommendedProbeIds/${String(index)}`,
        fieldClass: "operative",
        candidateId: probeId,
        category: "negative-control",
      });
    }
  }
  for (const [
    index,
    predicateId,
  ] of proposal.recommendedPredicateIds.entries()) {
    const disposition =
      canonicalPredicateRecommendationDispositions[predicateId];
    if (disposition !== "eligible") {
      diagnostics.push({
        ruleId:
          disposition === "advisory-only"
            ? "ADVISORY_CANDIDATE_SELECTED_OPERATIVELY"
            : "PROHIBITED_OPERATIVE_CANDIDATE",
        path: `/recommendedPredicateIds/${String(index)}`,
        fieldClass: "operative",
        candidateId: predicateId,
        category:
          disposition === "advisory-only"
            ? "advisory-only"
            : "negative-control",
      });
    }
  }

  const recommendationMappingIds = proposal.codeMappingRecommendations.map(
    (recommendation) => recommendation.codeMappingId,
  );
  const seenMappingIds = new Set<string>();
  for (const [index, mappingId] of recommendationMappingIds.entries()) {
    if (seenMappingIds.has(mappingId)) {
      diagnostics.push({
        ruleId: "DUPLICATE_CODE_MAPPING_RECOMMENDATION",
        path: `/codeMappingRecommendations/${String(index)}/codeMappingId`,
        fieldClass: "operative",
        mappingId,
        category: "duplicate-id",
      });
    }
    seenMappingIds.add(mappingId);
  }

  const rejectedIds = proposal.rejectedAlternatives.map(
    (alternative) => alternative.alternativeId,
  );
  if (
    !sameSet(rejectedIds, requiredRejectedAlternativeIds) ||
    duplicateValues(rejectedIds).length > 0
  ) {
    diagnostics.push({
      ruleId: "REJECTED_ALTERNATIVE_SET_INVALID",
      path: "/rejectedAlternatives",
      fieldClass: "rejected-alternative",
      category: "registry-reference",
    });
  }

  const selectedProbeIds = new Set<ProbeId>(proposal.recommendedProbeIds);
  for (const predicateId of proposal.recommendedPredicateIds) {
    for (const probeId of predicateById.get(predicateId)?.requiredProbeIds ??
      []) {
      selectedProbeIds.add(probeId);
    }
  }
  for (const [index, probeId] of proposal.patchIntent.probeIds.entries()) {
    const path = `/patchIntent/probeIds/${String(index)}`;
    const disposition = canonicalProbeRecommendationDispositions[probeId];
    if (disposition !== "eligible") {
      diagnostics.push({
        ruleId: "PROHIBITED_CANDIDATE_IN_PATCH_INTENT",
        path,
        fieldClass: "operative",
        candidateId: probeId,
        category: "negative-control",
      });
    }
    if (!selectedProbeIds.has(probeId)) {
      diagnostics.push({
        ruleId: "PATCH_PROBE_OUTSIDE_CLOSURE",
        path,
        fieldClass: "operative",
        candidateId: probeId,
        category: "dependency-closure",
      });
    }
  }
  for (const [
    index,
    predicateId,
  ] of proposal.patchIntent.predicateIds.entries()) {
    const path = `/patchIntent/predicateIds/${String(index)}`;
    const disposition =
      canonicalPredicateRecommendationDispositions[predicateId];
    if (disposition !== "eligible") {
      diagnostics.push({
        ruleId:
          disposition === "advisory-only"
            ? "ADVISORY_CANDIDATE_IN_PATCH_INTENT"
            : "PROHIBITED_CANDIDATE_IN_PATCH_INTENT",
        path,
        fieldClass: "operative",
        candidateId: predicateId,
        category:
          disposition === "advisory-only"
            ? "advisory-only"
            : "negative-control",
      });
    }
    if (!selectedPredicateIds.has(predicateId)) {
      diagnostics.push({
        ruleId: "PATCH_UNSELECTED_PREDICATE",
        path,
        fieldClass: "operative",
        candidateId: predicateId,
        category: "registry-reference",
      });
    }
  }
  const recommendedMappingIds = new Set(recommendationMappingIds);
  for (const [
    index,
    mappingId,
  ] of proposal.patchIntent.codeMappingIds.entries()) {
    if (!recommendedMappingIds.has(mappingId)) {
      diagnostics.push({
        ruleId: "PATCH_UNRECOMMENDED_CODE_MAPPING",
        path: `/patchIntent/codeMappingIds/${String(index)}`,
        fieldClass: "operative",
        mappingId,
        category: "registry-reference",
      });
    }
  }

  for (const field of explanatoryFields(proposal)) {
    diagnostics.push(...scanTextField(field));
  }

  if (diagnostics.length > 0) semanticFailure(diagnostics);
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
      unresolvedMappings.map((mapping) => ({
        ruleId: "UNRESOLVED_CODE_MAPPING" as const,
        path: `/codeMappingRecommendations/${String(proposal.codeMappingRecommendations.findIndex((entry) => entry.codeMappingId === mapping.mappingId))}/codeMappingId`,
        fieldClass: "operative" as const,
        mappingId: mapping.mappingId,
        category: "symbol-resolution" as const,
      })),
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
