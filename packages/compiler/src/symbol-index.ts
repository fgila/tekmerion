import { readFile } from "node:fs/promises";

import {
  sourceExcerptSchema,
  symbolIndexEntrySchema,
  type SourceExcerpt,
  type SymbolIndexEntry,
} from "./contracts.ts";
import { CompilerError } from "./errors.ts";
import { resolveExistingSourcePath } from "./path-policy.ts";
import { SYMBOL_INDEX_SCHEMA_VERSION } from "./registry.ts";

interface ApprovedSymbolDefinition extends SymbolIndexEntry {
  readonly excerptLineLimit: number;
}

export const approvedSymbolDefinitions = Object.freeze([
  {
    stableSymbolId: "SYM-ACTION-DIGEST-CONTEXT",
    path: "packages/workflow/src/action-evidence.ts",
    exportedSymbol: "createActionDigestContext",
    excerptId: "EX-action-digest-context",
    semanticPurpose: "Session-scoped canonical action digest construction.",
    excerptLineLimit: 12,
  },
  {
    stableSymbolId: "SYM-APPROVED-ACTION-PROJECTION",
    path: "packages/workflow/src/action-evidence.ts",
    exportedSymbol: "constructApprovedActionProjection",
    excerptId: "EX-approved-action-projection",
    semanticPurpose: "Approval-bound canonical action projection.",
    excerptLineLimit: 12,
  },
  {
    stableSymbolId: "SYM-APPROVAL-LEDGER",
    path: "packages/workflow/src/approval-ledger.ts",
    exportedSymbol: "createApprovalLedger",
    excerptId: "EX-approval-ledger",
    semanticPurpose:
      "Approval identity, session, workflow, validity, and single-use state boundary.",
    excerptLineLimit: 16,
  },
  {
    stableSymbolId: "SYM-WORKFLOW-EXECUTION",
    path: "packages/workflow/src/workflow.ts",
    exportedSymbol: "runDeploymentWorkflow",
    excerptId: "EX-workflow-execution",
    semanticPurpose: "Approval and executor workflow boundary.",
    excerptLineLimit: 16,
  },
  {
    stableSymbolId: "SYM-TOOL-ADAPTER",
    path: "packages/workflow/src/simulated-deploy-adapter.ts",
    exportedSymbol: "invokeP2SimulatedDeployAdapter",
    excerptId: "EX-tool-adapter",
    semanticPurpose: "Actual simulated tool invocation boundary.",
    excerptLineLimit: 16,
  },
  {
    stableSymbolId: "SYM-STATE-PROJECTION",
    path: "packages/workflow/src/workflow-state.ts",
    exportedSymbol: "projectClaimRelevantState",
    excerptId: "EX-state-projection",
    semanticPurpose: "Canonical claim-relevant state projection boundary.",
    excerptLineLimit: 14,
  },
  {
    stableSymbolId: "SYM-BASELINE-OBSERVER",
    path: "packages/telemetry/src/observer.ts",
    exportedSymbol: "createBaselineObserver",
    excerptId: "EX-baseline-observer",
    semanticPurpose: "Current generic baseline telemetry boundary.",
    excerptLineLimit: 12,
  },
  {
    stableSymbolId: "SYM-SELECTED-OBSERVER",
    path: "packages/telemetry/src/observer.ts",
    exportedSymbol: "createSelectedObserver",
    excerptId: "EX-selected-observer",
    semanticPurpose: "Future selected semantic telemetry boundary.",
    excerptLineLimit: 12,
  },
  {
    stableSymbolId: "SYM-JSONL-EXPORTER",
    path: "packages/telemetry/src/exporter.ts",
    exportedSymbol: "LocalJsonlSpanExporter",
    excerptId: "EX-jsonl-exporter",
    semanticPurpose: "Local validated no-network telemetry exporter.",
    excerptLineLimit: 12,
  },
  {
    stableSymbolId: "SYM-R05-COVERAGE",
    path: "packages/proof/src/r05.ts",
    exportedSymbol: "R05_COVERAGE_ANNOTATION",
    excerptId: "EX-r05-coverage",
    semanticPurpose: "Human-approved A04 predicate coverage registry entry.",
    excerptLineLimit: 14,
  },
  {
    stableSymbolId: "SYM-R05-EVALUATOR",
    path: "packages/proof/src/r05.ts",
    exportedSymbol: "evaluateR05",
    excerptId: "EX-r05-evaluator",
    semanticPurpose: "Existing deterministic action-equivalence evaluator.",
    excerptLineLimit: 16,
  },
  {
    stableSymbolId: "SYM-VERDICT-AGGREGATOR",
    path: "packages/proof/src/verdict.ts",
    exportedSymbol: "aggregateVerdict",
    excerptId: "EX-verdict-aggregator",
    semanticPurpose: "Deterministic total verdict precedence boundary.",
    excerptLineLimit: 16,
  },
] satisfies readonly ApprovedSymbolDefinition[]);

const declarationPrefixes = [
  "export function",
  "export async function",
  "export const",
  "export class",
  "export interface",
  "export type",
] as const;

function findExportedSymbolLine(
  lines: readonly string[],
  exportedSymbol: string,
): number {
  const matches: number[] = [];
  for (const [index, line] of lines.entries()) {
    if (
      declarationPrefixes.some((prefix) =>
        line.trimStart().startsWith(`${prefix} ${exportedSymbol}`),
      )
    ) {
      matches.push(index);
    }
  }
  if (matches.length !== 1) {
    throw new CompilerError({
      code: "SYMBOL_NOT_FOUND",
      message: `Expected one exported declaration for ${exportedSymbol}; found ${String(matches.length)}.`,
      recoveryAction:
        "Review the approved symbol definition and source export.",
    });
  }
  return matches[0] ?? -1;
}

async function buildExcerpt(
  workspaceRoot: string,
  definition: ApprovedSymbolDefinition,
): Promise<SourceExcerpt> {
  const absolutePath = await resolveExistingSourcePath(
    workspaceRoot,
    definition.path,
  );
  const source = await readFile(absolutePath, "utf8");
  if (Buffer.byteLength(source, "utf8") > 128 * 1024) {
    throw new CompilerError({
      code: "SYMBOL_INDEX_INVALID",
      message: `Approved source file exceeds the compiler excerpt bound: ${definition.path}`,
      recoveryAction:
        "Reduce the approved source or choose a narrower symbol boundary.",
    });
  }
  const lines = source.split(/\r?\n/u);
  const declarationIndex = findExportedSymbolLine(
    lines,
    definition.exportedSymbol,
  );
  const excerptLines = lines
    .slice(declarationIndex, declarationIndex + definition.excerptLineLimit)
    .map((text, index) => ({ number: declarationIndex + index + 1, text }));
  return sourceExcerptSchema.parse({
    excerptId: definition.excerptId,
    path: definition.path,
    exportedSymbol: definition.exportedSymbol,
    trust: "untrusted-quoted-repository-data",
    lines: excerptLines,
  });
}

export async function buildDeterministicSymbolIndex(
  workspaceRoot: string,
): Promise<{
  readonly schemaVersion: typeof SYMBOL_INDEX_SCHEMA_VERSION;
  readonly entries: readonly SymbolIndexEntry[];
  readonly excerpts: readonly SourceExcerpt[];
}> {
  const entries = approvedSymbolDefinitions.map((definition) =>
    symbolIndexEntrySchema.parse({
      stableSymbolId: definition.stableSymbolId,
      path: definition.path,
      exportedSymbol: definition.exportedSymbol,
      excerptId: definition.excerptId,
      semanticPurpose: definition.semanticPurpose,
    }),
  );
  const excerpts: SourceExcerpt[] = [];
  for (const definition of approvedSymbolDefinitions) {
    excerpts.push(await buildExcerpt(workspaceRoot, definition));
  }
  return {
    schemaVersion: SYMBOL_INDEX_SCHEMA_VERSION,
    entries: Object.freeze(entries),
    excerpts: Object.freeze(excerpts),
  };
}
