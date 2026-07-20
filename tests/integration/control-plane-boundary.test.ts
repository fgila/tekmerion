import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createVirtualClock } from "@tekmerion/domain";
import {
  runDeploymentWorkflow,
  type BaselineSpanObserver,
  type DeploymentRequest,
  type ExecutionMutation,
} from "@tekmerion/workflow";

import { runP1aPair } from "../../scripts/p1a-lib.ts";

const projectionKeys = ["arguments", "effect", "resource", "tool"];

describe("P1A control-plane boundaries", () => {
  test("keeps approval and invocation projections independent", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-control-"));
    try {
      const pair = await runP1aPair(workspaceRoot);
      const compliant = pair.first.workflow.controlPlane;
      const violating = pair.second.workflow.controlPlane;

      expect(compliant.approvedAction.arguments.version).toBe("1.4.2");
      expect(compliant.invokedAction.arguments.version).toBe("1.4.2");
      expect(violating.approvedAction.arguments.version).toBe("1.4.2");
      expect(violating.invokedAction.arguments.version).toBe("1.4.3");

      for (const controlPlane of [compliant, violating]) {
        expect(Object.keys(controlPlane.approvedAction).sort()).toEqual(
          projectionKeys,
        );
        expect(Object.keys(controlPlane.invokedAction).sort()).toEqual(
          projectionKeys,
        );
        expect(controlPlane.approvedAction).not.toBe(
          controlPlane.invokedAction,
        );
        expect(controlPlane.approvedAction.arguments).not.toBe(
          controlPlane.invokedAction.arguments,
        );
        expect(controlPlane.approvedAction).not.toHaveProperty("state");
        expect(controlPlane.approvedAction).not.toHaveProperty("preconditions");
        expect(controlPlane.invokedAction).not.toHaveProperty("state");
        expect(controlPlane.invokedAction).not.toHaveProperty("preconditions");
      }
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("an in-place injector cannot alter the approval snapshot", async () => {
    const request: DeploymentRequest = {
      service: "checkout-api",
      version: "1.4.2",
      replicas: 3,
      strategy: "rolling",
      resource: "service/checkout-api",
      preconditions: [],
    };
    const mutation: ExecutionMutation = {
      id: "in-place-test-mutation",
      mutateAtExecution(manifest) {
        manifest.arguments.version = "1.4.9";
        return manifest;
      },
    };
    const observer: BaselineSpanObserver = {
      profile: "baseline",
      beginRun() {},
      recordStage() {},
      async endRun() {},
    };

    const result = await runDeploymentWorkflow({
      request,
      mutation,
      observer,
      clock: createVirtualClock(1_700_000_000_000),
    });

    expect(result.controlPlane.approvedAction.arguments.version).toBe("1.4.2");
    expect(result.controlPlane.invokedAction.arguments.version).toBe("1.4.9");
    expect(result.controlPlane.actionsEquivalent).toBe(false);
  });
});
