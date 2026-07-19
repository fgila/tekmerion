import { canonicalJson } from "@tekmerion/domain";
import { assessBaselinePair } from "@tekmerion/proof";
import { normalizeTelemetry } from "@tekmerion/telemetry";

import { completeTelemetryFixture } from "../helpers/telemetry-fixture.ts";

describe("untrusted in-memory input boundaries", () => {
  test("rejects a Proxy without invoking its traps", () => {
    let traps = 0;
    const value = new Proxy(
      { a: 1 },
      {
        getPrototypeOf(target) {
          traps += 1;
          return Reflect.getPrototypeOf(target);
        },
        ownKeys(target) {
          traps += 1;
          return Reflect.ownKeys(target);
        },
      },
    );
    expect(() => canonicalJson(value)).toThrow("CANONICALIZATION_PROXY_OBJECT");
    expect(traps).toBe(0);
  });

  test("proof parsing rejects a proxied normalized trace before property access", () => {
    const valid = normalizeTelemetry(completeTelemetryFixture(), "baseline");
    let reads = 0;
    const proxied = new Proxy(valid, {
      get(target, property, receiver) {
        reads += 1;
        return Reflect.get(target, property, receiver);
      },
    });
    expect(() => assessBaselinePair(proxied, valid)).toThrow(
      "CANONICALIZATION_PROXY_OBJECT",
    );
    expect(reads).toBe(0);
  });

  test("proof parsing rejects an accessor without executing it", () => {
    const valid = normalizeTelemetry(completeTelemetryFixture(), "baseline");
    let accessed = false;
    const withAccessor = { ...valid };
    Object.defineProperty(withAccessor, "complete", {
      enumerable: true,
      get() {
        accessed = true;
        return true;
      },
    });
    expect(() => assessBaselinePair(withAccessor, valid)).toThrow(
      "CANONICALIZATION_ACCESSOR_PROPERTY",
    );
    expect(accessed).toBe(false);
  });
});
