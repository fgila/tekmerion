import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { assertNoDuplicateJsonKeys } from "./json-ingest.ts";

function isMissingPathError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

function validateRelativePath(relativePath: string): void {
  if (
    relativePath === "" ||
    isAbsolute(relativePath) ||
    relativePath.includes("\\") ||
    relativePath
      .split("/")
      .some((segment) => segment === "" || segment === "." || segment === "..")
  ) {
    throw new Error("PROJECT_STATE_PATH_INVALID");
  }
}

function assertExistingComponents(path: string, stopAt: string): void {
  const suffix = relative(stopAt, path);
  let current = stopAt;
  for (const segment of suffix.split(sep).filter(Boolean)) {
    current = resolve(current, segment);
    try {
      const stat = lstatSync(current);
      if (stat.isSymbolicLink() || !stat.isDirectory()) {
        throw new Error("PROJECT_STATE_PATH_UNSAFE_COMPONENT");
      }
    } catch (error) {
      if (isMissingPathError(error)) return;
      throw error;
    }
  }
}

function resolveContainedPath(
  workspaceRoot: string,
  relativePath: string,
  createParents: boolean,
): string {
  validateRelativePath(relativePath);
  const root = realpathSync(workspaceRoot);
  const stateRoot = resolve(root, ".tekmerion");
  const target = resolve(stateRoot, relativePath);
  if (target === stateRoot || !target.startsWith(`${stateRoot}${sep}`)) {
    throw new Error("PROJECT_STATE_PATH_ESCAPE");
  }

  const parent = dirname(target);
  assertExistingComponents(parent, root);
  if (createParents) {
    mkdirSync(parent, { recursive: true, mode: 0o700 });
  }
  const resolvedParent = realpathSync(parent);
  if (
    resolvedParent !== stateRoot &&
    !resolvedParent.startsWith(`${stateRoot}${sep}`)
  ) {
    throw new Error("PROJECT_STATE_PATH_ESCAPE");
  }
  return target;
}

function assertSafeExistingTarget(target: string): void {
  try {
    const stat = lstatSync(target);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      throw new Error("PROJECT_STATE_TARGET_UNSAFE");
    }
  } catch (error) {
    if (!isMissingPathError(error)) throw error;
  }
}

export function validateProjectStateOutput(
  workspaceRoot: string,
  relativePath: string,
): void {
  const target = resolveContainedPath(workspaceRoot, relativePath, true);
  assertSafeExistingTarget(target);
}

export function writeProjectStateText(
  workspaceRoot: string,
  relativePath: string,
  content: string,
): void {
  const target = resolveContainedPath(workspaceRoot, relativePath, true);
  assertSafeExistingTarget(target);
  const temporaryTarget = `${target}.tmp`;
  const descriptor = openSync(
    temporaryTarget,
    constants.O_CREAT |
      constants.O_EXCL |
      constants.O_WRONLY |
      constants.O_NOFOLLOW,
    0o600,
  );
  try {
    writeFileSync(descriptor, content, { encoding: "utf8" });
  } finally {
    closeSync(descriptor);
  }
  assertSafeExistingTarget(target);
  renameSync(temporaryTarget, target);
}

export function readProjectStateBytes(
  workspaceRoot: string,
  relativePath: string,
): Uint8Array {
  const target = resolveContainedPath(workspaceRoot, relativePath, false);
  // Reject FIFOs, devices, sockets, directories, and symlinks before open so
  // an unsupported entry can never block this synchronous reader.
  assertSafeExistingTarget(target);
  const descriptor = openSync(
    target,
    constants.O_RDONLY | constants.O_NOFOLLOW,
  );
  try {
    if (!fstatSync(descriptor).isFile()) {
      throw new Error("PROJECT_STATE_TARGET_UNSAFE");
    }
    return readFileSync(descriptor);
  } finally {
    closeSync(descriptor);
  }
}

export function readProjectStateJson(
  workspaceRoot: string,
  relativePath: string,
): unknown {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(
      readProjectStateBytes(workspaceRoot, relativePath),
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("PROJECT_STATE_")) {
      throw error;
    }
    throw new Error("PROJECT_STATE_JSON_INVALID", { cause: error });
  }
  assertNoDuplicateJsonKeys(text);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("PROJECT_STATE_JSON_INVALID");
  }
}
