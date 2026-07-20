import {
  baselineAttributeNames,
  canonicalJson,
  p2NormalizationRules,
  p2NormalizedTraceSchema,
  telemetryEventSchema,
  workflowStages,
  type JsonPrimitive,
  type P2NormalizationIssue,
  type P2NormalizedTrace,
  type TelemetryEvent,
} from "@tekmerion/domain";

const stageOrder = new Map(
  workflowStages.map((stage, index) => [stage, index]),
);
const baselineAllowlist = new Set<string>(baselineAttributeNames);

function compareText(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareEvents(left: TelemetryEvent, right: TelemetryEvent): number {
  const timestampOrder = left.virtualTimestamp - right.virtualTimestamp;
  if (timestampOrder !== 0) return timestampOrder;
  const stageDifference =
    (stageOrder.get(left.stage) ?? Number.MAX_SAFE_INTEGER) -
    (stageOrder.get(right.stage) ?? Number.MAX_SAFE_INTEGER);
  if (stageDifference !== 0) return stageDifference;
  const traceOrder = compareText(left.traceId, right.traceId);
  if (traceOrder !== 0) return traceOrder;
  const spanOrder = compareText(left.spanId, right.spanId);
  return spanOrder === 0
    ? compareText(canonicalJson(left), canonicalJson(right))
    : spanOrder;
}

function safeAttributes(
  attributes: Readonly<Record<string, JsonPrimitive>>,
): Record<string, JsonPrimitive> {
  const result: Record<string, JsonPrimitive> = {};
  for (const key of Object.keys(attributes).sort(compareText)) {
    if (baselineAllowlist.has(key)) result[key] = attributes[key] ?? null;
  }
  return result;
}

function timestampsFollowWorkflow(events: readonly TelemetryEvent[]): boolean {
  for (const earlier of events) {
    for (const later of events) {
      const earlierOrder = stageOrder.get(earlier.stage);
      const laterOrder = stageOrder.get(later.stage);
      if (earlierOrder === undefined || laterOrder === undefined) return false;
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
  const spanIds = new Set(events.map((event) => event.spanId));
  const byStage = new Map(events.map((event) => [event.stage, event]));
  const executor = byStage.get("executor");
  const tool = byStage.get("tool");
  if (
    traceIds.size !== 1 ||
    spanIds.size !== events.length ||
    byStage.size !== workflowStages.length ||
    executor === undefined ||
    tool === undefined ||
    tool.parentSpanId !== executor.spanId
  ) {
    return false;
  }
  const rootChildren = events.filter((event) => event.stage !== "tool");
  const rootIds = new Set(rootChildren.map((event) => event.parentSpanId));
  const rootId = rootChildren[0]?.parentSpanId;
  return (
    rootIds.size === 1 &&
    rootId !== undefined &&
    !spanIds.has(rootId) &&
    events.every((event) => event.parentSpanId !== event.spanId)
  );
}

function compareIssues(
  left: P2NormalizationIssue,
  right: P2NormalizationIssue,
): number {
  const codeOrder = compareText(left.code, right.code);
  if (codeOrder !== 0) return codeOrder;
  return compareText(left.stage ?? "", right.stage ?? "");
}

export function normalizeP2Telemetry(
  input: readonly unknown[],
): P2NormalizedTrace {
  const parsed = input.map((event) => {
    canonicalJson(event);
    return telemetryEventSchema.parse(event);
  });
  const sorted = [...parsed].sort(compareEvents);
  const issues: P2NormalizationIssue[] = [];

  const identityCounts = new Map<string, number>();
  for (const event of sorted) {
    const identity = `${event.traceId}:${event.spanId}`;
    identityCounts.set(identity, (identityCounts.get(identity) ?? 0) + 1);
    if (event.provenance.telemetryProfile !== "baseline") {
      issues.push({ code: "PROFILE_MISMATCH" });
    }
  }
  if ([...identityCounts.values()].some((count) => count > 1)) {
    issues.push({ code: "DUPLICATE_IDENTITY" });
  }

  const stageCounts = new Map(
    workflowStages.map((stage) => [
      stage,
      sorted.filter((event) => event.stage === stage).length,
    ]),
  );
  if (workflowStages.some((stage) => stageCounts.get(stage) !== 1)) {
    issues.push({ code: "UNEXPECTED_STAGE_COUNT" });
  }
  for (const stage of workflowStages) {
    if (stageCounts.get(stage) === 0) {
      issues.push({ code: "MISSING_STAGE", stage });
    }
  }
  if (!timestampsFollowWorkflow(sorted)) {
    issues.push({ code: "ORDERING_INVALID" });
  }
  if (!topologyIsValid(sorted)) {
    issues.push({ code: "TOPOLOGY_INVALID" });
  }

  const traceGroups = new Map<string, number>();
  for (const event of sorted) {
    if (!traceGroups.has(event.traceId)) {
      traceGroups.set(event.traceId, traceGroups.size);
    }
  }
  const occurrenceByIdentity = new Map<TelemetryEvent, number>();
  const occurrences = new Map<string, number>();
  for (const event of sorted) {
    const occurrence = (occurrences.get(event.stage) ?? 0) + 1;
    occurrences.set(event.stage, occurrence);
    occurrenceByIdentity.set(event, occurrence);
  }

  const rootCandidates = sorted
    .filter((event) => event.stage !== "tool")
    .map((event) => event.parentSpanId);
  const rootParentId =
    rootCandidates.length > 0 &&
    rootCandidates.every((candidate) => candidate === rootCandidates[0])
      ? rootCandidates[0]
      : undefined;
  const externalParents = new Map<string, number>();
  const firstTimestamp = sorted[0]?.virtualTimestamp ?? 0;
  const events = sorted.map((event) => {
    const parentCandidates =
      event.parentSpanId === undefined
        ? []
        : sorted.filter(
            (candidate) =>
              candidate.traceId === event.traceId &&
              candidate.spanId === event.parentSpanId,
          );
    let parent:
      | { readonly kind: "workflow-root" }
      | {
          readonly kind: "stage";
          readonly stage: TelemetryEvent["stage"];
          readonly occurrence: number;
        }
      | { readonly kind: "missing" }
      | { readonly kind: "external"; readonly ordinal: number }
      | { readonly kind: "ambiguous"; readonly candidateCount: number };
    if (event.parentSpanId === undefined) {
      parent = { kind: "missing" };
    } else if (parentCandidates.length === 1) {
      const candidate = parentCandidates[0];
      if (candidate === undefined) throw new Error("P2_PARENT_UNREACHABLE");
      parent = {
        kind: "stage",
        stage: candidate.stage,
        occurrence: occurrenceByIdentity.get(candidate) ?? 1,
      };
    } else if (parentCandidates.length > 1) {
      parent = {
        kind: "ambiguous",
        candidateCount: parentCandidates.length,
      };
    } else if (event.parentSpanId === rootParentId) {
      parent = { kind: "workflow-root" };
    } else {
      if (!externalParents.has(event.parentSpanId)) {
        externalParents.set(event.parentSpanId, externalParents.size);
      }
      parent = {
        kind: "external",
        ordinal: externalParents.get(event.parentSpanId) ?? 0,
      };
    }
    return {
      name: event.name,
      stage: event.stage,
      occurrence: occurrenceByIdentity.get(event) ?? 1,
      relativeTimestamp: event.virtualTimestamp - firstTimestamp,
      traceGroup: traceGroups.get(event.traceId) ?? 0,
      parent,
      attributes: safeAttributes(event.attributes),
      events: [],
    };
  });

  issues.sort(compareIssues);
  return p2NormalizedTraceSchema.parse({
    schemaVersion: "tekmerion.p2-normalized-trace/1.0",
    complete: issues.length === 0,
    events,
    issues,
    normalizationRules: p2NormalizationRules,
  });
}

export function semanticP2TraceJson(trace: P2NormalizedTrace): string {
  return canonicalJson(p2NormalizedTraceSchema.parse(trace));
}
