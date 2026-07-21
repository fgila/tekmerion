import { describe, expect, it } from "vitest";

import { validateJudgeFixtures } from "../../scripts/judge-lib.ts";

const workspaceRoot = process.cwd();

describe("no-key judge replay", () => {
  it("validates committed replay sources and canonical claim boundaries", async () => {
    const data = await validateJudgeFixtures(workspaceRoot);

    expect(data.baseline).toMatchObject({
      status: "UNTESTABLE WITH CURRENT EVIDENCE",
      a04: "UNKNOWN",
    });
    expect(data.selected).toMatchObject({
      compliantA04: "PASS",
      ff01A04: "FAIL",
      hero: "UNKNOWN",
    });
    expect(data.catalog).toMatchObject({
      pairCount: 12,
      executionCount: 24,
      familyCounts: { FF01: 3, FF02: 3, FF03: 3, FF04: 3 },
    });
  });

  it("keeps recorded compiler and Codex patch provenance explicit", async () => {
    const data = await validateJudgeFixtures(workspaceRoot);

    expect(data.compiler.recordedStatus).toBe(
      "recorded-reviewed · human-reviewed",
    );
    expect(data.patch).toMatchObject({
      checksum:
        "sha256:0ed595131c430b35e32cb90594b35acdf36fcb555e1ee4f1975709c66509a6bf",
      fromCommit: "116aa306eafd90eda1493e7b4c624962796b24d3",
      toCommit: "7fad2b81d893dddae168c163295ec6cfa30cf337",
      filesChanged: 7,
      insertions: 905,
      deletions: 21,
      provenance: "Codex-materialized · human-reviewed",
    });
  });
});
