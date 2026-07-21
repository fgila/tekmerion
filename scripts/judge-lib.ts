import {
  RecordedCompilerTransport,
  buildCompilerInputManifest,
  compileClaim,
} from "@tekmerion/compiler";

import {
  loadJudgeReplayData,
  type JudgeReplayData,
} from "../apps/web/lib/judge-data.ts";

export async function validateJudgeFixtures(
  workspaceRoot: string,
): Promise<JudgeReplayData> {
  const data = loadJudgeReplayData();
  const manifest = await buildCompilerInputManifest(workspaceRoot);
  const originalFetch = globalThis.fetch;
  let networkCalls = 0;
  globalThis.fetch = async () => {
    networkCalls += 1;
    throw new Error("JUDGE_REPLAY_NETWORK_FORBIDDEN");
  };
  try {
    const compilerOutput = await compileClaim({
      manifest,
      transport: new RecordedCompilerTransport({ workspaceRoot }),
    });
    if (
      compilerOutput.provenance.mode !== "recorded-reviewed" ||
      compilerOutput.provenance.reviewStatus !== "human-reviewed" ||
      compilerOutput.provenance.outputSemanticDigest !==
        data.compiler.outputDigest
    ) {
      throw new Error("JUDGE_COMPILER_PROVENANCE_MISMATCH");
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
  if (networkCalls !== 0) throw new Error("JUDGE_REPLAY_NETWORK_CALL_DETECTED");
  if (
    data.baseline.status !== "UNTESTABLE WITH CURRENT EVIDENCE" ||
    data.baseline.a04 !== "UNKNOWN" ||
    data.selected.compliantA04 !== "PASS" ||
    data.selected.ff01A04 !== "FAIL" ||
    data.selected.hero !== "UNKNOWN"
  ) {
    throw new Error("JUDGE_CANONICAL_STATUS_MISMATCH");
  }
  return data;
}
