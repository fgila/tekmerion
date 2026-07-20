import {
  baselineNormalizationRules,
  normalizedTraceSchema,
} from "@tekmerion/domain";
import { assessBaselinePair } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import {
  completeTelemetryFixture,
  telemetryFixture,
} from "../helpers/telemetry-fixture.ts";

describe("normalized trace contract", () => {
  test("rejects fabricated completeness and normalization metadata", () => {
    const valid = normalizeTelemetry(completeTelemetryFixture(), "baseline");

    expect(() =>
      normalizedTraceSchema.parse({ ...valid, complete: true, events: [] }),
    ).toThrow();
    expect(() =>
      normalizedTraceSchema.parse({
        ...valid,
        normalizationRules: [...baselineNormalizationRules].reverse(),
      }),
    ).toThrow();
    expect(() =>
      normalizedTraceSchema.parse({
        ...valid,
        complete: false,
        issues: [{ code: "TOPOLOGY_INVALID", safeMessage: "PRIVATE_CANARY" }],
      }),
    ).toThrow();
  });

  test("rejects mismatched missing-stage diagnostics", () => {
    const incomplete = normalizeTelemetry(
      completeTelemetryFixture().filter((event) => event.stage !== "result"),
      "baseline",
    );
    const issues = incomplete.issues.map((issue) =>
      issue.code === "MISSING_STAGE"
        ? {
            ...issue,
            safeMessage: "Required stage is missing: planner." as const,
          }
        : issue,
    );
    expect(() =>
      normalizedTraceSchema.parse({ ...incomplete, issues }),
    ).toThrow("NORMALIZED_TRACE_MISSING_STAGE_ISSUES_MISMATCH");
  });

  test("does not let malformed normalized inputs establish equivalence", () => {
    const malformed = {
      schemaVersion: "tekmerion.normalized-trace/1.0",
      profile: "baseline",
      complete: true,
      events: [],
      issues: [],
      normalizationRules: baselineNormalizationRules,
    };
    expect(() => assessBaselinePair(malformed, malformed)).toThrow(
      "NORMALIZED_TRACE_COMPLETENESS_MISMATCH",
    );
  });

  test("marks a five-event duplicate-stage trace incomplete", () => {
    const events = completeTelemetryFixture();
    events[4] = {
      ...telemetryFixture("tool", 50),
      spanId: "0000000000000006",
    };
    const trace = normalizeTelemetry(events, "baseline");
    expect(trace.complete).toBe(false);
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "UNEXPECTED_STAGE_COUNT",
    );
    expect(trace.issues).toContainEqual({
      code: "MISSING_STAGE",
      safeMessage: "Required stage is missing: result.",
    });
  });

  test.each([
    {
      name: "mixed trace identifiers",
      mutate: (events: ReturnType<typeof completeTelemetryFixture>) => {
        events[4] = { ...events[4]!, traceId: "f".repeat(32) };
      },
    },
    {
      name: "wrong tool parent",
      mutate: (events: ReturnType<typeof completeTelemetryFixture>) => {
        events[3] = { ...events[3]!, parentSpanId: "1000000000000000" };
      },
    },
    {
      name: "self-parenting span",
      mutate: (events: ReturnType<typeof completeTelemetryFixture>) => {
        events[0] = { ...events[0]!, parentSpanId: events[0]!.spanId };
      },
    },
    {
      name: "root parent equal to an exported child",
      mutate: (events: ReturnType<typeof completeTelemetryFixture>) => {
        const child = events[1]!.spanId;
        for (const index of [0, 1, 2, 4]) {
          events[index] = { ...events[index]!, parentSpanId: child };
        }
      },
    },
  ])("marks $name as invalid topology", ({ mutate }) => {
    const events = completeTelemetryFixture();
    mutate(events);
    const trace = normalizeTelemetry(events, "baseline");
    expect(trace.complete).toBe(false);
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "TOPOLOGY_INVALID",
    );
  });

  test("marks impossible stage ordering as a distinct integrity issue", () => {
    const events = completeTelemetryFixture();
    events[0] = { ...events[0]!, virtualTimestamp: 25 };
    const trace = normalizeTelemetry(events, "baseline");
    expect(trace.complete).toBe(false);
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "ORDERING_INVALID",
    );
    expect(trace.issues.map((issue) => issue.code)).not.toContain(
      "TOPOLOGY_INVALID",
    );
  });
});
