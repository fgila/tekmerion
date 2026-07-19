import process from "node:process";

import { resetProjectState } from "./reset-lib.ts";

try {
  resetProjectState(process.cwd());
  console.log("TEKMERION state reset.");
} catch {
  console.error("RESET_ERROR: project state could not be reset safely.");
  process.exitCode = 2;
}
