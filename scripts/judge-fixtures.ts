import process from "node:process";

import { validateJudgeFixtures } from "./judge-lib.ts";

const data = await validateJudgeFixtures(process.cwd());
process.stdout.write(
  [
    "TEKMERION judge fixtures: valid",
    "Replay mode: recorded-reviewed / no API key / zero network",
    "Baseline A04: " + data.baseline.a04 + " / " + data.baseline.status,
    "Selected compliant A04: " + data.selected.compliantA04,
    "Selected FF01 A04: " + data.selected.ff01A04,
    "Hero: " + data.selected.hero,
    "Patch: " + data.patch.checksum,
  ].join("\n") + "\n",
);
