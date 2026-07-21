import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const fromCommit = "116aa306eafd90eda1493e7b4c624962796b24d3";
const toCommit = "7fad2b81d893dddae168c163295ec6cfa30cf337";
const paths = [
  "packages/proof/src/r05.ts",
  "packages/telemetry/src/normalize.ts",
  "packages/workflow/src/action-evidence.ts",
  "packages/workflow/src/workflow.ts",
  "tests/integration/p1-vertical-slice.test.ts",
  "tests/integration/selected-boundaries.test.ts",
  "tests/privacy/selected-privacy.test.ts",
] as const;
const patchRelativePath = "fixtures/patches/p1a-to-p1b-a04.patch";
const metadataRelativePath = "fixtures/patches/p1a-to-p1b-a04.json";

function git(args: readonly string[]): string {
  return execFileSync("git", [...args], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

function generatedArtifacts(): {
  readonly patch: string;
  readonly metadata: string;
} {
  const patch = git([
    "diff",
    "--no-ext-diff",
    "--no-color",
    "--unified=3",
    fromCommit,
    toCommit,
    "--",
    ...paths,
  ]).replace(/^\+ +$/gmu, "+");
  if (patch.length === 0 || !patch.endsWith("\n")) {
    throw new Error("RECORDED_PATCH_EMPTY_OR_NONCANONICAL");
  }
  const numstat = git([
    "diff",
    "--numstat",
    fromCommit,
    toCommit,
    "--",
    ...paths,
  ])
    .trim()
    .split("\n")
    .filter(Boolean);
  const parsed = numstat.map((line) => {
    const [insertions, deletions, filePath, ...extra] = line.split("\t");
    if (
      insertions === undefined ||
      deletions === undefined ||
      filePath === undefined ||
      extra.length > 0 ||
      !/^\d+$/u.test(insertions) ||
      !/^\d+$/u.test(deletions)
    ) {
      throw new Error("RECORDED_PATCH_NUMSTAT_INVALID");
    }
    return {
      path: filePath,
      insertions: Number(insertions),
      deletions: Number(deletions),
    };
  });
  const actualPaths = parsed.map((entry) => entry.path).sort();
  if (JSON.stringify(actualPaths) !== JSON.stringify([...paths].sort())) {
    throw new Error("RECORDED_PATCH_PATH_SCOPE_MISMATCH");
  }
  const insertions = parsed.reduce(
    (total, entry) => total + entry.insertions,
    0,
  );
  const deletions = parsed.reduce((total, entry) => total + entry.deletions, 0);
  const diffSha256 = `sha256:${createHash("sha256")
    .update(patch, "utf8")
    .digest("hex")}`;
  const metadata = `${JSON.stringify(
    {
      schemaVersion: "tekmerion.recorded-codex-patch/1.0",
      fromCommit,
      toCommit,
      paths: [...paths],
      diffSha256,
      lineStatistics: {
        filesChanged: parsed.length,
        insertions,
        deletions,
      },
      provenance: {
        materializer: "Codex",
        materialization: "Codex-materialized",
        reviewStatus: "human-reviewed",
        source: "git-history",
        scope: "P1A baseline to P1B A04 proof-surface implementation",
      },
    },
    null,
    2,
  )}\n`;
  return { patch, metadata };
}

function main(): void {
  const mode = process.argv[2];
  if (mode !== "--write" && mode !== "--check") {
    throw new Error("Use --write or --check.");
  }
  const generated = generatedArtifacts();
  if (mode === "--write") {
    const directory = path.resolve(process.cwd(), "fixtures", "patches");
    mkdirSync(directory, { recursive: true, mode: 0o755 });
    writeFileSync(
      path.resolve(process.cwd(), patchRelativePath),
      generated.patch,
      {
        encoding: "utf8",
        mode: 0o644,
      },
    );
    writeFileSync(
      path.resolve(process.cwd(), metadataRelativePath),
      generated.metadata,
      { encoding: "utf8", mode: 0o644 },
    );
    process.stdout.write("Recorded Codex patch fixture written.\n");
    return;
  }
  const storedPatch = readFileSync(
    path.resolve(process.cwd(), patchRelativePath),
    "utf8",
  );
  const storedMetadata = readFileSync(
    path.resolve(process.cwd(), metadataRelativePath),
    "utf8",
  );
  if (
    storedPatch !== generated.patch ||
    storedMetadata !== generated.metadata
  ) {
    throw new Error("RECORDED_PATCH_FIXTURE_DRIFT");
  }
  process.stdout.write("Recorded Codex patch fixture verified.\n");
}

main();
