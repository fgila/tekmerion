import process from "node:process";

import { executeVerifyClaim } from "./verify-claim-lib.ts";

const execution = await executeVerifyClaim({
  argv: process.argv.slice(2),
  workspaceRoot: process.cwd(),
});
const output = execution.exitCode >= 30 ? console.error : console.log;
for (const line of execution.lines) output(line);
process.exitCode = execution.exitCode;
