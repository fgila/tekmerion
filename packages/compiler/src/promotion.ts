import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import {
  assembleClaimCompilerCandidate,
  validateModelProposal,
} from "./assembler.ts";
import {
  rejectedProposalArtifactSchema,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  PROMPT_TEMPLATE_VERSION,
} from "./registry.ts";
import {
  computeOutputSemanticDigest,
  validateClaimCompilerOutput,
} from "./semantic-validator.ts";

export const REVIEWED_PROPOSAL_SOURCE_PATH =
  ".tekmerion/compiler/rejected-proposal.json" as const;
export const REVIEWED_COMPILER_ARTIFACT_PATH =
  "fixtures/model/claim-compiler-reviewed.json" as const;

function promotionFailure(
  message: string,
  details: readonly string[] = [],
): never {
  throw new CompilerError({
    code: "REVIEWED_PROMOTION_FAILED",
    message,
    recoveryAction:
      "Stop P3B promotion and review the quarantined artifact, manifest, and human disposition.",
    details,
  });
}

async function readExactRegularFile(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
}): Promise<Buffer> {
  const root = await realpath(input.workspaceRoot);
  const expectedPath = path.join(root, ...input.relativePath.split("/"));
  let metadata;
  try {
    metadata = await lstat(expectedPath);
  } catch {
    promotionFailure("The reviewed promotion source is not available.");
  }
  if (!metadata.isFile() || metadata.isSymbolicLink()) {
    promotionFailure("The reviewed promotion source is not a regular file.");
  }
  const resolvedPath = await realpath(expectedPath);
  if (resolvedPath !== expectedPath) {
    promotionFailure("The reviewed promotion source path is not canonical.");
  }
  return readFile(resolvedPath);
}

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function parseJson(bytes: Buffer): unknown {
  try {
    return JSON.parse(bytes.toString("utf8")) as unknown;
  } catch {
    promotionFailure("The reviewed promotion source is not valid JSON.");
  }
}

async function writeDeterministicFixture(input: {
  readonly workspaceRoot: string;
  readonly output: ClaimCompilerOutput;
}): Promise<boolean> {
  const root = await realpath(input.workspaceRoot);
  const fixturesPath = path.join(root, "fixtures");
  const fixturesMetadata = await lstat(fixturesPath);
  if (fixturesMetadata.isSymbolicLink() || !fixturesMetadata.isDirectory()) {
    promotionFailure("The fixtures path is not a regular directory.");
  }
  if ((await realpath(fixturesPath)) !== fixturesPath) {
    promotionFailure("The fixtures path is not canonical.");
  }
  const parentPath = path.join(fixturesPath, "model");
  try {
    await mkdir(parentPath, { mode: 0o755 });
  } catch (error) {
    if (
      typeof error !== "object" ||
      error === null ||
      !("code" in error) ||
      error.code !== "EEXIST"
    ) {
      promotionFailure("The reviewed fixture directory could not be created.");
    }
  }
  const parentMetadata = await lstat(parentPath);
  if (parentMetadata.isSymbolicLink() || !parentMetadata.isDirectory()) {
    promotionFailure("The reviewed fixture path is not a regular directory.");
  }
  const resolvedParent = await realpath(parentPath);
  if (resolvedParent !== parentPath) {
    promotionFailure("The reviewed fixture directory is not canonical.");
  }
  const targetPath = path.join(
    root,
    ...REVIEWED_COMPILER_ARTIFACT_PATH.split("/"),
  );
  const serialized = `${JSON.stringify(input.output, null, 2)}\n`;
  try {
    await writeFile(targetPath, serialized, {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
    return true;
  } catch (error) {
    if (
      typeof error !== "object" ||
      error === null ||
      !("code" in error) ||
      error.code !== "EEXIST"
    ) {
      promotionFailure("The reviewed fixture could not be written.");
    }
  }
  const existing = await readExactRegularFile({
    workspaceRoot: root,
    relativePath: REVIEWED_COMPILER_ARTIFACT_PATH,
  });
  if (canonicalJson(parseJson(existing)) !== canonicalJson(input.output)) {
    promotionFailure("An existing reviewed fixture has different semantics.");
  }
  return false;
}

export async function promoteReviewedProposal(input: {
  readonly workspaceRoot: string;
  readonly manifest: CompilerInputManifest;
  readonly expectedSourceSha256: string;
  readonly expectedResponseId: string;
  readonly expectedProposalSemanticDigest: string;
}): Promise<{
  readonly output: ClaimCompilerOutput;
  readonly sourceSha256: string;
  readonly wroteFixture: boolean;
}> {
  const source = await readExactRegularFile({
    workspaceRoot: input.workspaceRoot,
    relativePath: REVIEWED_PROPOSAL_SOURCE_PATH,
  });
  const sourceSha256 = sha256(source);
  if (sourceSha256 !== input.expectedSourceSha256) {
    promotionFailure(
      "The quarantined artifact checksum does not match approval.",
    );
  }

  const parsed = rejectedProposalArtifactSchema.safeParse(parseJson(source));
  if (!parsed.success) {
    promotionFailure(
      "The quarantined artifact failed strict schema validation.",
      parsed.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.code}`,
      ),
    );
  }
  const artifact = parsed.data;
  if (artifact.proposal === undefined) {
    promotionFailure("The quarantined artifact omits the reviewed proposal.");
  }
  if (artifact.responseId !== input.expectedResponseId) {
    promotionFailure(
      "The response ID does not match the human-reviewed artifact.",
    );
  }
  if (
    artifact.proposalSemanticDigest !== input.expectedProposalSemanticDigest
  ) {
    promotionFailure(
      "The proposal semantic digest does not match the human-reviewed artifact.",
    );
  }
  const recomputedProposalDigest = `sha256:${createHash("sha256")
    .update(canonicalJson(artifact.proposal), "utf8")
    .digest("hex")}`;
  if (recomputedProposalDigest !== artifact.proposalSemanticDigest) {
    promotionFailure("The quarantined proposal semantic digest is invalid.");
  }
  if (artifact.inputManifestDigest !== input.manifest.inputManifestDigest) {
    promotionFailure("The current CompilerInputManifest digest has changed.");
  }
  if (input.manifest.promptTemplateVersion !== PROMPT_TEMPLATE_VERSION) {
    promotionFailure("The prompt-template version has changed.");
  }

  const proposal = validateModelProposal(artifact.proposal);
  const candidate = assembleClaimCompilerCandidate({
    proposal,
    manifest: input.manifest,
  });
  const output = validateClaimCompilerOutput(
    {
      ...candidate,
      provenance: {
        schemaVersion: COMPILER_PROVENANCE_SCHEMA_VERSION,
        requestedModel: artifact.requestedModel,
        returnedModel: artifact.returnedModel,
        responseId: artifact.responseId,
        timestamp: artifact.timestamp,
        tokenUsage: artifact.tokenUsage,
        inputManifestDigest: artifact.inputManifestDigest,
        outputSemanticDigest: computeOutputSemanticDigest(candidate),
        outputSchemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
        promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
        mode: "recorded-reviewed",
        retryCount: 0,
        reviewStatus: "human-reviewed",
      },
    },
    input.manifest,
  );
  if (
    canonicalJson(output.modelProposal) !== canonicalJson(artifact.proposal)
  ) {
    promotionFailure("Promotion changed the reviewed proposal semantics.");
  }
  const wroteFixture = await writeDeterministicFixture({
    workspaceRoot: input.workspaceRoot,
    output,
  });
  return { output, sourceSha256, wroteFixture };
}
