import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { resetProjectState } from "../../scripts/reset-lib.ts";

describe("P1A reset contract", () => {
  test("removes stale state and is idempotent", () => {
    const workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-reset-"));
    try {
      const staleDirectory = resolve(workspaceRoot, ".tekmerion/stale");
      mkdirSync(staleDirectory, { recursive: true });
      writeFileSync(resolve(staleDirectory, "canary.txt"), "stale", "utf8");

      resetProjectState(workspaceRoot);
      expect(existsSync(resolve(workspaceRoot, ".tekmerion"))).toBe(false);
      expect(() => resetProjectState(workspaceRoot)).not.toThrow();
    } finally {
      rmSync(workspaceRoot, { recursive: true, force: true });
    }
  });
});
