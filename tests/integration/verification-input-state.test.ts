import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson, type P1VerificationInput } from "@tekmerion/domain";

import {
  createP1VerificationInput,
  runP1b,
  writeP1VerificationInput,
  type P1bResult,
} from "../../scripts/p1b-lib.ts";
import { executeVerifyClaim } from "../../scripts/verify-claim-lib.ts";

function createWorkspace(withResultsDirectory = true): {
  readonly root: string;
  readonly target: string;
} {
  const root = mkdtempSync(join(tmpdir(), "tekmerion-verification-input-"));
  const results = join(root, ".tekmerion", "results");
  if (withResultsDirectory) mkdirSync(results, { recursive: true });
  return {
    root,
    target: join(results, "p1-verification-input.json"),
  };
}

async function expectRedactedRuntimeFailure(root: string): Promise<void> {
  const execution = await executeVerifyClaim({
    argv: [],
    workspaceRoot: root,
  });
  expect(execution).toEqual({
    exitCode: 40,
    lines: [
      "Claim ID: approval-bound-execution-hero",
      "VERIFY_RUNTIME_ERROR: deterministic verification failed.",
    ],
  });
}

describe("persisted P1 verification input", () => {
  let producerRoot: string;
  let result: P1bResult;
  let safeInput: P1VerificationInput;

  beforeAll(async () => {
    producerRoot = mkdtempSync(join(tmpdir(), "tekmerion-safe-producer-"));
    result = await runP1b(producerRoot);
    safeInput = createP1VerificationInput(result);
  });

  afterAll(() => {
    rmSync(producerRoot, { recursive: true, force: true });
  });

  test("producer writes only normalized evidence and verifier reads it", async () => {
    writeP1VerificationInput(producerRoot, result);
    const bytes = readFileSync(
      join(producerRoot, ".tekmerion", "results", "p1-verification-input.json"),
      "utf8",
    );
    expect(bytes).toBe(`${canonicalJson(safeInput)}\n`);
    for (const forbidden of [
      "controlPlane",
      "approvedAction",
      "invokedAction",
      "actionsEquivalent",
      "faultFamily",
      "expectedResult",
      "scenarioId",
      "injector",
      "partition",
    ]) {
      expect(bytes).not.toContain(forbidden);
    }

    const execution = await executeVerifyClaim({
      argv: ["--claim", "a04", "--case", "selected-2"],
      workspaceRoot: producerRoot,
    });
    expect(execution.exitCode).toBe(10);

    expect(execution.lines).toEqual([
      "Claim ID: approval-bound-execution-hero",
      "Claim scope: a04",
      "Case: selected-2",
      "R05: FALSE (DIGESTS_DIFFER)",
      "A04: FAIL (DIGESTS_DIFFER)",
      "Hero: UNKNOWN (UNCOVERED_OBLIGATIONS)",
      "Verdict: FAIL",
    ]);
  });

  test("preparation failures preserve the public runtime ERROR exit code", () => {
    const workspace = createWorkspace(false);
    try {
      writeFileSync(join(workspace.root, ".tekmerion"), "unsafe state root");
      const repositoryRoot = process.cwd();
      const execution = spawnSync(
        resolve(repositoryRoot, "node_modules/.bin/tsx"),
        [resolve(repositoryRoot, "scripts/prepare-p1-verification.ts")],
        {
          cwd: workspace.root,
          encoding: "utf8",
        },
      );
      expect(execution.status).toBe(40);
      expect(execution.stdout).toBe("");
      expect(execution.stderr.trim()).toBe(
        [
          "Claim ID: approval-bound-execution-hero",
          "R05: NOT_EVALUATED (VERIFICATION_INPUT_PREPARATION_FAILED)",
          "P1_VERIFICATION_PREPARE_ERROR: evidence preparation failed.",
        ].join("\n"),
      );
      expect(execution.stderr).not.toContain("unsafe state root");
    } finally {
      rmSync(workspace.root, { recursive: true, force: true });
    }
  });

  test.each([
    {
      name: "missing file",
      setup: () => undefined,
      withResultsDirectory: false,
    },
    {
      name: "duplicate JSON keys",
      setup: (_root: string, target: string) =>
        writeFileSync(
          target,
          '{"schemaVersion":"first","schemaVersion":"second"}',
        ),
      withResultsDirectory: true,
    },
    {
      name: "invalid UTF-8",
      setup: (_root: string, target: string) =>
        writeFileSync(target, Buffer.from([0xc3, 0x28])),
      withResultsDirectory: true,
    },
    {
      name: "symbolic link",
      setup: (root: string, target: string) => {
        const source = join(root, "safe-source.json");
        writeFileSync(source, `${canonicalJson(safeInput)}\n`);
        symlinkSync(source, target);
      },
      withResultsDirectory: true,
    },
  ])(
    "rejects $name with a stable redacted runtime error",
    async ({ setup, withResultsDirectory }) => {
      const workspace = createWorkspace(withResultsDirectory);
      try {
        setup(workspace.root, workspace.target);
        await expectRedactedRuntimeFailure(workspace.root);
      } finally {
        rmSync(workspace.root, { recursive: true, force: true });
      }
    },
  );
});
