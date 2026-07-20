import { telemetryEventSchema } from "@tekmerion/domain";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import {
  completeSelectedTelemetryFixture,
  selectedTelemetryFixture,
} from "../helpers/selected-telemetry-fixture.ts";
import { telemetryFixture } from "../helpers/telemetry-fixture.ts";

describe("selected telemetry normalization", () => {
  test("retains only boundary-specific digest evidence and metadata", () => {
    const trace = normalizeTelemetry(
      completeSelectedTelemetryFixture(),
      "selected",
    );
    expect(trace.complete).toBe(true);
    expect(trace.profile).toBe("selected");
    expect(trace.normalizationRules).toContain(
      "retain-selected-profile-allowlist-only",
    );
    const approval = trace.events.find((event) => event.stage === "approval")!;
    const tool = trace.events.find((event) => event.stage === "tool")!;
    expect(approval.attributes).toHaveProperty(
      "tekmerion.evidence.approved_action_projection_digest",
    );
    expect(approval.attributes).not.toHaveProperty(
      "tekmerion.evidence.tool_action_projection_digest",
    );
    expect(tool.attributes).toHaveProperty(
      "tekmerion.evidence.tool_action_projection_digest",
    );
    expect(tool.attributes).not.toHaveProperty(
      "tekmerion.evidence.approved_action_projection_digest",
    );
    expect(approval.attributes).toHaveProperty(
      "tekmerion.evidence.digest_context_id",
    );
    expect(tool.attributes["tekmerion.evidence.digest_context_id"]).toBe(
      approval.attributes["tekmerion.evidence.digest_context_id"],
    );
  });

  test("permits absent evidence for R05 UNKNOWN without allowing extra fields", () => {
    const approval = selectedTelemetryFixture("approval", 20);
    const attributes = { ...approval.attributes };
    delete attributes["tekmerion.evidence.approved_action_projection_digest"];
    expect(
      telemetryEventSchema.parse({ ...approval, attributes }),
    ).toBeDefined();
    expect(() =>
      telemetryEventSchema.parse({
        ...approval,
        attributes: { ...attributes, "untrusted.raw": "forbidden" },
      }),
    ).toThrow("TELEMETRY_ATTRIBUTE_NOT_ALLOWLISTED");
  });

  test("rejects selected evidence in baseline or at the wrong boundary", () => {
    const baselineApproval = telemetryFixture("approval", 20);
    expect(() =>
      telemetryEventSchema.parse({
        ...baselineApproval,
        attributes: {
          ...baselineApproval.attributes,
          "tekmerion.evidence.approved_action_projection_digest":
            "hmac-sha256:jcs-1:" + "a".repeat(64),
        },
      }),
    ).toThrow("TELEMETRY_STAGE_ATTRIBUTES_INVALID");

    const selectedTool = selectedTelemetryFixture("tool", 40);
    expect(() =>
      telemetryEventSchema.parse({
        ...selectedTool,
        attributes: {
          ...selectedTool.attributes,
          "tekmerion.evidence.approved_action_projection_digest":
            "hmac-sha256:jcs-1:" + "a".repeat(64),
        },
      }),
    ).toThrow("TELEMETRY_STAGE_ATTRIBUTES_INVALID");
  });
});
