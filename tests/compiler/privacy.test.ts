import { describe, expect, it } from "vitest";

import {
  CompilerError,
  FakeCompilerTransport,
  buildCompilerInputManifest,
  buildCompilerPrompt,
  compileClaim,
  redactSensitiveText,
  serializeCompilerError,
} from "../../packages/compiler/src/index.ts";
import { makeValidCandidate } from "./helpers.ts";

const workspaceRoot = process.cwd();

const apiKeyEnvironmentName = ["OPENAI", "API", "KEY"].join("_");
const secretKeyPrefix = ["s", "k"].join("");
describe("compiler privacy and secret redaction", () => {
  it("keeps synthetic payload canaries out of minimized input, prompts, and output", async () => {
    const canaries = [
      "RAW_PROMPT_CANARY_7f31",
      "RAW_ACTION_MANIFEST_CANARY_92ac",
      "HELD_OUT_PAYLOAD_CANARY_d4e8",
      "SESSION_HMAC_KEY_CANARY_18bb",
    ];
    const manifest = await buildCompilerInputManifest(workspaceRoot);
    const prompt = buildCompilerPrompt(manifest);
    const output = await compileClaim({
      manifest,
      transport: new FakeCompilerTransport({
        candidate: ({ manifest: input }) => makeValidCandidate(input),
      }),
    });
    const serialized = JSON.stringify({ manifest, prompt, output });

    for (const canary of canaries) {
      expect(serialized).not.toContain(canary);
    }
    expect(serialized).not.toContain(`${apiKeyEnvironmentName}=`);
  });

  it("redacts API keys, bearer tokens, and environment assignments", () => {
    const secret = `${secretKeyPrefix}-redaction-canary-123456789`;
    const bearer = "Bearer token-redaction-canary-123456789";
    const assignment = `${apiKeyEnvironmentName}=assignment-redaction-canary`;
    const redacted = redactSensitiveText(
      `failure ${secret} ${bearer} ${assignment}`,
    );

    expect(redacted).not.toContain(secret);
    expect(redacted).not.toContain(bearer);
    expect(redacted).not.toContain(assignment);
    expect(redacted).toContain("[REDACTED]");
  });

  it("serializes only safe typed error fields", () => {
    const error = new CompilerError({
      code: "OPENAI_REQUEST_FAILED",
      message: `request failed with ${secretKeyPrefix}-serialized-canary-123456`,
      recoveryAction:
        "remove Bearer bearer-serialized-canary-123456 before retry",
      details: [`${apiKeyEnvironmentName}=details-serialized-canary`],
    });
    const serialized = serializeCompilerError(error);
    const text = JSON.stringify(serialized);

    expect(serialized.code).toBe("OPENAI_REQUEST_FAILED");
    expect(text).not.toContain("serialized-canary");
    expect(text).toContain("[REDACTED]");
    expect(text).not.toContain("cause");
    expect(text).not.toContain("stack");
  });
});
