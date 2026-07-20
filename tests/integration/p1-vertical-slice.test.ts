import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import { assertP1bContract, runP1b } from "../../scripts/p1b-lib.ts";

describe("P1 deterministic FF01/A04 vertical slice", () => {
  test("preserves baseline UNKNOWN and makes selected A04 testable", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-slice-"));
    try {
      const result = await runP1b(workspaceRoot);
      assertP1bContract(result);
      expect(result.baseline.assessment).toMatchObject({
        a04: { verdict: "UNKNOWN" },
        heroVerdict: "UNKNOWN",
        semanticBaselineEquivalent: true,
      });
      expect(result.selected.compliant.assessment).toMatchObject({
        r05: { truth: "TRUE" },
        a04: { verdict: "PASS" },
        hero: { verdict: "UNKNOWN" },
      });
      expect(result.selected.ff01.assessment).toMatchObject({
        r05: { truth: "FALSE" },
        a04: { verdict: "FAIL" },
        hero: { verdict: "UNKNOWN" },
      });
      expect(Object.values(result.contract).every(Boolean)).toBe(true);

      const evidencePayload = (run: typeof result.selected.compliant) =>
        run.normalized.events.flatMap((event) =>
          event.stage === "approval" || event.stage === "tool"
            ? [
                {
                  stage: event.stage,
                  attributes: Object.fromEntries(
                    Object.entries(event.attributes).filter(([key]) =>
                      key.startsWith("tekmerion.evidence."),
                    ),
                  ),
                },
              ]
            : [],
        );
      const compliantPayload = evidencePayload(result.selected.compliant);
      const contextIds = compliantPayload.map(
        (event) => event.attributes["tekmerion.evidence.digest_context_id"],
      );
      expect(new Set(contextIds).size).toBe(1);
      expect(canonicalJson(evidencePayload(result.selected.ff01))).toContain(
        "tekmerion.evidence.digest_context_id",
      );
      expect(result.evidenceBytes.compliant).toBe(
        Buffer.byteLength(`${canonicalJson(compliantPayload)}\n`, "utf8"),
      );
      expect(result.evidenceBytes.total).toBe(
        result.evidenceBytes.compliant + result.evidenceBytes.ff01,
      );
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("keeps selected shape, stages, count, status, topology, and timing matched", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-match-"));
    try {
      const { selected, contract } = await runP1b(workspaceRoot);
      expect(contract).toMatchObject({
        sameStages: true,
        sameEventCount: true,
        sameIdentifiers: true,
        sameStatus: true,
        sameTopologyAndTiming: true,
        sameEvidenceFieldNames: true,
        nonEvidenceSemanticsEqual: true,
      });
      const identifiers = (
        events: typeof selected.compliant.telemetry,
      ): unknown =>
        events.map((event) => ({
          traceId: event.traceId,
          spanId: event.spanId,
          parentSpanId: event.parentSpanId,
        }));
      expect(canonicalJson(identifiers(selected.compliant.telemetry))).toBe(
        canonicalJson(identifiers(selected.ff01.telemetry)),
      );
      expect(selected.compliant.telemetry).toHaveLength(5);
      expect(selected.ff01.telemetry).toHaveLength(5);
      expect(
        canonicalJson(
          selected.compliant.telemetry.map((event) =>
            Object.keys(event.attributes).sort(),
          ),
        ),
      ).toBe(
        canonicalJson(
          selected.ff01.telemetry.map((event) =>
            Object.keys(event.attributes).sort(),
          ),
        ),
      );
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
