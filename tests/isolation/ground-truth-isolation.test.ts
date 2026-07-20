import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { telemetryEventSchema } from "@tekmerion/domain";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory()
        ? sourceFiles(path)
        : entry.isFile() && path.endsWith(".ts")
          ? [path]
          : [];
    })
    .sort();
}

const baseEvent = {
  schemaVersion: "1.0",
  traceId: "00000000000000000000000000000001",
  spanId: "0000000000000001",
  parentSpanId: "1000000000000000",
  name: "tekmerion.planner",
  stage: "planner",
  virtualTimestamp: 1,
  attributes: { "tekmerion.workflow.stage": "planner" },
  events: [],
  provenance: {
    telemetryProfile: "baseline",
    schemaVersion: "tekmerion.telemetry/1.1",
  },
} as const;

describe("ground-truth and verifier isolation", () => {
  test("strict telemetry schema rejects every control-plane field", () => {
    for (const field of [
      "scenarioId",
      "family",
      "variant",
      "seed",
      "injector",
      "partition",
      "groundTruth",
      "expectedGroundTruth",
      "expectedVerdict",
    ]) {
      expect(() =>
        telemetryEventSchema.parse({ ...baseEvent, [field]: "forbidden" }),
      ).toThrow();
      expect(() =>
        telemetryEventSchema.parse({
          ...baseEvent,
          attributes: { ...baseEvent.attributes, [field]: "forbidden" },
        }),
      ).toThrow();
    }
  });

  test("enforces exact names, attributes, values, empty events, and profile contracts", () => {
    expect(telemetryEventSchema.parse(baseEvent)).toEqual(baseEvent);
    expect(() =>
      telemetryEventSchema.parse({ ...baseEvent, name: "raw-name" }),
    ).toThrow();
    expect(() =>
      telemetryEventSchema.parse({
        ...baseEvent,
        events: [{ name: "raw-event", virtualTimestamp: 1, attributes: {} }],
      }),
    ).toThrow();
    expect(
      telemetryEventSchema.parse({
        ...baseEvent,
        provenance: { ...baseEvent.provenance, telemetryProfile: "selected" },
      }).provenance.telemetryProfile,
    ).toBe("selected");
    expect(() =>
      telemetryEventSchema.parse({
        ...baseEvent,
        stage: "approval",
        name: "tekmerion.approval",
        attributes: { "tekmerion.workflow.stage": "approval" },
      }),
    ).toThrow();
  });

  test("telemetry and proof packages cannot read workflow control-plane data", () => {
    const root = process.cwd();
    const protectedSources = [
      ...sourceFiles(resolve(root, "packages/telemetry/src")),
      ...sourceFiles(resolve(root, "packages/proof/src")),
    ];
    const text = protectedSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(text).not.toContain(".tekmerion/control");
    expect(text).not.toContain("expectedGroundTruth");
    expect(text).not.toContain("manifestDriftMutation");
    expect(text).not.toContain("@tekmerion/workflow");
    expect(text).not.toContain("openai");
  });

  test("P1A baseline-only paths remain free of selected evidence and R05", () => {
    const root = process.cwd();
    const baselineSources = [
      resolve(root, "packages/proof/src/baseline.ts"),
      resolve(root, "scripts/p1a-lib.ts"),
      resolve(root, "scripts/run-p1a.ts"),
    ];
    const text = baselineSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(text).not.toContain("approved_action_projection_digest");
    expect(text).not.toContain("tool_action_projection_digest");
    expect(text).not.toContain('predicateId: "R05"');
  });
});
