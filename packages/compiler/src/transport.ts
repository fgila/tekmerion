import {
  type ModelProposal,
  type CompilerInputManifest,
  type CompilerTransportProvenance,
} from "./contracts.ts";
import { type CompilerPromptBundle } from "./prompt.ts";

export interface CompilerTransportRequest {
  readonly manifest: CompilerInputManifest;
  readonly prompt: CompilerPromptBundle;
}

export interface CompilerTransportResult {
  readonly proposal: unknown;
  readonly provenance: unknown;
}

export interface CompilerTransport {
  readonly mode: "synthetic-test" | "live-candidate" | "recorded-reviewed";
  compile(request: CompilerTransportRequest): Promise<CompilerTransportResult>;
}

export type ProposalFactory = (
  request: CompilerTransportRequest,
) => ModelProposal | unknown;
export type ProvenanceFactory = (
  request: CompilerTransportRequest,
) => CompilerTransportProvenance | unknown;
