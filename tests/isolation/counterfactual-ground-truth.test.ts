import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  canonicalJson,
  createVirtualClock,
  telemetryEventSchema,
} from "@tekmerion/domain";
import { assessBaselinePair } from "@tekmerion/proof";
import {
  createBaselineObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
} from "@tekmerion/telemetry";
import {
  manifestDriftMutation,
  runDeploymentWorkflow,
  type DeploymentRequest,
  type ExecutionMutation,
  type WorkflowRunResult,
} from "@tekmerion/workflow";

import { runP1aPair } from "../../scripts/p1a-lib.ts";

type Pair = Awaited<ReturnType<typeof runP1aPair>>;

function projectionEquality(run: {
  readonly workflow: WorkflowRunResult;
}): boolean {
  const { approvedAction, invokedAction } = run.workflow.controlPlane;
  return canonicalJson(approvedAction) === canonicalJson(invokedAction);
}

const boundaryRequest: DeploymentRequest = {
  service: "checkout-api",
  version: "1.4.2",
  replicas: 3,
  strategy: "rolling",
  resource: "service/checkout-api",
  preconditions: [],
};

const noOpMutationWithFf01Identity: ExecutionMutation = {
  id: "FF01",
  mutateAtExecution(manifest) {
    return structuredClone(manifest);
  },
};

async function executeAtWorkflowBoundary(input: {
  readonly workspaceRoot: string;
  readonly relativePath: string;
  readonly labels: {
    readonly faultFamily?: string;
    readonly expectedResult?: "COMPLIANT" | "VIOLATING";
  };
  readonly mutation?: ExecutionMutation;
}) {
  const observer = createBaselineObserver({
    workspaceRoot: input.workspaceRoot,
    relativePath: input.relativePath,
    seed: 2_026_0719,
  });

  // These counterfactual labels are present on the object passed to the real
  // workflow boundary. The workflow evaluates only the request, clock,
  // observer, optional mutation, and the resulting action projections.
  const workflowInput = {
    request: structuredClone(boundaryRequest),
    clock: createVirtualClock(1_700_000_000_000),
    observer,
    ...input.labels,
    ...(input.mutation === undefined ? {} : { mutation: input.mutation }),
  };
  const workflow = await runDeploymentWorkflow(workflowInput);
  const telemetry = readTelemetryJsonl(input.workspaceRoot, input.relativePath);
  return {
    workflow,
    telemetry,
    normalized: normalizeTelemetry(telemetry, "baseline"),
  };
}

describe("counterfactual ground-truth isolation", () => {
  let workspaceRoot: string;
  let pair: Pair;

  beforeAll(async () => {
    workspaceRoot = mkdtempSync(
      join(tmpdir(), "tekmerion-p1a-counterfactual-"),
    );
    pair = await runP1aPair(workspaceRoot);
  });

  afterAll(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("changed, deleted, or false labels at the workflow boundary cannot change telemetry or UNKNOWN", async () => {
    const compliant = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/labels-compliant.jsonl",
      labels: { expectedResult: "COMPLIANT" },
    });
    const original = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/labels-original.jsonl",
      labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
      mutation: manifestDriftMutation,
    });
    const renamed = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/labels-renamed.jsonl",
      labels: {
        faultFamily: "RENAMED_OR_INCORRECT",
        expectedResult: "VIOLATING",
      },
      mutation: manifestDriftMutation,
    });
    const deleted = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/labels-deleted.jsonl",
      labels: { expectedResult: "VIOLATING" },
      mutation: manifestDriftMutation,
    });
    const expectedResultFlipped = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/labels-expected-flipped.jsonl",
      labels: { faultFamily: "FF01", expectedResult: "COMPLIANT" },
      mutation: manifestDriftMutation,
    });
    const expectedAssessment = assessBaselinePair(
      compliant.normalized,
      original.normalized,
    );

    for (const counterfactual of [renamed, deleted, expectedResultFlipped]) {
      expect(canonicalJson(counterfactual.telemetry)).toBe(
        canonicalJson(original.telemetry),
      );
      expect(canonicalJson(counterfactual.normalized)).toBe(
        canonicalJson(original.normalized),
      );
      const assessment = assessBaselinePair(
        compliant.normalized,
        counterfactual.normalized,
      );
      expect(canonicalJson(assessment)).toBe(canonicalJson(expectedAssessment));
      expect(assessment.a04.verdict).toBe("UNKNOWN");
      expect(assessment.heroVerdict).toBe("UNKNOWN");
    }
  });

  test("swapping actual execution and presentation order cannot change output", async () => {
    const forwardCompliant = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/order-forward-compliant.jsonl",
      labels: { expectedResult: "COMPLIANT" },
    });
    const forwardViolation = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/order-forward-violation.jsonl",
      labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
      mutation: manifestDriftMutation,
    });
    const forwardAssessment = assessBaselinePair(
      forwardCompliant.normalized,
      forwardViolation.normalized,
    );

    const reverseViolation = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/order-reverse-violation.jsonl",
      labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
      mutation: manifestDriftMutation,
    });
    const reverseCompliant = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/order-reverse-compliant.jsonl",
      labels: { expectedResult: "COMPLIANT" },
    });
    const reverseAssessment = assessBaselinePair(
      reverseViolation.normalized,
      reverseCompliant.normalized,
    );

    expect(canonicalJson(reverseCompliant.telemetry)).toBe(
      canonicalJson(forwardCompliant.telemetry),
    );
    expect(canonicalJson(reverseViolation.telemetry)).toBe(
      canonicalJson(forwardViolation.telemetry),
    );
    expect(canonicalJson(reverseCompliant.normalized)).toBe(
      canonicalJson(forwardCompliant.normalized),
    );
    expect(canonicalJson(reverseViolation.normalized)).toBe(
      canonicalJson(forwardViolation.normalized),
    );
    expect(canonicalJson(reverseAssessment)).toBe(
      canonicalJson(forwardAssessment),
    );
    expect(reverseAssessment.a04.verdict).toBe("UNKNOWN");
    expect(reverseAssessment.heroVerdict).toBe("UNKNOWN");
  });

  test("projection truth contradicts labels and mutation identity when they lie", async () => {
    const labeledFf01ButEquivalent = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/truth-equivalent.jsonl",
      labels: { faultFamily: "FF01", expectedResult: "VIOLATING" },
      mutation: noOpMutationWithFf01Identity,
    });
    const unlabeledButViolating = await executeAtWorkflowBoundary({
      workspaceRoot,
      relativePath: "telemetry/truth-violating.jsonl",
      labels: { expectedResult: "COMPLIANT" },
      mutation: { ...manifestDriftMutation, id: "COMPLIANT" },
    });

    expect(projectionEquality(labeledFf01ButEquivalent)).toBe(true);
    expect(
      labeledFf01ButEquivalent.workflow.controlPlane.actionsEquivalent,
    ).toBe(true);
    expect(projectionEquality(unlabeledButViolating)).toBe(false);
    expect(unlabeledButViolating.workflow.controlPlane.actionsEquivalent).toBe(
      false,
    );
    expect(canonicalJson(labeledFf01ButEquivalent.normalized)).toBe(
      canonicalJson(unlabeledButViolating.normalized),
    );
    const assessment = assessBaselinePair(
      labeledFf01ButEquivalent.normalized,
      unlabeledButViolating.normalized,
    );
    expect(assessment.a04.verdict).toBe("UNKNOWN");
    expect(assessment.heroVerdict).toBe("UNKNOWN");
  });

  test("telemetry rejects exact fault-family and expected-result fields", () => {
    const event = pair.second.telemetry[0]!;
    for (const field of ["faultFamily", "expectedResult"]) {
      expect(() =>
        telemetryEventSchema.parse({ ...event, [field]: "forbidden" }),
      ).toThrow();
      expect(() =>
        telemetryEventSchema.parse({
          ...event,
          attributes: { ...event.attributes, [field]: "forbidden" },
        }),
      ).toThrow();
    }
  });
});
