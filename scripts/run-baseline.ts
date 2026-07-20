import { randomBytes } from "node:crypto";
import process from "node:process";

import {
  checkP2BaselineFixture,
  runP2BaselineCatalog,
  writeP2BaselineFixture,
} from "./p2-lib.ts";

async function main(): Promise<void> {
  const [mode, ...extra] = process.argv.slice(2);
  if ((mode !== "--write" && mode !== "--check") || extra.length !== 0) {
    console.error(
      "P2_BASELINE_ARGUMENT_ERROR: use exactly --write or --check.",
    );
    process.exitCode = 2;
    return;
  }

  try {
    const result = await runP2BaselineCatalog({
      workspaceRoot: process.cwd(),
      sessionMasterKey: randomBytes(32),
    });
    if (mode === "--write") {
      writeP2BaselineFixture(process.cwd(), result);
    } else {
      checkP2BaselineFixture(process.cwd(), result);
    }
    console.log(
      `P2 baseline fixture: ${mode === "--write" ? "written" : "verified"}`,
    );
    console.log("Synthesis pairs: 12; executions: 24; families: 3/3/3/3");
    console.log("Canonical baseline status: UNTESTABLE WITH CURRENT EVIDENCE");
    console.log("Existing-evidence control: ALREADY TESTABLE");
  } catch (error) {
    const candidate =
      error instanceof Error ? error.message : "P2_OPERATION_FAILED";
    const code = /^[A-Z0-9_:.-]+$/u.test(candidate)
      ? candidate
      : "P2_OPERATION_FAILED";
    console.error(`P2_BASELINE_ERROR: ${code}`);
    process.exitCode = 2;
  }
}

void main();
