import type { PredicateTruth } from "@tekmerion/domain";
import { aggregateVerdict } from "@tekmerion/proof";

const predicateTruths = ["TRUE", "FALSE", "UNKNOWN", "ERROR"] as const;

function everyPermutation(
  values: readonly PredicateTruth[],
): PredicateTruth[][] {
  if (values.length <= 1) return [[...values]];
  return values.flatMap((value, index) =>
    everyPermutation(values.filter((_candidate, other) => other !== index)).map(
      (suffix) => [value, ...suffix],
    ),
  );
}

function expectedVerdict(values: readonly PredicateTruth[]) {
  if (values.includes("ERROR")) return "ERROR";
  if (values.includes("FALSE")) return "FAIL";
  if (values.includes("UNKNOWN")) return "UNKNOWN";
  return "PASS";
}

describe("aggregate verdict precedence", () => {
  test("covers every presence combination and every ordering", () => {
    const combinations = Array.from({ length: 16 }, (_unused, mask) =>
      predicateTruths.filter((_truth, index) => (mask & (1 << index)) !== 0),
    );
    expect(combinations).toHaveLength(16);
    for (const values of combinations) {
      for (const permutation of everyPermutation(values)) {
        expect(aggregateVerdict(permutation)).toBe(expectedVerdict(values));
      }
    }
  });

  test.each([
    { values: ["TRUE"] as const, expected: "PASS" },
    { values: ["TRUE", "UNKNOWN"] as const, expected: "UNKNOWN" },
    { values: ["TRUE", "FALSE"] as const, expected: "FAIL" },
    { values: ["TRUE", "ERROR"] as const, expected: "ERROR" },
    { values: ["FALSE", "UNKNOWN"] as const, expected: "FAIL" },
    { values: ["FALSE", "ERROR"] as const, expected: "ERROR" },
    { values: ["UNKNOWN", "ERROR"] as const, expected: "ERROR" },
    {
      values: ["TRUE", "FALSE", "UNKNOWN", "ERROR"] as const,
      expected: "ERROR",
    },
    { values: [] as const, expected: "PASS" },
  ])("$values -> $expected", ({ values, expected }) => {
    expect(aggregateVerdict(values)).toBe(expected);
    expect(aggregateVerdict([...values].reverse())).toBe(expected);
  });

  test("is invariant to every permutation of mixed results", () => {
    const values = ["TRUE", "FALSE", "UNKNOWN", "ERROR"] as const;
    const permutations = values.flatMap((first) =>
      values
        .filter((second) => second !== first)
        .flatMap((second) =>
          values
            .filter((third) => third !== first && third !== second)
            .map((third) => [
              first,
              second,
              third,
              values.find(
                (fourth) =>
                  fourth !== first && fourth !== second && fourth !== third,
              )!,
            ]),
        ),
    );
    expect(permutations).toHaveLength(24);
    expect(new Set(permutations.map(aggregateVerdict))).toEqual(
      new Set(["ERROR"]),
    );
  });
});
