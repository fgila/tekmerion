import { describe, expect, it, vi } from "vitest";

import {
  type ClaimCompilerOutput,
  type LiveCompilerLifecycleEvent,
  type OpenAIClientConfiguration,
  type ResponsesParseClient,
  FakeCompilerTransport,
  OPENAI_MODEL,
  OPENAI_SDK_MAX_RETRIES,
  OpenAIResponsesTransport,
  REQUEST_TIMEOUT_MILLISECONDS,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
  serializeCompilerError,
} from "../../packages/compiler/src/index.ts";
import { clone, makeValidProposal } from "./helpers.ts";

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
        proposal: ({ manifest: input }) => makeValidProposal(input),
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
        proposal: ({ manifest: input }) => makeValidProposal(input),
      }),
    });
    const { provenance, modelProposal } = synthetic;
    const {
      outputSemanticDigest: _outputSemanticDigest,
      ...transportProvenance
    } = provenance;
    expect(_outputSemanticDigest).toBe(provenance.outputSemanticDigest);
    const transport = {
      mode: "recorded-reviewed" as const,
      async compile() {
        return { proposal: modelProposal, provenance: transportProvenance };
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
        proposal: ({ manifest: input }) => makeValidProposal(input),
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

  it("assembles live and recorded proposals through the same final path", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const proposal = makeValidProposal(manifest);
    const live = await compileClaim({
      manifest,
      transport: new OpenAIResponsesTransport({
        client: makeClient(async () => response({ parsed: proposal })),
      }),
    });
    const recorded = await compileClaim({
      manifest,
      transport: new RecordedCompilerTransport({
        artifactLoader: async () => asRecorded(live),
      }),
    });

    const { provenance: _liveProvenance, ...liveCandidate } = live;
    const { provenance: _recordedProvenance, ...recordedCandidate } = recorded;
    expect(_liveProvenance.mode).toBe("live-candidate");
    expect(_recordedProvenance.mode).toBe("recorded-reviewed");
    expect(recordedCandidate).toEqual(liveCandidate);
  });

  it("rejects a recorded artifact whose body was changed after review", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const synthetic = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        proposal: ({ manifest: input }) => makeValidProposal(input),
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

  it("reports absence for a workspace without a reviewed fixture", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const transport = new RecordedCompilerTransport({
      workspaceRoot: `${workspaceRoot}/.missing-recorded-fixture-test`,
    });

    await expect(compileClaim({ manifest, transport })).rejects.toMatchObject({
      code: "RECORDED_ARTIFACT_NOT_AVAILABLE",
    });
  });

  it("uses exactly one structural retry and labels its provenance", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidProposal(manifest);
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
    const candidate = makeValidProposal(manifest);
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
    const candidate = makeValidProposal(manifest);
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

  it("suppresses raw upstream error text from lifecycle and CLI errors", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const lifecycle: LiveCompilerLifecycleEvent[] = [];
    const secret = ["sk", "raw-error-secret-canary"].join("-");
    const rawResponse = "raw-response-body-canary";
    const client = makeClient(async () => {
      throw Object.assign(
        new Error(
          `Bearer ${secret} request_body sourceExcerpts ${rawResponse}`,
        ),
        {
          status: 500,
          code: "server_error",
          request_id: "req_sanitized_error",
        },
      );
    });
    let captured: unknown;

    try {
      await compileClaim({
        manifest,
        transport: new OpenAIResponsesTransport({
          client,
          lifecycleReporter: (event) => lifecycle.push(event),
        }),
      });
    } catch (error) {
      captured = error;
    }

    const serialized = JSON.stringify(serializeCompilerError(captured));
    const lifecycleText = JSON.stringify(lifecycle);
    expect(serialized).toContain(
      "OpenAI request failed before a candidate was accepted.",
    );
    expect(serialized).not.toContain(secret);
    expect(serialized).not.toContain(rawResponse);
    expect(serialized).not.toContain("sourceExcerpts");
    expect(lifecycleText).not.toContain(secret);
    expect(lifecycleText).not.toContain(rawResponse);
    expect(lifecycle).toMatchObject([
      { phase: "start", attempt: 1 },
      {
        phase: "error",
        attempt: 1,
        errorClass: "OPENAI_REQUEST_FAILED",
        status: 500,
        code: "server_error",
        requestId: "req_sanitized_error",
      },
    ]);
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
    [
      "network",
      Object.assign(new Error("network unavailable"), {
        code: "network_error",
      }),
      "OPENAI_REQUEST_FAILED",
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

  it("pins the real SDK client to timeout 90000 and maxRetries 0", () => {
    const syntheticKey = ["sk", "offline-client-config-canary"].join("-");
    vi.stubEnv("OPENAI_API_KEY", syntheticKey);
    let configuration: OpenAIClientConfiguration | undefined;
    try {
      new OpenAIResponsesTransport({
        clientFactory: (input) => {
          configuration = input;
          return makeClient(async () => response({ parsed: {} }));
        },
      });
      expect(configuration).toEqual({
        apiKey: syntheticKey,
        timeout: REQUEST_TIMEOUT_MILLISECONDS,
        maxRetries: OPENAI_SDK_MAX_RETRIES,
      });
      expect(OPENAI_SDK_MAX_RETRIES).toBe(0);
      expect(REQUEST_TIMEOUT_MILLISECONDS).toBe(90_000);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("uses maxRetries 0 and timeout 90000 for both structural attempts", async () => {
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const candidate = makeValidProposal(manifest);
    const options: unknown[] = [];
    const lifecycle: LiveCompilerLifecycleEvent[] = [];
    let now = 0;
    const client = makeClient(async (_request, requestOptions) => {
      options.push(requestOptions);
      now += 25;
      return options.length === 1
        ? response({ parsed: {} })
        : response({ parsed: candidate });
    });

    const output = await compileClaim({
      manifest,
      transport: new OpenAIResponsesTransport({
        client,
        clock: () => now,
        lifecycleReporter: (event) => lifecycle.push(event),
      }),
    });

    expect(options).toHaveLength(2);
    expect(options).toEqual([
      expect.objectContaining({
        timeout: REQUEST_TIMEOUT_MILLISECONDS,
        maxRetries: OPENAI_SDK_MAX_RETRIES,
        signal: expect.any(AbortSignal),
      }),
      expect.objectContaining({
        timeout: REQUEST_TIMEOUT_MILLISECONDS,
        maxRetries: OPENAI_SDK_MAX_RETRIES,
        signal: expect.any(AbortSignal),
      }),
    ]);
    expect(lifecycle).toMatchObject([
      { phase: "start", attempt: 1, timeoutMs: 90_000 },
      { phase: "response", attempt: 1, elapsedMs: 25 },
      { phase: "start", attempt: 2, timeoutMs: 90_000 },
      { phase: "response", attempt: 2, elapsedMs: 25 },
    ]);
    expect(output.provenance.retryCount).toBe(1);
  });

  it("aborts one request at 90000 ms without application repair", async () => {
    vi.useFakeTimers();
    try {
      const manifest = await buildCompilerInputManifest(workspaceRoot);
      const lifecycle: LiveCompilerLifecycleEvent[] = [];
      let calls = 0;
      let capturedOptions:
        | {
            readonly signal?: AbortSignal;
            readonly timeout?: number;
            readonly maxRetries?: number;
          }
        | undefined;
      const client = makeClient(async (_request, requestOptions) => {
        calls += 1;
        capturedOptions = requestOptions;
        return new Promise((_resolve, reject) => {
          const rejectAbort = () => {
            const error = new Error("bounded abort");
            error.name = "AbortError";
            reject(error);
          };
          if (requestOptions?.signal?.aborted === true) {
            rejectAbort();
            return;
          }
          requestOptions?.signal?.addEventListener("abort", rejectAbort, {
            once: true,
          });
        });
      });
      const assertion = expect(
        compileClaim({
          manifest,
          transport: new OpenAIResponsesTransport({
            client,
            lifecycleReporter: (event) => lifecycle.push(event),
          }),
        }),
      ).rejects.toMatchObject({ code: "OPENAI_TIMEOUT" });

      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MILLISECONDS);
      await assertion;

      expect(calls).toBe(1);
      expect(capturedOptions).toMatchObject({
        timeout: 90_000,
        maxRetries: 0,
      });
      expect(lifecycle).toMatchObject([
        { phase: "start", attempt: 1, timeoutMs: 90_000 },
        {
          phase: "error",
          attempt: 1,
          elapsedMs: 90_000,
          errorClass: "OPENAI_TIMEOUT",
        },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("requires an environment key only when constructing the real live client", () => {
    vi.stubEnv("OPENAI_API_KEY", "");

    expect(() => new OpenAIResponsesTransport()).toThrowError(
      expect.objectContaining({ code: "OPENAI_API_KEY_MISSING" }),
    );

    vi.unstubAllEnvs();
  });
});
