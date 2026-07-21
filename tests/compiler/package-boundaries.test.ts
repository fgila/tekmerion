import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it } from "vitest";

const workspaceRoot = process.cwd();

async function typescriptFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const absolute = path.join(root, entry.name);
      if (entry.isDirectory()) return typescriptFiles(absolute);
      return entry.isFile() && entry.name.endsWith(".ts") ? [absolute] : [];
    }),
  );
  return nested.flat().sort();
}

describe("compiler package boundaries", () => {
  it("is the only package that imports the OpenAI SDK", async () => {
    const packageFiles = await typescriptFiles(
      path.join(workspaceRoot, "packages"),
    );
    const importers: string[] = [];
    for (const file of packageFiles) {
      const source = await readFile(file, "utf8");
      if (
        /from ["']openai(?:\/helpers\/zod)?["']/u.test(source) ||
        /import\(["']openai/u.test(source)
      ) {
        importers.push(
          path.relative(workspaceRoot, file).replaceAll("\\", "/"),
        );
      }
    }

    expect(importers).toEqual(["packages/compiler/src/openai-transport.ts"]);
  });

  it("does not import workflow, telemetry, proof, control-plane, or held-out code", async () => {
    const compilerFiles = await typescriptFiles(
      path.join(workspaceRoot, "packages/compiler"),
    );
    for (const file of compilerFiles) {
      const source = await readFile(file, "utf8");
      expect(source).not.toMatch(
        /from ["'][^"']*(?:@tekmerion\/(?:workflow|telemetry|proof)|scenario-control|scenario-injector|held-out)[^"']*["']/u,
      );
    }
  });

  it("keeps proof independent from compiler and model clients", async () => {
    const proofFiles = await typescriptFiles(
      path.join(workspaceRoot, "packages/proof"),
    );
    for (const file of proofFiles) {
      const source = await readFile(file, "utf8");
      expect(source).not.toMatch(/@tekmerion\/compiler|from ["']openai/u);
    }
  });
});
