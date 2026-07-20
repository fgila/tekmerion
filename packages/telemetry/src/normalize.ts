import {
  baselineAttributeNames,
  baselineNormalizationRules,
  baselineSpanNames,
  canonicalJson,
  normalizedTraceSchema,
  selectedEvidenceAttributeNames,
  selectedNormalizationRules,
  telemetryEventSchema,
  telemetryProfileSchema,
  workflowStages,
  type JsonPrimitive,
  type NormalizationIssue,
  type NormalizedTrace,
  type TelemetryEvent,
  type TelemetryProfile,
} from "@tekmerion/domain";

import { assertNoDuplicateJsonKeys } from "./json-ingest.ts";
import { readProjectStateBytes } from "./state-files.ts";

const stageOrder = new Map(
  workflowStages.map((stage, index) => [stage, index]),
);
const baselineAttributeAllowlist = new Set<string>(baselineAttributeNames);
const selectedAttributeAllowlist = new Set<string>([
  ...baselineAttributeNames,
  ...selectedEvidenceAttributeNames,
]);

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function safeAttributes(
  attributes: Readonly<Record<string, JsonPrimitive>>,
  profile: TelemetryProfile,
): Record<string, JsonPrimitive> {
  const allowlist =
    profile === "baseline"
      ? baselineAttributeAllowlist
      : selectedAttributeAllowlist;
  const normalized: Record<string, JsonPrimitive> = {};
  for (const key of Object.keys(attributes).sort(compareText)) {
    if (allowlist.has(key)) normalized[key] = attributes[key] ?? null;
  }
  return normalized;
}

function decodeUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("TELEMETRY_INVALID_UTF8");
  }
}

function parseTelemetryLine(line: string): TelemetryEvent {
  assertNoDuplicateJsonKeys(line);
  let value: unknown;
  try {
    value = JSON.parse(line) as unknown;
  } catch {
    throw new Error("TELEMETRY_JSON_INVALID");
  }
  canonicalJson(value);
  return telemetryEventSchema.parse(value);
}

export function readTelemetryJsonl(
  workspaceRoot: string,
  relativePath: string,
): TelemetryEvent[] {
  const text = decodeUtf8(readProjectStateBytes(workspaceRoot, relativePath));
  if (text === "") return [];
  const withoutTrailingNewline = text.endsWith("\n") ? text.slice(0, -1) : text;
  const lines = withoutTrailingNewline.split("\n");
  if (lines.some((line) => line === "")) {
    throw new Error("TELEMETRY_JSONL_EMPTY_RECORD");
  }
  return lines.map(parseTelemetryLine);
}

function timestampsFollowWorkflow(events: readonly TelemetryEvent[]): boolean {
  for (const earlier of events) {
    const earlierOrder = stageOrder.get(earlier.stage);
    if (earlierOrder === undefined) return false;
    for (const later of events) {
      const laterOrder = stageOrder.get(later.stage);
      if (laterOrder === undefined) return false;
      if (
        earlierOrder < laterOrder &&
        earlier.virtualTimestamp >= later.virtualTimestamp
      ) {
        return false;
      }
    }
  }
  return true;
}

function topologyIsValid(events: readonly TelemetryEvent[]): boolean {
  if (events.length !== workflowStages.length) return false;
  const traceIds = new Set(events.map((event) => event.traceId));
  const eventsByStage = new Map(events.map((event) => [event.stage, event]));
  const executor = eventsByStage.get("executor");
  const tool = eventsByStage.get("tool");
  const spanIds = new Set(events.map((event) => event.spanId));
  if (eventsByStage.size !== workflowStages.length) return false;
  if (spanIds.size !== events.length) return false;
  if (events.some((event) => event.parentSpanId === event.spanId)) return false;

  const rootChildren = events.filter((event) => event.stage !== "tool");
  const rootParentIds = new Set(
    rootChildren.map((event) => event.parentSpanId),
  );
  const rootParentId = rootChildren[0]?.parentSpanId;
  return (
    traceIds.size === 1 &&
    executor !== undefined &&
    tool !== undefined &&
    tool.parentSpanId === executor.spanId &&
    rootParentIds.size === 1 &&
    !rootParentIds.has(undefined) &&
    rootParentId !== undefined &&
    !spanIds.has(rootParentId)
  );
}

function compareIssues(
  left: NormalizationIssue,
  right: NormalizationIssue,
): number {
  const codeOrder = compareText(left.code, right.code);
  return codeOrder === 0
    ? compareText(left.safeMessage, right.safeMessage)
    : codeOrder;
}

export function normalizeTelemetry(
  input: readonly unknown[],
  requestedProfile: TelemetryProfile,
): NormalizedTrace {
  const profile = telemetryProfileSchema.parse(requestedProfile);
  const parsed = input.map((event) => {
    canonicalJson(event);
    return telemetryEventSchema.parse(event);
  });
  const issues: NormalizationIssue[] = [];

  const identities = new Set<string>();
  for (const event of parsed) {
    const identity = `${event.traceId}:${event.spanId}`;
    if (identities.has(identity)) {
      issues.push({
        code: "DUPLICATE_IDENTITY",
        safeMessage: "A trace/span identity appears more than once.",
      });
    }
    identities.add(identity);
    if (event.provenance.telemetryProfile !== profile) {
      issues.push({
        code: "PROFILE_MISMATCH",
        safeMessage: "Telemetry profile does not match the requested profile.",
      });
    }
  }

  const stageCounts = new Map(
    workflowStages.map((stage) => [
      stage,
      parsed.filter((event) => event.stage === stage).length,
    ]),
  );
  if (workflowStages.some((stage) => stageCounts.get(stage) !== 1)) {
    issues.push({
      code: "UNEXPECTED_STAGE_COUNT",
      safeMessage:
        "The trace does not contain exactly one event per required stage.",
    });
  }

  for (const stage of workflowStages) {
    if (stageCounts.get(stage) === 0) {
      issues.push({
        code: "MISSING_STAGE",
        safeMessage: `Required stage is missing: ${stage}.`,
      });
    }
  }

  if (!timestampsFollowWorkflow(parsed)) {
    issues.push({
      code: "ORDERING_INVALID",
      safeMessage:
        "Trace timestamps cannot represent the required workflow ordering.",
    });
  }

  if (!topologyIsValid(parsed)) {
    issues.push({
      code: "TOPOLOGY_INVALID",
      safeMessage:
        "Trace parentage does not match the baseline workflow topology.",
    });
  }
  issues.sort(compareIssues);

  const events = [...parsed]
    .sort((left, right) => {
      const timestampOrder = left.virtualTimestamp - right.virtualTimestamp;
      if (timestampOrder !== 0) return timestampOrder;
      const stageDifference =
        (stageOrder.get(left.stage) ?? Number.MAX_SAFE_INTEGER) -
        (stageOrder.get(right.stage) ?? Number.MAX_SAFE_INTEGER);
      if (stageDifference !== 0) return stageDifference;
      return compareText(left.spanId, right.spanId);
    })
    .map((event) => ({
      name: baselineSpanNames[event.stage],
      stage: event.stage,
      attributes: safeAttributes(event.attributes, profile),
      events: [],
    }));

  return normalizedTraceSchema.parse({
    schemaVersion: "tekmerion.normalized-trace/1.0",
    profile,
    complete: issues.length === 0,
    events,
    issues,
    normalizationRules:
      profile === "baseline"
        ? baselineNormalizationRules
        : selectedNormalizationRules,
  });
}

export function semanticTraceJson(trace: NormalizedTrace): string {
  return canonicalJson(normalizedTraceSchema.parse(trace));
}
