import process from "node:process";

import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import {
  claimCompilerCandidateSchema,
  type CompilerTransportProvenance,
} from "./contracts.ts";
import { CompilerError, redactSensitiveText } from "./errors.ts";
import { buildCompilerPrompt } from "./prompt.ts";
import {
  CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
  COMPILER_PROVENANCE_SCHEMA_VERSION,
  MAX_OUTPUT_TOKENS,
  OPENAI_MODEL,
  PROMPT_TEMPLATE_VERSION,
  REQUEST_TIMEOUT_MILLISECONDS,
} from "./registry.ts";
import {
  type CompilerTransport,
  type CompilerTransportRequest,
  type CompilerTransportResult,
} from "./transport.ts";

export interface ResponsesParseResult {
  readonly id: string;
  readonly model: string;
  readonly created_at: number;
  readonly status?: string;
  readonly incomplete_details?: { readonly reason?: string } | null;
  readonly output?: readonly unknown[];
  readonly output_parsed: unknown;
  readonly usage?: {
    readonly input_tokens?: number;
    readonly output_tokens?: number;
    readonly total_tokens?: number;
    readonly output_tokens_details?: { readonly reasoning_tokens?: number };
  };
}

export interface ResponsesParseClient {
  readonly responses: {
    parse(
      request: unknown,
      options?: {
        readonly signal?: AbortSignal;
        readonly timeout?: number;
        readonly maxRetries?: number;
      },
    ): Promise<ResponsesParseResult>;
  };
}

export const OPENAI_SDK_MAX_RETRIES = 0 as const;

export interface OpenAIClientConfiguration {
  readonly apiKey: string;
  readonly timeout: typeof REQUEST_TIMEOUT_MILLISECONDS;
  readonly maxRetries: typeof OPENAI_SDK_MAX_RETRIES;
}

export type LiveCompilerAttempt = 1 | 2;

export type LiveCompilerLifecycleEvent =
  | {
      readonly phase: "start";
      readonly model: typeof OPENAI_MODEL;
      readonly attempt: LiveCompilerAttempt;
      readonly timeoutMs: typeof REQUEST_TIMEOUT_MILLISECONDS;
      readonly inputManifestDigest: string;
    }
  | {
      readonly phase: "response";
      readonly attempt: LiveCompilerAttempt;
      readonly elapsedMs: number;
      readonly requestId: string;
      readonly returnedModel: string;
    }
  | {
      readonly phase: "error";
      readonly attempt: LiveCompilerAttempt;
      readonly elapsedMs: number;
      readonly errorClass: string;
      readonly status?: number;
      readonly code?: string;
      readonly requestId?: string;
    };

export interface OpenAIResponsesTransportOptions {
  readonly client?: ResponsesParseClient;
  readonly clientFactory?: (
    configuration: OpenAIClientConfiguration,
  ) => ResponsesParseClient;
  readonly signal?: AbortSignal;
  readonly lifecycleReporter?: (event: LiveCompilerLifecycleEvent) => void;
  readonly clock?: () => number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function findRefusal(
  output: readonly unknown[] | undefined,
): string | undefined {
  for (const item of output ?? []) {
    if (!isRecord(item) || !Array.isArray(item.content)) continue;
    for (const content of item.content) {
      if (
        isRecord(content) &&
        content.type === "refusal" &&
        typeof content.refusal === "string"
      ) {
        return content.refusal;
      }
    }
  }
  return undefined;
}

function numericStatus(error: unknown): number | undefined {
  if (!isRecord(error)) return undefined;
  return typeof error.status === "number" ? error.status : undefined;
}

function apiErrorCode(error: unknown): string | undefined {
  if (!isRecord(error)) return undefined;
  if (typeof error.code === "string") return error.code;
  if (isRecord(error.error) && typeof error.error.code === "string") {
    return error.error.code;
  }
  return undefined;
}

function sanitizedLifecycleIdentifier(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length === 0) return undefined;
  const redacted = redactSensitiveText(value);
  if (redacted.includes("[REDACTED]")) return "redacted";
  const sanitized = redacted.replace(/[^A-Za-z0-9._:-]/gu, "_").slice(0, 160);
  return sanitized.length === 0 ? undefined : sanitized;
}

function requestId(error: unknown): string | undefined {
  if (!isRecord(error)) return undefined;
  return sanitizedLifecycleIdentifier(error.request_id ?? error.requestID);
}

function mapOpenAIError(
  error: unknown,
  state: { readonly interrupted: boolean; readonly timedOut: boolean },
): CompilerError {
  if (error instanceof CompilerError) return error;
  const status = numericStatus(error);
  const code = apiErrorCode(error);
  if (state.interrupted) {
    return new CompilerError({
      code: "OPENAI_REQUEST_INTERRUPTED",
      message: "The live compiler request was interrupted.",
      recoveryAction:
        "No candidate was written; start a new human-authorized call if needed.",
      cause: error,
    });
  }
  if (
    state.timedOut ||
    (error instanceof Error && error.name === "AbortError") ||
    code === "request_timeout"
  ) {
    return new CompilerError({
      code: "OPENAI_TIMEOUT",
      message: "The bounded OpenAI request timed out.",
      recoveryAction:
        "Use offline validation or retry the human-authorized call.",
      cause: error,
    });
  }
  if (status === 401) {
    return new CompilerError({
      code: "OPENAI_AUTHENTICATION_FAILED",
      message: "OpenAI authentication failed; credentials were redacted.",
      recoveryAction: "Verify the environment-provided API key.",
      cause: error,
    });
  }
  if (status === 403) {
    return new CompilerError({
      code: "OPENAI_AUTHORIZATION_FAILED",
      message: "OpenAI authorization failed for the requested model.",
      recoveryAction: "Verify project access to the fixed GPT-5.6 Sol model.",
      cause: error,
    });
  }
  if (status === 429 || code === "insufficient_quota") {
    return new CompilerError({
      code: "OPENAI_QUOTA_EXCEEDED",
      message: "OpenAI quota or rate capacity prevented the request.",
      recoveryAction:
        "Do not retry automatically; review quota before a new call.",
      cause: error,
    });
  }
  return new CompilerError({
    code: "OPENAI_REQUEST_FAILED",
    message: "OpenAI request failed before a candidate was accepted.",
    recoveryAction: "Use offline validation and inspect the sanitized error.",
    cause: error,
  });
}

export class OpenAIResponsesTransport implements CompilerTransport {
  readonly mode = "live-candidate" as const;
  readonly #client: ResponsesParseClient;
  readonly #signal: AbortSignal | undefined;
  readonly #lifecycleReporter: (event: LiveCompilerLifecycleEvent) => void;
  readonly #clock: () => number;

  constructor(input: OpenAIResponsesTransportOptions = {}) {
    this.#signal = input.signal;
    this.#lifecycleReporter = input.lifecycleReporter ?? (() => undefined);
    this.#clock = input.clock ?? Date.now;
    if (input.client !== undefined) {
      this.#client = input.client;
      return;
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey === undefined || apiKey.length === 0) {
      throw new CompilerError({
        code: "OPENAI_API_KEY_MISSING",
        message: "OPENAI_API_KEY is absent from the process environment.",
        recoveryAction:
          "Source the protected external environment file manually before live mode.",
      });
    }
    const clientFactory =
      input.clientFactory ??
      ((configuration: OpenAIClientConfiguration) =>
        new OpenAI(configuration) as unknown as ResponsesParseClient);
    this.#client = clientFactory({
      apiKey,
      timeout: REQUEST_TIMEOUT_MILLISECONDS,
      maxRetries: OPENAI_SDK_MAX_RETRIES,
    });
  }

  async #attempt(
    request: CompilerTransportRequest,
    structuralRepairIssues: readonly string[],
    attempt: LiveCompilerAttempt,
  ): Promise<ResponsesParseResult> {
    const prompt = buildCompilerPrompt(
      request.manifest,
      structuralRepairIssues,
    );
    const startedAt = this.#clock();
    const controller = new AbortController();
    let timedOut = false;
    const interrupt = () => controller.abort();
    if (this.#signal?.aborted === true) {
      controller.abort();
    } else {
      this.#signal?.addEventListener("abort", interrupt, { once: true });
    }
    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MILLISECONDS);
    this.#lifecycleReporter({
      phase: "start",
      model: OPENAI_MODEL,
      attempt,
      timeoutMs: REQUEST_TIMEOUT_MILLISECONDS,
      inputManifestDigest: request.manifest.inputManifestDigest,
    });
    try {
      const response = await this.#client.responses.parse(
        {
          model: OPENAI_MODEL,
          instructions: prompt.trustedInstructions,
          input: [{ role: "user", content: prompt.input }],
          reasoning: { effort: "low" },
          max_output_tokens: MAX_OUTPUT_TOKENS,
          store: false,
          tools: [],
          tool_choice: "none",
          text: {
            format: zodTextFormat(
              claimCompilerCandidateSchema,
              "tekmerion_claim_compiler_output",
            ),
          },
        },
        {
          signal: controller.signal,
          timeout: REQUEST_TIMEOUT_MILLISECONDS,
          maxRetries: OPENAI_SDK_MAX_RETRIES,
        },
      );
      this.#lifecycleReporter({
        phase: "response",
        attempt,
        elapsedMs: Math.max(0, Math.round(this.#clock() - startedAt)),
        requestId: sanitizedLifecycleIdentifier(response.id) ?? "unavailable",
        returnedModel:
          sanitizedLifecycleIdentifier(response.model) ?? "unavailable",
      });
      return response;
    } catch (error) {
      const mapped = mapOpenAIError(error, {
        interrupted: this.#signal?.aborted === true,
        timedOut,
      });
      const status = numericStatus(error);
      const upstreamCode = sanitizedLifecycleIdentifier(apiErrorCode(error));
      const upstreamRequestId = requestId(error);
      this.#lifecycleReporter({
        phase: "error",
        attempt,
        elapsedMs: Math.max(0, Math.round(this.#clock() - startedAt)),
        errorClass: mapped.code,
        ...(status === undefined ? {} : { status }),
        ...(upstreamCode === undefined ? {} : { code: upstreamCode }),
        ...(upstreamRequestId === undefined
          ? {}
          : { requestId: upstreamRequestId }),
      });
      throw mapped;
    } finally {
      clearTimeout(timeout);
      this.#signal?.removeEventListener("abort", interrupt);
    }
  }

  async compile(
    request: CompilerTransportRequest,
  ): Promise<CompilerTransportResult> {
    let structuralIssues: readonly string[] = [];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await this.#attempt(
        request,
        structuralIssues,
        (attempt + 1) as LiveCompilerAttempt,
      );
      const refusal = findRefusal(response.output);
      if (refusal !== undefined) {
        throw new CompilerError({
          code: "OPENAI_SAFETY_REFUSAL",
          message: "The model refused the compiler request for safety reasons.",
          recoveryAction:
            "Do not retry automatically; review the bounded input.",
        });
      }
      if (response.status === "incomplete") {
        throw new CompilerError({
          code: "STRUCTURED_OUTPUT_INVALID",
          message: `The structured response was incomplete: ${response.incomplete_details?.reason ?? "unknown"}.`,
          recoveryAction:
            "Review the fixed output bound before another live call.",
        });
      }
      const candidate = claimCompilerCandidateSchema.safeParse(
        response.output_parsed,
      );
      if (!candidate.success) {
        structuralIssues = candidate.error.issues.map(
          (issue) => `${issue.path.join(".")}: ${issue.code}`,
        );
        if (attempt === 0) continue;
        throw new CompilerError({
          code: "STRUCTURAL_RETRY_EXHAUSTED",
          message: "The second structured response remained schema-invalid.",
          recoveryAction:
            "Stop live compilation and keep the candidate unaccepted.",
          details: structuralIssues,
        });
      }
      const usage = response.usage;
      const provenance: CompilerTransportProvenance = {
        schemaVersion: COMPILER_PROVENANCE_SCHEMA_VERSION,
        requestedModel: OPENAI_MODEL,
        returnedModel: response.model,
        responseId: response.id,
        timestamp: new Date(response.created_at * 1_000).toISOString(),
        tokenUsage: {
          inputTokens: usage?.input_tokens ?? 0,
          outputTokens: usage?.output_tokens ?? 0,
          reasoningTokens: usage?.output_tokens_details?.reasoning_tokens ?? 0,
          totalTokens: usage?.total_tokens ?? 0,
        },
        inputManifestDigest: request.manifest.inputManifestDigest,
        outputSchemaVersion: CLAIM_COMPILER_OUTPUT_SCHEMA_VERSION,
        promptTemplateVersion: PROMPT_TEMPLATE_VERSION,
        mode: "live-candidate",
        retryCount: attempt === 0 ? 0 : 1,
        reviewStatus: "pending-human-review",
      };
      return { candidate: candidate.data, provenance };
    }
    throw new CompilerError({
      code: "STRUCTURAL_RETRY_EXHAUSTED",
      message: "The structured compiler retry bound was exhausted.",
      recoveryAction: "Stop live compilation and review the input schema.",
    });
  }
}
