import {
  type ClaimCompilerCandidate,
  type CompilerInputManifest,
  type CompilerTransportProvenance,
} from "./contracts.ts";
import { type CompilerPromptBundle } from "./prompt.ts";

export interface CompilerTransportRequest {
  readonly manifest: CompilerInputManifest;
  readonly prompt: CompilerPromptBundle;
}

export interface CompilerTransportResult {
  readonly candidate: unknown;
  readonly provenance: unknown;
}

export interface CompilerTransport {
  readonly mode: "synthetic-test" | "live-candidate" | "recorded-reviewed";
  compile(request: CompilerTransportRequest): Promise<CompilerTransportResult>;
}

export type CandidateFactory = (
  request: CompilerTransportRequest,
) => ClaimCompilerCandidate | unknown;
export type ProvenanceFactory = (
  request: CompilerTransportRequest,
) => CompilerTransportProvenance | unknown;
