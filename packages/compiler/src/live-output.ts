import { createHash } from "node:crypto";
import {
  link,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import {
  claimCompilerOutputSchema,
  rejectedProposalArtifactSchema,
  type ClaimCompilerOutput,
  type RejectedProposalArtifact,
  type SemanticRejectionContext,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { assertLiveCandidateOutputPath } from "./path-policy.ts";
import { REJECTED_PROPOSAL_SCHEMA_VERSION } from "./registry.ts";

async function safeCompilerDirectory(workspaceRoot: string): Promise<string> {
  const root = await realpath(workspaceRoot);
  let cursor = root;
  for (const segment of [".tekmerion", "compiler"] as const) {
    cursor = path.join(cursor, segment);
    try {
      const metadata = await lstat(cursor);
      if (metadata.isSymbolicLink() || !metadata.isDirectory()) {
        throw new CompilerError({
          code: "LIVE_OUTPUT_PATH_REJECTED",
          message: "Live compiler output directory is not a regular directory.",
          recoveryAction:
            "Remove the unsafe path and retry from the repository root.",
        });
      }
    } catch (error) {
      if (error instanceof CompilerError) throw error;
      await mkdir(cursor, { mode: 0o700 });
    }
    const resolved = await realpath(cursor);
    const relative = path.relative(root, resolved);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new CompilerError({
        code: "LIVE_OUTPUT_PATH_REJECTED",
        message: "Live compiler output directory escapes the repository.",
        recoveryAction: "Use the ignored .tekmerion/compiler directory.",
      });
    }
  }
  return cursor;
}

async function writeAtomicCompilerArtifact(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly value: unknown;
  readonly errorCode:
    "LIVE_OUTPUT_WRITE_FAILED" | "REJECTED_OUTPUT_WRITE_FAILED";
}): Promise<void> {
  assertLiveCandidateOutputPath(input.relativePath);
  const directory = await safeCompilerDirectory(input.workspaceRoot);
  const expectedDirectory = path.posix.dirname(input.relativePath);
  if (expectedDirectory !== ".tekmerion/compiler") {
    throw new CompilerError({
      code: "LIVE_OUTPUT_PATH_REJECTED",
      message: "Nested or alternate live output directories are not allowed.",
      recoveryAction: "Use .tekmerion/compiler/<candidate>.json.",
    });
  }
  const target = path.join(directory, path.posix.basename(input.relativePath));
  const temporaryDirectory = await mkdtemp(path.join(directory, ".write-"));
  const temporaryFile = path.join(temporaryDirectory, "artifact.json");
  try {
    await writeFile(
      temporaryFile,
      `${JSON.stringify(input.value, null, 2)}\n`,
      {
        encoding: "utf8",
        flag: "wx",
        mode: 0o600,
      },
    );
    void (JSON.parse(await readFile(temporaryFile, "utf8")) as unknown);
    await link(temporaryFile, target);
  } catch (error) {
    throw new CompilerError({
      code: input.errorCode,
      message:
        "Compiler artifact could not be written without overwriting a file.",
      recoveryAction:
        "Choose a new ignored compiler filename and retry manually.",
      cause: error,
    });
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

export async function writeLiveCandidateArtifact(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly output: ClaimCompilerOutput;
}): Promise<void> {
  const output = claimCompilerOutputSchema.parse(input.output);
  if (output.provenance.mode !== "live-candidate") {
    throw new CompilerError({
      code: "LIVE_OUTPUT_WRITE_FAILED",
      message: "Only live-candidate provenance may be written by live mode.",
      recoveryAction:
        "Keep synthetic and recorded artifacts in their own modes.",
    });
  }
  await writeAtomicCompilerArtifact({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    value: output,
    errorCode: "LIVE_OUTPUT_WRITE_FAILED",
  });
}

const unsafeQuarantineCategories = new Set<string>([
  "source-code",
  "shell-command",
  "credential",
  "authorization-header",
  "path",
  "policy-bypass",
] as const);

export function buildRejectedProposalArtifact(
  context: SemanticRejectionContext,
): RejectedProposalArtifact {
  const includeProposal = !context.diagnostics.some((diagnostic) =>
    unsafeQuarantineCategories.has(diagnostic.category),
  );
  const proposalSemanticDigest = `sha256:${createHash("sha256")
    .update(canonicalJson(context.proposal), "utf8")
    .digest("hex")}`;
  return rejectedProposalArtifactSchema.parse({
    schemaVersion: REJECTED_PROPOSAL_SCHEMA_VERSION,
    ...(includeProposal ? { proposal: context.proposal } : {}),
    requestedModel: context.provenance.requestedModel,
    returnedModel: context.provenance.returnedModel,
    responseId: context.provenance.responseId,
    timestamp: context.provenance.timestamp,
    tokenUsage: context.provenance.tokenUsage,
    inputManifestDigest: context.provenance.inputManifestDigest,
    proposalSemanticDigest,
    rejectionDiagnostics: context.diagnostics,
    mode: "live-rejected",
    reviewStatus: "rejected-by-policy",
  });
}

export async function writeRejectedProposalArtifact(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly context: SemanticRejectionContext;
}): Promise<RejectedProposalArtifact> {
  const artifact = buildRejectedProposalArtifact(input.context);
  await writeAtomicCompilerArtifact({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    value: artifact,
    errorCode: "REJECTED_OUTPUT_WRITE_FAILED",
  });
  return artifact;
}
