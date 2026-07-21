import { assembleClaimCompilerCandidate } from "./assembler.ts";
import {
  compilerTransportProvenanceSchema,
  modelProposalSchema,
  type ClaimCompilerOutput,
  type CompilerInputManifest,
  type SemanticRejectionContext,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { buildCompilerPrompt } from "./prompt.ts";
import {
  computeOutputSemanticDigest,
  validateClaimCompilerOutput,
} from "./semantic-validator.ts";
import {
  type CompilerTransport,
  type CompilerTransportResult,
} from "./transport.ts";

function assembleOutput(
  result: CompilerTransportResult,
  manifest: CompilerInputManifest,
  expectedMode: CompilerTransport["mode"],
): ClaimCompilerOutput {
  const proposal = modelProposalSchema.safeParse(result.proposal);
  const provenance = compilerTransportProvenanceSchema.safeParse(
    result.provenance,
  );
  if (!proposal.success || !provenance.success) {
    const details = [
      ...(proposal.success
        ? []
        : proposal.error.issues.map(
            (issue) => `proposal.${issue.path.join(".")}: ${issue.code}`,
          )),
      ...(provenance.success
        ? []
        : provenance.error.issues.map(
            (issue) => `provenance.${issue.path.join(".")}: ${issue.code}`,
          )),
    ];
    throw new CompilerError({
      code: "COMPILER_OUTPUT_INVALID",
      message: "Compiler transport returned a structurally invalid artifact.",
      recoveryAction:
        "Reject the candidate or use the one bounded structural retry.",
      details,
    });
  }
  if (provenance.data.mode !== expectedMode) {
    throw new CompilerError({
      code: "COMPILER_SEMANTIC_VALIDATION_FAILED",
      message:
        "Compiler transport provenance mode does not match its provider.",
      recoveryAction:
        "Reject the mislabeled candidate and use the matching transport.",
    });
  }
  const candidate = assembleClaimCompilerCandidate({
    proposal: proposal.data,
    manifest,
  });
  return {
    ...candidate,
    provenance: {
      ...provenance.data,
      outputSemanticDigest: computeOutputSemanticDigest(candidate),
    },
  };
}

export async function compileClaim(input: {
  readonly manifest: CompilerInputManifest;
  readonly transport: CompilerTransport;
  readonly onSemanticRejection?: (
    context: SemanticRejectionContext,
  ) => Promise<void> | void;
}): Promise<ClaimCompilerOutput> {
  const prompt = buildCompilerPrompt(input.manifest);
  const result = await input.transport.compile({
    manifest: input.manifest,
    prompt,
  });
  try {
    return validateClaimCompilerOutput(
      assembleOutput(result, input.manifest, input.transport.mode),
      input.manifest,
    );
  } catch (error) {
    const proposal = modelProposalSchema.safeParse(result.proposal);
    const provenance = compilerTransportProvenanceSchema.safeParse(
      result.provenance,
    );
    if (
      error instanceof CompilerError &&
      error.code === "COMPILER_SEMANTIC_VALIDATION_FAILED" &&
      error.semanticDiagnostics.length > 0 &&
      proposal.success &&
      provenance.success &&
      provenance.data.mode === "live-candidate"
    ) {
      await input.onSemanticRejection?.({
        proposal: proposal.data,
        provenance: provenance.data,
        diagnostics: error.semanticDiagnostics,
      });
    }
    throw error;
  }
}
