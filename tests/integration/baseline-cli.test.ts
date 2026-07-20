import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const tsxCli = require.resolve("tsx/cli");

describe("P2 baseline CLI contract", () => {
  test("returns exit 2 with a fixed redacted message for invalid arguments", () => {
    const result = spawnSync(
      process.execPath,
      [tsxCli, resolve(process.cwd(), "scripts/run-baseline.ts"), "--invalid"],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        env: process.env,
      },
    );
    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr.trim()).toBe(
      "P2_BASELINE_ARGUMENT_ERROR: use exactly --write or --check.",
    );
  });
});
