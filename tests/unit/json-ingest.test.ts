import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { canonicalJson } from "@tekmerion/domain";
import { readTelemetryJsonl } from "@tekmerion/telemetry";

import { telemetryFixture } from "../helpers/telemetry-fixture.ts";

describe("JSONL telemetry ingestion", () => {
  let workspaceRoot: string;
  let telemetryDirectory: string;

  beforeEach(() => {
    workspaceRoot = mkdtempSync(join(tmpdir(), "tekmerion-p1a-ingest-"));
    telemetryDirectory = resolve(workspaceRoot, ".tekmerion", "telemetry");
    mkdirSync(telemetryDirectory, { recursive: true });
  });

  afterEach(() => {
    rmSync(workspaceRoot, { recursive: true, force: true });
  });

  test("reads a validated canonical event", () => {
    writeFileSync(
      resolve(telemetryDirectory, "valid.jsonl"),
      `${canonicalJson(telemetryFixture("planner", 10))}\n`,
      "utf8",
    );
    expect(
      readTelemetryJsonl(workspaceRoot, "telemetry/valid.jsonl"),
    ).toHaveLength(1);
  });

  test("rejects duplicate keys without exposing values", () => {
    const canary = ["DUPLICATE", "VALUE", "CANARY"].join("_");
    const valid = canonicalJson(telemetryFixture("planner", 10));
    const duplicate = valid.replace("{", `{"schemaVersion":"${canary}",`);
    writeFileSync(
      resolve(telemetryDirectory, "duplicate.jsonl"),
      duplicate,
      "utf8",
    );
    let message = "";
    try {
      readTelemetryJsonl(workspaceRoot, "telemetry/duplicate.jsonl");
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }
    expect(message).toBe("TELEMETRY_JSON_DUPLICATE_KEY");
    expect(message).not.toContain(canary);
  });

  test("rejects malformed UTF-8 and invalid Unicode", () => {
    writeFileSync(
      resolve(telemetryDirectory, "utf8.jsonl"),
      Buffer.from([0xc3, 0x28]),
    );
    expect(() =>
      readTelemetryJsonl(workspaceRoot, "telemetry/utf8.jsonl"),
    ).toThrow("TELEMETRY_INVALID_UTF8");

    const invalidUnicode = canonicalJson(
      telemetryFixture("planner", 10),
    ).replace("tekmerion.planner", "\\ud800");
    writeFileSync(
      resolve(telemetryDirectory, "unicode.jsonl"),
      invalidUnicode,
      "utf8",
    );
    expect(() =>
      readTelemetryJsonl(workspaceRoot, "telemetry/unicode.jsonl"),
    ).toThrow("CANONICALIZATION_INVALID_UNICODE");
  });

  test("does not follow a telemetry-file symlink", () => {
    const outside = resolve(workspaceRoot, "outside.jsonl");
    writeFileSync(
      outside,
      `${canonicalJson(telemetryFixture("planner", 10))}\n`,
    );
    symlinkSync(outside, resolve(telemetryDirectory, "link.jsonl"));
    expect(() =>
      readTelemetryJsonl(workspaceRoot, "telemetry/link.jsonl"),
    ).toThrow();
  });
});
