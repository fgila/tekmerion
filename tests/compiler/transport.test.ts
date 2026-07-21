import { describe, expect, it, vi } from "vitest";

import {
  type ClaimCompilerOutput,
  type ResponsesParseClient,
  FakeCompilerTransport,
  OPENAI_MODEL,
  OpenAIResponsesTransport,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  serializeCompilerError,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidCandidate } from "./helpers.ts";

const workspaceRoot = process.cwd();

function response(input: {
  readonly parsed: unknown;
  readonly output?: readonly unknown[];
}) {
  return {
    id: "resp_offline_test",
    model: "gpt-5.6-sol-2026-07-01",
    created_at: 1_784_505_600,
    status: "completed",
    output: input.output ?? [],
    output_parsed: input.parsed,
    usage: {
      input_tokens: 100,
      output_tokens: 50,
      total_tokens: 165,
      output_tokens_details: { reasoning_tokens: 15 },
    },
  };
}

function makeClient(
  parse: ResponsesParseClient["responses"]["parse"],
): ResponsesParseClient {
  return { responses: { parse } };
}

function asRecorded(output: ClaimCompilerOutput): ClaimCompilerOutput {
  const recorded = clone(output);
  recorded.provenance.requestedModel = OPENAI_MODEL;
  recorded.provenance.returnedModel = "gpt-5.6-sol-2026-07-01";
  recorded.provenance.responseId = "resp_reviewed_fixture";
  recorded.provenance.timestamp = "2026-07-20T12:00:00.000Z";
  recorded.provenance.tokenUsage = {
    inputTokens: 100,
    outputTokens: 50,
    reasoningTokens: 15,
    totalTokens: 165,
  };
  recorded.provenance.mode = "recorded-reviewed";
  recorded.provenance.reviewStatus = "human-reviewed";
  return recorded;
}

describe("offline compiler transports", () => {
  it("runs the fake transport through the complete local compiler pipeline", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const output = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        candidate: ({ manifest: input }) => makeValidCandidate(input),
      }),
    });

    expect(output.provenance).toMatchObject({
      mode: "synthetic-test",
      requestedModel: "synthetic-test",
      reviewStatus: "not-applicable",
      retryCount: 0,
    });
  });

  it("rejects transport and provenance mode disagreement", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const synthetic = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        candidate: ({ manifest: input }) => makeValidCandidate(input),
      }),
    });
    const { provenance, ...candidate } = synthetic;
    const {
      outputSemanticDigest: _outputSemanticDigest,
      ...transportProvenance
    } = provenance;
    expect(_outputSemanticDigest).toBe(provenance.outputSemanticDigest);
    const transport = {
      mode: "recorded-reviewed" as const,
      async compile() {
        return { candidate, provenance: transportProvenance };
      },
    };

    await expect(compileClaim({ manifest, transport })).rejects.toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    });
  });

  it("loads a reviewed artifact without any network access", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const synthetic = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        candidate: ({ manifest: input }) => makeValidCandidate(input),
      }),
    });
    const recordedArtifact = asRecorded(synthetic);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network must remain unused"));
    const output = await compileClaim({
      manifest,
      transport: new RecordedCompilerTransport({
        artifactLoader: async () => recordedArtifact,
      }),
    });

    const { provenance: _recordedProvenance, ...recordedCandidate } = output;
    const { provenance: _syntheticProvenance, ...syntheticCandidate } =
      synthetic;
    expect(_recordedProvenance.mode).toBe("recorded-reviewed");
    expect(_syntheticProvenance.mode).toBe("synthetic-test");
    expect(recordedCandidate).toEqual(syntheticCandidate);
    expect(output.provenance.mode).toBe("recorded-reviewed");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("rejects a recorded artifact whose body was changed after review", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const synthetic = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        candidate: ({ manifest: input }) => makeValidCandidate(input),
      }),
    });
    const recordedArtifact = asRecorded(synthetic);
    recordedArtifact.assumptions[0] = "Tampered after human review.";

    await expect(
      compileClaim({
        manifest,
        transport: new RecordedCompilerTransport({
          artifactLoader: async () => recordedArtifact,
        }),
      }),
    ).rejects.toMatchObject({
      code: "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
    });
  });

  it("reports the intentional absence of a reviewed fixture", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const transport = new RecordedCompilerTransport({ workspaceRoot });

    await expect(compileClaim({ manifest, transport })).rejects.toMatchObject({
      code: "RECORDED_ARTIFACT_NOT_AVAILABLE",
    });
  });

  it("uses exactly one structural retry and labels its provenance", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);
    const requests: unknown[] = [];
    const client = makeClient(async (request) => {
      requests.push(request);
      return requests.length === 1
        ? response({ parsed: {} })
        : response({ parsed: candidate });
    });
    const output = await compileClaim({
      manifest,
      transport: new OpenAIResponsesTransport({ client }),
    });

    expect(requests).toHaveLength(2);
    const firstRequest = requests[0] as Record<string, unknown>;
    expect(firstRequest).toMatchObject({
      model: OPENAI_MODEL,
      reasoning: { effort: "low" },
      store: false,
      tool_choice: "none",
    });
    expect(firstRequest.tools).toEqual([]);
    expect(firstRequest.text).toEqual({
      format: expect.any(Object),
    });
    expect(JSON.stringify(requests[1])).toContain("STRUCTURAL_REPAIR_REQUIRED");
    expect(output.provenance).toMatchObject({
      requestedModel: OPENAI_MODEL,
      mode: "live-candidate",
      reviewStatus: "pending-human-review",
      retryCount: 1,
    });
  });

  it("stops after the bounded structural retry", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    let calls = 0;
    const client = makeClient(async () => {
      calls += 1;
      return response({ parsed: {} });
    });

    await expect(
      compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({ client }),
      }),
    ).rejects.toMatchObject({ code: "STRUCTURAL_RETRY_EXHAUSTED" });
    expect(calls).toBe(2);
  });

  it("does not retry semantic policy failures", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);
    candidate.assumptions[0] = "The system is proven for every execution.";
    let calls = 0;
    const client = makeClient(async () => {
      calls += 1;
      return response({ parsed: candidate });
    });

    await expect(
      compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({ client }),
      }),
    ).rejects.toMatchObject({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
    });
    expect(calls).toBe(1);
  });

  it("does not retry refusals or authentication failures", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidCandidate(manifest);
    let refusalCalls = 0;
    const refusalClient = makeClient(async () => {
      refusalCalls += 1;
      return response({
        parsed: candidate,
        output: [
          {
            content: [
              { type: "refusal", refusal: "Bounded refusal for test." },
            ],
          },
        ],
      });
    });
    await expect(
      compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({ client: refusalClient }),
      }),
    ).rejects.toMatchObject({ code: "OPENAI_SAFETY_REFUSAL" });
    expect(refusalCalls).toBe(1);

    const secret = ["sk", "offline-secret-canary-123456"].join("-");
    let authCalls = 0;
    const authClient = makeClient(async () => {
      authCalls += 1;
      throw Object.assign(new Error(`Bearer ${secret}`), { status: 401 });
    });
    let captured: unknown;
    try {
      await compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({ client: authClient }),
      });
    } catch (error) {
      captured = error;
    }
    expect(authCalls).toBe(1);
    expect(serializeCompilerError(captured)).toMatchObject({
      code: "OPENAI_AUTHENTICATION_FAILED",
    });
    expect(JSON.stringify(serializeCompilerError(captured))).not.toContain(
      secret,
    );
  });

  it.each([
    [
      "authorization",
      Object.assign(new Error("forbidden"), { status: 403 }),
      "OPENAI_AUTHORIZATION_FAILED",
    ],
    [
      "quota",
      Object.assign(new Error("capacity"), { status: 429 }),
      "OPENAI_QUOTA_EXCEEDED",
    ],
    [
      "timeout",
      Object.assign(new Error("bounded timeout"), { name: "AbortError" }),
      "OPENAI_TIMEOUT",
    ],
  ])("does not retry %s errors", async (_name, failure, expectedCode) => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    let calls = 0;
    const client = makeClient(async () => {
      calls += 1;
      throw failure;
    });

    await expect(
      compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({ client }),
      }),
    ).rejects.toMatchObject({ code: expectedCode });
    expect(calls).toBe(1);
  });

  it("requires an environment key only when constructing the real live client", () => {
    vi.stubEnv("OPENAI_API_KEY", "");

    expect(() => new OpenAIResponsesTransport()).toThrowError(
      expect.objectContaining({ code: "OPENAI_API_KEY_MISSING" }),
    );

    vi.unstubAllEnvs();
  });
});
