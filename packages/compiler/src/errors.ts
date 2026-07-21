import { z } from "zod";

import {
  semanticDiagnosticSchema,
  type SemanticDiagnostic,
} from "./semantic-diagnostics.ts";

export const compilerErrorCodes = [
  "COMPILER_INPUT_INVALID",
  "COMPILER_OUTPUT_INVALID",
  "COMPILER_SEMANTIC_VALIDATION_FAILED",
  "SYMBOL_INDEX_INVALID",
  "SYMBOL_NOT_FOUND",
  "PATH_POLICY_VIOLATION",
  "PROTECTED_PATH_REJECTED",
  "CANDIDATE_POLICY_VIOLATION",
  "UNSUPPORTED_EVALUATOR",
  "OUTPUT_SEMANTIC_DIGEST_MISMATCH",
  "RECORDED_ARTIFACT_NOT_AVAILABLE",
  "OPENAI_API_KEY_MISSING",
  "OPENAI_AUTHENTICATION_FAILED",
  "OPENAI_AUTHORIZATION_FAILED",
  "OPENAI_REQUEST_INTERRUPTED",
  "OPENAI_QUOTA_EXCEEDED",
  "OPENAI_SAFETY_REFUSAL",
  "OPENAI_TIMEOUT",
  "OPENAI_REQUEST_FAILED",
  "STRUCTURED_OUTPUT_INVALID",
  "STRUCTURAL_RETRY_EXHAUSTED",
  "LIVE_OUTPUT_PATH_REJECTED",
  "LIVE_OUTPUT_WRITE_FAILED",
  "REJECTED_OUTPUT_WRITE_FAILED",
  "REVIEWED_PROMOTION_FAILED",
] as const;

export const compilerErrorCodeSchema = z.enum(compilerErrorCodes);
export type CompilerErrorCode = z.infer<typeof compilerErrorCodeSchema>;

const secretPatterns = [
  /sk-[A-Za-z0-9_-]{8,}/gu,
  /Bearer\s+[A-Za-z0-9._~+/=-]{8,}/giu,
  /OPENAI_API_KEY\s*=\s*\S+/giu,
] as const;

export function redactSensitiveText(input: string): string {
  let redacted = input;
  for (const pattern of secretPatterns) {
    redacted = redacted.replace(pattern, "[REDACTED]");
  }
  return redacted.slice(0, 500);
}

export class CompilerError extends Error {
  readonly code: CompilerErrorCode;
  readonly recoveryAction: string;
  readonly details: readonly string[];
  readonly semanticDiagnostics: readonly SemanticDiagnostic[];

  constructor(input: {
    readonly code: CompilerErrorCode;
    readonly message: string;
    readonly recoveryAction: string;
    readonly details?: readonly string[];
    readonly semanticDiagnostics?: readonly SemanticDiagnostic[];
    readonly cause?: unknown;
  }) {
    super(redactSensitiveText(input.message), { cause: input.cause });
    this.name = "CompilerError";
    this.code = input.code;
    this.recoveryAction = redactSensitiveText(input.recoveryAction);
    this.details = Object.freeze(
      (input.details ?? []).slice(0, 20).map(redactSensitiveText),
    );
    this.semanticDiagnostics = Object.freeze(
      (input.semanticDiagnostics ?? [])
        .slice(0, 20)
        .map((diagnostic) => semanticDiagnosticSchema.parse(diagnostic)),
    );
  }
}

export function asCompilerError(error: unknown): CompilerError {
  if (error instanceof CompilerError) return error;
  const message = error instanceof Error ? error.message : String(error);
  return new CompilerError({
    code: "OPENAI_REQUEST_FAILED",
    message: `The compiler request failed: ${redactSensitiveText(message)}`,
    recoveryAction: "Review the sanitized error and use offline validation.",
    cause: error,
  });
}

export function serializeCompilerError(error: unknown): {
  readonly code: CompilerErrorCode;
  readonly message: string;
  readonly recoveryAction: string;
  readonly details: readonly string[];
  readonly semanticDiagnostics: readonly SemanticDiagnostic[];
} {
  const compilerError = asCompilerError(error);
  return {
    code: compilerError.code,
    message: compilerError.message,
    recoveryAction: compilerError.recoveryAction,
    details: compilerError.details,
    semanticDiagnostics: compilerError.semanticDiagnostics,
  };
}
