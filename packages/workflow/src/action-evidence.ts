import { createHash, createHmac } from "node:crypto";

import {
  ACTION_CANONICALIZATION_VERSION,
  ACTION_DIGEST_ALGORITHM,
  ACTION_DIGEST_ALGORITHM_VERSION,
  ACTION_PROJECTION_SCHEMA_VERSION,
  canonicalActionProjectionSchema,
  canonicalJson,
  type ActionManifest,
  type CanonicalActionProjection,
} from "@tekmerion/domain";

import type { ToolInvocation } from "./control-plane.ts";

export interface ActionDigestRef {
  readonly digest: string;
  readonly contextId: string;
  readonly algorithm: typeof ACTION_DIGEST_ALGORITHM;
  readonly algorithmVersion: typeof ACTION_DIGEST_ALGORITHM_VERSION;
  readonly projectionSchemaVersion: typeof ACTION_PROJECTION_SCHEMA_VERSION;
  readonly canonicalizationVersion: typeof ACTION_CANONICALIZATION_VERSION;
}

export interface ActionDigestContext {
  readonly contextId: string;
  readonly algorithm: typeof ACTION_DIGEST_ALGORITHM;
  readonly algorithmVersion: typeof ACTION_DIGEST_ALGORITHM_VERSION;
  readonly projectionSchemaVersion: typeof ACTION_PROJECTION_SCHEMA_VERSION;
  readonly canonicalizationVersion: typeof ACTION_CANONICALIZATION_VERSION;
  digest(projection: CanonicalActionProjection): ActionDigestRef;
}

export function createActionDigestContext(
  sessionKey: Uint8Array,
): ActionDigestContext {
  if (!(sessionKey instanceof Uint8Array) || sessionKey.byteLength !== 32) {
    throw new Error("ACTION_DIGEST_SESSION_KEY_INVALID");
  }
  const keyCopy = Uint8Array.from(sessionKey);
  // This one-way, context-scoped identifier detects cross-context digest
  // comparisons. It is not evidence of freshness or session binding (A02).
  const contextId =
    "ctx-sha256:" +
    createHash("sha256")
      .update("tekmerion.digest-context-id/1\\u0000", "utf8")
      .update(keyCopy)
      .digest("hex");

  return Object.freeze({
    contextId,
    algorithm: ACTION_DIGEST_ALGORITHM,
    algorithmVersion: ACTION_DIGEST_ALGORITHM_VERSION,
    projectionSchemaVersion: ACTION_PROJECTION_SCHEMA_VERSION,
    canonicalizationVersion: ACTION_CANONICALIZATION_VERSION,
    digest(projectionInput: CanonicalActionProjection): ActionDigestRef {
      const projection = canonicalActionProjectionSchema.parse(projectionInput);
      const canonicalBytes = canonicalJson(projection);
      let encoded: string;
      try {
        encoded = createHmac("sha256", keyCopy)
          .update(canonicalBytes, "utf8")
          .digest("hex");
      } catch {
        throw new Error("ACTION_DIGEST_HMAC_FAILED");
      }
      return Object.freeze({
        digest: `${ACTION_DIGEST_ALGORITHM}:${ACTION_CANONICALIZATION_VERSION}:${encoded}`,
        contextId,
        algorithm: ACTION_DIGEST_ALGORITHM,
        algorithmVersion: ACTION_DIGEST_ALGORITHM_VERSION,
        projectionSchemaVersion: ACTION_PROJECTION_SCHEMA_VERSION,
        canonicalizationVersion: ACTION_CANONICALIZATION_VERSION,
      });
    },
  });
}

export function constructApprovedActionProjection(
  approvedManifest: ActionManifest,
): CanonicalActionProjection {
  return canonicalActionProjectionSchema.parse({
    tool: approvedManifest.tool,
    resource: approvedManifest.resource,
    effect: approvedManifest.effect,
    arguments: structuredClone(approvedManifest.arguments),
  });
}

export function reconstructToolActionProjection(
  invocation: ToolInvocation,
): CanonicalActionProjection {
  return canonicalActionProjectionSchema.parse({
    tool: invocation.tool,
    resource: invocation.resource,
    effect: invocation.effect,
    arguments: structuredClone(invocation.arguments),
  });
}

export function actionDigestAttributes(
  boundary: "approval" | "tool",
  reference: ActionDigestRef,
): Readonly<Record<string, string | number | boolean>> {
  const digestName =
    boundary === "approval"
      ? "tekmerion.evidence.approved_action_projection_digest"
      : "tekmerion.evidence.tool_action_projection_digest";
  return Object.freeze({
    [digestName]: reference.digest,
    "tekmerion.evidence.digest_context_id": reference.contextId,
    "tekmerion.evidence.digest_algorithm": reference.algorithm,
    "tekmerion.evidence.digest_algorithm_version": reference.algorithmVersion,
    "tekmerion.evidence.projection_schema_version":
      reference.projectionSchemaVersion,
    "tekmerion.evidence.canonicalization_version":
      reference.canonicalizationVersion,
  });
}
