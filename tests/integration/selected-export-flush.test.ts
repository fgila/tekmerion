import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { createVirtualClock } from "@tekmerion/domain";
import { assessSelectedTrace } from "@tekmerion/proof";
import {
  createSelectedObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  runDeploymentWorkflow,
} from "@tekmerion/workflow";

import {
  P1A_INITIAL_TIME,
  P1A_REQUEST,
  P1A_SEED,
} from "../../scripts/p1a-lib.ts";

describe("local selected OpenTelemetry force flush", () => {
  test("persists Q04/Q06 before the independent verifier read", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-flush-"));
    const relativePath = "telemetry/flush.jsonl";
    try {
      await runDeploymentWorkflow({
        request: P1A_REQUEST,
        clock: createVirtualClock(P1A_INITIAL_TIME),
        observer: createSelectedObserver({
          workspaceRoot,
          relativePath,
          seed: P1A_SEED,
        }),
        digestContext: createActionDigestContext(new Uint8Array(32).fill(21)),
      });
      const target = resolve(workspaceRoot, ".tekmerion", relativePath);
      expect(existsSync(target)).toBe(true);
      const persistedText = readFileSync(target, "utf8");
      expect(persistedText.split("\n").filter(Boolean)).toHaveLength(5);
      expect(persistedText).toContain(
        "tekmerion.evidence.approved_action_projection_digest",
      );
      expect(persistedText).toContain(
        "tekmerion.evidence.tool_action_projection_digest",
      );
      expect(persistedText).toContain("tekmerion.evidence.digest_context_id");
      const independentInput = readTelemetryJsonl(workspaceRoot, relativePath);
      expect(
        assessSelectedTrace(normalizeTelemetry(independentInput, "selected"))
          .a04.verdict,
      ).toBe("PASS");
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
