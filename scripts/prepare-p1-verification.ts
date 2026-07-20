import process from "node:process";

import { runP1b, writeP1VerificationInput } from "./p1b-lib.ts";

try {
  const result = await runP1b(process.cwd());
  writeP1VerificationInput(process.cwd(), result);
} catch {
  console.error("Claim ID: approval-bound-execution-hero");
  console.error("R05: NOT_EVALUATED (VERIFICATION_INPUT_PREPARATION_FAILED)");
  console.error("P1_VERIFICATION_PREPARE_ERROR: evidence preparation failed.");
  process.exitCode = 40;
}
