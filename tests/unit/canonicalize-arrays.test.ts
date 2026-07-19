import { canonicalJson } from "@tekmerion/domain";

describe("canonical array hardening", () => {
  test("rejects an indexed accessor without executing it", () => {
    let accessed = false;
    const value = ["placeholder"];
    Object.defineProperty(value, "0", {
      enumerable: true,
      get() {
        accessed = true;
        return "private";
      },
    });

    expect(() => canonicalJson(value)).toThrow(
      "CANONICALIZATION_ACCESSOR_PROPERTY",
    );
    expect(accessed).toBe(false);
  });

  test("rejects ignored array metadata and custom prototypes", () => {
    const extra = [1] as number[] & { note?: string };
    extra.note = "not-json";
    expect(() => canonicalJson(extra)).toThrow(
      "CANONICALIZATION_ARRAY_EXTRA_PROPERTY",
    );

    const withSymbol = [1];
    Object.defineProperty(withSymbol, Symbol("metadata"), { value: true });
    expect(() => canonicalJson(withSymbol)).toThrow(
      "CANONICALIZATION_SYMBOL_KEY",
    );

    class CustomArray extends Array<number> {}
    expect(() => canonicalJson(new CustomArray(1))).toThrow(
      "CANONICALIZATION_NON_PLAIN_ARRAY",
    );
  });

  test("clones a supported frozen array before serialization", () => {
    const value = Object.freeze([Object.freeze({ z: 2, a: 1 }), true]);
    expect(canonicalJson(value)).toBe('[{"a":1,"z":2},true]');

    const hiddenIndex = [1];
    Object.defineProperty(hiddenIndex, "0", {
      enumerable: false,
      value: 1,
    });
    expect(() => canonicalJson(hiddenIndex)).toThrow(
      "CANONICALIZATION_NON_ENUMERABLE_PROPERTY",
    );
  });
});
