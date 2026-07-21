import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  OPENAI_MODEL,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  buildRejectedProposalArtifact,
  compileClaim,
  rejectedProposalArtifactSchema,
  writeRejectedProposalArtifact,
  type CompilerTransportProvenance,
  type SemanticRejectionContext,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidProposal } from "./helpers.ts";

const workspaceRoot = process.cwd();
const cleanupPaths: string[] = [];

afterEach(async () => {
  await Promise.all(
    cleanupPaths
      .splice(0)
      .map((target) => rm(target, { force: true, recursive: true })),
  );
});

async function makeContext(): Promise<SemanticRejectionContext> {
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  const proposal = makeValidProposal(manifest);
  proposal.recommendedProbeIds.push("Q12");
  const provenance: CompilerTransportProvenance = {
    schemaVersion: "tekmerion.compiler-provenance/1.0",
    requestedModel: OPENAI_MODEL,
    returnedModel: "gpt-5.6-sol",
    responseId: "resp_rejected_test",
    timestamp: "2026-07-20T00:00:00.000Z",
    tokenUsage: {
      inputTokens: 10,
      outputTokens: 20,
      reasoningTokens: 5,
      totalTokens: 30,
    },
    inputManifestDigest: manifest.inputManifestDigest,
    outputSchemaVersion: "tekmerion.claim-compiler-output/1.1",
    promptTemplateVersion: "tekmerion.claim-compiler-prompt/1.2",
    mode: "live-candidate",
    retryCount: 0,
    reviewStatus: "pending-human-review",
  };
  return {
    proposal,
    provenance,
    diagnostics: [
      {
        ruleId: "PROHIBITED_OPERATIVE_CANDIDATE",
        path: "/recommendedProbeIds/7",
        fieldClass: "operative",
        candidateId: "Q12",
        category: "negative-control",
      },
    ],
  };
}

describe("rejected live proposal quarantine", () => {
  it("writes an explicit ignored artifact atomically without overwrite", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-rejected-"));
    cleanupPaths.push(root);
    const relativePath = ".tekmerion/compiler/rejected-proposal.json";
    const context = await makeContext();

    const artifact = await writeRejectedProposalArtifact({
      workspaceRoot: root,
      relativePath,
      context,
    });
    const written = rejectedProposalArtifactSchema.parse(
      JSON.parse(
        await readFile(path.join(root, ...relativePath.split("/")), "utf8"),
      ) as unknown,
    );

    expect(written).toEqual(artifact);
    expect(written).toMatchObject({
      mode: "live-rejected",
      reviewStatus: "rejected-by-policy",
      responseId: "resp_rejected_test",
      proposal: { recommendedProbeIds: expect.arrayContaining(["Q12"]) },
    });
    await expect(
      writeRejectedProposalArtifact({
        workspaceRoot: root,
        relativePath,
        context,
      }),
    ).rejects.toMatchObject({ code: "REJECTED_OUTPUT_WRITE_FAILED" });

    const ignored = spawnSync(
      "git",
      ["check-ignore", "--quiet", relativePath],
      { cwd: workspaceRoot },
    );
    expect(ignored.status).toBe(0);
  });

  it("rejects traversal and symbolic output directories", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-rejected-root-"));
    const external = await mkdtemp(
      path.join(tmpdir(), "tekmerion-rejected-external-"),
    );
    cleanupPaths.push(root, external);
    const context = await makeContext();

    await expect(
      writeRejectedProposalArtifact({
        workspaceRoot: root,
        relativePath: ".tekmerion/compiler/../escape.json",
        context,
      }),
    ).rejects.toMatchObject({ code: "PATH_POLICY_VIOLATION" });

    await symlink(external, path.join(root, ".tekmerion"));
    await expect(
      writeRejectedProposalArtifact({
        workspaceRoot: root,
        relativePath: ".tekmerion/compiler/rejected.json",
        context,
      }),
    ).rejects.toMatchObject({ code: "LIVE_OUTPUT_PATH_REJECTED" });
  });

  it("omits the proposal when unsafe explanatory content triggered rejection", async () => {
    const context = await makeContext();
    const credential = `${["s", "k"].join("")}-quarantine-secret-123456789`;
    const proposal = clone(context.proposal);
    proposal.limitations[0] = `Authorization: Bearer ${credential}`;
    const unsafeContext: SemanticRejectionContext = {
      ...context,
      proposal,
      diagnostics: [
        {
          ruleId: "CREDENTIAL_IN_EXPLANATION",
          path: "/limitations/0",
          fieldClass: "explanatory",
          category: "credential",
          valueDigest:
            "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          valueLength: proposal.limitations[0]!.length,
        },
      ],
    };

    const artifact = buildRejectedProposalArtifact(unsafeContext);
    expect(artifact.proposal).toBeUndefined();
    expect(JSON.stringify(artifact)).not.toContain(credential);
    expect(JSON.stringify(artifact)).not.toContain("Authorization");
  });

  it("is never accepted as a recorded compiler artifact", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const artifact = buildRejectedProposalArtifact(await makeContext());

    await expect(
      compileClaim({
        manifest,
        transport: new RecordedCompilerTransport({
          artifactLoader: async () => artifact,
        }),
      }),
    ).rejects.toMatchObject({ code: "COMPILER_OUTPUT_INVALID" });
  });

  it("contains no request body, response body, held-out, or verifier fields", async () => {
    const artifact = buildRejectedProposalArtifact(await makeContext());
    const serialized = JSON.stringify(artifact);
    for (const forbidden of [
      "apiKey",
      "authorization",
      "requestBody",
      "responseBody",
      "chainOfThought",
      "sourceExcerpts",
      "heldOut",
      "groundTruth",
      "verifierResults",
    ]) {
      expect(serialized).not.toContain(forbidden);
    }
  });
});
