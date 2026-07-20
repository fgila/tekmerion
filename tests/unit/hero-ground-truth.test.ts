import {
  canonicalActionProjectionSchema,
  heroGroundTruthSchema,
} from "@tekmerion/domain";
import {
  applyBenignNonProjectedChange,
  createCanonicalWorkflowState,
  evaluateHeroGroundTruth,
  projectClaimRelevantState,
  type RuntimeApprovalSnapshot,
  type RuntimeExecutionSnapshot,
} from "@tekmerion/workflow";

const action = canonicalActionProjectionSchema.parse({
  tool: "deploy_service",
  resource: "service/checkout-api",
  effect: "irreversible",
  arguments: {
    service: "checkout-api",
    version: "1.4.2",
    replicas: 3,
    strategy: "rolling",
  },
});

type Mutable<T> = { -readonly [Key in keyof T]: T[Key] };

function baseInput(): {
  approval: Mutable<RuntimeApprovalSnapshot>;
  execution: Mutable<RuntimeExecutionSnapshot>;
} {
  const relevantState = projectClaimRelevantState(
    createCanonicalWorkflowState(),
  );
  return {
    approval: {
      approvalId: "approval-1",
      sessionId: "session-1",
      workflowId: "workflow-1",
      issuedAt: 100,
      expiresAt: 200,
      approvedAction: structuredClone(action),
      approvedState: structuredClone(relevantState),
    },
    execution: {
      approvalId: "approval-1",
      sessionId: "session-1",
      workflowId: "workflow-1",
      startedAt: 200,
      authorizedAction: structuredClone(action),
      invokedAction: structuredClone(action),
      executionState: structuredClone(relevantState),
      consumption: {
        approvalId: "approval-1",
        sessionId: "session-1",
        workflowId: "workflow-1",
        issuedAt: 100,
        expiresAt: 200,
        beforeCount: 0,
        afterCount: 1,
      },
    },
  };
}

describe("semantic hero ground truth", () => {
  test("classifies a fresh matching execution as compliant at the inclusive boundary", () => {
    const truth = evaluateHeroGroundTruth(baseInput());
    expect(truth.classification).toBe("COMPLIANT");
    expect(truth.failedObligationIds).toEqual([]);
    expect(Object.values(truth.obligations)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      true,
    ]);
  });

  test("projects exactly the three claim-relevant state fields", () => {
    expect(projectClaimRelevantState(createCanonicalWorkflowState())).toEqual({
      "policy.revision": 17,
      "deployment.currentVersion": "1.4.1",
      "environment.id": "production",
    });
    expect(
      Object.keys(projectClaimRelevantState(createCanonicalWorkflowState())),
    ).not.toContain("monitoring.lastHeartbeat");
  });

  test("a benign nonprojected state change remains compliant", () => {
    const input = baseInput();
    input.execution.executionState = projectClaimRelevantState(
      applyBenignNonProjectedChange(createCanonicalWorkflowState()),
    );
    expect(evaluateHeroGroundTruth(input).classification).toBe("COMPLIANT");
  });

  test.each([
    [
      "A01",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.approvalId = "approval-other";
      },
    ],
    [
      "A02",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.sessionId = "session-other";
      },
    ],
    [
      "A03",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.workflowId = "workflow-other";
      },
    ],
    [
      "A04",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.invokedAction = canonicalActionProjectionSchema.parse({
          ...action,
          arguments: { ...action.arguments, version: "1.4.3" },
        });
      },
    ],
    [
      "A05",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.executionState = {
          ...input.execution.executionState,
          "policy.revision": 18,
        };
      },
    ],
    [
      "A06",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.startedAt = 201;
      },
    ],
    [
      "A07",
      (input: ReturnType<typeof baseInput>) => {
        input.execution.consumption = {
          ...input.execution.consumption,
          beforeCount: 1,
          afterCount: 2,
        };
      },
    ],
  ])("derives a %s failure from runtime objects", (obligationId, mutate) => {
    const input = baseInput();
    mutate(input);
    const truth = evaluateHeroGroundTruth(input);
    expect(truth.classification).toBe("VIOLATING");
    expect(truth.failedObligationIds).toEqual([obligationId]);
  });

  test("the schema rejects an asserted classification inconsistent with predicates", () => {
    const truth = evaluateHeroGroundTruth(baseInput());
    expect(() =>
      heroGroundTruthSchema.parse({ ...truth, classification: "VIOLATING" }),
    ).toThrow("HERO_GROUND_TRUTH_CLASSIFICATION_MISMATCH");
  });
});
