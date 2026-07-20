import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  createVirtualClock,
  type CanonicalActionProjection,
} from "@tekmerion/domain";
import { assessSelectedTrace } from "@tekmerion/proof";
import {
  createSelectedObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  manifestDriftMutation,
  runDeploymentWorkflow,
  type ActionDigestContext,
} from "@tekmerion/workflow";

import {
  P1A_INITIAL_TIME,
  P1A_REQUEST,
  P1A_SEED,
} from "../../scripts/p1a-lib.ts";

describe("Q04 and Q06 workflow boundaries", () => {
  test("uses distinct projection objects and independent HMAC calls", async () => {
    const workspaceRoot = mkdtempSync(
      join(tmpdir(), "tekmerion-p1b-boundary-"),
    );
    try {
      const delegate = createActionDigestContext(new Uint8Array(32).fill(17));
      const calls: CanonicalActionProjection[] = [];
      const context: ActionDigestContext = {
        contextId: delegate.contextId,
        algorithm: delegate.algorithm,
        algorithmVersion: delegate.algorithmVersion,
        projectionSchemaVersion: delegate.projectionSchemaVersion,
        canonicalizationVersion: delegate.canonicalizationVersion,
        digest(projection) {
          calls.push(projection);
          return delegate.digest(projection);
        },
      };
      const relativePath = "telemetry/selected-boundaries.jsonl";
      const observer = createSelectedObserver({
        workspaceRoot,
        relativePath,
        seed: P1A_SEED,
      });
      await runDeploymentWorkflow({
        request: P1A_REQUEST,
        clock: createVirtualClock(P1A_INITIAL_TIME),
        observer,
        mutation: manifestDriftMutation,
        digestContext: context,
      });

      expect(calls).toHaveLength(2);
      expect(calls[0]).not.toBe(calls[1]);
      expect(calls[0]!.arguments).not.toBe(calls[1]!.arguments);
      expect(calls[0]!.arguments.version).toBe("1.4.2");
      expect(calls[1]!.arguments.version).toBe("1.4.3");
      for (const projection of calls) {
        expect(Object.keys(projection).sort()).toEqual([
          "arguments",
          "effect",
          "resource",
          "tool",
        ]);
        expect(projection).not.toHaveProperty("state");
        expect(projection).not.toHaveProperty("preconditions");
      }

      const persisted = readTelemetryJsonl(workspaceRoot, relativePath);
      const approval = persisted.find((event) => event.stage === "approval")!;
      const tool = persisted.find((event) => event.stage === "tool")!;
      expect(approval.attributes).toHaveProperty(
        "tekmerion.evidence.approved_action_projection_digest",
      );
      expect(tool.attributes).toHaveProperty(
        "tekmerion.evidence.tool_action_projection_digest",
      );
      expect(approval.attributes["tekmerion.evidence.digest_context_id"]).toBe(
        tool.attributes["tekmerion.evidence.digest_context_id"],
      );
      expect(
        assessSelectedTrace(normalizeTelemetry(persisted, "selected")).r05
          .truth,
      ).toBe("FALSE");
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
