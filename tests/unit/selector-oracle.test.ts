import { canonicalJson } from "@tekmerion/domain";
import {
  createToyOracleInput,
  evaluateClaimSurface,
  exactSelect,
  type OraclePredicate,
  type OracleProbe,
} from "@tekmerion/proof";

describe("exact predicate-subset oracle", () => {
  test("enumerates every subset and derives exact dependency closure", () => {
    const result = exactSelect(createToyOracleInput());
    expect(result.selectionCertificate.consideredPredicateSubsets).toBe(8);
    expect(result.optimalClass).toHaveLength(2);
    expect(result.dependencyClosure).toEqual(
      result.representative.predicateIds[0] === "TR01" ? ["TQ01"] : ["TQ02"],
    );
    expect(result.representative.probeIds).toEqual(result.dependencyClosure);
    expect(result.representative.probeIds).toHaveLength(1);
    expect(result.primaryCost).toEqual(result.representative.primaryCost);
    expect(Object.keys(result.primaryCost)).toEqual([
      "sensitiveCategoryCount",
      "retentionRank",
      "crossSessionLinkabilityRank",
      "reversibleContentRiskRank",
      "totalSerializedEvidenceBytesOnSynthesis",
      "instrumentationLocationCount",
      "selectedProbeCount",
      "selectedPredicateCount",
    ]);
    expect(
      result.primaryCost.totalSerializedEvidenceBytesOnSynthesis,
    ).toBeGreaterThan(0);
  });

  test("gates empty and distractor surfaces at the claim layer", () => {
    const input = createToyOracleInput();

    const nonEmptyClaimWithEmptySurface = evaluateClaimSurface({
      claimObligationIds: ["A04"],
      probes: input.probes,
      predicates: input.predicates,
      selectedPredicateIds: [],
      selectedProbeIds: [],
      predicateResults: {},
    });
    expect(nonEmptyClaimWithEmptySurface).toMatchObject({
      verdict: "UNKNOWN",
      reasonCode: "COVERAGE_INCOMPLETE",
      uncoveredObligationIds: ["A04"],
    });

    const explicitlyEmptyClaim = evaluateClaimSurface({
      claimObligationIds: [],
      probes: input.probes,
      predicates: input.predicates,
      selectedPredicateIds: [],
      selectedProbeIds: [],
      predicateResults: {},
    });
    expect(explicitlyEmptyClaim).toMatchObject({
      verdict: "PASS",
      reasonCode: "EMPTY_CLAIM",
      uncoveredObligationIds: [],
    });

    const distractorOnly = evaluateClaimSurface({
      claimObligationIds: ["A04"],
      probes: input.probes,
      predicates: input.predicates,
      selectedPredicateIds: ["TR03"],
      selectedProbeIds: ["TQ03"],
      predicateResults: { TR03: "TRUE" },
    });
    expect(distractorOnly).toMatchObject({
      verdict: "UNKNOWN",
      reasonCode: "COVERAGE_INCOMPLETE",
      uncoveredObligationIds: ["A04"],
    });
  });

  test("is invariant to probe, predicate, and synthesis presentation order", () => {
    const input = createToyOracleInput();
    const expected = exactSelect(input);
    const actual = exactSelect({
      ...input,
      probes: [...input.probes].reverse(),
      predicates: [...input.predicates].reverse(),
      synthesisExamples: [...input.synthesisExamples].reverse(),
    });
    expect(canonicalJson(actual)).toBe(canonicalJson(expected));
  });

  test("a distractor changes subset count but not the complete optimal class", () => {
    const withDistractor = exactSelect(createToyOracleInput());
    const withoutDistractor = exactSelect(
      createToyOracleInput({ includeDistractor: false }),
    );
    expect(withDistractor.selectionCertificate.consideredPredicateSubsets).toBe(
      8,
    );
    expect(
      withoutDistractor.selectionCertificate.consideredPredicateSubsets,
    ).toBe(4);
    const semanticStrategies = (result: typeof withDistractor) =>
      result.optimalClass.map((surface) => ({
        probeIds: surface.probeIds,
        predicateIds: surface.predicateIds,
        primaryCost: surface.primaryCost,
      }));
    expect(canonicalJson(semanticStrategies(withDistractor))).toBe(
      canonicalJson(semanticStrategies(withoutDistractor)),
    );
    expect(withDistractor.representative.predicateIds).toEqual(
      withoutDistractor.representative.predicateIds,
    );
  });

  test("invalidates only surfaces whose required dependency is absent", () => {
    const result = exactSelect(createToyOracleInput({ omitProbeId: "TQ01" }));
    expect(
      result.selectionCertificate.rejectedByReason.UNRESOLVED_DEPENDENCY,
    ).toBeGreaterThan(0);
    expect(result.optimalClass).toHaveLength(1);
    expect(result.representative.probeIds).toEqual(["TQ02"]);
    expect(result.representative.predicateIds).toEqual(["TR02"]);
  });

  test("prevents predicates from reading undeclared probe evidence", () => {
    const input = createToyOracleInput({ includeDistractor: false });
    const undeclaredReader: OraclePredicate = {
      predicateId: "TR_UNDECLARED",
      requiredProbeIds: ["TQ01"],
      coversObligationIds: ["A04"],
      coverageReviewStatus: "human-approved",
      feasible: true,
      evaluate(evidence) {
        return evidence.TQ02 === true
          ? "TRUE"
          : evidence.TQ02 === false
            ? "FALSE"
            : "UNKNOWN";
      },
    };
    expect(() =>
      exactSelect({ ...input, predicates: [undeclaredReader] }),
    ).toThrow("NO_SUFFICIENT_SURFACE_FOUND");
  });

  test("maps throwing and invalid evaluators to ERROR without aborting selection", () => {
    const input = createToyOracleInput({ includeDistractor: false });
    const throwing: OraclePredicate = {
      predicateId: "TR_THROWING",
      requiredProbeIds: ["TQ03"],
      coversObligationIds: ["A04"],
      coverageReviewStatus: "human-approved",
      feasible: true,
      evaluate() {
        throw new Error("synthetic evaluator failure");
      },
    };
    const invalid: OraclePredicate = {
      ...throwing,
      predicateId: "TR_INVALID_RESULT",
      evaluate() {
        return "PASS" as never;
      },
    };
    const expected = exactSelect(input);
    const actual = exactSelect({
      ...input,
      predicates: [...input.predicates, throwing, invalid],
    });
    expect(canonicalJson(actual.optimalClass)).toBe(
      canonicalJson(expected.optimalClass),
    );
    expect(
      actual.selectionCertificate.rejectedByReason.SYNTHESIS_INSUFFICIENT,
    ).toBeGreaterThan(0);
  });

  test("enforces the declared twelve-probe bound", () => {
    const input = createToyOracleInput({ includeDistractor: false });
    const template = input.probes[0]!;
    const probes: OracleProbe[] = Array.from(
      { length: 13 },
      (_value, index) => ({
        ...template,
        probeId: `PROBE_BOUND_${String(index).padStart(2, "0")}`,
        exportFieldName: `tekmerion.toy.bound_${String(index).padStart(2, "0")}`,
      }),
    );
    expect(() => exactSelect({ ...input, probes })).toThrow(
      "ORACLE_UNIVERSE_BOUND_EXCEEDED",
    );
  });

  test("enforces the declared twelve-predicate bound", () => {
    const input = createToyOracleInput({ includeDistractor: false });
    const template = input.predicates[0]!;
    const predicates: OraclePredicate[] = Array.from(
      { length: 13 },
      (_value, index) => ({
        ...template,
        predicateId: `BOUND_${String(index).padStart(2, "0")}`,
      }),
    );
    expect(() => exactSelect({ ...input, predicates })).toThrow(
      "ORACLE_UNIVERSE_BOUND_EXCEEDED",
    );
  });
});
