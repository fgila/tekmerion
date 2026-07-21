import { access, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  type ClaimCompilerOutput,
  FakeCompilerTransport,
  OPENAI_MODEL,
  buildCompilerInputManifest,
  claimCompilerOutputSchema,
  compileClaim,
  writeLiveCandidateArtifact,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidCandidate } from "./helpers.ts";

const workspaceRoot = process.cwd();
const cleanupPaths: string[] = [];

afterEach(async () => {
  await Promise.all(
    cleanupPaths
      .splice(0)
      .map((target) => rm(target, { force: true, recursive: true })),
  );
});

async function makeSyntheticOutput(): Promise<ClaimCompilerOutput> {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  return compileClaim({
    manifest,
    transport: new FakeCompilerTransport({
      candidate: ({ manifest: input }) => makeValidCandidate(input),
    }),
  });
}

function asLive(output: ClaimCompilerOutput): ClaimCompilerOutput {
  const live = clone(output);
  live.provenance.requestedModel = OPENAI_MODEL;
  live.provenance.returnedModel = "gpt-5.6-sol-2026-07-01";
  live.provenance.responseId = "resp_live_candidate_test";
  live.provenance.mode = "live-candidate";
  live.provenance.reviewStatus = "pending-human-review";
  return live;
}

describe("live candidate output confinement", () => {
  it("writes a validated live candidate once without automatic promotion", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-live-output-"));
    cleanupPaths.push(root);
    const output = asLive(await makeSyntheticOutput());
    const relativePath = ".tekmerion/compiler/candidate.json";

    await writeLiveCandidateArtifact({
      workspaceRoot: root,
      relativePath,
      output,
    });
    const written = claimCompilerOutputSchema.parse(
      JSON.parse(
        await readFile(path.join(root, ...relativePath.split("/")), "utf8"),
      ) as unknown,
    );

    expect(written.provenance.mode).toBe("live-candidate");
    expect(written.provenance.reviewStatus).toBe("pending-human-review");
    await expect(
      writeLiveCandidateArtifact({
        workspaceRoot: root,
        relativePath,
        output,
      }),
    ).rejects.toMatchObject({ code: "LIVE_OUTPUT_WRITE_FAILED" });
  });

  it("rejects synthetic output and symbolic output directories", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-live-root-"));
    const external = await mkdtemp(
      path.join(tmpdir(), "tekmerion-live-external-"),
    );
    cleanupPaths.push(root, external);
    const synthetic = await makeSyntheticOutput();

    await expect(
      writeLiveCandidateArtifact({
        workspaceRoot: root,
        relativePath: ".tekmerion/compiler/synthetic.json",
        output: synthetic,
      }),
    ).rejects.toMatchObject({ code: "LIVE_OUTPUT_WRITE_FAILED" });
    await expect(
      access(path.join(root, ".tekmerion/compiler/synthetic.json")),
    ).rejects.toBeDefined();

    await symlink(external, path.join(root, ".tekmerion"));
    await expect(
      writeLiveCandidateArtifact({
        workspaceRoot: root,
        relativePath: ".tekmerion/compiler/live.json",
        output: asLive(synthetic),
      }),
    ).rejects.toMatchObject({ code: "LIVE_OUTPUT_PATH_REJECTED" });
  });
});
