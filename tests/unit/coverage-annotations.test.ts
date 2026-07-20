import type { TelemetryEvent } from "@tekmerion/domain";
import { R05_COVERAGE_ANNOTATION, evaluateR05 } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import {
  TOOL_DIGEST,
  completeSelectedTelemetryFixture,
} from "../helpers/selected-telemetry-fixture.ts";

describe("R05 human-approved A04 coverage annotation", () => {
  test("declares only Q04/Q06 dependencies and A04 coverage", () => {
    expect(R05_COVERAGE_ANNOTATION).toEqual({
      predicateId: "R05",
      requiredProbeIds: ["Q04", "Q06"],
      coversObligationIds: ["A04"],
      coverageReviewStatus: "human-approved",
      evaluatorId: "approved_action_equals_actual_tool_action",
      coverageRationale:
        "Independently recomputed approval-bound and tool-bound canonical action projections cover A04 action equivalence only.",
    });
  });

  test("has positive, adversarial, missing, ambiguous, and error behavior", () => {
    const positive = normalizeTelemetry(
      completeSelectedTelemetryFixture(),
      "selected",
    );
    const adversarial = normalizeTelemetry(
      completeSelectedTelemetryFixture(TOOL_DIGEST),
      "selected",
    );
    const missingEvents = completeSelectedTelemetryFixture();
    const approval = missingEvents[1]!;
    const missingAttributes = { ...approval.attributes };
    delete missingAttributes[
      "tekmerion.evidence.approved_action_projection_digest"
    ];
    missingEvents[1] = { ...approval, attributes: missingAttributes };
    const duplicateEvents: TelemetryEvent[] =
      completeSelectedTelemetryFixture();
    duplicateEvents.push({
      ...duplicateEvents[3]!,
      spanId: "0000000000000006",
      virtualTimestamp: 41,
    });
    const normalized = normalizeTelemetry(
      completeSelectedTelemetryFixture(),
      "selected",
    );
    const malformed = {
      ...normalized,
      events: normalized.events.map((event) =>
        event.stage === "tool"
          ? {
              ...event,
              attributes: {
                ...event.attributes,
                "tekmerion.evidence.tool_action_projection_digest": "invalid",
              },
            }
          : event,
      ),
    };

    expect(evaluateR05(positive).truth).toBe("TRUE");
    expect(evaluateR05(adversarial).truth).toBe("FALSE");
    expect(
      evaluateR05(normalizeTelemetry(missingEvents, "selected")).truth,
    ).toBe("UNKNOWN");
    expect(
      evaluateR05(normalizeTelemetry(duplicateEvents, "selected")).truth,
    ).toBe("UNKNOWN");
    expect(evaluateR05(malformed).truth).toBe("ERROR");
  });
});
