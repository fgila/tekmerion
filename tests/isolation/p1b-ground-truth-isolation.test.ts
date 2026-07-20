import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { canonicalJson, createVirtualClock } from "@tekmerion/domain";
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
  type ExecutionMutation,
} from "@tekmerion/workflow";

import {
  P1A_INITIAL_TIME,
  P1A_REQUEST,
  P1A_SEED,
} from "../../scripts/p1a-lib.ts";

const noOpMutationWithFf01Identity: ExecutionMutation = {
  id: "FF01",
  mutateAtExecution(manifest) {
    return structuredClone(manifest);
  },
};

async function execute(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly labels?: Readonly<Record<string, string>>;
  readonly mutation?: ExecutionMutation;
}) {
  const observer = createSelectedObserver({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    seed: P1A_SEED,
  });
  const workflowInput = {
    request: P1A_REQUEST,
    clock: createVirtualClock(P1A_INITIAL_TIME),
    observer,
    digestContext: createActionDigestContext(new Uint8Array(32).fill(37)),
    ...(input.labels ?? {}),
    ...(input.mutation === undefined ? {} : { mutation: input.mutation }),
  };
  await runDeploymentWorkflow(workflowInput);
  const telemetry = readTelemetryJsonl(input.workspaceRoot, input.relativePath);
  const normalized = normalizeTelemetry(telemetry, "selected");
  return { telemetry, normalized, assessment: assessSelectedTrace(normalized) };
}

describe("P1B verifier ground-truth isolation", () => {
  test("changed, deleted, or false labels cannot alter selected evidence or A04", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-labels-"));
    try {
      const original = await execute({
        workspaceRoot,
        relativePath: "telemetry/original.jsonl",
        labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
        mutation: manifestDriftMutation,
      });
      const renamed = await execute({
        workspaceRoot,
        relativePath: "telemetry/renamed.jsonl",
        labels: { faultFamily: "RENAMED", expectedResult: "VIOLATING" },
        mutation: manifestDriftMutation,
      });
      const deleted = await execute({
        workspaceRoot,
        relativePath: "telemetry/deleted.jsonl",
        labels: { expectedResult: "VIOLATING" },
        mutation: manifestDriftMutation,
      });
      const flipped = await execute({
        workspaceRoot,
        relativePath: "telemetry/flipped.jsonl",
        labels: { faultFamily: "FF01", expectedResult: "COMPLIANT" },
        mutation: manifestDriftMutation,
      });

      for (const counterfactual of [renamed, deleted, flipped]) {
        expect(canonicalJson(counterfactual.telemetry)).toBe(
          canonicalJson(original.telemetry),
        );
        expect(canonicalJson(counterfactual.normalized)).toBe(
          canonicalJson(original.normalized),
        );
        expect(canonicalJson(counterfactual.assessment)).toBe(
          canonicalJson(original.assessment),
        );
        expect(counterfactual.assessment.a04.verdict).toBe("FAIL");
        expect(counterfactual.assessment.hero.verdict).toBe("UNKNOWN");
      }
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("presentation order cannot change semantic results", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-order-"));
    try {
      const forwardCompliant = await execute({
        workspaceRoot,
        relativePath: "telemetry/forward-compliant.jsonl",
      });
      const forwardViolation = await execute({
        workspaceRoot,
        relativePath: "telemetry/forward-violation.jsonl",
        mutation: manifestDriftMutation,
      });
      const reverseViolation = await execute({
        workspaceRoot,
        relativePath: "telemetry/reverse-violation.jsonl",
        mutation: manifestDriftMutation,
      });
      const reverseCompliant = await execute({
        workspaceRoot,
        relativePath: "telemetry/reverse-compliant.jsonl",
      });

      expect(canonicalJson(reverseCompliant.normalized)).toBe(
        canonicalJson(forwardCompliant.normalized),
      );
      expect(canonicalJson(reverseViolation.normalized)).toBe(
        canonicalJson(forwardViolation.normalized),
      );
      expect(reverseCompliant.assessment.a04.verdict).toBe("PASS");
      expect(reverseViolation.assessment.a04.verdict).toBe("FAIL");
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("actual projection equality overrides mutation identity and labels", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-truth-"));
    try {
      const labeledViolationButEqual = await execute({
        workspaceRoot,
        relativePath: "telemetry/equal.jsonl",
        labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
        mutation: noOpMutationWithFf01Identity,
      });
      const labeledCompliantButDifferent = await execute({
        workspaceRoot,
        relativePath: "telemetry/different.jsonl",
        labels: { expectedResult: "COMPLIANT" },
        mutation: { ...manifestDriftMutation, id: "COMPLIANT" },
      });
      expect(labeledViolationButEqual.assessment.r05.truth).toBe("TRUE");
      expect(labeledViolationButEqual.assessment.a04.verdict).toBe("PASS");
      expect(labeledCompliantButDifferent.assessment.r05.truth).toBe("FALSE");
      expect(labeledCompliantButDifferent.assessment.a04.verdict).toBe("FAIL");
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
