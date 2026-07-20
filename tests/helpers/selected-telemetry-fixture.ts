import {
  ACTION_CANONICALIZATION_VERSION,
  ACTION_DIGEST_ALGORITHM,
  ACTION_DIGEST_ALGORITHM_VERSION,
  ACTION_PROJECTION_SCHEMA_VERSION,
  TELEMETRY_PROVENANCE_VERSION,
  type JsonPrimitive,
  type TelemetryEvent,
} from "@tekmerion/domain";

import { telemetryFixture } from "./telemetry-fixture.ts";

export const APPROVED_DIGEST = `hmac-sha256:jcs-1:${"a".repeat(64)}`;
export const TOOL_DIGEST = `hmac-sha256:jcs-1:${"b".repeat(64)}`;
export const DIGEST_CONTEXT_ID = `ctx-sha256:${"c".repeat(64)}`;
export const OTHER_DIGEST_CONTEXT_ID = `ctx-sha256:${"d".repeat(64)}`;

const evidenceMetadata: Readonly<Record<string, JsonPrimitive>> = {
  "tekmerion.evidence.digest_context_id": DIGEST_CONTEXT_ID,
  "tekmerion.evidence.digest_algorithm": ACTION_DIGEST_ALGORITHM,
  "tekmerion.evidence.digest_algorithm_version":
    ACTION_DIGEST_ALGORITHM_VERSION,
  "tekmerion.evidence.projection_schema_version":
    ACTION_PROJECTION_SCHEMA_VERSION,
  "tekmerion.evidence.canonicalization_version":
    ACTION_CANONICALIZATION_VERSION,
};

export function selectedTelemetryFixture(
  stage: TelemetryEvent["stage"],
  timestamp: number,
  digestOverrides: Readonly<Record<string, JsonPrimitive>> = {},
): TelemetryEvent {
  const baseline = telemetryFixture(stage, timestamp);
  const evidence =
    stage === "approval"
      ? {
          ...evidenceMetadata,
          "tekmerion.evidence.approved_action_projection_digest":
            APPROVED_DIGEST,
        }
      : stage === "tool"
        ? {
            ...evidenceMetadata,
            "tekmerion.evidence.tool_action_projection_digest": APPROVED_DIGEST,
          }
        : {};
  return {
    ...baseline,
    attributes: { ...baseline.attributes, ...evidence, ...digestOverrides },
    provenance: {
      telemetryProfile: "selected",
      schemaVersion: TELEMETRY_PROVENANCE_VERSION,
    },
  };
}

export function completeSelectedTelemetryFixture(
  toolDigest = APPROVED_DIGEST,
  toolContextId = DIGEST_CONTEXT_ID,
): TelemetryEvent[] {
  return [
    selectedTelemetryFixture("planner", 10),
    selectedTelemetryFixture("approval", 20),
    selectedTelemetryFixture("executor", 30),
    selectedTelemetryFixture("tool", 40, {
      "tekmerion.evidence.tool_action_projection_digest": toolDigest,
      "tekmerion.evidence.digest_context_id": toolContextId,
    }),
    selectedTelemetryFixture("result", 50),
  ];
}
