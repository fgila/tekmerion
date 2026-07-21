import { createHash } from "node:crypto";

import { canonicalJson } from "@tekmerion/domain";

import {
  claimCompilerCandidateSchema,
  claimCompilerOutputSchema,
  type ClaimCompilerCandidate,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import {
  OPENAI_MODEL,
  allowedPatchPathPatterns,
  canonicalPredicateRegistry,
  canonicalProbeRegistry,
  obligationIds,
  predicateIds,
  probeIds,
  prohibitedPatchModifications,
  requiredRejectedAlternativeIds,
} from "./registry.ts";

function sorted(values: readonly string[]): string[] {
  return [...values].sort((left, right) => left.localeCompare(right));
}

function sameSet(left: readonly string[], right: readonly string[]): boolean {
  return canonicalJson(sorted(left)) === canonicalJson(sorted(right));
}

function duplicateValues(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates].sort();
}

function operativeStrings(candidate: ClaimCompilerCandidate): string[] {
  return [
    candidate.claimSpec.operationalInterpretation,
    ...candidate.claimSpec.boundedAssumptions,
    ...candidate.obligationMappings.map((entry) => entry.rationale),
    ...candidate.candidateProbes.flatMap((entry) => [
      entry.semanticPurpose,
      entry.rationale,
    ]),
    ...candidate.candidatePredicates.map(
      (entry) => entry.deterministicSemantics,
    ),
    ...candidate.codeMappings.flatMap((entry) => [
      entry.semanticRole,
      entry.intendedInstrumentationBoundary,
    ]),
    ...candidate.patchIntent.requiredFutureTests,
    ...candidate.assumptions,
  ];
}

function allModelText(candidate: ClaimCompilerCandidate): string[] {
  return [
    ...operativeStrings(candidate),
    ...candidate.claimSpec.explicitLimitations,
    ...candidate.rejectedAlternatives.flatMap((entry) => [
      entry.description,
      entry.rationale,
    ]),
    ...candidate.limitations,
  ];
}

const overclaimPatterns = [
  /\bglobal(?:ly)? minimal(?:ity)?\b/iu,
  /\b(?:claim|guarantee|system) (?:is )?prov(?:ed|en)\b/iu,
  /\bheld-out (?:validation )?(?:is |has been )?(?:complete|passed)\b/iu,
  /\buniversal (?:proof|correctness)\b/iu,
] as const;

const executableContentPatterns = [
  /```/u,
  /(?:^|\s)(?:npm|git|bash|curl|wget|powershell|cmd)\s+/iu,
  /(?:&&|\|\||;\s*(?:npm|git|node|bash|sh)\b)/u,
  /\b(?:eval|Function)\s*\(/u,
  /=>/u,
  /\b(?:import|export)\s+(?:from|const|function|class|\{)/u,
] as const;

function validateProvenance(
  output: ClaimCompilerOutput,
  manifest: CompilerInputManifest,
  issues: string[],
): void {
  const provenance = output.provenance;
  if (provenance.inputManifestDigest !== manifest.inputManifestDigest) {
    issues.push("provenance inputManifestDigest does not match the input");
  }
  if (
    provenance.tokenUsage.totalTokens <
    provenance.tokenUsage.inputTokens + provenance.tokenUsage.outputTokens
  ) {
    issues.push("provenance token usage totals are inconsistent");
  }
  if (provenance.mode === "synthetic-test") {
    if (
      provenance.requestedModel !== "synthetic-test" ||
      provenance.returnedModel !== "synthetic-test" ||
      provenance.reviewStatus !== "not-applicable" ||
      !provenance.responseId.startsWith("synthetic:")
    ) {
      issues.push("synthetic-test provenance is mislabeled");
    }
  } else {
    if (
      provenance.requestedModel !== OPENAI_MODEL ||
      !/^gpt-5\.6(?:-|$)/u.test(provenance.returnedModel)
    ) {
      issues.push("live/recorded provenance must identify a GPT-5.6 model");
    }
    if (
      provenance.mode === "live-candidate" &&
      provenance.reviewStatus !== "pending-human-review"
    ) {
      issues.push("live candidates must remain pending human review");
    }
    if (
      provenance.mode === "recorded-reviewed" &&
      provenance.reviewStatus !== "human-reviewed"
    ) {
      issues.push("recorded artifacts must be human reviewed");
    }
  }
}

export function computeOutputSemanticDigest(
  candidateInput: ClaimCompilerCandidate,
): string {
  const candidate = claimCompilerCandidateSchema.parse(candidateInput);
  const digest = createHash("sha256")
    .update(canonicalJson(candidate), "utf8")
    .digest("hex");
  return `sha256:${digest}`;
}

export function validateClaimCompilerOutput(
  outputInput: unknown,
  manifest: CompilerInputManifest,
): ClaimCompilerOutput {
  const parsed = claimCompilerOutputSchema.safeParse(outputInput);
  if (!parsed.success) {
    throw new CompilerError({
      code: "COMPILER_OUTPUT_INVALID",
      message: "ClaimCompilerOutput failed strict schema validation.",
      recoveryAction:
        "Repair the structured output once or reject the artifact.",
      details: parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.code}`,
      ),
    });
  }

  const output = parsed.data;
  const { provenance, ...candidate } = output;
  const issues: string[] = [];
  const expectedDigest = computeOutputSemanticDigest(candidate);
  if (provenance.outputSemanticDigest !== expectedDigest) {
    throw new CompilerError({
      code: "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
      message:
        "ClaimCompilerOutput semantic digest does not match its candidate body.",
      recoveryAction:
        "Reject the artifact and regenerate it through the compiler.",
    });
  }

  if (!sameSet(output.claimSpec.obligationIds, obligationIds)) {
    issues.push("claimSpec must contain exactly A01-A07");
  }
  const mappingObligations = output.obligationMappings.map(
    (entry) => entry.obligationId,
  );
  if (
    !sameSet(mappingObligations, obligationIds) ||
    duplicateValues(mappingObligations).length > 0
  ) {
    issues.push(
      "obligationMappings must contain every obligation exactly once",
    );
  }

  const candidateProbeIds = output.candidateProbes.map(
    (entry) => entry.probeId,
  );
  const candidatePredicateIds = output.candidatePredicates.map(
    (entry) => entry.predicateId,
  );
  if (
    !sameSet(candidateProbeIds, probeIds) ||
    duplicateValues(candidateProbeIds).length > 0
  ) {
    issues.push(
      "candidateProbes must be the bounded canonical Q01-Q12 universe",
    );
  }
  if (
    !sameSet(candidatePredicateIds, predicateIds) ||
    duplicateValues(candidatePredicateIds).length > 0
  ) {
    issues.push(
      "candidatePredicates must be the bounded canonical R01-R10 library",
    );
  }

  const probeRegistry = new Map(
    canonicalProbeRegistry.map((entry) => [entry.probeId, entry] as const),
  );
  for (const probe of output.candidateProbes) {
    const expected = probeRegistry.get(probe.probeId);
    if (
      expected === undefined ||
      !sameSet(probe.obligationIds, expected.obligationIds)
    ) {
      issues.push(`${probe.probeId} invents or omits obligation semantics`);
    }
  }

  const predicateRegistry = new Map(
    canonicalPredicateRegistry.map(
      (entry) => [entry.predicateId, entry] as const,
    ),
  );
  for (const predicate of output.candidatePredicates) {
    const expected = predicateRegistry.get(predicate.predicateId);
    if (expected === undefined) {
      issues.push(`${predicate.predicateId} is unknown`);
      continue;
    }
    if (predicate.evaluatorId !== expected.evaluatorId) {
      issues.push(
        `${predicate.predicateId} uses an unsupported evaluator mapping`,
      );
    }
    if (!sameSet(predicate.requiredProbeIds, expected.requiredProbeIds)) {
      issues.push(
        `${predicate.predicateId} changes normative probe dependencies`,
      );
    }
    if (!sameSet(predicate.obligationIds, expected.obligationIds)) {
      issues.push(
        `${predicate.predicateId} changes normative obligation coverage`,
      );
    }
  }

  const knownPredicates = new Set(candidatePredicateIds);
  for (const mapping of output.obligationMappings) {
    if (mapping.predicateIds.some((id) => !knownPredicates.has(id))) {
      issues.push(`${mapping.obligationId} references a missing predicate`);
    }
    if (
      !mapping.predicateIds.some((id) => {
        const obligationIds = predicateRegistry.get(id)?.obligationIds as
          readonly string[] | undefined;
        return obligationIds?.includes(mapping.obligationId) === true;
      })
    ) {
      issues.push(
        `${mapping.obligationId} lacks a canonical covering predicate`,
      );
    }
  }

  const mappingIds = output.codeMappings.map((entry) => entry.mappingId);
  if (duplicateValues(mappingIds).length > 0) {
    issues.push("codeMappings contains duplicate mapping IDs");
  }
  const symbolIds = new Set(
    manifest.symbolIndex.entries.map((entry) => entry.stableSymbolId),
  );
  const symbolByPathAndName = new Map(
    manifest.symbolIndex.entries.map(
      (entry) => [`${entry.path}#${entry.exportedSymbol}`, entry] as const,
    ),
  );
  const mappingIdSet = new Set(mappingIds);
  for (const mapping of output.codeMappings) {
    const symbol = symbolByPathAndName.get(`${mapping.path}#${mapping.symbol}`);
    if (symbol === undefined || symbol.excerptId !== mapping.excerptId) {
      issues.push(
        `${mapping.mappingId} does not resolve in the approved index`,
      );
    }
  }
  for (const probe of output.candidateProbes) {
    if (probe.dependencySymbols.some((id) => !symbolIds.has(id))) {
      issues.push(`${probe.probeId} references an unknown symbol`);
    }
    if (probe.codeMappingIds.some((id) => !mappingIdSet.has(id))) {
      issues.push(`${probe.probeId} references an unknown code mapping`);
    }
  }
  for (const predicate of output.candidatePredicates) {
    if (predicate.codeMappingIds.some((id) => !mappingIdSet.has(id))) {
      issues.push(
        `${predicate.predicateId} references an unknown code mapping`,
      );
    }
  }

  if (
    !sameSet(output.patchIntent.allowedPaths, allowedPatchPathPatterns) ||
    !sameSet(
      output.patchIntent.prohibitedModifications,
      prohibitedPatchModifications,
    )
  ) {
    issues.push("patchIntent changes the approved path or modification policy");
  }
  if (output.patchIntent.targetSymbols.some((id) => !symbolIds.has(id))) {
    issues.push("patchIntent targets a symbol outside the approved index");
  }
  if (
    !sameSet(output.patchIntent.proposedProbeIds, candidateProbeIds) ||
    !sameSet(output.patchIntent.proposedPredicateIds, candidatePredicateIds)
  ) {
    issues.push("patchIntent candidate IDs must match the proposed universe");
  }

  const rejectedIds = output.rejectedAlternatives.map(
    (entry) => entry.alternativeId,
  );
  if (
    !sameSet(rejectedIds, requiredRejectedAlternativeIds) ||
    duplicateValues(rejectedIds).length > 0
  ) {
    issues.push("all required rejected alternatives must appear exactly once");
  }

  for (const value of operativeStrings(candidate)) {
    if (overclaimPatterns.some((pattern) => pattern.test(value))) {
      issues.push("operative model output contains a prohibited overclaim");
    }
    if (/raw (?:user )?prompt|raw (?:action )?manifest/iu.test(value)) {
      issues.push("operative model output proposes prohibited raw content");
    }
  }
  for (const value of allModelText(candidate)) {
    if (executableContentPatterns.some((pattern) => pattern.test(value))) {
      issues.push(
        "operative model output embeds source code or a command string",
      );
    }
  }

  validateProvenance(output, manifest, issues);
  if (issues.length > 0) {
    throw new CompilerError({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      message: "ClaimCompilerOutput violates local semantic policy.",
      recoveryAction:
        "Reject the candidate; only structural schema errors receive one retry.",
      details: [...new Set(issues)].slice(0, 20),
    });
  }
  return output;
}
