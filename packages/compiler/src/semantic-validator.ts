import { createHash } from "node:crypto";

import { canonicalJson } from "@tekmerion/domain";

import { assembleClaimCompilerCandidate } from "./assembler.ts";
import {
  claimCompilerCandidateSchema,
  claimCompilerOutputSchema,
  type ClaimCompilerCandidate,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { OPENAI_MODEL } from "./registry.ts";

function validateProvenance(
  output: ClaimCompilerOutput,
  manifest: CompilerInputManifest,
  issues: string[],
): void {
  const provenance = output.provenance;
  if (provenance.inputManifestDigest !== manifest.inputManifestDigest) {
    issues.push("provenance inputManifestDigest does not match the input");
  }
  if (
    provenance.tokenUsage.totalTokens <
    provenance.tokenUsage.inputTokens + provenance.tokenUsage.outputTokens
  ) {
    issues.push("provenance token usage totals are inconsistent");
  }
  if (provenance.mode === "synthetic-test") {
    if (
      provenance.requestedModel !== "synthetic-test" ||
      provenance.returnedModel !== "synthetic-test" ||
      provenance.reviewStatus !== "not-applicable" ||
      !provenance.responseId.startsWith("synthetic:")
    ) {
      issues.push("synthetic-test provenance is mislabeled");
    }
  } else {
    if (
      provenance.requestedModel !== OPENAI_MODEL ||
      !/^gpt-5\.6(?:-|$)/u.test(provenance.returnedModel)
    ) {
      issues.push("live/recorded provenance must identify a GPT-5.6 model");
    }
    if (
      provenance.mode === "live-candidate" &&
      provenance.reviewStatus !== "pending-human-review"
    ) {
      issues.push("live candidates must remain pending human review");
    }
    if (
      provenance.mode === "recorded-reviewed" &&
      provenance.reviewStatus !== "human-reviewed"
    ) {
      issues.push("recorded artifacts must be human reviewed");
    }
  }
}

export function computeOutputSemanticDigest(
  candidateInput: ClaimCompilerCandidate,
): string {
  const candidate = claimCompilerCandidateSchema.parse(candidateInput);
  const digest = createHash("sha256")
    .update(canonicalJson(candidate), "utf8")
    .digest("hex");
  return `sha256:${digest}`;
}

export function validateClaimCompilerOutput(
  outputInput: unknown,
  manifest: CompilerInputManifest,
): ClaimCompilerOutput {
  const parsed = claimCompilerOutputSchema.safeParse(outputInput);
  if (!parsed.success) {
    throw new CompilerError({
      code: "COMPILER_OUTPUT_INVALID",
      message: "ClaimCompilerOutput failed strict schema validation.",
      recoveryAction:
        "Reject the generated output and inspect the deterministic assembler.",
      details: parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.code}`,
      ),
    });
  }

  const output = parsed.data;
  const { provenance, ...candidate } = output;
  const expectedDigest = computeOutputSemanticDigest(candidate);
  if (provenance.outputSemanticDigest !== expectedDigest) {
    throw new CompilerError({
      code: "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
      message:
        "ClaimCompilerOutput semantic digest does not match its candidate body.",
      recoveryAction:
        "Reject the artifact and regenerate it through the compiler.",
    });
  }

  const expectedCandidate = assembleClaimCompilerCandidate({
    proposal: output.modelProposal,
    manifest,
  });
  const issues: string[] = [];
  if (canonicalJson(candidate) !== canonicalJson(expectedCandidate)) {
    issues.push(
      "ClaimCompilerOutput differs from deterministic proposal assembly",
    );
  }
  validateProvenance(output, manifest, issues);
  if (issues.length > 0) {
    throw new CompilerError({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      message: "ClaimCompilerOutput violates local semantic policy.",
      recoveryAction:
        "Reject the artifact; only structural proposal errors receive one retry.",
      details: [...new Set(issues)].slice(0, 20),
    });
  }
  return output;
}
