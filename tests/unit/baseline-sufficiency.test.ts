import { canonicalJson } from "@tekmerion/domain";
import {
  assessAlreadyTestableControl,
  assessP2BaselinePair,
  assessSelectedTrace,
} from "@tekmerion/proof";
import { normalizeP2Telemetry, normalizeTelemetry } from "@tekmerion/telemetry";

import {
  completeSelectedTelemetryFixture,
  TOOL_DIGEST,
} from "../helpers/selected-telemetry-fixture.ts";
import { completeTelemetryFixture } from "../helpers/telemetry-fixture.ts";

describe("P2 baseline sufficiency analysis", () => {
  test("returns UNKNOWN and never PASS when claim-specific evidence is absent", () => {
    const normalized = normalizeP2Telemetry(completeTelemetryFixture());
    const result = assessP2BaselinePair(
      normalized,
      structuredClone(normalized),
    );
    expect(result).toEqual({
      schemaVersion: "tekmerion.p2-baseline-assessment/1.0",
      heroVerdict: "UNKNOWN",
      productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
      reasonCode: "CLAIM_SPECIFIC_EVIDENCE_ABSENT",
      missingObligationIds: ["A01", "A02", "A03", "A04", "A05", "A06", "A07"],
      semanticBaselineEquivalent: true,
      recommendedProbeIds: [],
    });
    expect(canonicalJson(result)).not.toContain("PASS");
  });

  test("is invariant to matched-pair presentation order", () => {
    const first = normalizeP2Telemetry(completeTelemetryFixture());
    const second = structuredClone(first);
    expect(assessP2BaselinePair(second, first)).toEqual(
      assessP2BaselinePair(first, second),
    );
    expect(assessP2BaselinePair(second, first).heroVerdict).toBe("UNKNOWN");
  });

  test("rejects a generically distinguishable pair instead of calling it untestable", () => {
    const first = normalizeP2Telemetry(completeTelemetryFixture());
    const changed = completeTelemetryFixture();
    changed.pop();
    const second = normalizeP2Telemetry(changed);
    expect(() => assessP2BaselinePair(first, second)).toThrow(
      "P2_BASELINE_PAIR_NOT_MATCHED",
    );
  });

  test("recognizes the separated A04 evidence control without recommendations", () => {
    const first = assessSelectedTrace(
      normalizeTelemetry(completeSelectedTelemetryFixture(), "selected"),
    );
    const second = assessSelectedTrace(
      normalizeTelemetry(
        completeSelectedTelemetryFixture(TOOL_DIGEST),
        "selected",
      ),
    );
    expect(first.a04.verdict).toBe("PASS");
    expect(second.a04.verdict).toBe("FAIL");
    expect(assessAlreadyTestableControl(first, second)).toEqual({
      schemaVersion: "tekmerion.already-testable-assessment/1.0",
      claimScope: "A04",
      productStatus: "ALREADY TESTABLE",
      observedVerdicts: ["PASS", "FAIL"],
      recommendedProbeIds: [],
    });
  });
});
