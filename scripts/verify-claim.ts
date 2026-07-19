import process from "node:process";

import { assertP1aContract, runP1aPair } from "./p1a-lib.ts";

const CLAIM_ID = "approval-bound-execution-hero";

try {
  const result = await runP1aPair(process.cwd());
  assertP1aContract(result);
  console.log(`Claim: ${CLAIM_ID}`);
  console.log("Selected predicates: none (P1A baseline profile)");
  console.log("A04: UNKNOWN (MISSING_ACTION_EQUIVALENCE_EVIDENCE)");
  console.log("Hero: UNKNOWN");
  console.log("UNTESTABLE WITH CURRENT EVIDENCE");
  process.exitCode = 20;
} catch {
  console.error(`Claim: ${CLAIM_ID}`);
  console.error(
    "VERIFY_RUNTIME_ERROR: deterministic baseline execution failed.",
  );
  process.exitCode = 40;
}
