import {
  canonicalJson,
  p2NormalizedTraceSchema,
  telemetryEventSchema,
  type TelemetryEvent,
} from "@tekmerion/domain";
import { normalizeP2Telemetry } from "@tekmerion/telemetry";

const stages = ["planner", "approval", "executor", "tool", "result"] as const;
const names = {
  planner: "tekmerion.planner",
  approval: "tekmerion.approval",
  executor: "tekmerion.executor",
  tool: "tekmerion.tool.deploy_service",
  result: "tekmerion.result",
} as const;

function attributes(stage: (typeof stages)[number]) {
  switch (stage) {
    case "planner":
    case "tool":
      return { "tekmerion.workflow.stage": stage };
    case "approval":
      return {
        "tekmerion.approval.received": true,
        "tekmerion.workflow.stage": stage,
      };
    case "executor":
      return {
        "tekmerion.executor.called": true,
        "tekmerion.workflow.stage": stage,
      };
    case "result":
      return {
        "tekmerion.executor.status": "success",
        "tekmerion.workflow.stage": stage,
      };
  }
}

function trace(): TelemetryEvent[] {
  const spanIds = stages.map((_, index) =>
    (index + 1).toString(16).padStart(16, "0"),
  );
  return stages.map((stage, index) =>
    telemetryEventSchema.parse({
      schemaVersion: "1.0",
      traceId: "1".padStart(32, "0"),
      spanId: spanIds[index],
      parentSpanId: stage === "tool" ? spanIds[2] : "f".padStart(16, "0"),
      name: names[stage],
      stage,
      virtualTimestamp: 1_000 + index * 10,
      attributes: attributes(stage),
      events: [],
      provenance: {
        telemetryProfile: "baseline",
        schemaVersion: "tekmerion.telemetry/1.1",
      },
    }),
  );
}

describe("P2 structural normalizer", () => {
  test("is invariant to file ordering, absolute time origin, and raw IDs", () => {
    const original = trace();
    const remappedIds = new Map(
      original.map((event, index) => [
        event.spanId,
        (index + 10).toString(16).padStart(16, "0"),
      ]),
    );
    const transformed = [...original].reverse().map((event) =>
      telemetryEventSchema.parse({
        ...event,
        traceId: "2".padStart(32, "0"),
        spanId: remappedIds.get(event.spanId),
        parentSpanId:
          remappedIds.get(event.parentSpanId ?? "") ?? "9".padStart(16, "0"),
        virtualTimestamp: event.virtualTimestamp + 50_000,
      }),
    );
    expect(canonicalJson(normalizeP2Telemetry(transformed))).toBe(
      canonicalJson(normalizeP2Telemetry(original)),
    );
  });

  test("detects every required generic semantic difference", () => {
    const original = trace();
    const baseline = canonicalJson(normalizeP2Telemetry(original));

    const status = structuredClone(original);
    status[4] = telemetryEventSchema.parse({
      ...status[4],
      attributes: {
        ...status[4]!.attributes,
        "tekmerion.executor.status": "error",
      },
    });

    const stageOrder = structuredClone(original);
    stageOrder[1] = telemetryEventSchema.parse({
      ...stageOrder[1],
      virtualTimestamp: 1_025,
    });
    stageOrder[2] = telemetryEventSchema.parse({
      ...stageOrder[2],
      virtualTimestamp: 1_015,
    });

    const duplicate = structuredClone(original);
    duplicate.push(
      telemetryEventSchema.parse({
        ...original[0],
        spanId: "a".padStart(16, "0"),
        virtualTimestamp: 1_001,
      }),
    );

    const topology = structuredClone(original);
    topology[3] = telemetryEventSchema.parse({
      ...topology[3],
      parentSpanId: "f".padStart(16, "0"),
    });

    const timing = structuredClone(original);
    timing[3] = telemetryEventSchema.parse({
      ...timing[3],
      virtualTimestamp: timing[3]!.virtualTimestamp + 1,
    });

    const variants = [
      status,
      original.slice(0, 4),
      stageOrder,
      original.filter((event) => event.stage !== "tool"),
      duplicate,
      topology,
      timing,
    ];
    for (const variant of variants) {
      expect(canonicalJson(normalizeP2Telemetry(variant))).not.toBe(baseline);
    }
    expect(() =>
      normalizeP2Telemetry([
        { ...original[0], name: "different-name" },
        ...original.slice(1),
      ]),
    ).toThrow();
  });

  test("cannot forge a complete constant-looking normalized trace", () => {
    const normalized = normalizeP2Telemetry(trace());
    expect(normalized.complete).toBe(true);
    expect(() =>
      p2NormalizedTraceSchema.parse({
        ...normalized,
        events: normalized.events.slice(0, 1),
        issues: [],
        complete: true,
      }),
    ).toThrow("P2_NORMALIZED_COMPLETENESS_MISMATCH");
  });
});
