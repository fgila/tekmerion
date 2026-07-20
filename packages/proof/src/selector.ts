import { createHash } from "node:crypto";

import {
  canonicalJson,
  claimSurfaceEvaluationSchema,
  predicateTruthSchema,
  primaryCostVectorSchema,
  proofSurfaceSchema,
  selectionCertificateSchema,
  tieBreakKeySchema,
  type ClaimSurfaceEvaluation,
  type JsonValue,
  type PredicateTruth,
  type PrimaryCostVector,
  type ProofSurface,
  type SelectionCertificate,
  type TieBreakKey,
} from "@tekmerion/domain";

import { aggregateVerdict } from "./verdict.ts";

type Rank = 0 | 1 | 2 | 3;

export interface OracleProbe {
  readonly probeId: string;
  readonly exportFieldName: string;
  readonly sensitiveCategories: readonly string[];
  readonly retentionRank: Rank;
  readonly crossSessionLinkabilityRank: Rank;
  readonly reversibleContentRiskRank: Rank;
  readonly instrumentationLocationIds: readonly string[];
  readonly feasible: boolean;
}

export interface OraclePredicate {
  readonly predicateId: string;
  readonly requiredProbeIds: readonly string[];
  readonly coversObligationIds: readonly string[];
  readonly coverageReviewStatus: "human-approved" | "proposed" | "rejected";
  readonly feasible: boolean;
  evaluate(evidence: Readonly<Record<string, JsonValue>>): PredicateTruth;
}

export interface OracleSynthesisExample {
  readonly runId: string;
  readonly expected: "COMPLIANT" | "VIOLATING";
  readonly evidence: Readonly<Record<string, JsonValue>>;
}

export interface ExactOracleInput {
  readonly claimId: string;
  readonly formalModelVersion: string;
  readonly candidateUniverseVersion: string;
  readonly predicateLibraryVersion: string;
  readonly costModelVersion: string;
  readonly claimObligationIds: readonly string[];
  readonly probes: readonly OracleProbe[];
  readonly predicates: readonly OraclePredicate[];
  readonly synthesisExamples: readonly OracleSynthesisExample[];
}

export interface ExactOracleResult {
  readonly representative: ProofSurface;
  readonly optimalClass: readonly ProofSurface[];
  readonly dependencyClosure: readonly string[];
  readonly primaryCost: PrimaryCostVector;
  readonly tieBreakKey: TieBreakKey;
  readonly selectionCertificate: SelectionCertificate;
}

export interface ClaimSurfaceEvaluationInput {
  readonly claimObligationIds: readonly string[];
  readonly probes: readonly OracleProbe[];
  readonly predicates: readonly OraclePredicate[];
  readonly selectedPredicateIds: readonly string[];
  readonly selectedProbeIds: readonly string[];
  readonly predicateResults: Readonly<Record<string, PredicateTruth>>;
}

interface CandidateSurface {
  readonly surfaceId: string;
  readonly probeIds: readonly string[];
  readonly predicateIds: readonly string[];
  readonly primaryCost: PrimaryCostVector;
  readonly tieBreakKey: TieBreakKey;
}

const rejectionNames = [
  "UNRESOLVED_DEPENDENCY",
  "HARD_CONSTRAINT",
  "COVERAGE_INCOMPLETE",
  "SYNTHESIS_INSUFFICIENT",
] as const;

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function sortedUnique(values: readonly string[]): string[] {
  return [...new Set(values)].sort(compareText);
}

function digest(value: unknown): string {
  return createHash("sha256")
    .update(canonicalJson(value), "utf8")
    .digest("hex");
}

function assertUnique(values: readonly string[], code: string): void {
  if (new Set(values).size !== values.length) throw new Error(code);
}

function costTuple(cost: PrimaryCostVector): readonly number[] {
  return [
    cost.sensitiveCategoryCount,
    cost.retentionRank,
    cost.crossSessionLinkabilityRank,
    cost.reversibleContentRiskRank,
    cost.totalSerializedEvidenceBytesOnSynthesis,
    cost.instrumentationLocationCount,
    cost.selectedProbeCount,
    cost.selectedPredicateCount,
  ];
}

export function comparePrimaryCost(
  left: PrimaryCostVector,
  right: PrimaryCostVector,
): number {
  const leftTuple = costTuple(left);
  const rightTuple = costTuple(right);
  for (let index = 0; index < leftTuple.length; index += 1) {
    const difference = leftTuple[index]! - rightTuple[index]!;
    if (difference !== 0) return difference;
  }
  return 0;
}

function compareTextArrays(
  left: readonly string[],
  right: readonly string[],
): number {
  const commonLength = Math.min(left.length, right.length);
  for (let index = 0; index < commonLength; index += 1) {
    const order = compareText(left[index]!, right[index]!);
    if (order !== 0) return order;
  }
  return left.length - right.length;
}

export function compareTieBreakKey(
  left: TieBreakKey,
  right: TieBreakKey,
): number {
  const predicateOrder = compareTextArrays(
    left.sortedPredicateIds,
    right.sortedPredicateIds,
  );
  if (predicateOrder !== 0) return predicateOrder;
  const probeOrder = compareTextArrays(
    left.sortedProbeIds,
    right.sortedProbeIds,
  );
  return probeOrder === 0
    ? compareText(left.canonicalSurfaceDigest, right.canonicalSurfaceDigest)
    : probeOrder;
}

function dependencyClosure(
  predicates: readonly OraclePredicate[],
  probesById: ReadonlyMap<string, OracleProbe>,
): readonly string[] | undefined {
  const ids = sortedUnique(
    predicates.flatMap((predicate) => [...predicate.requiredProbeIds]),
  );
  return ids.every((id) => probesById.has(id)) ? ids : undefined;
}

export function evaluateClaimSurface(
  input: ClaimSurfaceEvaluationInput,
): ClaimSurfaceEvaluation {
  const claimObligationIds = sortedUnique(input.claimObligationIds);
  const selectedPredicateIds = sortedUnique(input.selectedPredicateIds);
  const selectedProbeIds = sortedUnique(input.selectedProbeIds);
  const predicatesById = new Map(
    input.predicates.map((predicate) => [predicate.predicateId, predicate]),
  );
  const probesById = new Map(
    input.probes.map((probe) => [probe.probeId, probe]),
  );
  const selectedPredicates = selectedPredicateIds.flatMap((predicateId) => {
    const predicate = predicatesById.get(predicateId);
    return predicate === undefined ? [] : [predicate];
  });
  const selectedDefinitionsExist =
    selectedPredicates.length === selectedPredicateIds.length &&
    selectedProbeIds.every((probeId) => probesById.has(probeId));
  const closure = selectedDefinitionsExist
    ? dependencyClosure(selectedPredicates, probesById)
    : undefined;
  const closureMatches =
    closure !== undefined &&
    canonicalJson(closure) === canonicalJson(selectedProbeIds);
  const selectedDefinitionsApproved = selectedPredicates.every(
    (predicate) =>
      predicate.feasible && predicate.coverageReviewStatus === "human-approved",
  );
  const coveredObligationIds = sortedUnique(
    selectedPredicates
      .filter(
        (predicate) =>
          predicate.feasible &&
          predicate.coverageReviewStatus === "human-approved",
      )
      .flatMap((predicate) => [...predicate.coversObligationIds]),
  );
  const uncoveredObligationIds = claimObligationIds.filter(
    (obligationId) => !coveredObligationIds.includes(obligationId),
  );

  let verdict: ClaimSurfaceEvaluation["verdict"];
  let reasonCode: ClaimSurfaceEvaluation["reasonCode"];
  if (
    claimObligationIds.length === 0 &&
    selectedPredicateIds.length === 0 &&
    selectedProbeIds.length === 0
  ) {
    verdict = aggregateVerdict([]);
    reasonCode = "EMPTY_CLAIM";
  } else if (
    !selectedDefinitionsExist ||
    !selectedDefinitionsApproved ||
    !closureMatches ||
    claimObligationIds.length === 0
  ) {
    verdict = "UNKNOWN";
    reasonCode = "SURFACE_INVALID";
  } else if (uncoveredObligationIds.length > 0) {
    verdict = "UNKNOWN";
    reasonCode = "COVERAGE_INCOMPLETE";
  } else if (
    selectedPredicateIds.some(
      (predicateId) => input.predicateResults[predicateId] === undefined,
    )
  ) {
    verdict = "UNKNOWN";
    reasonCode = "PREDICATE_RESULT_MISSING";
  } else {
    verdict = aggregateVerdict(
      selectedPredicateIds.map(
        (predicateId) => input.predicateResults[predicateId]!,
      ),
    );
    reasonCode = "PREDICATE_RESULTS_AGGREGATED";
  }

  return claimSurfaceEvaluationSchema.parse({
    schemaVersion: "tekmerion.claim-surface-evaluation/1.0",
    claimObligationIds,
    selectedPredicateIds,
    selectedProbeIds,
    uncoveredObligationIds,
    verdict,
    reasonCode,
  });
}

function coversClaim(
  predicates: readonly OraclePredicate[],
  obligations: readonly string[],
): boolean {
  const covered = new Set(
    predicates.flatMap((predicate) => [...predicate.coversObligationIds]),
  );
  return obligations.every((obligation) => covered.has(obligation));
}

function declaredEvidence(
  predicate: OraclePredicate,
  evidence: Readonly<Record<string, JsonValue>>,
): Readonly<Record<string, JsonValue>> {
  return Object.fromEntries(
    predicate.requiredProbeIds.flatMap((probeId) =>
      probeId in evidence ? [[probeId, evidence[probeId]!] as const] : [],
    ),
  );
}

function safelyEvaluatePredicate(
  predicate: OraclePredicate,
  evidence: Readonly<Record<string, JsonValue>>,
): PredicateTruth {
  try {
    return predicateTruthSchema.parse(
      predicate.evaluate(declaredEvidence(predicate, evidence)),
    );
  } catch {
    return "ERROR";
  }
}

function synthesisIsSufficient(
  predicates: readonly OraclePredicate[],
  examples: readonly OracleSynthesisExample[],
): boolean {
  return examples.every((example) => {
    const verdict = aggregateVerdict(
      predicates.map((predicate) =>
        safelyEvaluatePredicate(predicate, example.evidence),
      ),
    );
    return example.expected === "COMPLIANT"
      ? verdict === "PASS"
      : verdict === "FAIL";
  });
}

function exactSerializedEvidenceBytes(
  probeIds: readonly string[],
  probesById: ReadonlyMap<string, OracleProbe>,
  examples: readonly OracleSynthesisExample[],
): number {
  return examples.reduce((total, example) => {
    const filtered = Object.fromEntries(
      probeIds.map((probeId) => {
        const probe = probesById.get(probeId);
        if (probe === undefined) throw new Error("ORACLE_DEPENDENCY_MISSING");
        if (!(probeId in example.evidence)) {
          throw new Error("ORACLE_SYNTHESIS_EVIDENCE_MISSING");
        }
        return [probe.exportFieldName, example.evidence[probeId]!] as const;
      }),
    );
    const record = canonicalJson({
      schemaVersion: "tekmerion.toy-filtered-evidence/1.0",
      evidence: filtered,
    });
    return total + Buffer.byteLength(`${record}\n`, "utf8");
  }, 0);
}

function measureCost(
  probeIds: readonly string[],
  predicateIds: readonly string[],
  probesById: ReadonlyMap<string, OracleProbe>,
  examples: readonly OracleSynthesisExample[],
): PrimaryCostVector {
  const probes = probeIds.map((id) => probesById.get(id)!);
  return primaryCostVectorSchema.parse({
    sensitiveCategoryCount: new Set(
      probes.flatMap((probe) => [...probe.sensitiveCategories]),
    ).size,
    retentionRank: Math.max(0, ...probes.map((probe) => probe.retentionRank)),
    crossSessionLinkabilityRank: Math.max(
      0,
      ...probes.map((probe) => probe.crossSessionLinkabilityRank),
    ),
    reversibleContentRiskRank: Math.max(
      0,
      ...probes.map((probe) => probe.reversibleContentRiskRank),
    ),
    totalSerializedEvidenceBytesOnSynthesis: exactSerializedEvidenceBytes(
      probeIds,
      probesById,
      examples,
    ),
    instrumentationLocationCount: new Set(
      probes.flatMap((probe) => [...probe.instrumentationLocationIds]),
    ).size,
    selectedProbeCount: probeIds.length,
    selectedPredicateCount: predicateIds.length,
  });
}

function candidateSurface(input: {
  readonly metadata: ExactOracleInput;
  readonly probeIds: readonly string[];
  readonly predicateIds: readonly string[];
  readonly primaryCost: PrimaryCostVector;
  readonly synthesisDigest: string;
}): CandidateSurface {
  const canonicalSurfaceDigest = digest({
    schemaVersion: "1.1",
    claimId: input.metadata.claimId,
    formalModelVersion: input.metadata.formalModelVersion,
    candidateUniverseVersion: input.metadata.candidateUniverseVersion,
    predicateLibraryVersion: input.metadata.predicateLibraryVersion,
    costModelVersion: input.metadata.costModelVersion,
    probeIds: input.probeIds,
    predicateIds: input.predicateIds,
    synthesisDigest: input.synthesisDigest,
    selectionAlgorithm: "exact-predicate-oracle-v1",
  });
  const tieBreakKey = tieBreakKeySchema.parse({
    sortedPredicateIds: input.predicateIds,
    sortedProbeIds: input.probeIds,
    canonicalSurfaceDigest,
  });
  return {
    surfaceId: `surface-${canonicalSurfaceDigest.slice(0, 16)}`,
    probeIds: input.probeIds,
    predicateIds: input.predicateIds,
    primaryCost: input.primaryCost,
    tieBreakKey,
  };
}

function materializeSurface(
  candidate: CandidateSurface,
  input: ExactOracleInput,
  synthesisDigest: string,
  optimalClassSurfaceIds: readonly string[],
): ProofSurface {
  return proofSurfaceSchema.parse({
    schemaVersion: "1.1",
    surfaceId: candidate.surfaceId,
    claimId: input.claimId,
    formalModelVersion: input.formalModelVersion,
    candidateUniverseVersion: input.candidateUniverseVersion,
    predicateLibraryVersion: input.predicateLibraryVersion,
    costModelVersion: input.costModelVersion,
    probeIds: candidate.probeIds,
    predicateIds: candidate.predicateIds,
    primaryCost: candidate.primaryCost,
    tieBreakKey: candidate.tieBreakKey,
    optimalClassSurfaceIds,
    synthesisDigest,
    selectionAlgorithm: "exact-predicate-oracle-v1",
  });
}

export function exactSelect(input: ExactOracleInput): ExactOracleResult {
  const probes = [...input.probes].sort((left, right) =>
    compareText(left.probeId, right.probeId),
  );
  const predicates = [...input.predicates].sort((left, right) =>
    compareText(left.predicateId, right.predicateId),
  );
  const examples = [...input.synthesisExamples].sort((left, right) =>
    compareText(left.runId, right.runId),
  );
  if (probes.length > 12 || predicates.length > 12) {
    throw new Error("ORACLE_UNIVERSE_BOUND_EXCEEDED");
  }
  assertUnique(
    probes.map((probe) => probe.probeId),
    "ORACLE_DUPLICATE_PROBE_ID",
  );
  assertUnique(
    probes.map((probe) => probe.exportFieldName),
    "ORACLE_DUPLICATE_EXPORT_FIELD",
  );
  assertUnique(
    predicates.map((predicate) => predicate.predicateId),
    "ORACLE_DUPLICATE_PREDICATE_ID",
  );
  assertUnique(
    examples.map((example) => example.runId),
    "ORACLE_DUPLICATE_SYNTHESIS_RUN_ID",
  );
  canonicalJson(examples.map((example) => example.evidence));

  const probesById = new Map(probes.map((probe) => [probe.probeId, probe]));
  const synthesisDigest = digest(
    examples.map((example) => ({
      runId: example.runId,
      expected: example.expected,
      evidence: example.evidence,
    })),
  );
  const rejectedByReason = Object.fromEntries(
    rejectionNames.map((name) => [name, 0]),
  ) as Record<(typeof rejectionNames)[number], number>;
  const sufficient: CandidateSurface[] = [];
  const subsetCount = 2 ** predicates.length;

  for (let mask = 0; mask < subsetCount; mask += 1) {
    const selectedPredicates = predicates.filter(
      (_predicate, index) => (mask & (1 << index)) !== 0,
    );
    const probeIds = dependencyClosure(selectedPredicates, probesById);
    if (probeIds === undefined) {
      rejectedByReason.UNRESOLVED_DEPENDENCY += 1;
      continue;
    }
    const selectedProbes = probeIds.map((id) => probesById.get(id)!);
    if (
      selectedPredicates.some(
        (predicate) =>
          !predicate.feasible ||
          predicate.coverageReviewStatus !== "human-approved",
      ) ||
      selectedProbes.some((probe) => !probe.feasible)
    ) {
      rejectedByReason.HARD_CONSTRAINT += 1;
      continue;
    }
    if (!coversClaim(selectedPredicates, input.claimObligationIds)) {
      rejectedByReason.COVERAGE_INCOMPLETE += 1;
      continue;
    }
    if (
      examples.some((example) =>
        probeIds.some((probeId) => !(probeId in example.evidence)),
      )
    ) {
      rejectedByReason.SYNTHESIS_INSUFFICIENT += 1;
      continue;
    }
    if (!synthesisIsSufficient(selectedPredicates, examples)) {
      rejectedByReason.SYNTHESIS_INSUFFICIENT += 1;
      continue;
    }

    const predicateIds = selectedPredicates.map(
      (predicate) => predicate.predicateId,
    );
    const primaryCost = measureCost(
      probeIds,
      predicateIds,
      probesById,
      examples,
    );
    sufficient.push(
      candidateSurface({
        metadata: input,
        probeIds,
        predicateIds,
        primaryCost,
        synthesisDigest,
      }),
    );
  }

  if (sufficient.length === 0) {
    throw new Error("NO_SUFFICIENT_SURFACE_FOUND");
  }
  sufficient.sort((left, right) => {
    const cost = comparePrimaryCost(left.primaryCost, right.primaryCost);
    return cost === 0
      ? compareTieBreakKey(left.tieBreakKey, right.tieBreakKey)
      : cost;
  });
  const optimalCost = sufficient[0]!.primaryCost;
  const optimalCandidates = sufficient
    .filter(
      (surface) => comparePrimaryCost(surface.primaryCost, optimalCost) === 0,
    )
    .sort((left, right) =>
      compareTieBreakKey(left.tieBreakKey, right.tieBreakKey),
    );
  const optimalClassSurfaceIds = optimalCandidates.map(
    (surface) => surface.surfaceId,
  );
  const optimalClass = optimalCandidates.map((surface) =>
    materializeSurface(surface, input, synthesisDigest, optimalClassSurfaceIds),
  );
  const representative = optimalClass[0]!;
  const oracleSemanticDigest = digest({
    consideredPredicateSubsets: subsetCount,
    rejectedByReason,
    sufficientSurfaceCount: sufficient.length,
    optimalPrimaryCost: optimalCost,
    optimalClass,
    representativeSurfaceId: representative.surfaceId,
  });
  const selectionCertificate = selectionCertificateSchema.parse({
    schemaVersion: "1.0",
    formalModelVersion: input.formalModelVersion,
    consideredPredicateSubsets: subsetCount,
    rejectedByReason,
    sufficientSurfaceCount: sufficient.length,
    optimalPrimaryCost: optimalCost,
    optimalClass,
    representativeSurfaceId: representative.surfaceId,
    oracleSemanticDigest,
    oracleOptimizedAgreement: false,
    noLowerCostSurfaceFound: true,
    limitations: [
      "Toy-universe validation only; no canonical or experimental minimality claim.",
      "No optimized selector is implemented; oracleOptimizedAgreement=false means not evaluated.",
    ],
  });

  return {
    representative,
    optimalClass,
    dependencyClosure: representative.probeIds,
    primaryCost: representative.primaryCost,
    tieBreakKey: representative.tieBreakKey,
    selectionCertificate,
  };
}
