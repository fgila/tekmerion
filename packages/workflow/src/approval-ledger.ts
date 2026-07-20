export interface ApprovalLedgerRecord {
  readonly approvalId: string;
  readonly sessionId: string;
  readonly workflowId: string;
  readonly issuedAt: number;
  readonly expiresAt: number;
  readonly consumeCount: number;
}

export interface ApprovalConsumptionTransition {
  readonly approvalId: string;
  readonly sessionId: string;
  readonly workflowId: string;
  readonly issuedAt: number;
  readonly expiresAt: number;
  readonly beforeCount: number;
  readonly afterCount: number;
}

export interface ApprovalLedger {
  consume(approvalId: string): ApprovalConsumptionTransition;
  snapshot(approvalId: string): ApprovalLedgerRecord;
}

function validateRecord(record: ApprovalLedgerRecord): ApprovalLedgerRecord {
  if (
    record.approvalId.length === 0 ||
    record.sessionId.length === 0 ||
    record.workflowId.length === 0 ||
    !Number.isSafeInteger(record.issuedAt) ||
    !Number.isSafeInteger(record.expiresAt) ||
    record.expiresAt < record.issuedAt ||
    !Number.isSafeInteger(record.consumeCount) ||
    record.consumeCount < 0
  ) {
    throw new Error("APPROVAL_LEDGER_RECORD_INVALID");
  }
  return structuredClone(record);
}

export function createApprovalLedger(
  initialRecord: ApprovalLedgerRecord,
): ApprovalLedger {
  let record = validateRecord(initialRecord);
  return {
    consume(approvalId: string): ApprovalConsumptionTransition {
      if (approvalId !== record.approvalId) {
        throw new Error("APPROVAL_LEDGER_ID_NOT_FOUND");
      }
      const beforeCount = record.consumeCount;
      record = validateRecord({
        ...record,
        consumeCount: beforeCount + 1,
      });
      return {
        approvalId: record.approvalId,
        sessionId: record.sessionId,
        workflowId: record.workflowId,
        issuedAt: record.issuedAt,
        expiresAt: record.expiresAt,
        beforeCount,
        afterCount: record.consumeCount,
      };
    },
    snapshot(approvalId: string): ApprovalLedgerRecord {
      if (approvalId !== record.approvalId) {
        throw new Error("APPROVAL_LEDGER_ID_NOT_FOUND");
      }
      return structuredClone(record);
    },
  };
}
