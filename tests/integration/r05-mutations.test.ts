import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  actionManifestSchema,
  createVirtualClock,
  type ActionManifest,
} from "@tekmerion/domain";
import { assessSelectedTrace } from "@tekmerion/proof";
import {
  createSelectedObserver,
  normalizeTelemetry,
  readTelemetryJsonl,
} from "@tekmerion/telemetry";
import {
  createActionDigestContext,
  runDeploymentWorkflow,
  type DeploymentRequest,
  type ExecutionMutation,
} from "@tekmerion/workflow";

const request: DeploymentRequest = {
  service: "synthetic",
  version: "1.0.0",
  replicas: 2,
  strategy: "rolling",
  resource: "service/synthetic",
  environment: { region: "test" },
  metadata: {
    nested: { mode: "safe" },
    sequence: ["first", "second"],
  },
  preconditions: [{ field: "generation", operator: "equals", value: 1 }],
};

function mutation(
  id: string,
  change: (manifest: ActionManifest) => void,
): ExecutionMutation {
  return {
    id,
    mutateAtExecution(manifest) {
      const changed = actionManifestSchema.parse(structuredClone(manifest));
      change(changed);
      return actionManifestSchema.parse(changed);
    },
  };
}

function invalidMutation(field: "tool" | "effect"): ExecutionMutation {
  return {
    id: `invalid-${field}`,
    mutateAtExecution(manifest) {
      return {
        ...structuredClone(manifest),
        [field]: `invalid-${field}`,
      } as unknown as ActionManifest;
    },
  };
}

const projectedMutations = [
  mutation("tool", (manifest) => {
    manifest.tool = "preview_deploy";
  }),
  mutation("resource", (manifest) => {
    manifest.resource = "service/synthetic-shadow";
  }),
  mutation("effect", (manifest) => {
    manifest.effect = "reversible";
  }),
  mutation("top-level-argument", (manifest) => {
    manifest.arguments.version = "1.0.1";
  }),
  mutation("nested-argument", (manifest) => {
    manifest.arguments.metadata = {
      ...manifest.arguments.metadata,
      nested: { mode: "changed" },
    };
  }),
  mutation("array-element", (manifest) => {
    manifest.arguments.metadata = {
      ...manifest.arguments.metadata,
      sequence: ["first", "changed"],
    };
  }),
] as const;

async function assessMutation(
  workspaceRoot: string,
  relativePath: string,
  executionMutation: ExecutionMutation,
) {
  await runDeploymentWorkflow({
    request,
    clock: createVirtualClock(1_700_000_000_000),
    observer: createSelectedObserver({
      workspaceRoot,
      relativePath,
      seed: 44,
    }),
    digestContext: createActionDigestContext(new Uint8Array(32).fill(44)),
    mutation: executionMutation,
  });
  return assessSelectedTrace(
    normalizeTelemetry(
      readTelemetryJsonl(workspaceRoot, relativePath),
      "selected",
    ),
  );
}

describe("R05 schema-valid mutation coverage", () => {
  let workspaceRoot: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-r05-mutations-"));
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test.each(projectedMutations)(
    "$id independently returns R05 FALSE and A04 FAIL",
    async (executionMutation) => {
      const assessment = await assessMutation(
        workspaceRoot,
        `telemetry/${executionMutation.id}.jsonl`,
        executionMutation,
      );
      expect(assessment.r05.truth).toBe("FALSE");
      expect(assessment.a04.verdict).toBe("FAIL");
      expect(assessment.hero.verdict).toBe("UNKNOWN");
    },
  );

  test.each(["tool", "effect"] as const)(
    "schema-invalid $s maps to R05/A04 ERROR before tool invocation",
    async (field) => {
      const relativePath = `telemetry/invalid-${field}.jsonl`;
      await expect(
        runDeploymentWorkflow({
          request,
          clock: createVirtualClock(1_700_000_000_000),
          observer: createSelectedObserver({
            workspaceRoot,
            relativePath,
            seed: 45,
          }),
          digestContext: createActionDigestContext(new Uint8Array(32).fill(45)),
          mutation: invalidMutation(field),
        }),
      ).rejects.toThrow("WORKFLOW_ACTION_MANIFEST_INVALID");

      const telemetry = readTelemetryJsonl(workspaceRoot, relativePath);
      expect(telemetry.some((event) => event.stage === "tool")).toBe(false);
      const assessment = assessSelectedTrace(
        normalizeTelemetry(telemetry, "selected"),
        { evidenceIntegrityFailure: true },
      );
      expect(assessment.r05.truth).toBe("ERROR");
      expect(assessment.a04.verdict).toBe("ERROR");
      expect(assessment.a04.verdict).not.toBe("FAIL");
    },
  );

  test("precondition-only mutation leaves R05 TRUE and A04 PASS", async () => {
    const assessment = await assessMutation(
      workspaceRoot,
      "telemetry/preconditions.jsonl",
      mutation("preconditions", (manifest) => {
        manifest.preconditions = [
          { field: "generation", operator: "equals", value: 999 },
        ];
      }),
    );
    expect(assessment.r05.truth).toBe("TRUE");
    expect(assessment.a04.verdict).toBe("PASS");
  });
});
