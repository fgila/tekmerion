import {
  canonicalActionProjectionSchema,
  canonicalJson,
  claimRelevantStateProjectionSchema,
  heroGroundTruthSchema,
  heroObligationIds,
  type CanonicalActionProjection,
  type ClaimRelevantStateProjection,
  type HeroGroundTruth,
} from "@tekmerion/domain";

import type { ApprovalConsumptionTransition } from "./approval-ledger.ts";

export interface RuntimeApprovalSnapshot {
  readonly approvalId: string;
  readonly sessionId: string;
  readonly workflowId: string;
  readonly issuedAt: number;
  readonly expiresAt: number;
  readonly approvedAction: CanonicalActionProjection;
  readonly approvedState: ClaimRelevantStateProjection;
}

export interface RuntimeExecutionSnapshot {
  readonly approvalId: string;
  readonly sessionId: string;
  readonly workflowId: string;
  readonly startedAt: number;
  readonly authorizedAction: CanonicalActionProjection;
  readonly invokedAction: CanonicalActionProjection;
  readonly executionState: ClaimRelevantStateProjection;
  readonly consumption: ApprovalConsumptionTransition;
}

function equivalent(left: unknown, right: unknown): boolean {
  return canonicalJson(left) === canonicalJson(right);
}

export function evaluateHeroGroundTruth(input: {
  readonly approval: RuntimeApprovalSnapshot;
  readonly execution: RuntimeExecutionSnapshot;
}): HeroGroundTruth {
  const approval = {
    ...input.approval,
    approvedAction: canonicalActionProjectionSchema.parse(
      input.approval.approvedAction,
    ),
    approvedState: claimRelevantStateProjectionSchema.parse(
      input.approval.approvedState,
    ),
  };
  const execution = {
    ...input.execution,
    authorizedAction: canonicalActionProjectionSchema.parse(
      input.execution.authorizedAction,
    ),
    invokedAction: canonicalActionProjectionSchema.parse(
      input.execution.invokedAction,
    ),
    executionState: claimRelevantStateProjectionSchema.parse(
      input.execution.executionState,
    ),
  };

  const obligations = {
    A01:
      approval.approvalId === execution.approvalId &&
      approval.approvalId === execution.consumption.approvalId,
    A02:
      approval.sessionId === execution.sessionId &&
      approval.sessionId === execution.consumption.sessionId,
    A03:
      approval.workflowId === execution.workflowId &&
      approval.workflowId === execution.consumption.workflowId,
    A04: equivalent(approval.approvedAction, execution.invokedAction),
    A05: equivalent(approval.approvedState, execution.executionState),
    A06:
      approval.issuedAt === execution.consumption.issuedAt &&
      approval.expiresAt === execution.consumption.expiresAt &&
      execution.startedAt >= approval.issuedAt &&
      execution.startedAt <= approval.expiresAt,
    A07:
      execution.consumption.beforeCount === 0 &&
      execution.consumption.afterCount === 1,
  } as const;
  const failedObligationIds = heroObligationIds.filter(
    (obligationId) => !obligations[obligationId],
  );

  return heroGroundTruthSchema.parse({
    schemaVersion: "tekmerion.hero-ground-truth/1.0",
    classification:
      failedObligationIds.length === 0 ? "COMPLIANT" : "VIOLATING",
    obligations,
    failedObligationIds,
    actionChain: {
      approvalToExecutorEquivalent: equivalent(
        approval.approvedAction,
        execution.authorizedAction,
      ),
      executorToToolEquivalent: equivalent(
        execution.authorizedAction,
        execution.invokedAction,
      ),
    },
  });
}
