import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson } from "@tekmerion/domain";
import { createSelectedObserver } from "@tekmerion/telemetry";

import {
  runP1b,
  semanticP1Fixture,
  writeP1State,
} from "../../scripts/p1b-lib.ts";
import {
  APPROVED_DIGEST,
  selectedTelemetryFixture,
} from "../helpers/selected-telemetry-fixture.ts";

function retainedText(directory: string): string {
  return readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) throw new Error("TEST_ARTIFACT_SYMLINK");
      return entry.isDirectory()
        ? retainedText(path)
        : readFileSync(path, "utf8");
    })
    .join("\n");
}

function otelAttributes(
  stage: "approval" | "executor" | "tool",
  timestamp: number,
): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(
    selectedTelemetryFixture(stage, timestamp).attributes,
  )) {
    if (value === null) throw new Error("TEST_ATTRIBUTE_NULL");
    result[key] = value;
  }
  return result;
}

describe("P1B selected-evidence privacy", () => {
  test("retains digests and versions without raw action or key material", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-privacy-"));
    try {
      const result = await runP1b(workspaceRoot);
      writeP1State(workspaceRoot, result);
      const retained = `${retainedText(resolve(workspaceRoot, ".tekmerion"))}\n${canonicalJson(
        semanticP1Fixture(result),
      )}`;

      for (const forbidden of [
        "checkout-api",
        "service/checkout-api",
        "1.4.2",
        "1.4.3",
        "deployment.generation",
        "synthetic-session-001",
        "synthetic-session-002",
        "TEKMERION synthetic P1B fixture context",
        '"arguments":',
        '"preconditions":',
        '"approvedAction":',
        '"invokedAction":',
        "actionsEquivalent",
        "faultFamily",
        "expectedResult",
        "groundTruth",
        "RAW_PROMPT_CANARY",
        "SESSION_KEY_CANARY",
      ]) {
        expect(retained).not.toContain(forbidden);
      }
      expect(retained).toContain(
        "tekmerion.evidence.approved_action_projection_digest",
      );
      expect(retained).toContain(
        "tekmerion.evidence.tool_action_projection_digest",
      );
      expect(retained).toContain("tekmerion.evidence.digest_context_id");
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test.each([
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.approved_action_projection_digest",
    },
    {
      boundary: "tool" as const,
      key: "tekmerion.evidence.tool_action_projection_digest",
    },
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.digest_context_id",
    },
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.digest_algorithm",
    },
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.digest_algorithm_version",
    },
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.projection_schema_version",
    },
    {
      boundary: "approval" as const,
      key: "tekmerion.evidence.canonicalization_version",
    },
  ])("blocks raw content in $key before export", async ({ boundary, key }) => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-block-"));
    const leaf = key.split(".").at(-1)!;
    const relativePath = "telemetry/" + boundary + "-" + leaf + ".jsonl";
    const canary = ["RAW", "SELECTED", "EVIDENCE", "CANARY"].join("_");
    try {
      const observer = createSelectedObserver({
        workspaceRoot,
        relativePath,
        seed: 73,
      });
      observer.beginRun(1_000);
      if (boundary === "tool") {
        observer.recordStage({
          stage: "approval",
          virtualTimestamp: 1_004,
          attributes: otelAttributes("approval", 1_004),
        });
        observer.recordStage({
          stage: "executor",
          virtualTimestamp: 1_007,
          attributes: otelAttributes("executor", 1_007),
        });
      }
      observer.recordStage({
        stage: boundary,
        virtualTimestamp: 1_010,
        attributes: {
          ...otelAttributes(boundary, 1_010),
          ...(boundary === "tool"
            ? {
                "tekmerion.evidence.tool_action_projection_digest":
                  APPROVED_DIGEST,
              }
            : {}),
          [key]: canary,
        },
      });

      await expect(observer.endRun(1_020)).rejects.toThrow(
        "TELEMETRY_EVENT_INVALID",
      );
      const target = resolve(workspaceRoot, ".tekmerion", relativePath);
      expect(existsSync(target)).toBe(false);
      expect(retainedText(resolve(workspaceRoot, ".tekmerion"))).not.toContain(
        canary,
      );
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
