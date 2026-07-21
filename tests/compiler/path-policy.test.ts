import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  assertLiveCandidateOutputPath,
  assertNormalizedRepositoryRelativePath,
  assertUnprotectedSourcePath,
  resolveExistingSourcePath,
} from "../../packages/compiler/src/index.ts";

const cleanupPaths: string[] = [];

afterEach(async () => {
  await Promise.all(
    cleanupPaths
      .splice(0)
      .map((target) => rm(target, { force: true, recursive: true })),
  );
});

describe("compiler path and symbol-resolution policy", () => {
  it.each([
    "/absolute/path.ts",
    "C:/windows/path.ts",
    "../escape.ts",
    "packages/../escape.ts",
    "packages\\workflow\\file.ts",
    "./packages/workflow/file.ts",
  ])("rejects non-normalized repository path %s", (candidate) => {
    expect(() =>
      assertNormalizedRepositoryRelativePath(candidate),
    ).toThrowError(expect.objectContaining({ code: "PATH_POLICY_VIOLATION" }));
  });

  it.each([
    ".env",
    ".env.local",
    ".git/config",
    "docs/PRD.md",
    "experiments/scenarios/held-out/catalog.json",
    "fixtures/model/candidate.json",
    "tests/fixture.ts",
  ])("rejects protected source path %s", (candidate) => {
    expect(() => assertUnprotectedSourcePath(candidate)).toThrowError(
      expect.objectContaining({ code: "PROTECTED_PATH_REJECTED" }),
    );
  });

  it("resolves regular files and rejects symbolic-link components", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-path-root-"));
    const external = await mkdtemp(
      path.join(tmpdir(), "tekmerion-path-external-"),
    );
    cleanupPaths.push(root, external);
    await mkdir(path.join(root, "src"));
    await writeFile(
      path.join(root, "src", "approved.ts"),
      "export const ok = 1;\n",
    );
    await writeFile(path.join(external, "escaped.ts"), "secret\n");
    await symlink(external, path.join(root, "linked"));

    await expect(
      resolveExistingSourcePath(root, "src/approved.ts"),
    ).resolves.toBe(path.join(root, "src", "approved.ts"));
    await expect(
      resolveExistingSourcePath(root, "linked/escaped.ts"),
    ).rejects.toMatchObject({ code: "PATH_POLICY_VIOLATION" });
    await expect(
      resolveExistingSourcePath(root, "src/missing.ts"),
    ).rejects.toMatchObject({ code: "SYMBOL_NOT_FOUND" });
  });

  it("confines live candidates to the ignored compiler output directory", () => {
    expect(() =>
      assertLiveCandidateOutputPath(".tekmerion/compiler/live-candidate.json"),
    ).not.toThrow();
    expect(() =>
      assertLiveCandidateOutputPath("fixtures/model/candidate.json"),
    ).toThrowError(
      expect.objectContaining({ code: "LIVE_OUTPUT_PATH_REJECTED" }),
    );
    expect(() =>
      assertLiveCandidateOutputPath(
        ".tekmerion/compiler/../../docs/candidate.json",
      ),
    ).toThrowError(expect.objectContaining({ code: "PATH_POLICY_VIOLATION" }));
  });
});
