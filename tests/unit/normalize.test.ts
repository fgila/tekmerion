import { normalizeTelemetry, semanticTraceJson } from "@tekmerion/telemetry";

import {
  completeTelemetryFixture,
  telemetryFixture,
} from "../helpers/telemetry-fixture.ts";

describe("baseline telemetry normalization", () => {
  test("validates before sorting and normalizes reordered inputs identically", () => {
    const ordered = normalizeTelemetry(completeTelemetryFixture(), "baseline");
    const reversed = normalizeTelemetry(
      completeTelemetryFixture().reverse(),
      "baseline",
    );
    expect(ordered.complete).toBe(true);
    expect(semanticTraceJson(ordered)).toBe(semanticTraceJson(reversed));
    expect(ordered.events.map((event) => event.stage)).toEqual([
      "planner",
      "approval",
      "executor",
      "tool",
      "result",
    ]);
  });

  test("removes volatile identifiers and timestamps", () => {
    const normalizedText = semanticTraceJson(
      normalizeTelemetry(completeTelemetryFixture(), "baseline"),
    );
    expect(normalizedText).not.toContain("traceId");
    expect(normalizedText).not.toContain("spanId");
    expect(normalizedText).not.toContain("parentSpanId");
    expect(normalizedText).not.toContain("virtualTimestamp");
  });

  test("marks missing evidence instead of accepting a shorter trace", () => {
    const trace = normalizeTelemetry(
      completeTelemetryFixture().filter((event) => event.stage !== "approval"),
      "baseline",
    );
    expect(trace.complete).toBe(false);
    expect(trace.issues.map((issue) => issue.code)).toContain("MISSING_STAGE");
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "UNEXPECTED_STAGE_COUNT",
    );
  });

  test("preserves ambiguous duplicates and reports their identity", () => {
    const events = completeTelemetryFixture();
    events.push(telemetryFixture("tool", 41));
    events[5] = { ...events[5]!, spanId: events[3]!.spanId };
    const trace = normalizeTelemetry(events, "baseline");
    expect(trace.complete).toBe(false);
    expect(trace.events.filter((event) => event.stage === "tool")).toHaveLength(
      2,
    );
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "DUPLICATE_IDENTITY",
    );
  });

  test("rejects schema additions that could leak ground truth", () => {
    const [event] = completeTelemetryFixture();
    expect(() =>
      normalizeTelemetry(
        [{ ...event, expectedGroundTruth: "VIOLATING" }],
        "baseline",
      ),
    ).toThrow();
  });
});
