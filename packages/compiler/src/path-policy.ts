import { lstat, realpath } from "node:fs/promises";
import path from "node:path";

import { CompilerError } from "./errors.ts";

const protectedPrefixes = [
  ".git",
  ".tekmerion",
  "artifacts",
  "docs",
  "experiments/scenarios/held-out",
  "fixtures/model",
  "hackathon",
  "node_modules",
  "tests",
] as const;

const protectedFiles = [
  "AGENTS.md",
  "PLAN.md",
  "package-lock.json",
  "docs/PRODUCT_BRIEF.md",
  "docs/PRD.md",
  "docs/NFR.md",
  "docs/FORMAL_MODEL.md",
  "docs/EXPERIMENT.md",
  "docs/THREAT_MODEL.md",
  "docs/ARCHITECTURE.md",
] as const;

function pathInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return (
    relative.length === 0 ||
    (!relative.startsWith(`..${path.sep}`) &&
      relative !== ".." &&
      !path.isAbsolute(relative))
  );
}

export function assertNormalizedRepositoryRelativePath(
  repositoryRelativePath: string,
): void {
  if (
    repositoryRelativePath.length === 0 ||
    repositoryRelativePath.includes("\u0000") ||
    repositoryRelativePath.includes("\\") ||
    path.posix.isAbsolute(repositoryRelativePath) ||
    path.win32.isAbsolute(repositoryRelativePath) ||
    path.posix.normalize(repositoryRelativePath) !== repositoryRelativePath ||
    repositoryRelativePath
      .split("/")
      .some((part) => part === ".." || part === ".")
  ) {
    throw new CompilerError({
      code: "PATH_POLICY_VIOLATION",
      message: `Repository path is not normalized and relative: ${repositoryRelativePath}`,
      recoveryAction: "Use an allowlisted repository-relative POSIX path.",
    });
  }
}

export function assertUnprotectedSourcePath(
  repositoryRelativePath: string,
): void {
  assertNormalizedRepositoryRelativePath(repositoryRelativePath);
  const lower = repositoryRelativePath.toLowerCase();
  if (
    lower === ".env" ||
    lower.startsWith(".env.") ||
    protectedFiles.includes(
      repositoryRelativePath as (typeof protectedFiles)[number],
    ) ||
    protectedPrefixes.some(
      (prefix) =>
        repositoryRelativePath === prefix ||
        repositoryRelativePath.startsWith(`${prefix}/`),
    )
  ) {
    throw new CompilerError({
      code: "PROTECTED_PATH_REJECTED",
      message: `Compiler mapping targets a protected path: ${repositoryRelativePath}`,
      recoveryAction: "Map only to the approved implementation symbol index.",
    });
  }
}

async function assertNoSymlinkComponents(
  rootRealPath: string,
  repositoryRelativePath: string,
): Promise<void> {
  let cursor = rootRealPath;
  for (const segment of repositoryRelativePath.split("/")) {
    cursor = path.join(cursor, segment);
    const metadata = await lstat(cursor);
    if (metadata.isSymbolicLink()) {
      throw new CompilerError({
        code: "PATH_POLICY_VIOLATION",
        message: `Compiler source path contains a symbolic link: ${repositoryRelativePath}`,
        recoveryAction: "Use a regular file under the approved workspace root.",
      });
    }
  }
}

export async function resolveExistingSourcePath(
  workspaceRoot: string,
  repositoryRelativePath: string,
): Promise<string> {
  assertUnprotectedSourcePath(repositoryRelativePath);
  let rootRealPath: string;
  let targetRealPath: string;
  try {
    rootRealPath = await realpath(workspaceRoot);
    await assertNoSymlinkComponents(rootRealPath, repositoryRelativePath);
    targetRealPath = await realpath(
      path.join(rootRealPath, ...repositoryRelativePath.split("/")),
    );
  } catch (error) {
    if (error instanceof CompilerError) throw error;
    throw new CompilerError({
      code: "SYMBOL_NOT_FOUND",
      message: `Compiler source path does not resolve: ${repositoryRelativePath}`,
      recoveryAction:
        "Restore the approved source file or update the reviewed index.",
      cause: error,
    });
  }
  if (!pathInside(rootRealPath, targetRealPath)) {
    throw new CompilerError({
      code: "PATH_POLICY_VIOLATION",
      message: `Compiler source path escapes the workspace: ${repositoryRelativePath}`,
      recoveryAction: "Remove the escaping path or symbolic link.",
    });
  }
  const metadata = await lstat(targetRealPath);
  if (!metadata.isFile()) {
    throw new CompilerError({
      code: "PATH_POLICY_VIOLATION",
      message: `Compiler source path is not a regular file: ${repositoryRelativePath}`,
      recoveryAction: "Map the symbol to a regular TypeScript source file.",
    });
  }
  return targetRealPath;
}

export function assertLiveCandidateOutputPath(relativePath: string): void {
  assertNormalizedRepositoryRelativePath(relativePath);
  if (
    !relativePath.startsWith(".tekmerion/compiler/") ||
    !relativePath.endsWith(".json") ||
    relativePath === ".tekmerion/compiler/.json"
  ) {
    throw new CompilerError({
      code: "LIVE_OUTPUT_PATH_REJECTED",
      message: `Live compiler output is outside the ignored candidate directory: ${relativePath}`,
      recoveryAction:
        "Write live candidates below .tekmerion/compiler/ with a .json extension.",
    });
  }
}
