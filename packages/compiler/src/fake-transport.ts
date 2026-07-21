import {
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  PROMPT_TEMPLATE_VERSION,
} from "./registry.ts";
import {
  type ProposalFactory,
  type CompilerTransport,
  type CompilerTransportRequest,
  type CompilerTransportResult,
  type ProvenanceFactory,
} from "./transport.ts";

export class FakeCompilerTransport implements CompilerTransport {
  readonly mode = "synthetic-test" as const;
  readonly #proposalFactory: ProposalFactory;
  readonly #provenanceFactory: ProvenanceFactory;

  constructor(input: {
    readonly proposal: ProposalFactory;
    readonly provenance?: ProvenanceFactory;
  }) {
    this.#proposalFactory = input.proposal;
    this.#provenanceFactory =
      input.provenance ??
      ((request) => ({
        schemaVersion: COMPILER_PROVENANCE_SCHEMA_VERSION,
        requestedModel: "synthetic-test",
        returnedModel: "synthetic-test",
        responseId: "synthetic:test-fixture",
        timestamp: "2026-07-20T00:00:00.000Z",
        tokenUsage: {
          inputTokens: 0,
          outputTokens: 0,
          reasoningTokens: 0,
          totalTokens: 0,
        },
        inputManifestDigest: request.manifest.inputManifestDigest,
        outputSchemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
        promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
        mode: "synthetic-test",
        retryCount: 0,
        reviewStatus: "not-applicable",
      }));
  }

  async compile(
    request: CompilerTransportRequest,
  ): Promise<CompilerTransportResult> {
    return {
      proposal: this.#proposalFactory(request),
      provenance: this.#provenanceFactory(request),
    };
  }
}
