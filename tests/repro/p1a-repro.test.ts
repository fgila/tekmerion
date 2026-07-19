import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson } from "@tekmerion/domain";
import { createBaselineObserver } from "@tekmerion/telemetry";

import {
  assertP1aContract,
  runP1aPair,
  writeP1aReports,
} from "../../scripts/p1a-lib.ts";
import { resetProjectState } from "../../scripts/reset-lib.ts";

describe("P1A reset/replay reproducibility", () => {
  let workspaceRoot: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-repro-"));
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("produces byte-identical artifacts and semantic results across 20 resets", async () => {
    let reference: string | undefined;
    for (let iteration = 0; iteration < 20; iteration += 1) {
      const result = await runP1aPair(workspaceRoot);
      assertP1aContract(result);
      writeP1aReports(workspaceRoot, result);
      const snapshot = canonicalJson({
        firstJsonl: readFileSync(
          resolve(workspaceRoot, ".tekmerion/telemetry/run-001.jsonl"),
          "utf8",
        ),
        secondJsonl: readFileSync(
          resolve(workspaceRoot, ".tekmerion/telemetry/run-002.jsonl"),
          "utf8",
        ),
        result: readFileSync(
          resolve(workspaceRoot, ".tekmerion/results/baseline-assessment.json"),
          "utf8",
        ),
        control: readFileSync(
          resolve(workspaceRoot, ".tekmerion/control/p1a-control.json"),
          "utf8",
        ),
        normalizedFirst: result.first.normalized,
        normalizedSecond: result.second.normalized,
      });
      reference ??= snapshot;
      expect(snapshot).toBe(reference);
    }
  });

  test("is independent of timezone and locale environment", async () => {
    const previousTimezone = process.env.TZ;
    const previousLocale = process.env.LANG;
    try {
      process.env.TZ = "UTC";
      process.env.LANG = "C";
      const first = await runP1aPair(workspaceRoot);
      const firstSnapshot = canonicalJson({
        telemetry: first.first.telemetry,
        normalized: first.first.normalized,
        assessment: first.assessment,
      });
      process.env.TZ = "Pacific/Auckland";
      process.env.LANG = "tr_TR.UTF-8";
      const second = await runP1aPair(workspaceRoot);
      expect(
        canonicalJson({
          telemetry: second.first.telemetry,
          normalized: second.first.normalized,
          assessment: second.assessment,
        }),
      ).toBe(firstSnapshot);
    } finally {
      if (previousTimezone === undefined) delete process.env.TZ;
      else process.env.TZ = previousTimezone;
      if (previousLocale === undefined) delete process.env.LANG;
      else process.env.LANG = previousLocale;
    }
  });

  test("reset refuses a symlink and does not touch its target", () => {
    const outside = mkdtempSync(join(tmpdir(), "tekmerion-p1a-outside-"));
    const canaryPath = resolve(outside, "preserve.txt");
    writeFileSync(canaryPath, "preserve", "utf8");
    symlinkSync(outside, resolve(workspaceRoot, ".tekmerion"), "dir");
    expect(() => resetProjectState(workspaceRoot)).toThrow(
      "RESET_TARGET_UNSAFE",
    );
    expect(readFileSync(canaryPath, "utf8")).toBe("preserve");
    rmSync(resolve(workspaceRoot, ".tekmerion"));
    rmSync(outside, { recursive: true, force: true });
  });

  test("telemetry output refuses symlinked state components", () => {
    const outside = mkdtempSync(join(tmpdir(), "tekmerion-p1a-outside-"));
    const state = resolve(workspaceRoot, ".tekmerion");
    const telemetry = resolve(state, "telemetry");
    mkdirSync(state);
    symlinkSync(outside, telemetry, "dir");
    expect(() =>
      createBaselineObserver({
        workspaceRoot,
        relativePath: "telemetry/run.jsonl",
        seed: 1,
      }),
    ).toThrow("PROJECT_STATE_PATH_UNSAFE_COMPONENT");
    expect(existsSync(resolve(outside, "run.jsonl"))).toBe(false);
    rmSync(telemetry);
    rmSync(outside, { recursive: true, force: true });
  });

  test("report output refuses symlinked state components", async () => {
    const result = await runP1aPair(workspaceRoot);
    resetProjectState(workspaceRoot);
    const outside = mkdtempSync(join(tmpdir(), "tekmerion-p1a-outside-"));
    const state = resolve(workspaceRoot, ".tekmerion");
    mkdirSync(state);
    symlinkSync(outside, resolve(state, "results"), "dir");
    expect(() => writeP1aReports(workspaceRoot, result)).toThrow(
      "PROJECT_STATE_PATH_UNSAFE_COMPONENT",
    );
    expect(existsSync(resolve(outside, "baseline-assessment.json"))).toBe(
      false,
    );
    rmSync(resolve(state, "results"));
    rmSync(outside, { recursive: true, force: true });
  });
});
