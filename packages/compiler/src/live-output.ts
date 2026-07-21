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

import {
  claimCompilerOutputSchema,
  type ClaimCompilerOutput,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { assertLiveCandidateOutputPath } from "./path-policy.ts";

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

export async function writeLiveCandidateArtifact(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly output: ClaimCompilerOutput;
}): Promise<void> {
  assertLiveCandidateOutputPath(input.relativePath);
  const output = claimCompilerOutputSchema.parse(input.output);
  if (output.provenance.mode !== "live-candidate") {
    throw new CompilerError({
      code: "LIVE_OUTPUT_WRITE_FAILED",
      message: "Only live-candidate provenance may be written by live mode.",
      recoveryAction:
        "Keep synthetic and recorded artifacts in their own modes.",
    });
  }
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
  const temporaryFile = path.join(temporaryDirectory, "candidate.json");
  try {
    await writeFile(temporaryFile, `${JSON.stringify(output, null, 2)}\n`, {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
    claimCompilerOutputSchema.parse(
      JSON.parse(await readFile(temporaryFile, "utf8")) as unknown,
    );
    await link(temporaryFile, target);
  } catch (error) {
    throw new CompilerError({
      code: "LIVE_OUTPUT_WRITE_FAILED",
      message:
        "Live candidate could not be written without overwriting a file.",
      recoveryAction:
        "Choose a new ignored candidate filename and retry manually.",
      cause: error,
    });
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}
