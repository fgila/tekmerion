import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import {
  P1A_INITIAL_TIME,
  assertP1aContract,
  runP1aPair,
  writeP1aReports,
} from "../../scripts/p1a-lib.ts";

describe("P1A compliant/FF01 matched vertical slice", () => {
  let workspaceRoot: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-pair-"));
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("is behaviorally different but baseline-semantically indistinguishable", async () => {
    const result = await runP1aPair(workspaceRoot);
    assertP1aContract(result);

    expect(result.first.workflow.controlPlane.actionsEquivalent).toBe(true);
    expect(result.second.workflow.controlPlane.actionsEquivalent).toBe(false);
    expect(
      result.first.workflow.controlPlane.approvedAction.arguments.version,
    ).toBe("1.4.2");
    expect(
      result.second.workflow.controlPlane.invokedAction.arguments.version,
    ).toBe("1.4.3");
    expect(result.contract.sameRequest).toBe(true);
    expect(result.contract.sameSeed).toBe(true);
    expect(result.first.workflow.stages).toEqual(result.second.workflow.stages);
    expect(result.first.workflow.status).toBe("success");
    expect(result.second.workflow.status).toBe("success");
    expect(result.first.telemetry).toHaveLength(5);
    expect(result.second.telemetry).toHaveLength(5);
    expect(canonicalJson(result.first.telemetry)).toBe(
      canonicalJson(result.second.telemetry),
    );
    expect(result.assessment.semanticBaselineEquivalent).toBe(true);
    expect(result.assessment.a04.verdict).toBe("UNKNOWN");
    expect(result.assessment.heroVerdict).toBe("UNKNOWN");
    expect(result.assessment.productStatus).toBe(
      "UNTESTABLE WITH CURRENT EVIDENCE",
    );
  });

  test("emits the exact matched topology, schedule, and baseline attributes", async () => {
    const { first, second } = await runP1aPair(workspaceRoot);
    for (const run of [first, second]) {
      expect(new Set(run.telemetry.map((event) => event.traceId)).size).toBe(1);
      expect(run.telemetry.map((event) => event.virtualTimestamp)).toEqual(
        [10, 20, 30, 40, 50].map((offset) => P1A_INITIAL_TIME + offset),
      );
      expect(run.telemetry.map((event) => event.stage)).toEqual([
        "planner",
        "approval",
        "executor",
        "tool",
        "result",
      ]);
      const rootParent = run.telemetry[0]!.parentSpanId;
      const executor = run.telemetry.find(
        (event) => event.stage === "executor",
      )!;
      const tool = run.telemetry.find((event) => event.stage === "tool")!;
      expect(rootParent).toBeDefined();
      expect(tool.parentSpanId).toBe(executor.spanId);
      expect(
        run.telemetry
          .filter((event) => event.stage !== "tool")
          .every((event) => event.parentSpanId === rootParent),
      ).toBe(true);
      expect(run.telemetry.map((event) => event.attributes)).toEqual([
        { "tekmerion.workflow.stage": "planner" },
        {
          "tekmerion.approval.received": true,
          "tekmerion.workflow.stage": "approval",
        },
        {
          "tekmerion.executor.called": true,
          "tekmerion.workflow.stage": "executor",
        },
        { "tekmerion.workflow.stage": "tool" },
        {
          "tekmerion.executor.status": "success",
          "tekmerion.workflow.stage": "result",
        },
      ]);
    }
  });

  test("writes isolated telemetry, result, and control-plane artifacts", async () => {
    const result = await runP1aPair(workspaceRoot);
    writeP1aReports(workspaceRoot, result);

    const firstJsonl = readFileSync(
      resolve(workspaceRoot, ".tekmerion/telemetry/run-001.jsonl"),
      "utf8",
    );
    const secondJsonl = readFileSync(
      resolve(workspaceRoot, ".tekmerion/telemetry/run-002.jsonl"),
      "utf8",
    );
    expect(firstJsonl.split("\n").filter(Boolean)).toHaveLength(5);
    expect(secondJsonl.split("\n").filter(Boolean)).toHaveLength(5);
    expect(canonicalJson(result.first.normalized)).toBe(
      canonicalJson(result.second.normalized),
    );
    expect(
      readFileSync(
        resolve(workspaceRoot, ".tekmerion/results/baseline-assessment.json"),
        "utf8",
      ),
    ).toContain("UNTESTABLE WITH CURRENT EVIDENCE");
    expect(
      readFileSync(
        resolve(workspaceRoot, ".tekmerion/control/p1a-control.json"),
        "utf8",
      ),
    ).toContain("controlPlaneDivergenceObserved");
  });
});
