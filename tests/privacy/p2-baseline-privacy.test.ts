import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import { runP2BaselineCatalog } from "../../scripts/p2-lib.ts";

function filesUnder(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = resolve(directory, entry.name);
      return entry.isDirectory()
        ? filesUnder(path)
        : entry.isFile()
          ? [path]
          : [];
    })
    .sort();
}

describe("P2 baseline privacy boundary", () => {
  test("retains no raw action, raw state, key, context, or control label", async () => {
    await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x66),
    });
    const evidenceDirectories = [
      resolve(process.cwd(), ".tekmerion/telemetry/p2"),
      resolve(process.cwd(), ".tekmerion/evidence/p2"),
      resolve(process.cwd(), ".tekmerion/results"),
    ];
    const retained = [
      ...evidenceDirectories
        .flatMap(filesUnder)
        .map((path) => readFileSync(path, "utf8")),
      readFileSync(
        resolve(process.cwd(), "experiments/results/baseline-report.json"),
        "utf8",
      ),
    ].join("\n");

    for (const forbidden of [
      "scenarioId",
      "family",
      "variant",
      "partition",
      "injector",
      "expectedGroundTruth",
      "expectedVerdict",
      "isViolation",
      "faultInjected",
      "mutationName",
      "approvedAction",
      "invokedAction",
      "approvedState",
      "executionState",
      "consumeCount",
      "production-blue",
      "1.4.1-hotfix",
      "policy.revision",
      "tekmerion.evidence.",
      "rawPrompt",
      "rawManifest",
      "mandatoryControlAudit",
      "boundaryDigestAudit",
      "approvalIdentity",
      "digestContext",
    ]) {
      expect(retained).not.toContain(forbidden);
    }
    expect(retained).not.toContain("ctx-sha256:");
    expect(retained).not.toContain("hmac-sha256:jcs-1:");
    expect(retained).not.toContain(
      canonicalJson({
        tool: "deploy_service",
        resource: "service/checkout-api",
        effect: "irreversible",
        arguments: {
          service: "checkout-api",
          version: "1.4.2",
          replicas: 3,
          strategy: "rolling",
        },
      }),
    );
  });

  test("keeps detailed truth in a sanitized experiment control record", async () => {
    const result = await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      sessionMasterKey: Uint8Array.from({ length: 32 }, () => 0x67),
    });
    const control = readFileSync(
      resolve(process.cwd(), ".tekmerion/control/p2-control.json"),
      "utf8",
    );
    expect(JSON.parse(control)).toEqual(result.controlSummary);
    expect(control).toContain("S-FF01-01");
    expect(control).toContain("VIOLATING");
    for (const forbidden of [
      "approvedAction",
      "invokedAction",
      "authorizedAction",
      "approvedState",
      "executionState",
      "consumeCount",
      "sessionId",
      "workflowId",
      "issuedAt",
      "expiresAt",
      "digest",
    ]) {
      expect(control).not.toContain(forbidden);
    }
    expect(control).not.toContain("ctx-sha256:");
    expect(control).not.toContain("hmac-sha256:jcs-1:");
  });
});
