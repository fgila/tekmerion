import { readFile } from "node:fs/promises";
import path from "node:path";

import { claimCompilerOutputSchema } from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { validateClaimCompilerOutput } from "./semantic-validator.ts";
import {
  type CompilerTransport,
  type CompilerTransportRequest,
  type CompilerTransportResult,
} from "./transport.ts";

export const DEFAULT_RECORDED_ARTIFACT_PATH =
  "fixtures/model/claim-compiler-reviewed.json" as const;

type ArtifactLoader = () => Promise<unknown>;

export class RecordedCompilerTransport implements CompilerTransport {
  readonly mode = "recorded-reviewed" as const;
  readonly #artifactLoader: ArtifactLoader;

  constructor(input: {
    readonly workspaceRoot?: string;
    readonly artifactLoader?: ArtifactLoader;
  }) {
    if (input.artifactLoader !== undefined) {
      this.#artifactLoader = input.artifactLoader;
      return;
    }
    if (input.workspaceRoot === undefined) {
      throw new CompilerError({
        code: "RECORDED_ARTIFACT_NOT_AVAILABLE",
        message: "Recorded compiler artifact has not been configured.",
        recoveryAction:
          "Complete the P3B live-call and human-review step before recorded mode.",
      });
    }
    const fixedPath = path.join(
      input.workspaceRoot,
      ...DEFAULT_RECORDED_ARTIFACT_PATH.split("/"),
    );
    this.#artifactLoader = async () => {
      try {
        return JSON.parse(await readFile(fixedPath, "utf8")) as unknown;
      } catch (error) {
        throw new CompilerError({
          code: "RECORDED_ARTIFACT_NOT_AVAILABLE",
          message: "No human-reviewed recorded GPT-5.6 artifact exists yet.",
          recoveryAction:
            "Run the authorized P3B live call, review the candidate, and promote it explicitly.",
          cause: error,
        });
      }
    };
  }

  async compile(
    request: CompilerTransportRequest,
  ): Promise<CompilerTransportResult> {
    const loaded = await this.#artifactLoader();
    const parsed = claimCompilerOutputSchema.safeParse(loaded);
    if (!parsed.success) {
      throw new CompilerError({
        code: "COMPILER_OUTPUT_INVALID",
        message: "Recorded compiler artifact failed the strict output schema.",
        recoveryAction: "Reject the recorded artifact and repeat human review.",
        details: parsed.error.issues.map(
          (issue) => `${issue.path.join(".")}: ${issue.code}`,
        ),
      });
    }
    const validated = validateClaimCompilerOutput(
      parsed.data,
      request.manifest,
    );
    const { provenance, modelProposal } = validated;
    const {
      outputSemanticDigest: _outputSemanticDigest,
      ...transportProvenance
    } = provenance;
    // The stored digest was verified above; compileClaim recomputes it from candidate data.
    void _outputSemanticDigest;
    return { proposal: modelProposal, provenance: transportProvenance };
  }
}
