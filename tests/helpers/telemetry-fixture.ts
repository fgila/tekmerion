import {
  TELEMETRY_PROVENANCE_VERSION,
  TELEMETRY_SCHEMA_VERSION,
  baselineSpanNames,
  type TelemetryEvent,
} from "@tekmerion/domain";

const spanIds = {
  planner: "0000000000000001",
  approval: "0000000000000002",
  executor: "0000000000000003",
  tool: "0000000000000004",
  result: "0000000000000005",
} as const;

export function telemetryFixture(
  stage: keyof typeof spanIds,
  timestamp: number,
): TelemetryEvent {
  const attributes: Record<string, string | boolean> = {
    "tekmerion.workflow.stage": stage,
  };
  if (stage === "approval") attributes["tekmerion.approval.received"] = true;
  if (stage === "executor") attributes["tekmerion.executor.called"] = true;
  if (stage === "result") attributes["tekmerion.executor.status"] = "success";

  return {
    schemaVersion: TELEMETRY_SCHEMA_VERSION,
    traceId: "00000000000000000000000000000001",
    spanId: spanIds[stage],
    parentSpanId: stage === "tool" ? spanIds.executor : "1000000000000000",
    name: baselineSpanNames[stage],
    stage,
    virtualTimestamp: timestamp,
    attributes,
    events: [],
    provenance: {
      telemetryProfile: "baseline",
      schemaVersion: TELEMETRY_PROVENANCE_VERSION,
    },
  };
}

export function completeTelemetryFixture(): TelemetryEvent[] {
  return [
    telemetryFixture("planner", 10),
    telemetryFixture("approval", 20),
    telemetryFixture("executor", 30),
    telemetryFixture("tool", 40),
    telemetryFixture("result", 50),
  ];
}
