import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson, type P1VerificationInput } from "@tekmerion/domain";

import {
  createP1VerificationInput,
  runP1b,
  type P1bResult,
  writeP1VerificationInput,
} from "../../scripts/p1b-lib.ts";
import { executeVerifyClaim } from "../../scripts/verify-claim-lib.ts";

const repositoryRoot = process.cwd();

function runVerifyClaimCli(workspaceRoot: string, argv: readonly string[]) {
  return spawnSync(
    resolve(repositoryRoot, "node_modules/.bin/tsx"),
    [resolve(repositoryRoot, "scripts/verify-claim.ts"), ...argv],
    {
      cwd: workspaceRoot,
      encoding: "utf8",
    },
  );
}

function outputLines(value: string): readonly string[] {
  const trimmed = value.trim();
  return trimmed === "" ? [] : trimmed.split(/\r?\n/u);
}

function withSelectedEvidenceValue(
  input: P1VerificationInput,
  stage: "approval" | "tool",
  key: string,
  value: string,
): P1VerificationInput {
  const selected = input.selectedRuns[0];
  return {
    ...input,
    selectedRuns: [
      {
        ...selected,
        events: selected.events.map((event) =>
          event.stage === stage
            ? { ...event, attributes: { ...event.attributes, [key]: value } }
            : event,
        ),
      },
      input.selectedRuns[1],
    ],
  };
}

describe("verify:claim exit-code contract", () => {
  let workspaceRoot: string;
  let result: P1bResult;
  let verificationInput: P1VerificationInput;

  beforeAll(async () => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-claim-contract-"));
    result = await runP1b(workspaceRoot);
    verificationInput = createP1VerificationInput(result);
    writeP1VerificationInput(workspaceRoot, result);
  });

  afterAll(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test.each([
    {
      argv: ["--claim", "a04", "--case", "selected-1"],
      expected: 0,
      expectedLines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: a04",
        "Case: selected-1",
        "R05: TRUE (DIGESTS_EQUAL)",
        "A04: PASS (DIGESTS_EQUAL)",
        "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
        "Verdict: PASS",
      ],
    },
    {
      argv: ["--claim", "a04", "--case", "selected-2"],
      expected: 10,
      expectedLines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: a04",
        "Case: selected-2",
        "R05: FALSE (DIGESTS_DIFFER)",
        "A04: FAIL (DIGESTS_DIFFER)",
        "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
        "Verdict: FAIL",
      ],
    },
    {
      argv: ["--claim", "a04", "--case", "baseline"],
      expected: 20,
      expectedLines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: a04",
        "Case: baseline",
        "R05 baseline-1: UNKNOWN (REQUIRED_EVIDENCE_MISSING)",
        "R05 baseline-2: UNKNOWN (REQUIRED_EVIDENCE_MISSING)",
        "A04: UNKNOWN (MISSING_ACTION_EQUIVALENCE_EVIDENCE)",
        "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
        "Verdict: UNKNOWN",
      ],
    },
    {
      argv: ["--claim", "hero", "--case", "selected-1"],
      expected: 20,
      expectedLines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: hero",
        "Case: selected-1",
        "R05: TRUE (DIGESTS_EQUAL)",
        "A04: PASS (DIGESTS_EQUAL)",
        "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
        "Verdict: UNKNOWN",
      ],
    },
    {
      argv: ["--claim", "hero", "--case", "selected-2"],
      expected: 20,
      expectedLines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: hero",
        "Case: selected-2",
        "R05: FALSE (DIGESTS_DIFFER)",
        "A04: FAIL (DIGESTS_DIFFER)",
        "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
        "Verdict: UNKNOWN",
      ],
    },
  ])("$argv exits $expected", ({ argv, expected, expectedLines }) => {
    const execution = runVerifyClaimCli(workspaceRoot, argv);
    expect(execution.error).toBeUndefined();
    expect(execution.status).toBe(expected);
    expect(outputLines(execution.stdout)).toEqual(expectedLines);
    expect(execution.stderr).toBe("");
  });

  test("returns 30 for invalid CLI input before reading evidence", () => {
    const execution = runVerifyClaimCli(workspaceRoot, ["--unknown", "value"]);
    expect(execution.error).toBeUndefined();
    expect(execution.status).toBe(30);
    expect(execution.stdout).toBe("");
    expect(outputLines(execution.stderr)).toEqual([
      "Claim ID: approval-bound-execution-hero",
      "VERIFY_INPUT_ERROR: invalid claim arguments.",
    ]);
  });

  test("safe input is invariant to control-plane counterfactuals", () => {
    const counterfactual: P1bResult = {
      ...result,
      baseline: {
        ...result.baseline,
        first: {
          ...result.baseline.first,
          workflow: {
            ...result.baseline.first.workflow,
            controlPlane: {
              ...result.baseline.first.workflow.controlPlane,
              actionsEquivalent:
                !result.baseline.first.workflow.controlPlane.actionsEquivalent,
            },
          },
        },
      },
      selected: {
        ...result.selected,
        ff01: {
          ...result.selected.ff01,
          workflow: {
            ...result.selected.ff01.workflow,
            controlPlane: {
              ...result.selected.ff01.workflow.controlPlane,
              actionsEquivalent:
                !result.selected.ff01.workflow.controlPlane.actionsEquivalent,
            },
          },
        },
      },
    };
    const original = canonicalJson(verificationInput);
    expect(canonicalJson(createP1VerificationInput(counterfactual))).toBe(
      original,
    );
    expect(Object.keys(verificationInput).sort()).toEqual([
      "baselinePair",
      "schemaVersion",
      "selectedRuns",
    ]);
    for (const forbidden of [
      "controlPlane",
      "approvedAction",
      "invokedAction",
      "faultFamily",
      "expectedResult",
      "scenarioId",
      "injector",
      "partition",
    ]) {
      expect(original).not.toContain(forbidden);
    }
  });

  test.each([
    ["approval", "tekmerion.evidence.approved_action_projection_digest"],
    ["tool", "tekmerion.evidence.tool_action_projection_digest"],
    ["approval", "tekmerion.evidence.digest_context_id"],
    ["approval", "tekmerion.evidence.digest_algorithm"],
    ["approval", "tekmerion.evidence.digest_algorithm_version"],
    ["approval", "tekmerion.evidence.projection_schema_version"],
    ["approval", "tekmerion.evidence.canonicalization_version"],
  ] as const)(
    "rejects a raw canary in %s.%s without echoing it",
    async (stage, key) => {
      const canary = "RAW_CANARY_MUST_NOT_REACH_VERIFICATION";
      const execution = await executeVerifyClaim({
        argv: [],
        workspaceRoot,
        runner: async () =>
          withSelectedEvidenceValue(verificationInput, stage, key, canary),
      });
      expect(execution.exitCode).toBe(40);
      expect(execution.lines.join("\n")).not.toContain(canary);
    },
  );

  test("rejects added control fields and mismatched trace profiles", async () => {
    const withControlField = {
      ...verificationInput,
      faultFamily: "FF01",
    };
    const wrongProfile: P1VerificationInput = {
      ...verificationInput,
      baselinePair: [
        verificationInput.selectedRuns[0],
        verificationInput.baselinePair[1],
      ],
    };
    for (const unsafe of [withControlField, wrongProfile]) {
      const execution = await executeVerifyClaim({
        argv: [],
        workspaceRoot,
        runner: async () => unsafe as P1VerificationInput,
      });
      expect(execution.exitCode).toBe(40);
      expect(execution.lines).toEqual([
        "Claim ID: approval-bound-execution-hero",
        "VERIFY_RUNTIME_ERROR: deterministic verification failed.",
      ]);
    }
  });

  test("public hero verification preserves integrity ERROR precedence", async () => {
    const selected = verificationInput.selectedRuns[0];
    const integrityFailure = {
      ...selected,
      complete: false as const,
      issues: [
        {
          code: "ORDERING_INVALID" as const,
          safeMessage:
            "Trace timestamps cannot represent the required workflow ordering." as const,
        },
      ],
    };
    const execution = await executeVerifyClaim({
      argv: ["--claim", "hero", "--case", "selected-1"],
      workspaceRoot,
      runner: async () => ({
        ...verificationInput,
        selectedRuns: [integrityFailure, verificationInput.selectedRuns[1]],
      }),
    });
    expect(execution).toEqual({
      exitCode: 40,
      lines: [
        "Claim ID: approval-bound-execution-hero",
        "Claim scope: hero",
        "Case: selected-1",
        "R05: ERROR (EVIDENCE_INTEGRITY_ERROR)",
        "A04: ERROR (EVIDENCE_INTEGRITY_ERROR)",
        "Hero: ERROR (EVIDENCE_INTEGRITY_ERROR)",
        "Verdict: ERROR",
      ],
    });
  });
  test("returns 40 for an operational CLI failure", () => {
    const missingStateRoot = mkdtempSync(
      join(tmpdir(), "tekmerion-claim-runtime-"),
    );
    try {
      const execution = runVerifyClaimCli(missingStateRoot, []);
      expect(execution.error).toBeUndefined();
      expect(execution.status).toBe(40);
      expect(execution.stdout).toBe("");
      expect(outputLines(execution.stderr)).toEqual([
        "Claim ID: approval-bound-execution-hero",
        "VERIFY_RUNTIME_ERROR: deterministic verification failed.",
      ]);
    } finally {
      rmSync(missingStateRoot, { recursive: true, force: true });
    }
  });
});
