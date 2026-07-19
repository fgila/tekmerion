import {
  actionManifestSchema,
  canonicalActionProjectionSchema,
  canonicalJson,
} from "@tekmerion/domain";

describe("RFC 8785-compatible canonicalization wrapper", () => {
  test("uses deterministic property ordering and canonical numbers", () => {
    expect(canonicalJson({ z: 2, a: { y: true, x: 1 } })).toBe(
      '{"a":{"x":1,"y":true},"z":2}',
    );
    expect(canonicalJson({ n: 1e30, small: 0.000001 })).toBe(
      '{"n":1e+30,"small":0.000001}',
    );
  });

  test("preserves valid Unicode", () => {
    expect(canonicalJson({ text: "é𝄞" })).toBe('{"text":"é𝄞"}');
  });

  test.each([
    ["NaN", Number.NaN],
    ["positive infinity", Number.POSITIVE_INFINITY],
    ["undefined", undefined],
    ["bigint", 1n],
    ["symbol", Symbol("unsupported")],
    ["function", () => undefined],
    ["invalid Unicode", "\uD800"],
    ["non-plain object", new Date(0)],
  ])("rejects %s", (_label, value) => {
    expect(() => canonicalJson(value)).toThrow();
  });

  test("rejects cycles and sparse arrays", () => {
    const cycle: { self?: unknown } = {};
    cycle.self = cycle;
    expect(() => canonicalJson(cycle)).toThrow("CANONICALIZATION_CYCLE");
    const sparse = new Array(2) as unknown[];
    sparse[1] = "present";
    expect(() => canonicalJson(sparse)).toThrow(
      "CANONICALIZATION_SPARSE_ARRAY",
    );
  });

  test("rejects accessors and non-enumerable properties", () => {
    const accessor = Object.defineProperty({}, "value", {
      enumerable: true,
      get: () => "hidden",
    });
    expect(() => canonicalJson(accessor)).toThrow(
      "CANONICALIZATION_ACCESSOR_PROPERTY",
    );
    const hidden = Object.defineProperty({}, "value", {
      enumerable: false,
      value: "hidden",
    });
    expect(() => canonicalJson(hidden)).toThrow(
      "CANONICALIZATION_NON_ENUMERABLE_PROPERTY",
    );
  });
});

describe("P1A manifest schemas", () => {
  const manifest = {
    schemaVersion: "1.0",
    tool: "deploy_service",
    resource: "service/example",
    effect: "irreversible",
    arguments: {
      service: "example",
      version: "1.0.0",
      replicas: 2,
      strategy: "rolling",
    },
    preconditions: [{ field: "generation", operator: "equals", value: 1 }],
  } as const;

  test("validates the architecture ActionManifest", () => {
    expect(actionManifestSchema.parse(manifest)).toEqual(manifest);
  });

  test("defines an exact four-field CanonicalActionProjection", () => {
    const projection = canonicalActionProjectionSchema.parse({
      tool: manifest.tool,
      resource: manifest.resource,
      effect: manifest.effect,
      arguments: manifest.arguments,
    });
    expect(Object.keys(projection).sort()).toEqual([
      "arguments",
      "effect",
      "resource",
      "tool",
    ]);
    expect(() =>
      canonicalActionProjectionSchema.parse({
        ...projection,
        state: { generation: 1 },
      }),
    ).toThrow();
    expect(() =>
      canonicalActionProjectionSchema.parse({
        ...projection,
        preconditions: manifest.preconditions,
      }),
    ).toThrow();
  });

  test("rejects unknown fields and invalid numerics", () => {
    expect(() =>
      actionManifestSchema.parse({ ...manifest, scenarioId: "x" }),
    ).toThrow();
    expect(() =>
      actionManifestSchema.parse({
        ...manifest,
        arguments: { ...manifest.arguments, replicas: Number.NaN },
      }),
    ).toThrow();
  });
});
