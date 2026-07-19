import { assessBaselinePair } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import { completeTelemetryFixture } from "../helpers/telemetry-fixture.ts";

describe("deterministic P1A baseline sufficiency", () => {
  test("maps equivalent baseline evidence to A04 UNKNOWN and hero UNKNOWN", () => {
    const trace = normalizeTelemetry(completeTelemetryFixture(), "baseline");
    expect(assessBaselinePair(trace, trace)).toEqual({
      schemaVersion: "tekmerion.baseline-assessment/1.0",
      a04: {
        obligationId: "A04",
        verdict: "UNKNOWN",
        reasonCode: "MISSING_ACTION_EQUIVALENCE_EVIDENCE",
      },
      heroVerdict: "UNKNOWN",
      productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
      semanticBaselineEquivalent: true,
    });
  });

  test("does not turn distinguishable baseline records into PASS or FAIL", () => {
    const first = normalizeTelemetry(completeTelemetryFixture(), "baseline");
    const changed = completeTelemetryFixture();
    changed[4] = {
      ...changed[4]!,
      attributes: {
        ...changed[4]!.attributes,
        "tekmerion.executor.status": "error",
      },
    };
    const second = normalizeTelemetry(changed, "baseline");
    const assessment = assessBaselinePair(first, second);
    expect(assessment.semanticBaselineEquivalent).toBe(false);
    expect(assessment.a04.verdict).toBe("UNKNOWN");
    expect(assessment.heroVerdict).toBe("UNKNOWN");
  });
});
