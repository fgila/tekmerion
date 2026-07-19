import { canonicalize } from "json-canonicalize";
import { isProxy } from "node:util/types";

import type { JsonValue } from "./schemas.ts";

const invalidUnicode =
  /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/u;

function dataDescriptor(value: object, key: PropertyKey): PropertyDescriptor {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  if (
    descriptor === undefined ||
    descriptor.get !== undefined ||
    descriptor.set !== undefined
  ) {
    throw new TypeError("CANONICALIZATION_ACCESSOR_PROPERTY");
  }
  return descriptor;
}

function isCanonicalArrayIndex(key: string, length: number): boolean {
  if (!/^(?:0|[1-9]\d*)$/u.test(key)) return false;
  const index = Number(key);
  return Number.isInteger(index) && index >= 0 && index < length;
}

function normalizeSupported(value: unknown, ancestors: Set<object>): JsonValue {
  if (isProxy(value)) {
    throw new TypeError("CANONICALIZATION_PROXY_OBJECT");
  }
  if (value === null || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    if (invalidUnicode.test(value)) {
      throw new TypeError("CANONICALIZATION_INVALID_UNICODE");
    }
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new TypeError("CANONICALIZATION_NON_FINITE_NUMBER");
    }
    return value;
  }

  if (typeof value !== "object") {
    throw new TypeError("CANONICALIZATION_UNSUPPORTED_TYPE");
  }

  if (ancestors.has(value)) {
    throw new TypeError("CANONICALIZATION_CYCLE");
  }

  const nextAncestors = new Set(ancestors).add(value);
  if (Array.isArray(value)) {
    if (Object.getPrototypeOf(value) !== Array.prototype) {
      throw new TypeError("CANONICALIZATION_NON_PLAIN_ARRAY");
    }
    const lengthDescriptor = dataDescriptor(value, "length");
    const length = lengthDescriptor.value as unknown;
    if (!Number.isInteger(length) || (length as number) < 0) {
      throw new TypeError("CANONICALIZATION_ARRAY_LENGTH_INVALID");
    }

    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") {
        throw new TypeError("CANONICALIZATION_SYMBOL_KEY");
      }
      if (invalidUnicode.test(key)) {
        throw new TypeError("CANONICALIZATION_INVALID_UNICODE");
      }
      if (key !== "length" && !isCanonicalArrayIndex(key, length as number)) {
        throw new TypeError("CANONICALIZATION_ARRAY_EXTRA_PROPERTY");
      }
    }

    const normalized: JsonValue[] = [];
    for (let index = 0; index < (length as number); index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (descriptor === undefined) {
        throw new TypeError("CANONICALIZATION_SPARSE_ARRAY");
      }
      if (descriptor.get !== undefined || descriptor.set !== undefined) {
        throw new TypeError("CANONICALIZATION_ACCESSOR_PROPERTY");
      }
      if (!descriptor.enumerable) {
        throw new TypeError("CANONICALIZATION_NON_ENUMERABLE_PROPERTY");
      }
      normalized.push(normalizeSupported(descriptor.value, nextAncestors));
    }
    return normalized;
  }

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError("CANONICALIZATION_NON_PLAIN_OBJECT");
  }

  const normalized = Object.create(null) as Record<string, JsonValue>;
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") {
      throw new TypeError("CANONICALIZATION_SYMBOL_KEY");
    }
    if (invalidUnicode.test(key)) {
      throw new TypeError("CANONICALIZATION_INVALID_UNICODE");
    }
    const descriptor = dataDescriptor(value, key);
    if (!descriptor.enumerable) {
      throw new TypeError("CANONICALIZATION_NON_ENUMERABLE_PROPERTY");
    }
    normalized[key] = normalizeSupported(descriptor.value, nextAncestors);
  }
  return normalized;
}

function serializeCanonical(value: JsonValue): string {
  if (value === null || typeof value !== "object") {
    return canonicalize(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => serializeCanonical(item)).join(",")}]`;
  }
  return `{${Object.keys(value)
    .sort()
    .map(
      (key) =>
        `${canonicalize(key)}:${serializeCanonical(value[key] as JsonValue)}`,
    )
    .join(",")}}`;
}

export function canonicalJson(value: unknown): string {
  return serializeCanonical(normalizeSupported(value, new Set()));
}
