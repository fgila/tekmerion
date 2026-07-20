import { canonicalJson } from "@tekmerion/domain";
import {
  compareTieBreakKey,
  createToyOracleInput,
  exactSelect,
} from "@tekmerion/proof";

describe("complete equal-primary-cost class", () => {
  test("retains both equal strategies before deterministic tie-breaking", () => {
    const result = exactSelect(createToyOracleInput());
    expect(result.optimalClass).toHaveLength(2);
    expect(
      new Set(
        result.optimalClass.map((surface) =>
          canonicalJson(surface.primaryCost),
        ),
      ).size,
    ).toBe(1);
    const ordered = [...result.optimalClass].sort((left, right) =>
      compareTieBreakKey(left.tieBreakKey, right.tieBreakKey),
    );
    expect(result.representative.surfaceId).toBe(ordered[0]!.surfaceId);
    expect(result.tieBreakKey).toEqual(ordered[0]!.tieBreakKey);
    expect(result.selectionCertificate.optimalClass).toEqual(
      result.optimalClass,
    );
    expect(
      result.optimalClass.every((surface) =>
        surface.optimalClassSurfaceIds.includes(
          result.representative.surfaceId,
        ),
      ),
    ).toBe(true);
  });

  test("compares TieBreakKey in normative tuple order", () => {
    expect(
      compareTieBreakKey(
        {
          sortedPredicateIds: ["A"],
          sortedProbeIds: ["Z"],
          canonicalSurfaceDigest: "f".repeat(64),
        },
        {
          sortedPredicateIds: ["B"],
          sortedProbeIds: ["A"],
          canonicalSurfaceDigest: "0".repeat(64),
        },
      ),
    ).toBeLessThan(0);
  });

  test("keeps IDs out of the eight primary-cost dimensions", () => {
    const result = exactSelect(createToyOracleInput());
    const costText = canonicalJson(result.primaryCost);
    for (const surface of result.optimalClass) {
      for (const id of [...surface.predicateIds, ...surface.probeIds]) {
        expect(costText).not.toContain(id);
      }
    }
    expect(result.selectionCertificate.noLowerCostSurfaceFound).toBe(true);
    expect(result.selectionCertificate.oracleOptimizedAgreement).toBe(false);
    expect(result.selectionCertificate.optimizedSemanticDigest).toBeUndefined();
  });
});
