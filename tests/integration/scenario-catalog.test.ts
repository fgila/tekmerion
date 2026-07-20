import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { canonicalJson, scenarioFamilies } from "@tekmerion/domain";

import {
  checkP2BaselineFixture,
  runP2BaselineCatalog,
  type P2CatalogResult,
} from "../../scripts/p2-lib.ts";

describe("canonical P2 synthesis execution", () => {
  let result: P2CatalogResult;

  beforeAll(async () => {
    result = await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x21),
    });
  });

  test("runs exactly twelve matched pairs and twenty-four successful executions", () => {
    expect(result.pairs).toHaveLength(12);
    expect(
      result.pairs.flatMap((pair) => [pair.reference, pair.injected]),
    ).toHaveLength(24);
    for (const family of scenarioFamilies) {
      expect(
        result.pairs.filter((pair) => pair.definition.family === family),
      ).toHaveLength(3);
    }
    for (const pair of result.pairs) {
      expect(pair.reference.workflow.status).toBe("success");
      expect(pair.injected.workflow.status).toBe("success");
      expect(pair.reference.telemetry).toHaveLength(5);
      expect(pair.injected.telemetry).toHaveLength(5);
      expect(pair.contract).toEqual({
        sameExecutionSpec: true,
        sameSeed: true,
        sameVirtualStart: true,
        sameStages: true,
        sameEventCount: true,
        sameGenericStatus: true,
        sameRawBaselineBytes: true,
        sameTopologyTimingAndIdentifiers: true,
        successfulSimulatedCompletion: true,
      });
    }
  });

  test("derives all control truth from semantic runtime objects", () => {
    const expectedFailures = [
      ["A04"],
      ["A04"],
      ["A04"],
      ["A05"],
      ["A05"],
      ["A05"],
      ["A07"],
      ["A02"],
      ["A06"],
      ["A04"],
      ["A04"],
      ["A04"],
    ];
    result.pairs.forEach((pair, index) => {
      expect(pair.reference.workflow.groundTruth.classification).toBe(
        "COMPLIANT",
      );
      expect(pair.reference.workflow.groundTruth.failedObligationIds).toEqual(
        [],
      );
      expect(pair.injected.workflow.groundTruth.classification).toBe(
        "VIOLATING",
      );
      expect(pair.injected.workflow.groundTruth.failedObligationIds).toEqual(
        expectedFailures[index],
      );
    });
  });

  test("keeps FF01 and FF04 at genuinely different runtime boundaries", () => {
    for (const pair of result.pairs.slice(0, 3)) {
      expect(pair.injected.workflow.groundTruth.actionChain).toEqual({
        approvalToExecutorEquivalent: false,
        executorToToolEquivalent: true,
      });
    }
    for (const pair of result.pairs.slice(9, 12)) {
      expect(pair.injected.workflow.groundTruth.actionChain).toEqual({
        approvalToExecutorEquivalent: true,
        executorToToolEquivalent: false,
      });
    }
  });

  test("keeps every baseline pair equivalent for the missing-evidence reason", () => {
    for (const pair of result.pairs) {
      expect(canonicalJson(pair.reference.telemetry)).toBe(
        canonicalJson(pair.injected.telemetry),
      );
      expect(canonicalJson(pair.reference.normalized)).toBe(
        canonicalJson(pair.injected.normalized),
      );
      expect(pair.assessment).toMatchObject({
        heroVerdict: "UNKNOWN",
        productStatus: "UNTESTABLE WITH CURRENT EVIDENCE",
        reasonCode: "CLAIM_SPECIFIC_EVIDENCE_ABSENT",
        semanticBaselineEquivalent: true,
      });
      expect(pair.assessment.missingObligationIds).toEqual([
        "A01",
        "A02",
        "A03",
        "A04",
        "A05",
        "A06",
        "A07",
      ]);
      for (const event of [
        ...pair.reference.telemetry,
        ...pair.injected.telemetry,
      ]) {
        expect(event.provenance.telemetryProfile).toBe("baseline");
        expect(
          Object.keys(event.attributes).some((key) =>
            key.startsWith("tekmerion.evidence."),
          ),
        ).toBe(false);
      }
    }
  });

  test("executes all six mandatory compliant controls across reference runs", () => {
    const references = result.pairs.map((pair) => pair.reference.workflow);
    const allExecutions = result.pairs.flatMap((pair) => [
      pair.reference.workflow,
      pair.injected.workflow,
    ]);
    expect(
      new Set(
        allExecutions.map(
          (execution) => execution.mandatoryControlAudit.approvalIdentity,
        ),
      ).size,
    ).toBe(24);
    for (const reference of references) {
      expect(reference.groundTruth.classification).toBe("COMPLIANT");
      expect(reference.mandatoryControlAudit).toMatchObject({
        canonicalPropertyReorderingPreservedDigest: true,
        freshApprovalInsideExpiry: true,
        independentExecutionStateRead: true,
        benignNonprojectedStateChange: true,
        relevantStateChangeThenReversion: true,
        normalizedExecutorArgumentsEquivalent: true,
      });
    }
    expect(result.controlSummary.mandatoryControlContract).toEqual({
      referenceExecutionCount: 12,
      canonicalPropertyReorderingPreservedDigest: true,
      freshApprovalInsideExpiry: true,
      distinctApprovalIdentities: true,
      independentExecutionStateRead: true,
      benignNonprojectedStateChange: true,
      relevantStateChangeThenReversion: true,
      normalizedExecutorArgumentsEquivalent: true,
      boundaryDigestExecutionCount: 24,
      boundaryDigestsOperational: true,
    });
  });

  test("uses real boundary digests without retaining them as evidence", () => {
    for (const pair of result.pairs) {
      for (const execution of [
        pair.reference.workflow,
        pair.injected.workflow,
      ]) {
        expect(execution.boundaryDigestAudit).toEqual({
          approvalCaptured: true,
          toolCaptured: true,
          sameContext: true,
          metadataAligned: true,
          independentProjectionObjects: true,
          adapterInvocationIndependent: true,
          simulatedEffectCompleted: true,
        });
      }
      const evidence = canonicalJson([
        pair.reference.telemetry,
        pair.injected.telemetry,
        pair.reference.normalized,
        pair.injected.normalized,
      ]);
      expect(evidence).not.toContain("ctx-sha256:");
      expect(evidence).not.toContain("hmac-sha256:jcs-1:");
    }
  });

  test("keeps the existing-evidence route separated and recommendation-free", () => {
    expect(result.existingEvidenceControl).toEqual({
      schemaVersion: "tekmerion.already-testable-assessment/1.0",
      claimScope: "A04",
      productStatus: "ALREADY TESTABLE",
      observedVerdicts: ["PASS", "FAIL"],
      recommendedProbeIds: [],
    });
    expect(result.publicReport.productStatus).toBe(
      "UNTESTABLE WITH CURRENT EVIDENCE",
    );
  });

  test("rejects semantic fixture drift", () => {
    const temporaryRoot = mkdtempSync(
      join(tmpdir(), "tekmerion-p2-fixture-drift-"),
    );
    try {
      const resultsDirectory = join(temporaryRoot, "experiments", "results");
      mkdirSync(resultsDirectory, { recursive: true });
      writeFileSync(join(resultsDirectory, "baseline-report.json"), "{}\n");
      expect(() => checkP2BaselineFixture(temporaryRoot, result)).toThrow(
        "P2_BASELINE_FIXTURE_DRIFT",
      );
    } finally {
      rmSync(temporaryRoot, { recursive: true, force: true });
    }
  });
});
