import process from "node:process";

import { assertP1aContract, runP1aPair, writeP1aReports } from "./p1a-lib.ts";

try {
  const result = await runP1aPair(process.cwd());
  assertP1aContract(result);
  writeP1aReports(process.cwd(), result);
  console.log("P1A baseline pair reproduced.");
  console.log(`A04: ${result.assessment.a04.verdict}`);
  console.log(`Hero: ${result.assessment.heroVerdict}`);
  console.log(result.assessment.productStatus);
} catch {
  console.error("P1A_ERROR: deterministic baseline execution failed.");
  process.exitCode = 2;
}
