import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { canonicalJson } from "@tekmerion/domain";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  OPENAI_MODEL,
  PROMPT_TEMPLATE_VERSION,
  REVIEWED_COMPILER_ARTIFACT_PATH,
  REVIEWED_PROPOSAL_SOURCE_PATH,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  buildRejectedProposalArtifact,
  compileClaim,
  promoteReviewedProposal,
} from "../../packages/compiler/src/index.ts";
import { makeValidProposal } from "./helpers.ts";

const workspaceRoot = process.cwd();
const approvedProposalDigest =
  "sha256:57e7e28de1474d6aa28493444e48fef6f2f8ac165c8a16cf76428016b0870796";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("reviewed proposal promotion", () => {
  it("promotes a fixed-path quarantine deterministically without network access", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    proposal.assumptions[0] =
      "Selected evidence excludes raw prompts, raw manifests, credentials, secrets, held-out content, and control fields.";
    const artifact = buildRejectedProposalArtifact({
      proposal,
      provenance: {
        schemaVersion: COMPILER_PROVENANCE_SCHEMA_VERSION,
        requestedModel: OPENAI_MODEL,
        returnedModel: "gpt-5.6-sol-2026-07-01",
        responseId: "resp_reviewed_promotion_test",
        timestamp: "2026-07-20T12:00:00.000Z",
        tokenUsage: {
          inputTokens: 100,
          outputTokens: 50,
          reasoningTokens: 15,
          totalTokens: 165,
        },
        inputManifestDigest: manifest.inputManifestDigest,
        outputSchemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
        promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
        mode: "live-candidate",
        retryCount: 0,
        reviewStatus: "pending-human-review",
      },
      diagnostics: [
        {
          ruleId: "PROHIBITED_DESIGN_IN_EXPLANATION",
          path: "/assumptions/0",
          fieldClass: "explanatory",
          category: "raw-content",
        },
      ],
    });
    const root = await mkdtemp(path.join(tmpdir(), "tekmerion-promotion-"));
    const sourcePath = path.join(
      root,
      ...REVIEWED_PROPOSAL_SOURCE_PATH.split("/"),
    );
    const serialized = `${JSON.stringify(artifact, null, 2)}\n`;
    const expectedSourceSha256 = createHash("sha256")
      .update(serialized, "utf8")
      .digest("hex");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network must remain unused"));
    try {
      await mkdir(path.dirname(sourcePath), { recursive: true });
      await mkdir(path.join(root, "fixtures"));
      await writeFile(sourcePath, serialized, "utf8");
      const input = {
        workspaceRoot: root,
        manifest,
        expectedSourceSha256,
        expectedResponseId: artifact.responseId,
        expectedProposalSemanticDigest: artifact.proposalSemanticDigest,
      };

      const first = await promoteReviewedProposal(input);
      const second = await promoteReviewedProposal(input);

      expect(first.wroteFixture).toBe(true);
      expect(second.wroteFixture).toBe(false);
      expect(first.output.modelProposal).toEqual(artifact.proposal);
      expect(first.output.provenance).toMatchObject({
        mode: "recorded-reviewed",
        reviewStatus: "human-reviewed",
        responseId: artifact.responseId,
        timestamp: artifact.timestamp,
        tokenUsage: artifact.tokenUsage,
        inputManifestDigest: artifact.inputManifestDigest,
        promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
      });
      expect(fetchSpy).not.toHaveBeenCalled();
      const stored = await readFile(
        path.join(root, ...REVIEWED_COMPILER_ARTIFACT_PATH.split("/")),
        "utf8",
      );
      expect(stored).not.toContain("rejectionDiagnostics");
      expect(stored).not.toContain("live-rejected");

      await expect(
        compileClaim({
          manifest,
          transport: new RecordedCompilerTransport({
            artifactLoader: async () => artifact,
          }),
        }),
      ).rejects.toMatchObject({ code: "COMPILER_OUTPUT_INVALID" });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("loads the approved fixture with unchanged proposal semantics", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const fixture = JSON.parse(
      await readFile(
        path.join(workspaceRoot, ...REVIEWED_COMPILER_ARTIFACT_PATH.split("/")),
        "utf8",
      ),
    ) as { readonly modelProposal: unknown };
    const proposalDigest = `sha256:${createHash("sha256")
      .update(canonicalJson(fixture.modelProposal), "utf8")
      .digest("hex")}`;
    expect(proposalDigest).toBe(approvedProposalDigest);

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network must remain unused"));
    const output = await compileClaim({
      manifest,
      transport: new RecordedCompilerTransport({ workspaceRoot }),
    });

    expect(output.provenance).toMatchObject({
      mode: "recorded-reviewed",
      reviewStatus: "human-reviewed",
      responseId: "resp_0140bfc950c6f7a2016a5f2f99573481949e93573600411b1b",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
