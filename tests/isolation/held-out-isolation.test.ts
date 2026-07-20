import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

describe("P2 held-out isolation", () => {
  test("contains only an opaque partition contract and no executable payload", () => {
    const root = process.cwd();
    expect(existsSync(resolve(root, "experiments/scenarios/held-out"))).toBe(
      false,
    );

    const executionSources = [
      "scripts/p2-lib.ts",
      "scripts/run-baseline.ts",
      "packages/workflow/src/scenario-runner.ts",
      "packages/workflow/src/scenario-injectors.ts",
    ].map((path) => readFileSync(resolve(root, path), "utf8"));
    const executionText = executionSources.join("\n");
    expect(executionText).not.toContain("held-out/");
    expect(executionText).not.toContain("readdirSync");
    expect(executionText).not.toContain("glob");
    expect(executionText).not.toContain("import(");
    expect(executionText).not.toContain("partitionPath");
  });

  test("uses fixed synthesis and control inputs instead of partition-derived paths", () => {
    const root = process.cwd();
    const source = readFileSync(resolve(root, "scripts/p2-lib.ts"), "utf8");
    expect(source).toContain('"experiments/scenarios/synthesis/catalog.json"');
    expect(source).toContain(
      '"experiments/scenarios/controls/already-testable.json"',
    );
    expect(source).not.toContain("experiments/scenarios/${");

    const manifest = JSON.parse(
      readFileSync(resolve(root, "package.json"), "utf8"),
    ) as { scripts?: Record<string, string> };
    expect(manifest.scripts?.["experiment:baseline"]).toBe(
      "tsx scripts/run-baseline.ts",
    );
    expect(manifest.scripts?.["verify:held-out-isolation"]).toBe(
      "vitest run tests/isolation/held-out-isolation.test.ts",
    );
  });
});
