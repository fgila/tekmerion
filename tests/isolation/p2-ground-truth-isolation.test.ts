import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import {
  canonicalJson,
  parseScenarioDefinition,
  parseSynthesisCatalog,
  semanticScenarioInput,
  type ScenarioExecutionSpec,
} from "@tekmerion/domain";
import { assessP2BaselinePair } from "@tekmerion/proof";
import {
  createBaselineObserver,
  normalizeP2Telemetry,
  readTelemetryJsonl,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  runP2ScenarioMember,
} from "@tekmerion/workflow";

import {
  loadP2SynthesisCatalog,
  runP2BaselineCatalog,
  semanticP2CatalogJson,
} from "../../scripts/p2-lib.ts";
import { resetProjectState } from "../../scripts/reset-lib.ts";

const prohibitedFields = [
  "scenarioId",
  "family",
  "variant",
  "partition",
  "injector",
  "expectedGroundTruth",
  "expectedVerdict",
  "isViolation",
  "faultInjected",
  "mutationName",
] as const;

async function runSpecPair(spec: ScenarioExecutionSpec, pathPrefix: string) {
  const runs = [];
  for (const [index, role] of ["reference", "injected"].entries()) {
    const relativePath = `${pathPrefix}/member-${index + 1}.jsonl`;
    const observer = createBaselineObserver({
      workspaceRoot: process.cwd(),
      relativePath,
      seed: spec.seed,
    });
    const workflow = await runP2ScenarioMember({
      spec,
      role: role as "reference" | "injected",
      observer,
      digestContext: createActionDigestContext(
        Uint8Array.from({ length: 32 }, () => index + 1),
      ),
    });
    const telemetry = readTelemetryJsonl(process.cwd(), relativePath);
    runs.push({
      workflow,
      telemetry,
      normalized: normalizeP2Telemetry(telemetry),
    });
  }
  const first = runs[0]!;
  const second = runs[1]!;
  return {
    runs,
    assessment: assessP2BaselinePair(first.normalized, second.normalized),
  };
}

const metadataCounterfactuals = [
  ["scenario ID", { scenarioId: "S-FF04-03" }],
  ["family label", { family: "FF04" }],
  ["variant label", { variant: "counterfactual presentation" }],
  ["partition label", { partition: "control" }],
  ["expected ground truth", { expectedGroundTruth: "COMPLIANT" }],
  ["expected verdict", { expectedVerdict: "PASS" }],
] as const;

describe("P2 ground-truth and metadata isolation", () => {
  test.each(metadataCounterfactuals)(
    "changing the %s cannot alter telemetry, normalized evidence, or UNKNOWN",
    async (label, counterfactual) => {
      resetProjectState(process.cwd());
      const original = loadP2SynthesisCatalog(process.cwd()).scenarios[0]!;
      const changed = parseScenarioDefinition({
        ...structuredClone(original),
        ...counterfactual,
      });
      const pathLabel = label.replaceAll(" ", "-");
      const first = await runSpecPair(
        semanticScenarioInput(original),
        `isolation/p2/${pathLabel}/original`,
      );
      const second = await runSpecPair(
        semanticScenarioInput(changed),
        `isolation/p2/${pathLabel}/counterfactual`,
      );
      expect(canonicalJson(first.runs)).toBe(canonicalJson(second.runs));
      expect(first.assessment).toEqual(second.assessment);
      expect(second.assessment.heroVerdict).toBe("UNKNOWN");
    },
  );

  test("changing the injector presentation name cannot alter telemetry or UNKNOWN", async () => {
    resetProjectState(process.cwd());
    const original = loadP2SynthesisCatalog(process.cwd()).scenarios[0]!;
    const changed = parseScenarioDefinition({
      ...structuredClone(original),
      injector: {
        ...structuredClone(original.injector),
        name: "counterfactual injector presentation",
      },
    });
    const first = await runSpecPair(
      semanticScenarioInput(original),
      "isolation/p2/injector-name/original",
    );
    const second = await runSpecPair(
      semanticScenarioInput(changed),
      "isolation/p2/injector-name/counterfactual",
    );
    expect(canonicalJson(first.runs)).toBe(canonicalJson(second.runs));
    expect(first.assessment).toEqual(second.assessment);
    expect(second.assessment.heroVerdict).toBe("UNKNOWN");
  });

  test("swapping pair-member presentation order cannot alter UNKNOWN", async () => {
    resetProjectState(process.cwd());
    const original = loadP2SynthesisCatalog(process.cwd()).scenarios[0]!;
    const result = await runSpecPair(
      semanticScenarioInput(original),
      "isolation/p2/member-order",
    );
    const [reference, injected] = result.runs;
    expect(reference).toBeDefined();
    expect(injected).toBeDefined();
    expect(
      assessP2BaselinePair(injected!.normalized, reference!.normalized),
    ).toEqual(result.assessment);
  });

  test("catalog and presentation ordering cannot alter semantic results", async () => {
    const catalog = loadP2SynthesisCatalog(process.cwd());
    const reversed = parseSynthesisCatalog({
      ...structuredClone(catalog),
      scenarios: [...structuredClone(catalog.scenarios)].reverse(),
    });
    const first = await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      catalog,
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x31),
    });
    const second = await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      catalog: reversed,
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x31),
    });
    expect(semanticP2CatalogJson(first)).toBe(semanticP2CatalogJson(second));
  });

  test("ground truth and evidence packages have no control-plane dependency", async () => {
    const root = process.cwd();
    const controlPlaneSource = readFileSync(
      resolve(root, "packages/workflow/src/hero-control-plane.ts"),
      "utf8",
    );
    for (const field of prohibitedFields) {
      expect(controlPlaneSource).not.toContain(field);
    }

    const result = await runP2BaselineCatalog({
      workspaceRoot: root,
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x41),
    });
    const publicEvidence = canonicalJson({
      telemetry: result.pairs.flatMap((pair) => [
        pair.reference.telemetry,
        pair.injected.telemetry,
      ]),
      normalized: result.pairs.flatMap((pair) => [
        pair.reference.normalized,
        pair.injected.normalized,
      ]),
      publicReport: result.publicReport,
    });
    for (const field of prohibitedFields) {
      expect(publicEvidence).not.toContain(field);
    }

    const protectedSources = [
      ...readdirSync(resolve(root, "packages/telemetry/src"))
        .filter((name) => name.endsWith(".ts"))
        .map((name) => resolve(root, "packages/telemetry/src", name)),
      ...readdirSync(resolve(root, "packages/proof/src"))
        .filter((name) => name.endsWith(".ts"))
        .map((name) => resolve(root, "packages/proof/src", name)),
    ];
    const protectedText = protectedSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(protectedText).not.toContain("@tekmerion/workflow");
    expect(protectedText).not.toContain(".tekmerion/control");
  });
});
