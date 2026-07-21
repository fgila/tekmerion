import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import {
  type ClaimCompilerOutput,
  type CompilerInputManifest,
  type CompilerTransport,
  CompilerError,
  type LiveCompilerLifecycleEvent,
  OpenAIResponsesTransport,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  buildCompilerPrompt,
  compileClaim,
  promoteReviewedProposal,
  assertLiveCandidateOutputPath,
  serializeCompilerError,
  writeLiveCandidateArtifact,
  writeRejectedProposalArtifact,
} from "@tekmerion/compiler";

function argumentValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  if (index < 0) return undefined;
  const value = process.argv[index + 1];
  return value?.startsWith("--") === true ? undefined : value;
}

function print(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

export function formatLiveLifecycleEvent(
  event: LiveCompilerLifecycleEvent,
): string {
  if (event.phase === "start") {
    return [
      "COMPILER_LIVE_START",
      `  model=${event.model}`,
      `  attempt=${event.attempt}`,
      `  timeout_ms=${event.timeoutMs}`,
      `  input_manifest_digest=${event.inputManifestDigest}`,
    ].join("\n");
  }
  if (event.phase === "response") {
    return [
      "COMPILER_LIVE_RESPONSE",
      `  attempt=${event.attempt}`,
      `  elapsed_ms=${event.elapsedMs}`,
      `  request_id=${event.requestId}`,
      `  returned_model=${event.returnedModel}`,
    ].join("\n");
  }
  return [
    "COMPILER_LIVE_ERROR",
    `  attempt=${event.attempt}`,
    `  elapsed_ms=${event.elapsedMs}`,
    `  error_class=${event.errorClass}`,
    ...(event.status === undefined ? [] : [`  status=${event.status}`]),
    `  code=${event.code ?? "none"}`,
    ...(event.requestId === undefined
      ? []
      : [`  request_id=${event.requestId}`]),
  ].join("\n");
}

export interface CompilerSignalSource {
  once(event: "SIGINT", listener: () => void): unknown;
  removeListener(event: "SIGINT", listener: () => void): unknown;
}

interface LiveTransportOptions {
  readonly signal: AbortSignal;
  readonly lifecycleReporter: (event: LiveCompilerLifecycleEvent) => void;
}

export async function runLiveCommand(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly rejectedRelativePath?: string;
  readonly manifest: CompilerInputManifest;
  readonly signalSource?: CompilerSignalSource;
  readonly createTransport?: (
    options: LiveTransportOptions,
  ) => CompilerTransport;
  readonly writeArtifact?: typeof writeLiveCandidateArtifact;
  readonly writeRejectedArtifact?: typeof writeRejectedProposalArtifact;
  readonly lifecycleWriter?: (message: string) => void;
}): Promise<ClaimCompilerOutput> {
  assertLiveCandidateOutputPath(input.relativePath);
  const rejectedRelativePath = input.rejectedRelativePath;
  if (rejectedRelativePath !== undefined) {
    assertLiveCandidateOutputPath(rejectedRelativePath);
  }
  const signalSource = input.signalSource ?? process;
  const controller = new AbortController();
  let interrupted = false;
  const interrupt = () => {
    interrupted = true;
    controller.abort();
  };
  signalSource.once("SIGINT", interrupt);
  let output: ClaimCompilerOutput;
  try {
    const createTransport =
      input.createTransport ??
      ((options: LiveTransportOptions) =>
        new OpenAIResponsesTransport(options));
    try {
      output = await compileClaim({
        manifest: input.manifest,
        transport: createTransport({
          signal: controller.signal,
          lifecycleReporter: (event) =>
            (
              input.lifecycleWriter ??
              ((message: string) => process.stderr.write(`${message}\n`))
            )(formatLiveLifecycleEvent(event)),
        }),
        ...(rejectedRelativePath === undefined
          ? {}
          : {
              onSemanticRejection: async (context) => {
                if (interrupted) return;
                await (
                  input.writeRejectedArtifact ?? writeRejectedProposalArtifact
                )({
                  workspaceRoot: input.workspaceRoot,
                  relativePath: rejectedRelativePath,
                  context,
                });
              },
            }),
      });
    } catch (error) {
      if (
        interrupted &&
        !(
          error instanceof CompilerError &&
          error.code === "OPENAI_REQUEST_INTERRUPTED"
        )
      ) {
        throw new CompilerError({
          code: "OPENAI_REQUEST_INTERRUPTED",
          message: "The live compiler request was interrupted.",
          recoveryAction:
            "No candidate was written; start a new human-authorized call if needed.",
          cause: error,
        });
      }
      throw error;
    }
    if (interrupted) {
      throw new CompilerError({
        code: "OPENAI_REQUEST_INTERRUPTED",
        message: "The live compiler request was interrupted.",
        recoveryAction:
          "No candidate was written; start a new human-authorized call if needed.",
      });
    }
  } finally {
    signalSource.removeListener("SIGINT", interrupt);
  }
  await (input.writeArtifact ?? writeLiveCandidateArtifact)({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    output,
  });
  return output;
}

function exitCode(error: CompilerError): number {
  if (error.code === "RECORDED_ARTIFACT_NOT_AVAILABLE") return 20;
  if (error.code === "OPENAI_REQUEST_INTERRUPTED") return 130;
  if (
    error.code === "COMPILER_INPUT_INVALID" ||
    error.code === "COMPILER_OUTPUT_INVALID" ||
    error.code === "COMPILER_SEMANTIC_VALIDATION_FAILED" ||
    error.code === "PATH_POLICY_VIOLATION" ||
    error.code === "PROTECTED_PATH_REJECTED" ||
    error.code === "SYMBOL_INDEX_INVALID" ||
    error.code === "SYMBOL_NOT_FOUND" ||
    error.code === "LIVE_OUTPUT_PATH_REJECTED" ||
    error.code === "OPENAI_API_KEY_MISSING" ||
    error.code === "REVIEWED_PROMOTION_FAILED"
  ) {
    return 30;
  }
  return 40;
}

async function main(): Promise<void> {
  const command = process.argv[2];
  const workspaceRoot = process.cwd();
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  if (command === "index") {
    print({
      status: "COMPILER_SYMBOL_INDEX_VALID",
      schemaVersion: manifest.symbolIndex.schemaVersion,
      inputManifestDigest: manifest.inputManifestDigest,
      symbols: manifest.symbolIndex.entries,
      excerpts: manifest.sourceExcerpts.map((excerpt) => ({
        excerptId: excerpt.excerptId,
        path: excerpt.path,
        exportedSymbol: excerpt.exportedSymbol,
        lineCount: excerpt.lines.length,
      })),
    });
    return;
  }
  if (command === "validate") {
    const prompt = buildCompilerPrompt(manifest);
    print({
      status: "P3A_OFFLINE_COMPILER_BOUNDARY_VALID",
      inputManifestDigest: manifest.inputManifestDigest,
      obligationCount: manifest.obligationRegistry.length,
      probeCount: manifest.candidateRegistry.probes.length,
      predicateCount: manifest.candidateRegistry.predicates.length,
      symbolCount: manifest.symbolIndex.entries.length,
      excerptCount: manifest.sourceExcerpts.length,
      promptTemplateVersion: prompt.templateVersion,
      promptBytes: Buffer.byteLength(
        `${prompt.trustedInstructions}\n${prompt.input}`,
        "utf8",
      ),
      liveCallPerformed: false,
      heldOutContentIncluded: false,
    });
    return;
  }
  if (command === "promote-reviewed") {
    const result = await promoteReviewedProposal({
      workspaceRoot,
      manifest,
      expectedSourceSha256:
        "a657d9e041a8e8167d989c720d46a13115cb7093bd84b31361cf1189fa63aa69",
      expectedResponseId:
        "resp_0140bfc950c6f7a2016a5f2f99573481949e93573600411b1b",
      expectedProposalSemanticDigest:
        "sha256:57e7e28de1474d6aa28493444e48fef6f2f8ac165c8a16cf76428016b0870796",
    });
    print({
      status: "REVIEWED_COMPILER_ARTIFACT_PROMOTED",
      outputSemanticDigest: result.output.provenance.outputSemanticDigest,
      sourceSha256: result.sourceSha256,
      wroteFixture: result.wroteFixture,
    });
    return;
  }
  if (command === "recorded") {
    const output = await compileClaim({
      manifest,
      transport: new RecordedCompilerTransport({ workspaceRoot }),
    });
    print({
      status: "RECORDED_COMPILER_ARTIFACT_VALID",
      mode: output.provenance.mode,
      outputSemanticDigest: output.provenance.outputSemanticDigest,
    });
    return;
  }
  if (command === "live") {
    const relativePath = argumentValue("--output");
    if (relativePath === undefined) {
      throw new CompilerError({
        code: "LIVE_OUTPUT_PATH_REJECTED",
        message: "Live compiler mode requires --output.",
        recoveryAction: "Use --output .tekmerion/compiler/live-candidate.json.",
      });
    }
    const rejectedRelativePath = argumentValue("--rejected-output");
    if (
      process.argv.includes("--rejected-output") &&
      rejectedRelativePath === undefined
    ) {
      throw new CompilerError({
        code: "LIVE_OUTPUT_PATH_REJECTED",
        message: "--rejected-output requires an ignored JSON path.",
        recoveryAction:
          "Use --rejected-output .tekmerion/compiler/rejected-proposal.json.",
      });
    }
    const output = await runLiveCommand({
      workspaceRoot,
      relativePath,
      ...(rejectedRelativePath === undefined ? {} : { rejectedRelativePath }),
      manifest,
    });
    print({
      status: "LIVE_CANDIDATE_WRITTEN_PENDING_HUMAN_REVIEW",
      outputPath: relativePath,
      mode: output.provenance.mode,
      requestedModel: output.provenance.requestedModel,
      returnedModel: output.provenance.returnedModel,
      responseId: output.provenance.responseId,
      tokenUsage: output.provenance.tokenUsage,
      inputManifestDigest: output.provenance.inputManifestDigest,
      outputSemanticDigest: output.provenance.outputSemanticDigest,
      retryCount: output.provenance.retryCount,
      reviewStatus: output.provenance.reviewStatus,
      promotedAutomatically: false,
    });
    return;
  }
  throw new CompilerError({
    code: "COMPILER_INPUT_INVALID",
    message: "Unknown compiler CLI command.",
    recoveryAction: "Use index, validate, recorded, or live.",
  });
}

async function runFromProcess(): Promise<void> {
  try {
    await main();
  } catch (error) {
    const compilerError =
      error instanceof CompilerError
        ? error
        : new CompilerError({
            code: "OPENAI_REQUEST_FAILED",
            message: error instanceof Error ? error.message : String(error),
            recoveryAction: "Review the sanitized compiler error.",
            cause: error,
          });
    process.stderr.write(
      `${JSON.stringify(serializeCompilerError(compilerError))}\n`,
    );
    process.exitCode = exitCode(compilerError);
  }
}

const invokedPath = process.argv[1];
if (
  invokedPath !== undefined &&
  path.resolve(invokedPath) === fileURLToPath(import.meta.url)
) {
  await runFromProcess();
}
