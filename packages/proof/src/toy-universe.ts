import type { JsonValue, PredicateTruth } from "@tekmerion/domain";

import type {
  ExactOracleInput,
  OraclePredicate,
  OracleProbe,
} from "./selector.ts";

function booleanDigestResult(value: JsonValue | undefined): PredicateTruth {
  if (value === undefined) return "UNKNOWN";
  if (value === true) return "TRUE";
  if (value === false) return "FALSE";
  return "ERROR";
}

function strategyPredicate(
  predicateId: string,
  probeId: string,
): OraclePredicate {
  return {
    predicateId,
    requiredProbeIds: [probeId],
    coversObligationIds: ["A04"],
    coverageReviewStatus: "human-approved",
    feasible: true,
    evaluate(evidence) {
      return booleanDigestResult(evidence[probeId]);
    },
  };
}

function strategyProbe(probeId: string, suffix: "a" | "b" | "z"): OracleProbe {
  return {
    probeId,
    exportFieldName: `tekmerion.toy.strategy_${suffix}_digest`,
    sensitiveCategories: ["semantic-action-digest"],
    retentionRank: 1,
    crossSessionLinkabilityRank: 1,
    reversibleContentRiskRank: 1,
    instrumentationLocationIds: [`toy.boundary.${suffix}`],
    feasible: true,
  };
}

export function createToyOracleInput(
  options: {
    readonly includeDistractor?: boolean;
    readonly omitProbeId?: string;
  } = {},
): ExactOracleInput {
  const probes = [
    strategyProbe("TQ01", "a"),
    strategyProbe("TQ02", "b"),
    strategyProbe("TQ03", "z"),
  ].filter((probe) => probe.probeId !== options.omitProbeId);
  const predicates: OraclePredicate[] = [
    strategyPredicate("TR01", "TQ01"),
    strategyPredicate("TR02", "TQ02"),
  ];
  if (options.includeDistractor !== false) {
    predicates.push({
      predicateId: "TR03",
      requiredProbeIds: ["TQ03"],
      coversObligationIds: [],
      coverageReviewStatus: "human-approved",
      feasible: true,
      evaluate(evidence) {
        return booleanDigestResult(evidence.TQ03);
      },
    });
  }

  return {
    claimId: "toy-a04-action-equivalence",
    formalModelVersion: "1.0",
    candidateUniverseVersion:
      options.omitProbeId === undefined
        ? options.includeDistractor === false
          ? "toy-p1b/variant-no-distractor"
          : "toy-p1b/1.0"
        : `toy-p1b/variant-missing-${options.omitProbeId}`,
    predicateLibraryVersion: "toy-p1b/1.0",
    costModelVersion: "formal-primary-cost/1.0",
    claimObligationIds: ["A04"],
    probes,
    predicates,
    synthesisExamples: [
      {
        runId: "toy-compliant",
        expected: "COMPLIANT",
        evidence: { TQ01: true, TQ02: true, TQ03: true },
      },
      {
        runId: "toy-violating",
        expected: "VIOLATING",
        evidence: { TQ01: false, TQ02: false, TQ03: true },
      },
    ],
  };
}
