import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { canonicalJson, type TelemetryEvent } from "@tekmerion/domain";
import { assessBaselinePair } from "@tekmerion/proof";
import { normalizeTelemetry, semanticTraceJson } from "@tekmerion/telemetry";

import { runP1aPair } from "../../scripts/p1a-lib.ts";
import {
  completeTelemetryFixture,
  telemetryFixture,
} from "../helpers/telemetry-fixture.ts";

function normalizedDifference(events: readonly TelemetryEvent[]) {
  const baseline = normalizeTelemetry(completeTelemetryFixture(), "baseline");
  const changed = normalizeTelemetry(events, "baseline");
  expect(semanticTraceJson(changed)).not.toBe(semanticTraceJson(baseline));
  const assessment = assessBaselinePair(baseline, changed);
  expect(assessment.semanticBaselineEquivalent).toBe(false);
  expect(assessment.a04.verdict).toBe("UNKNOWN");
  expect(assessment.heroVerdict).toBe("UNKNOWN");
  return changed;
}

describe("P1A normalizer non-degeneracy", () => {
  test("matched FF01 equality is caused by absent claim evidence, not a constant comparator", async () => {
    const workspaceRoot = mkdtempSync(
      join(tmpdir(), "tekmerion-p1a-nondegenerate-"),
    );
    try {
      const pair = await runP1aPair(workspaceRoot);
      expect(pair.first.workflow.controlPlane.actionsEquivalent).toBe(true);
      expect(pair.second.workflow.controlPlane.actionsEquivalent).toBe(false);
      expect(semanticTraceJson(pair.first.normalized)).toBe(
        semanticTraceJson(pair.second.normalized),
      );
      expect(pair.assessment.semanticBaselineEquivalent).toBe(true);
      expect(pair.assessment.a04.reasonCode).toBe(
        "MISSING_ACTION_EQUIVALENCE_EVIDENCE",
      );

      // FF01 changes only the isolated approved/invoked action projections.
      // The baseline allowlist has no projection field, while the mutations
      // below prove that ordinary status, count, order, and stage semantics
      // are retained and compared rather than normalized to a constant.
      expect(canonicalJson(pair.first.normalized.events)).toBe(
        canonicalJson(pair.second.normalized.events),
      );
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("detects generic status, count, temporal order, missing stage, and duplicate stage changes", () => {
    const differentStatus = completeTelemetryFixture();
    differentStatus[4] = {
      ...differentStatus[4]!,
      attributes: {
        ...differentStatus[4]!.attributes,
        "tekmerion.executor.status": "error",
      },
    };
    expect(normalizedDifference(differentStatus).complete).toBe(true);

    const differentCount = completeTelemetryFixture();
    differentCount.push({
      ...telemetryFixture("result", 60),
      spanId: "0000000000000006",
    });
    expect(
      normalizedDifference(differentCount).issues.map((issue) => issue.code),
    ).toContain("UNEXPECTED_STAGE_COUNT");

    const differentTemporalOrder = completeTelemetryFixture();
    differentTemporalOrder[0] = {
      ...differentTemporalOrder[0]!,
      virtualTimestamp: 25,
    };
    expect(
      normalizedDifference(differentTemporalOrder).issues.map(
        (issue) => issue.code,
      ),
    ).toContain("TOPOLOGY_INVALID");

    const missingStage = completeTelemetryFixture().filter(
      (event) => event.stage !== "approval",
    );
    expect(
      normalizedDifference(missingStage).issues.map((issue) => issue.code),
    ).toContain("MISSING_STAGE");

    const duplicateStage = completeTelemetryFixture();
    duplicateStage[4] = {
      ...telemetryFixture("tool", 50),
      spanId: "0000000000000006",
    };
    const duplicate = normalizedDifference(duplicateStage);
    expect(
      duplicate.events.filter((event) => event.stage === "tool"),
    ).toHaveLength(2);
    expect(duplicate.issues.map((issue) => issue.code)).toContain(
      "UNEXPECTED_STAGE_COUNT",
    );
  });

  test("rejects a different stage name before normalization", () => {
    const events = completeTelemetryFixture();
    events[3] = { ...events[3]!, name: "tekmerion.tool.unapproved_name" };
    expect(() => normalizeTelemetry(events, "baseline")).toThrow(
      "TELEMETRY_SPAN_NAME_MISMATCH",
    );
  });
});
