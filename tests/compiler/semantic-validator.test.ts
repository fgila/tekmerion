import { beforeEach, describe, expect, it } from "vitest";

import {
  type ClaimCompilerOutput,
  FakeCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  validateClaimCompilerOutput,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidCandidate, reseal } from "./helpers.ts";

const workspaceRoot = process.cwd();
let validOutput: ClaimCompilerOutput;

beforeEach(async () => {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  validOutput = await compileClaim({
    manifest,
    transport: new FakeCompilerTransport({
      candidate: ({ manifest: input }) => makeValidCandidate(input),
    }),
  });
});

async function expectSemanticFailure(
  output: ClaimCompilerOutput,
  detail: string,
): Promise<void> {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  try {
    validateClaimCompilerOutput(reseal(output), manifest);
  } catch (error) {
    expect(error).toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    });
    expect(
      (error as { readonly details: readonly string[] }).details.join(" "),
    ).toContain(detail);
  }
}

describe("local claim compiler semantic policy", () => {
  it("accepts the exact A01-A07, Q01-Q12, and R01-R10 universe", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);

    expect(validateClaimCompilerOutput(validOutput, manifest)).toEqual(
      validOutput,
    );
  });

  it("rejects changed normative predicate dependencies", async () => {
    const output = clone(validOutput);
    output.candidatePredicates[4]!.requiredProbeIds = ["Q05"];

    await expectSemanticFailure(output, "normative probe dependencies");
  });

  it("rejects invented probe obligation semantics", async () => {
    const output = clone(validOutput);
    output.candidateProbes[0]!.obligationIds = ["A07"];

    await expectSemanticFailure(output, "obligation semantics");
  });

  it("rejects duplicate canonical candidate IDs", async () => {
    const output = clone(validOutput);
    output.candidateProbes[1]!.probeId = "Q01";

    await expectSemanticFailure(output, "bounded canonical Q01-Q12 universe");
  });

  it("rejects code mappings that do not resolve in the approved symbol index", async () => {
    const output = clone(validOutput);
    output.codeMappings[0]!.symbol = "symbolDoesNotExist";

    await expectSemanticFailure(output, "does not resolve");
  });

  it("rejects widened patch paths and unknown target symbols", async () => {
    const output = clone(validOutput);
    output.patchIntent.allowedPaths = [
      ...output.patchIntent.allowedPaths,
      "docs/**",
    ];
    output.patchIntent.targetSymbols = ["SYM-NOT-APPROVED"];

    await expectSemanticFailure(output, "approved path");
  });

  it("rejects prohibited overclaims and executable content", async () => {
    const overclaim = clone(validOutput);
    overclaim.assumptions[0] =
      "The system is proven for every future execution.";

    const globalMinimum = clone(validOutput);
    globalMinimum.assumptions[0] = "This is the globally minimal surface.";
    await expectSemanticFailure(globalMinimum, "prohibited overclaim");

    const heldOut = clone(validOutput);
    heldOut.assumptions[0] = "Held-out validation has passed.";
    await expectSemanticFailure(heldOut, "prohibited overclaim");
    await expectSemanticFailure(overclaim, "prohibited overclaim");

    const command = clone(validOutput);
    command.patchIntent.requiredFutureTests[0] = "npm install unsafe-package";
    await expectSemanticFailure(command, "command string");

    const hiddenSource = clone(validOutput);
    hiddenSource.limitations[0] = "```ts\nconst forbidden = true;";
    await expectSemanticFailure(hiddenSource, "command string");
  });

  it("rejects raw prompt or raw manifest evidence proposals", async () => {
    const output = clone(validOutput);
    output.candidatePredicates[0]!.deterministicSemantics =
      "Compare the raw action manifest at the verifier boundary.";

    await expectSemanticFailure(output, "prohibited raw content");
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

  it("rejects candidate tampering without a matching semantic digest", async () => {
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
