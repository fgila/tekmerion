import { lstatSync, realpathSync, rmSync } from "node:fs";
import { resolve, sep } from "node:path";

function isMissingPathError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

export function resetProjectState(workspaceRoot: string): void {
  const root = realpathSync(workspaceRoot);
  const target = resolve(root, ".tekmerion");
  if (target === root || !target.startsWith(`${root}${sep}`)) {
    throw new Error("RESET_PATH_ESCAPE");
  }

  try {
    const stat = lstatSync(target);
    if (stat.isSymbolicLink() || !stat.isDirectory()) {
      throw new Error("RESET_TARGET_UNSAFE");
    }
  } catch (error) {
    if (isMissingPathError(error)) {
      return;
    }
    throw error;
  }

  rmSync(target, { recursive: true, force: false });
}
