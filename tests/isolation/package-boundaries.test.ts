import { readFileSync, readdirSync } from "node:fs";
import { extname, resolve } from "node:path";

const sourceExtensions = new Set([".ts", ".tsx", ".mjs", ".mts", ".cts"]);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(path);
      return entry.isFile() && sourceExtensions.has(extname(path))
        ? [path]
        : [];
    })
    .sort();
}

interface PackageManifest {
  readonly name?: string;
  readonly workspaces?: readonly string[];
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
}

function readManifest(path: string): PackageManifest {
  return JSON.parse(readFileSync(path, "utf8")) as PackageManifest;
}

function workspaceDependencies(
  manifest: PackageManifest,
  workspaceNames: ReadonlySet<string>,
): string[] {
  return Object.keys(manifest.dependencies ?? {}).filter((dependency) =>
    workspaceNames.has(dependency),
  );
}

function hasWorkspaceCycle(manifests: readonly PackageManifest[]): boolean {
  const byName = new Map(
    manifests.flatMap((manifest) =>
      manifest.name === undefined ? [] : [[manifest.name, manifest] as const],
    ),
  );
  const visiting = new Set<string>();
  const visited = new Set<string>();

  function visit(name: string): boolean {
    if (visiting.has(name)) return true;
    if (visited.has(name)) return false;
    const manifest = byName.get(name);
    if (manifest === undefined) return false;
    visiting.add(name);
    for (const dependency of workspaceDependencies(
      manifest,
      new Set(byName.keys()),
    )) {
      if (visit(dependency)) return true;
    }
    visiting.delete(name);
    visited.add(name);
    return false;
  }

  return [...byName.keys()].some(visit);
}

describe("P1A package and source isolation", () => {
  const root = process.cwd();
  const manifestPaths = [
    "apps/web/package.json",
    "packages/compiler/package.json",
    "packages/domain/package.json",
    "packages/workflow/package.json",
    "packages/telemetry/package.json",
    "packages/proof/package.json",
  ].map((path) => resolve(root, path));

  test("keeps the declared workspace graph exact and acyclic", () => {
    const rootManifest = readManifest(resolve(root, "package.json"));
    const manifests = manifestPaths.map(readManifest);
    const byName = new Map(
      manifests.map((manifest) => [manifest.name, manifest]),
    );

    expect(rootManifest.workspaces).toEqual(["apps/*", "packages/*"]);
    expect(byName.get("@tekmerion/domain")?.dependencies).toEqual({
      "json-canonicalize": "2.0.0",
      zod: "4.4.3",
    });
    expect(byName.get("@tekmerion/compiler")?.dependencies).toEqual({
      "@tekmerion/domain": "0.1.0",
      openai: "6.48.0",
      zod: "4.4.3",
    });
    expect(byName.get("@tekmerion/workflow")?.dependencies).toEqual({
      "@tekmerion/domain": "0.1.0",
    });
    expect(byName.get("@tekmerion/proof")?.dependencies).toEqual({
      "@tekmerion/domain": "0.1.0",
    });
    expect(byName.get("@tekmerion/telemetry")?.dependencies).toEqual({
      "@opentelemetry/api": "1.9.1",
      "@opentelemetry/core": "2.9.0",
      "@opentelemetry/sdk-trace-base": "2.9.0",
      "@tekmerion/domain": "0.1.0",
    });
    expect(byName.get("@tekmerion/web")?.dependencies).toEqual({
      next: "16.2.10",
      react: "19.2.7",
      "react-dom": "19.2.7",
    });
    expect(hasWorkspaceCycle(manifests)).toBe(false);
  });

  test("installs only the authorized model client and excludes later infrastructure", () => {
    const lock = JSON.parse(
      readFileSync(resolve(root, "package-lock.json"), "utf8"),
    ) as {
      packages?: Readonly<Record<string, unknown>>;
    };
    const installedPackageKeys = Object.keys(lock.packages ?? {});
    const forbiddenKeys = [
      "node_modules/@playwright/test",
      "node_modules/playwright",
      "node_modules/playwright-core",
      "node_modules/pg",
      "node_modules/postgres",
      "node_modules/redis",
      "node_modules/ioredis",
    ];
    for (const key of forbiddenKeys) {
      expect(installedPackageKeys).not.toContain(key);
    }
    expect(installedPackageKeys).toContain("node_modules/openai");
    expect(
      (
        lock.packages?.["node_modules/openai"] as
          { readonly version?: string } | undefined
      )?.version,
    ).toBe("6.48.0");
    expect(
      installedPackageKeys.some(
        (key) =>
          key.startsWith("node_modules/@opentelemetry/exporter-") ||
          key.includes("opentelemetry-collector"),
      ),
    ).toBe(false);
  });

  test("covers every implementation source extension in boundary checks", () => {
    const protectedSources = [
      ...sourceFiles(resolve(root, "packages/telemetry/src")),
      ...sourceFiles(resolve(root, "packages/proof/src")),
    ];
    const protectedText = protectedSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(protectedText).not.toContain("@tekmerion/workflow");
    expect(protectedText).not.toContain("control-plane");

    expect(protectedText).not.toContain(".tekmerion/control");
    expect(protectedText).not.toContain("openai");

    const verifierSources = [
      resolve(root, "packages/proof/src/r05.ts"),
      resolve(root, "packages/proof/src/verdict.ts"),
    ];
    const verifierText = verifierSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    for (const forbidden of [
      "scenarioId",
      "faultFamily",
      "expectedResult",
      "expectedGroundTruth",
      "manifestDriftMutation",
      ".tekmerion/control",
    ]) {
      expect(verifierText).not.toContain(forbidden);
    }
  });

  test("keeps the public verifier isolated from workflow and control truth", () => {
    const verifierSources = [
      resolve(root, "scripts/verify-claim-lib.ts"),
      resolve(root, "scripts/verify-claim.ts"),
    ];
    const verifierText = verifierSources
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    for (const forbidden of [
      "@tekmerion/compiler",
      "openai",
      "FF01",
      "ff01",
      "p1b-lib",
      "runP1b",
      "assertP1bContract",
      "@tekmerion/workflow",
      "control-plane",
      ".tekmerion/control",
      "controlPlane",
      "approvedAction",
      "invokedAction",
      "actionsEquivalent",
      "faultFamily",
      "expectedResult",
      "scenarioId",
      "manifestDriftMutation",
      "held-out",
    ]) {
      expect(verifierText).not.toContain(forbidden);
    }
    expect(verifierText).toContain("@tekmerion/domain");
    expect(verifierText).toContain("@tekmerion/proof");
    expect(verifierText).toContain("@tekmerion/telemetry");
  });
});
