import process from "node:process";

import {
  CompilerError,
  OpenAIResponsesTransport,
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  buildCompilerPrompt,
  compileClaim,
  serializeCompilerError,
  writeLiveCandidateArtifact,
} from "@tekmerion/compiler";

function argumentValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  if (index < 0) return undefined;
  return process.argv[index + 1];
}

function print(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

function exitCode(error: CompilerError): number {
  if (error.code === "RECORDED_ARTIFACT_NOT_AVAILABLE") return 20;
  if (
    error.code === "COMPILER_INPUT_INVALID" ||
    error.code === "COMPILER_OUTPUT_INVALID" ||
    error.code === "COMPILER_SEMANTIC_VALIDATION_FAILED" ||
    error.code === "PATH_POLICY_VIOLATION" ||
    error.code === "PROTECTED_PATH_REJECTED" ||
    error.code === "SYMBOL_INDEX_INVALID" ||
    error.code === "SYMBOL_NOT_FOUND" ||
    error.code === "LIVE_OUTPUT_PATH_REJECTED" ||
    error.code === "OPENAI_API_KEY_MISSING"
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
    const output = await compileClaim({
      manifest,
      transport: new OpenAIResponsesTransport(),
    });
    await writeLiveCandidateArtifact({
      workspaceRoot,
      relativePath,
      output,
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
  process.exit(exitCode(compilerError));
}
