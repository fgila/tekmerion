import process from "node:process";

import {
  assertP1bContract,
  checkP1Fixtures,
  runP1b,
  writeP1Fixtures,
  writeP1State,
} from "./p1b-lib.ts";

const modes = process.argv.slice(2);
const write = modes.length === 1 && modes[0] === "--write";
const check = modes.length === 1 && modes[0] === "--check";

if (!write && !check) {
  console.error("P1_VERTICAL_SLICE_ARGUMENT_ERROR: use --write or --check.");
  process.exitCode = 2;
} else {
  try {
    const result = await runP1b(process.cwd());
    assertP1bContract(result);
    if (write) writeP1Fixtures(process.cwd(), result);
    if (check) checkP1Fixtures(process.cwd(), result);
    writeP1State(process.cwd(), result);

    console.log(`P1 fixtures: ${write ? "written" : "verified"}`);
    console.log("Baseline A04: UNKNOWN");
    console.log("Selected compliant R05/A04: TRUE/PASS");
    console.log("Selected FF01 R05/A04: FALSE/FAIL");
    console.log("Hero compliant/FF01: UNKNOWN/UNKNOWN");
    console.log(
      `Toy oracle: ${result.oracle.selectionCertificate.consideredPredicateSubsets} subsets, ${result.oracle.optimalClass.length} equal-cost optima.`,
    );
  } catch {
    console.error("P1_VERTICAL_SLICE_ERROR: deterministic check failed.");
    process.exitCode = 2;
  }
}
