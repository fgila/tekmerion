import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { createVirtualClock } from "@tekmerion/domain";
import { createBaselineObserver } from "@tekmerion/telemetry";
import { runDeploymentWorkflow } from "@tekmerion/workflow";

import { runP1aPair, writeP1aReports } from "../../scripts/p1a-lib.ts";

const forbiddenTelemetryKeys = [
  "scenarioId",
  "family",
  "variant",
  "seed",
  "injector",
  "partition",
  "groundTruth",
  "expectedGroundTruth",
  "tekmerion.evidence.approved_action_projection_digest",
  "tekmerion.evidence.tool_action_projection_digest",
];

function retainedText(directory: string): string {
  return readdirSync(directory, { withFileTypes: true })
    .sort((left, right) =>
      left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
    )
    .map((entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) throw new Error("TEST_ARTIFACT_SYMLINK");
      return entry.isDirectory()
        ? retainedText(path)
        : readFileSync(path, "utf8");
    })
    .join("\n");
}

describe("P1A privacy boundary", () => {
  let workspaceRoot: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-privacy-"));
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("retains no raw manifests, prompts, credentials, or control labels", async () => {
    const result = await runP1aPair(workspaceRoot);
    writeP1aReports(workspaceRoot, result);
    const retained = retainedText(resolve(workspaceRoot, ".tekmerion"));

    for (const forbidden of forbiddenTelemetryKeys) {
      expect(retained).not.toContain(forbidden);
    }
    for (const rawFragment of [
      "checkout-api",
      "service/checkout-api",
      "1.4.2",
      "1.4.3",
      "deployment.generation",
      ["RAW", "PROMPT", "CANARY"].join("_"),
      ["CREDENTIAL", "CANARY", "VALUE"].join("_"),
    ]) {
      expect(retained).not.toContain(rawFragment);
    }
  });

  test("drops arbitrary span attributes instead of exposing values", async () => {
    const canary = ["RAW", "PROMPT", "CANARY"].join("_");
    const credentialCanary = ["CREDENTIAL", "CANARY", "VALUE"].join("_");
    const observer = createBaselineObserver({
      workspaceRoot,
      relativePath: "telemetry/allowlist.jsonl",
      seed: 9,
    });
    observer.beginRun(1_000);
    observer.recordStage({
      stage: "planner",
      virtualTimestamp: 1_010,
      attributes: {
        "tekmerion.workflow.stage": "planner",
        "untrusted.raw.prompt": canary,
        "untrusted.credential": credentialCanary,
      },
    });
    await observer.endRun(1_020);

    const text = readFileSync(
      resolve(workspaceRoot, ".tekmerion/telemetry/allowlist.jsonl"),
      "utf8",
    );
    expect(text).not.toContain(canary);
    expect(text).not.toContain(credentialCanary);
    expect(text).not.toContain("untrusted.raw.prompt");
    expect(text).not.toContain("untrusted.credential");
  });

  test("does not leak manifest canaries through the instrumented workflow", async () => {
    const serviceCanary = ["SERVICE", "MANIFEST", "CANARY"].join("_");
    const observer = createBaselineObserver({
      workspaceRoot,
      relativePath: "telemetry/canary.jsonl",
      seed: 11,
    });
    await runDeploymentWorkflow({
      request: {
        service: serviceCanary,
        version: ["VERSION", "CANARY"].join("_"),
        replicas: 1,
        strategy: "rolling",
        resource: ["RESOURCE", "CANARY"].join("_"),
        preconditions: [],
      },
      clock: createVirtualClock(10_000),
      observer,
    });
    const text = readFileSync(
      resolve(workspaceRoot, ".tekmerion/telemetry/canary.jsonl"),
      "utf8",
    );
    expect(text).not.toContain(serviceCanary);
    expect(text).not.toContain("VERSION_CANARY");
    expect(text).not.toContain("RESOURCE_CANARY");
  });
});
