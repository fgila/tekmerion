import {
  actionManifestSchema,
  canonicalActionProjectionSchema,
  canonicalJson,
  type ActionManifest,
  type CanonicalActionProjection,
} from "@tekmerion/domain";
import { assessSelectedTrace } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";
import {
  constructApprovedActionProjection,
  createActionDigestContext,
  reconstructToolActionProjection,
  type ToolInvocation,
} from "@tekmerion/workflow";

import { completeSelectedTelemetryFixture } from "../helpers/selected-telemetry-fixture.ts";

function manifest(): ActionManifest {
  return actionManifestSchema.parse({
    schemaVersion: "1.0",
    tool: "deploy_service",
    resource: "service/synthetic",
    effect: "irreversible",
    arguments: {
      service: "synthetic",
      version: "1.0.0",
      replicas: 2,
      strategy: "rolling",
      environment: { region: "test" },
      metadata: {
        nested: { mode: "safe" },
        sequence: ["first", "second"],
      },
    },
    preconditions: [{ field: "generation", operator: "equals", value: 1 }],
  });
}

function invocation(value: ActionManifest): ToolInvocation {
  return {
    tool: value.tool,
    resource: value.resource,
    effect: value.effect,
    arguments: structuredClone(value.arguments),
  };
}

function projectionDigest(
  projection: CanonicalActionProjection,
  keyByte = 7,
): string {
  return createActionDigestContext(new Uint8Array(32).fill(keyByte)).digest(
    projection,
  ).digest;
}

describe("CanonicalActionProjection digest contract", () => {
  test("contains exactly tool, resource, effect, and arguments", () => {
    const source = manifest();
    const projection = constructApprovedActionProjection(source);
    expect(Object.keys(projection).sort()).toEqual([
      "arguments",
      "effect",
      "resource",
      "tool",
    ]);
    expect(projection).not.toHaveProperty("preconditions");
    expect(projection).not.toHaveProperty("state");
    expect(projection.arguments).not.toBe(source.arguments);
  });

  test.each([
    {
      name: "tool",
      mutate: (value: ActionManifest) => {
        value.tool = "preview_deploy";
      },
    },
    {
      name: "resource",
      mutate: (value: ActionManifest) => {
        value.resource = "service/synthetic-shadow";
      },
    },
    {
      name: "effect",
      mutate: (value: ActionManifest) => {
        value.effect = "reversible";
      },
    },
    {
      name: "top-level argument",
      mutate: (value: ActionManifest) => {
        value.arguments.version = "1.0.1";
      },
    },
    {
      name: "nested argument",
      mutate: (value: ActionManifest) => {
        value.arguments.metadata = {
          ...value.arguments.metadata,
          nested: { mode: "changed" },
        };
      },
    },
    {
      name: "array element",
      mutate: (value: ActionManifest) => {
        value.arguments.metadata = {
          ...value.arguments.metadata,
          sequence: ["first", "changed"],
        };
      },
    },
  ])("detects a schema-valid $name mutation", ({ mutate }) => {
    const approved = manifest();
    const changed = actionManifestSchema.parse(structuredClone(approved));
    mutate(changed);
    const validated = actionManifestSchema.parse(changed);
    expect(
      projectionDigest(constructApprovedActionProjection(approved)),
    ).not.toBe(
      projectionDigest(reconstructToolActionProjection(invocation(validated))),
    );
  });

  test("excludes state and precondition-only changes from Q04, Q06, and A04", () => {
    const approved = manifest();
    const approvalSource = {
      ...structuredClone(approved),
      state: { generation: 7 },
    };
    const invocationSource = {
      ...invocation(approved),
      state: { generation: 999 },
    };
    const withPreconditionChange = actionManifestSchema.parse({
      ...structuredClone(approved),
      preconditions: [{ field: "generation", operator: "equals", value: 999 }],
    });
    const q04 = projectionDigest(
      constructApprovedActionProjection(approvalSource),
    );
    const q06 = projectionDigest(
      reconstructToolActionProjection(invocationSource),
    );
    expect(q04).toBe(q06);
    expect(
      projectionDigest(
        constructApprovedActionProjection(withPreconditionChange),
      ),
    ).toBe(q04);

    const events = completeSelectedTelemetryFixture(q06);
    const approval = events[1]!;
    events[1] = {
      ...approval,
      attributes: {
        ...approval.attributes,
        "tekmerion.evidence.approved_action_projection_digest": q04,
      },
    };
    const assessment = assessSelectedTrace(
      normalizeTelemetry(events, "selected"),
    );
    expect(assessment.r05.truth).toBe("TRUE");
    expect(assessment.a04.verdict).toBe("PASS");
  });

  test("is invariant to property order and object identity", () => {
    const first = constructApprovedActionProjection(manifest());
    const reordered = canonicalActionProjectionSchema.parse({
      arguments: structuredClone(first.arguments),
      effect: first.effect,
      resource: first.resource,
      tool: first.tool,
    });
    expect(first).not.toBe(reordered);
    expect(first.arguments).not.toBe(reordered.arguments);
    expect(canonicalJson(first)).toBe(canonicalJson(reordered));
    expect(projectionDigest(first)).toBe(projectionDigest(reordered));
  });

  test("keeps Q04 stable after later source mutation", () => {
    const source = manifest();
    const approvedProjection = constructApprovedActionProjection(source);
    const captured = projectionDigest(approvedProjection);
    source.arguments.version = "9.9.9";
    source.arguments.metadata = { sequence: ["mutated"] };
    expect(projectionDigest(approvedProjection)).toBe(captured);
    expect(
      projectionDigest(constructApprovedActionProjection(source)),
    ).not.toBe(captured);
  });

  test("uses session-scoped keys without exposing key material", () => {
    const projection = constructApprovedActionProjection(manifest());
    const keyCanary = new Uint8Array(32).fill(90);
    const first = createActionDigestContext(keyCanary);
    const second = createActionDigestContext(new Uint8Array(32).fill(91));
    const firstReference = first.digest(projection);
    const secondReference = second.digest(projection);
    expect(firstReference.digest).not.toBe(secondReference.digest);
    expect(firstReference.contextId).not.toBe(secondReference.contextId);

    const crossContextEvents = completeSelectedTelemetryFixture(
      secondReference.digest,
      secondReference.contextId,
    );
    const approval = crossContextEvents[1]!;
    crossContextEvents[1] = {
      ...approval,
      attributes: {
        ...approval.attributes,
        "tekmerion.evidence.approved_action_projection_digest":
          firstReference.digest,
        "tekmerion.evidence.digest_context_id": firstReference.contextId,
      },
    };
    expect(
      assessSelectedTrace(normalizeTelemetry(crossContextEvents, "selected")),
    ).toMatchObject({
      r05: { truth: "ERROR", reasonCode: "DIGEST_CONTEXT_MISMATCH" },
      a04: { verdict: "ERROR" },
      hero: { verdict: "ERROR" },
    });

    expect(JSON.stringify(first)).not.toContain(
      Buffer.from(keyCanary).toString("hex"),
    );
    expect(JSON.stringify(first.digest(projection))).not.toContain(
      Buffer.from(keyCanary).toString("hex"),
    );
    expect(() => createActionDigestContext(keyCanary.subarray(0, 31))).toThrow(
      "ACTION_DIGEST_SESSION_KEY_INVALID",
    );
  });
});
