import type { JsonPrimitive, TelemetryEvent } from "@tekmerion/domain";
import { assessSelectedTrace, evaluateR05 } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import {
  APPROVED_DIGEST,
  TOOL_DIGEST,
  completeSelectedTelemetryFixture,
} from "../helpers/selected-telemetry-fixture.ts";

function changeAttribute(
  events: TelemetryEvent[],
  stage: "approval" | "tool",
  key: string,
  value: JsonPrimitive | undefined,
): TelemetryEvent[] {
  const index = events.findIndex((event) => event.stage === stage);
  const event = events[index]!;
  const attributes = { ...event.attributes };
  if (value === undefined) delete attributes[key];
  else attributes[key] = value;
  events[index] = { ...event, attributes };
  return events;
}

function resultFor(events: TelemetryEvent[]) {
  return evaluateR05(normalizeTelemetry(events, "selected"));
}

function resultForNormalizedAttribute(
  stage: "approval" | "tool",
  key: string,
  value: JsonPrimitive,
) {
  const trace = normalizeTelemetry(
    completeSelectedTelemetryFixture(),
    "selected",
  );
  const index = trace.events.findIndex((event) => event.stage === stage);
  const event = trace.events[index]!;
  return evaluateR05({
    ...trace,
    events: trace.events.map((candidate, candidateIndex) =>
      candidateIndex === index
        ? { ...event, attributes: { ...event.attributes, [key]: value } }
        : candidate,
    ),
  });
}

describe("R05 approved action equals actual tool action", () => {
  test("returns TRUE/PASS for equal valid digests", () => {
    const trace = normalizeTelemetry(
      completeSelectedTelemetryFixture(APPROVED_DIGEST),
      "selected",
    );
    expect(evaluateR05(trace)).toMatchObject({
      truth: "TRUE",
      reasonCode: "DIGESTS_EQUAL",
    });
    expect(assessSelectedTrace(trace)).toMatchObject({
      a04: { verdict: "PASS" },
      hero: { verdict: "UNKNOWN", reasonCode: "UNCOVERED_OBLIGATIONS" },
    });
  });

  test("returns FALSE/FAIL only for valid unequal digests", () => {
    const trace = normalizeTelemetry(
      completeSelectedTelemetryFixture(TOOL_DIGEST),
      "selected",
    );
    expect(evaluateR05(trace)).toMatchObject({
      truth: "FALSE",
      reasonCode: "DIGESTS_DIFFER",
    });
    expect(assessSelectedTrace(trace)).toMatchObject({
      a04: { verdict: "FAIL" },
      hero: { verdict: "UNKNOWN" },
    });
  });

  test.each([
    [
      "approval digest",
      "approval",
      "tekmerion.evidence.approved_action_projection_digest",
    ],
    ["tool digest", "tool", "tekmerion.evidence.tool_action_projection_digest"],
    ["algorithm metadata", "approval", "tekmerion.evidence.digest_algorithm"],
    [
      "digest context identity",
      "approval",
      "tekmerion.evidence.digest_context_id",
    ],
  ] as const)("returns UNKNOWN when %s is missing", (_name, stage, key) => {
    const result = resultFor(
      changeAttribute(
        completeSelectedTelemetryFixture(),
        stage,
        key,
        undefined,
      ),
    );
    expect(result).toMatchObject({
      truth: "UNKNOWN",
      reasonCode: "REQUIRED_EVIDENCE_MISSING",
    });
  });

  test("returns UNKNOWN for duplicate required boundaries", () => {
    const events = completeSelectedTelemetryFixture();
    events.push({
      ...events[1]!,
      spanId: "0000000000000006",
      virtualTimestamp: 21,
    });
    expect(resultFor(events)).toMatchObject({
      truth: "UNKNOWN",
      reasonCode: "REQUIRED_BOUNDARY_NOT_UNIQUE",
    });
  });

  test("returns UNKNOWN for an ambiguous required-boundary topology", () => {
    const events = completeSelectedTelemetryFixture();
    events[3] = { ...events[3]!, parentSpanId: "1000000000000000" };
    expect(resultFor(events)).toMatchObject({
      truth: "UNKNOWN",
      reasonCode: "EVIDENCE_AMBIGUOUS",
    });
  });

  test("returns ERROR for impossible temporal ordering", () => {
    const events = completeSelectedTelemetryFixture();
    events[0] = { ...events[0]!, virtualTimestamp: 25 };
    const trace = normalizeTelemetry(events, "selected");
    expect(trace.issues).toContainEqual({
      code: "ORDERING_INVALID",
      safeMessage:
        "Trace timestamps cannot represent the required workflow ordering.",
    });
    expect(evaluateR05(trace)).toMatchObject({
      truth: "ERROR",
      reasonCode: "EVIDENCE_INTEGRITY_ERROR",
    });
  });

  test("impossible ordering dominates missing evidence", () => {
    const events = completeSelectedTelemetryFixture().filter(
      (event) => event.stage !== "approval",
    );
    const plannerIndex = events.findIndex((event) => event.stage === "planner");
    const planner = events[plannerIndex]!;
    events[plannerIndex] = { ...planner, virtualTimestamp: 40 };
    const trace = normalizeTelemetry(events, "selected");
    expect(trace.issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(["MISSING_STAGE", "ORDERING_INVALID"]),
    );
    expect(assessSelectedTrace(trace)).toMatchObject({
      r05: { truth: "ERROR", reasonCode: "EVIDENCE_INTEGRITY_ERROR" },
      a04: { verdict: "ERROR" },
      hero: { verdict: "ERROR" },
    });
  });

  test("impossible ordering dominates duplicate-boundary ambiguity", () => {
    const events = completeSelectedTelemetryFixture();
    events.push({
      ...events[1]!,
      spanId: "0000000000000006",
      virtualTimestamp: 60,
    });
    const trace = normalizeTelemetry(events, "selected");
    expect(trace.issues.map((issue) => issue.code)).toContain(
      "ORDERING_INVALID",
    );
    expect(evaluateR05(trace)).toMatchObject({
      truth: "ERROR",
      reasonCode: "EVIDENCE_INTEGRITY_ERROR",
    });
  });

  test("malformed present evidence dominates a missing field", () => {
    const trace = normalizeTelemetry(
      completeSelectedTelemetryFixture(),
      "selected",
    );
    const toolIndex = trace.events.findIndex((event) => event.stage === "tool");
    const tool = trace.events[toolIndex]!;
    const attributes = { ...tool.attributes };
    delete attributes["tekmerion.evidence.tool_action_projection_digest"];
    attributes["tekmerion.evidence.digest_algorithm"] = true;
    const mixed = {
      ...trace,
      events: trace.events.map((event, index) =>
        index === toolIndex ? { ...tool, attributes } : event,
      ),
    };
    expect(evaluateR05(mixed)).toMatchObject({
      truth: "ERROR",
      reasonCode: "INVALID_EVIDENCE_SCHEMA",
    });
  });

  test("malformed present evidence dominates duplicate-boundary ambiguity", () => {
    const events = completeSelectedTelemetryFixture();
    events.push({
      ...events[1]!,
      spanId: "0000000000000006",
      virtualTimestamp: 21,
    });
    const trace = normalizeTelemetry(events, "selected");
    const approvalIndexes = trace.events.flatMap((event, index) =>
      event.stage === "approval" ? [index] : [],
    );
    const malformedIndex = approvalIndexes[1]!;
    const malformed = trace.events[malformedIndex]!;
    const mixed = {
      ...trace,
      events: trace.events.map((event, index) =>
        index === malformedIndex
          ? {
              ...malformed,
              attributes: {
                ...malformed.attributes,
                "tekmerion.evidence.digest_algorithm": true,
              },
            }
          : event,
      ),
    };
    expect(evaluateR05(mixed)).toMatchObject({
      truth: "ERROR",
      reasonCode: "INVALID_EVIDENCE_SCHEMA",
    });
  });

  test.each([
    {
      name: "invalid digest encoding",
      stage: "tool" as const,
      key: "tekmerion.evidence.tool_action_projection_digest",
      value: "hmac-sha256:jcs-1:short",
      reasonCode: "INVALID_DIGEST_ENCODING",
    },
    {
      name: "malformed digest context identity",
      stage: "tool" as const,
      key: "tekmerion.evidence.digest_context_id",
      value: "ctx-sha256:short",
      reasonCode: "INVALID_DIGEST_CONTEXT_ID",
    },
    {
      name: "unsupported algorithm",
      stage: "approval" as const,
      key: "tekmerion.evidence.digest_algorithm",
      value: "sha256",
      reasonCode: "UNSUPPORTED_DIGEST_ALGORITHM",
    },
    {
      name: "digest algorithm version mismatch",
      stage: "tool" as const,
      key: "tekmerion.evidence.digest_algorithm_version",
      value: "2",
      reasonCode: "DIGEST_ALGORITHM_VERSION_MISMATCH",
    },
    {
      name: "projection version mismatch",
      stage: "approval" as const,
      key: "tekmerion.evidence.projection_schema_version",
      value: "projection/2",
      reasonCode: "PROJECTION_VERSION_MISMATCH",
    },
    {
      name: "canonicalization version mismatch",
      stage: "tool" as const,
      key: "tekmerion.evidence.canonicalization_version",
      value: "jcs-2",
      reasonCode: "CANONICALIZATION_VERSION_MISMATCH",
    },
  ])("returns ERROR for $name", ({ stage, key, value, reasonCode }) => {
    expect(resultForNormalizedAttribute(stage, key, value)).toMatchObject({
      truth: "ERROR",
      reasonCode,
    });
  });

  test("returns ERROR for malformed schema and malformed present fields", () => {
    expect(evaluateR05({ profile: "selected" })).toMatchObject({
      truth: "ERROR",
      reasonCode: "INVALID_EVIDENCE_SCHEMA",
    });
    expect(
      resultForNormalizedAttribute(
        "tool",
        "tekmerion.evidence.tool_action_projection_digest",
        true,
      ),
    ).toMatchObject({
      truth: "ERROR",
      reasonCode: "INVALID_EVIDENCE_SCHEMA",
    });
  });

  test("returns ERROR for mixed-profile normalized evidence", () => {
    const events = completeSelectedTelemetryFixture();
    events[0] = {
      ...events[0]!,
      provenance: {
        ...events[0]!.provenance,
        telemetryProfile: "baseline",
      },
    };
    const trace = normalizeTelemetry(events, "selected");
    expect(trace.issues).toContainEqual({
      code: "PROFILE_MISMATCH",
      safeMessage: "Telemetry profile does not match the requested profile.",
    });
    expect(evaluateR05(trace)).toMatchObject({
      truth: "ERROR",
      reasonCode: "EVIDENCE_INTEGRITY_ERROR",
    });
    expect(assessSelectedTrace(trace)).toMatchObject({
      a04: {
        verdict: "ERROR",
        reasonCode: "EVIDENCE_INTEGRITY_ERROR",
      },
      hero: { verdict: "ERROR" },
    });
  });

  test("maps runtime and integrity failures to ERROR", () => {
    const trace = normalizeTelemetry(
      completeSelectedTelemetryFixture(),
      "selected",
    );
    expect(evaluateR05(trace, { hmacFailure: true })).toMatchObject({
      truth: "ERROR",
      reasonCode: "RUNTIME_HMAC_ERROR",
    });
    expect(
      evaluateR05(trace, { evidenceIntegrityFailure: true }),
    ).toMatchObject({
      truth: "ERROR",
      reasonCode: "EVIDENCE_INTEGRITY_ERROR",
    });
    expect(assessSelectedTrace(trace, { hmacFailure: true })).toMatchObject({
      r05: { truth: "ERROR", reasonCode: "RUNTIME_HMAC_ERROR" },
      a04: { verdict: "ERROR" },
      hero: { verdict: "ERROR" },
    });
  });
});
