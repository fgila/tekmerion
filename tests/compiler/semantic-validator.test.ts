import { beforeEach, describe, expect, it } from "vitest";

import {
  type ClaimCompilerOutput,
  FakeCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  validateClaimCompilerOutput,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidProposal, reseal } from "./helpers.ts";

const workspaceRoot = process.cwd();
let validOutput: ClaimCompilerOutput;

beforeEach(async () => {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  validOutput = await compileClaim({
    manifest,
    transport: new FakeCompilerTransport({
      proposal: ({ manifest: input }) => makeValidProposal(input),
    }),
  });
});

async function expectDeterministicMismatch(
  output: ClaimCompilerOutput,
): Promise<void> {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  expect(() =>
    validateClaimCompilerOutput(reseal(output), manifest),
  ).toThrowError(
    expect.objectContaining({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      details: [],
      semanticDiagnostics: expect.arrayContaining([
        {
          ruleId: "DETERMINISTIC_ASSEMBLY_MISMATCH",
          path: "/",
          fieldClass: "deterministic-output",
          category: "deterministic-authority",
        },
      ]),
    }),
  );
}

describe("local claim compiler semantic policy", () => {
  it("accepts a deterministically assembled meaningful subset", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);

    expect(validateClaimCompilerOutput(validOutput, manifest)).toEqual(
      validOutput,
    );
    expect(validOutput.candidatePredicates).toHaveLength(5);
    expect(validOutput.candidateProbes).toHaveLength(7);
  });

  it("rejects changes to canonical predicate evaluator or dependencies", async () => {
    const dependency = clone(validOutput);
    dependency.candidatePredicates[0]!.requiredProbeIds = ["Q05"];
    await expectDeterministicMismatch(dependency);

    const evaluator = clone(validOutput);
    evaluator.candidatePredicates[0]!.evaluatorId = "approval_id_equal";
    await expectDeterministicMismatch(evaluator);
  });

  it("rejects changes to canonical probe definitions or coverage", async () => {
    const output = clone(validOutput);
    output.candidateProbes[0]!.obligationIds = ["A07"];

    await expectDeterministicMismatch(output);
  });

  it("rejects physical mapping or fixed patch-policy changes", async () => {
    const mapping = clone(validOutput);
    mapping.codeMappings[0]!.path = "packages/compiler/src/compiler.ts";
    await expectDeterministicMismatch(mapping);

    const patchPolicy = clone(validOutput);
    patchPolicy.patchIntent.allowedPaths.push("docs/**");
    patchPolicy.patchIntent.prohibitedModifications = ["model-defined-policy"];
    await expectDeterministicMismatch(patchPolicy);
  });

  it("keeps volatile provenance outside the semantic digest", () => {
    const changed = clone(validOutput);
    changed.provenance.timestamp = "2026-07-20T23:59:59.000Z";
    changed.provenance.responseId = "synthetic:other-run";

    expect(changed.provenance.outputSemanticDigest).toBe(
      validOutput.provenance.outputSemanticDigest,
    );
  });

  it("rejects provenance mode mislabeling", async () => {
    const output = clone(validOutput);
    output.provenance.reviewStatus = "pending-human-review";

    const manifest = await buildCompilerInputManifest(workspaceRoot);
    expect(() => validateClaimCompilerOutput(output, manifest)).toThrowError(
      expect.objectContaining({
        code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      }),
    );
  });

  it("rejects output tampering without a matching semantic digest", async () => {
    const output = clone(validOutput);
    output.assumptions[0] = "A changed bounded assumption.";
    const manifest = await buildCompilerInputManifest(workspaceRoot);

    expect(() => validateClaimCompilerOutput(output, manifest)).toThrowError(
      expect.objectContaining({
        code: "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
      }),
    );
  });
});
