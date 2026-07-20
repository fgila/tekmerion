import type { ExportResult } from "@opentelemetry/core";
import type { ReadableSpan, SpanExporter } from "@opentelemetry/sdk-trace-base";
import {
  TELEMETRY_PROVENANCE_VERSION,
  TELEMETRY_SCHEMA_VERSION,
  baselineAttributeNames,
  baselineSpanNames,
  canonicalJson,
  selectedEvidenceAttributeNames,
  telemetryEventSchema,
  workflowStages,
  type JsonPrimitive,
  type TelemetryEvent,
  type TelemetryProfile,
} from "@tekmerion/domain";

import {
  validateProjectStateOutput,
  writeProjectStateText,
} from "./state-files.ts";

const baselineAllowlist = new Set<string>(baselineAttributeNames);
const selectedAllowlist = new Set<string>([
  ...baselineAttributeNames,
  ...selectedEvidenceAttributeNames,
]);

function toVirtualMilliseconds(time: readonly [number, number]): number {
  return time[0] * 1_000 + Math.floor(time[1] / 1_000_000);
}

function toPrimitive(value: unknown): JsonPrimitive {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value))
  ) {
    return value;
  }
  throw new TypeError("TELEMETRY_UNSUPPORTED_ATTRIBUTE");
}

function filteredAttributes(
  attributes: ReadableSpan["attributes"] | undefined,
  profile: TelemetryProfile,
): Record<string, JsonPrimitive> {
  if (attributes === undefined) return {};
  const allowlist =
    profile === "baseline" ? baselineAllowlist : selectedAllowlist;
  const result: Record<string, JsonPrimitive> = {};
  for (const key of Object.keys(attributes).sort()) {
    if (allowlist.has(key)) {
      result[key] = toPrimitive(attributes[key]);
    }
  }
  return result;
}

function spanToTelemetryEvent(
  span: ReadableSpan,
  profile: TelemetryProfile,
): TelemetryEvent | undefined {
  const stageValue = span.attributes["tekmerion.workflow.stage"];
  const stage = workflowStages.find((candidate) => candidate === stageValue);
  if (stage === undefined) return undefined;

  const spanContext = span.spanContext();
  const parentSpanId = span.parentSpanContext?.spanId;
  const parsed = telemetryEventSchema.safeParse({
    schemaVersion: TELEMETRY_SCHEMA_VERSION,
    traceId: spanContext.traceId,
    spanId: spanContext.spanId,
    ...(parentSpanId === undefined ? {} : { parentSpanId }),
    name: baselineSpanNames[stage],
    stage,
    virtualTimestamp: toVirtualMilliseconds(span.startTime),
    attributes: filteredAttributes(span.attributes, profile),
    events: [],
    provenance: {
      telemetryProfile: profile,
      schemaVersion: TELEMETRY_PROVENANCE_VERSION,
    },
  });
  if (!parsed.success) {
    throw new Error("TELEMETRY_EVENT_INVALID");
  }
  return parsed.data;
}

function compareEvents(left: TelemetryEvent, right: TelemetryEvent): number {
  const timeDifference = left.virtualTimestamp - right.virtualTimestamp;
  if (timeDifference !== 0) return timeDifference;
  return (
    workflowStages.indexOf(left.stage) - workflowStages.indexOf(right.stage)
  );
}

export class LocalJsonlSpanExporter implements SpanExporter {
  readonly #workspaceRoot: string;
  readonly #relativePath: string;
  readonly #profile: TelemetryProfile;
  readonly #events: TelemetryEvent[] = [];
  #failure: Error | undefined;
  #closed = false;

  constructor(
    workspaceRoot: string,
    relativePath: string,
    profile: TelemetryProfile = "baseline",
  ) {
    validateProjectStateOutput(workspaceRoot, relativePath);
    this.#workspaceRoot = workspaceRoot;
    this.#relativePath = relativePath;
    this.#profile = profile;
  }

  export(
    spans: ReadableSpan[],
    resultCallback: (result: ExportResult) => void,
  ): void {
    if (this.#closed) {
      this.#failure = new Error("TELEMETRY_EXPORTER_CLOSED");
      resultCallback({ code: 1, error: this.#failure });
      return;
    }

    try {
      for (const span of spans) {
        const event = spanToTelemetryEvent(span, this.#profile);
        if (event !== undefined) this.#events.push(event);
      }
      resultCallback({ code: 0 });
    } catch (error) {
      this.#failure =
        error instanceof Error ? error : new Error("TELEMETRY_EXPORT_FAILED");
      resultCallback({ code: 1, error: this.#failure });
    }
  }

  #persist(): void {
    if (this.#failure !== undefined) throw this.#failure;
    const content = [...this.#events]
      .sort(compareEvents)
      .map((event) => canonicalJson(event))
      .join("\n");
    writeProjectStateText(
      this.#workspaceRoot,
      this.#relativePath,
      content === "" ? "" : `${content}\n`,
    );
  }

  async forceFlush(): Promise<void> {
    if (this.#closed) throw new Error("TELEMETRY_EXPORTER_CLOSED");
    this.#persist();
  }

  async shutdown(): Promise<void> {
    if (this.#closed) return;
    this.#persist();
    this.#closed = true;
  }

  assertHealthy(): void {
    if (this.#failure !== undefined) throw this.#failure;
  }

  events(): readonly TelemetryEvent[] {
    return this.#events.map((event) => telemetryEventSchema.parse(event));
  }
}
