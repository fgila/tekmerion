import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { canonicalJson } from "@tekmerion/domain";

import {
  assertP1bContract,
  checkP1Fixtures,
  runP1b,
  semanticP1Fixture,
} from "../../scripts/p1b-lib.ts";
import { resetProjectState } from "../../scripts/reset-lib.ts";

describe("P1B semantic reproducibility", () => {
  test("reset reproduces byte-identical semantic output", async () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1b-repro-"));
    try {
      const first = await runP1b(workspaceRoot);
      assertP1bContract(first);
      resetProjectState(workspaceRoot);
      const second = await runP1b(workspaceRoot);
      assertP1bContract(second);
      expect(canonicalJson(semanticP1Fixture(second))).toBe(
        canonicalJson(semanticP1Fixture(first)),
      );
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });

  test("regenerated output matches the committed sanitized fixtures", async () => {
    const result = await runP1b(process.cwd());
    assertP1bContract(result);
    expect(() => checkP1Fixtures(process.cwd(), result)).not.toThrow();
  });
});
