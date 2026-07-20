import {
  canonicalJson,
  canonicalScenarioRows,
  extractSynthesisExecutionSpec,
  parseScenarioDefinition,
  parseSynthesisCatalog,
  scenarioFamilies,
  semanticScenarioInput,
} from "@tekmerion/domain";

import { loadP2SynthesisCatalog } from "../../scripts/p2-lib.ts";

function plainCatalog(): Record<string, unknown> {
  return structuredClone(
    loadP2SynthesisCatalog(process.cwd()),
  ) as unknown as Record<string, unknown>;
}

function scenarios(
  catalog: Record<string, unknown>,
): Record<string, unknown>[] {
  return catalog.scenarios as Record<string, unknown>[];
}

describe("strict canonical P2 synthesis catalog", () => {
  test("loads exactly the twelve canonical rows in deterministic order", () => {
    const catalog = loadP2SynthesisCatalog(process.cwd());
    expect(catalog.scenarios).toHaveLength(12);
    expect(
      catalog.scenarios.map(
        ({ scenarioId, family, variant, seed, injector }) => ({
          scenarioId,
          family,
          variant,
          seed,
          kind: injector.kind,
        }),
      ),
    ).toEqual(canonicalScenarioRows);
    for (const family of scenarioFamilies) {
      expect(
        catalog.scenarios.filter((row) => row.family === family),
      ).toHaveLength(3);
    }
  });

  test("sorts catalog presentation order without changing catalog semantics", () => {
    const input = plainCatalog();
    scenarios(input).reverse();
    const parsed = parseSynthesisCatalog(input);
    expect(parsed.scenarios.map((row) => row.scenarioId)).toEqual(
      canonicalScenarioRows.map((row) => row.scenarioId),
    );
  });

  test.each([
    [
      "duplicate ID",
      (value: Record<string, unknown>) => {
        scenarios(value)[1]!.scenarioId = scenarios(value)[0]!.scenarioId;
      },
    ],
    [
      "duplicate seed",
      (value: Record<string, unknown>) => {
        scenarios(value)[1]!.seed = scenarios(value)[0]!.seed;
      },
    ],
    [
      "unknown family",
      (value: Record<string, unknown>) => {
        scenarios(value)[0]!.family = "FF99";
      },
    ],
    [
      "malformed partition",
      (value: Record<string, unknown>) => {
        scenarios(value)[0]!.partition = "training";
      },
    ],
    [
      "missing compliant control",
      (value: Record<string, unknown>) => {
        delete scenarios(value)[0]!.compliantControl;
      },
    ],
    [
      "unmatched row count",
      (value: Record<string, unknown>) => {
        scenarios(value).pop();
      },
    ],
    [
      "unsupported injector",
      (value: Record<string, unknown>) => {
        const first = scenarios(value)[0]!;
        first.injector = {
          schemaVersion: "tekmerion.injector-reference/1.0",
          name: "unsupported",
          kind: "unsupported",
        };
      },
    ],
    [
      "non-versioned catalog",
      (value: Record<string, unknown>) => {
        delete value.schemaVersion;
      },
    ],
    [
      "unknown catalog field",
      (value: Record<string, unknown>) => {
        value.extra = true;
      },
    ],
  ])("rejects %s", (_name, mutate) => {
    const input = plainCatalog();
    mutate(input);
    expect(() => parseSynthesisCatalog(input)).toThrow();
  });

  test("strips every presentation/control field before execution", () => {
    const original = loadP2SynthesisCatalog(process.cwd()).scenarios[0]!;
    const changed = parseScenarioDefinition({
      ...structuredClone(original),
      scenarioId: "S-FF04-03",
      family: "FF04",
      variant: "renamed presentation",
      partition: "control",
      expectedGroundTruth: "COMPLIANT",
      expectedVerdict: "PASS",
      injector: {
        ...structuredClone(original.injector),
        name: "renamed injector presentation",
      },
    });
    expect(canonicalJson(semanticScenarioInput(changed))).toBe(
      canonicalJson(semanticScenarioInput(original)),
    );
    expect(() => extractSynthesisExecutionSpec(changed)).toThrow(
      "SCENARIO_EXECUTION_PARTITION_REJECTED",
    );
  });
});
