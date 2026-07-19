import { canonicalJson } from "@tekmerion/domain";

describe("canonical object serialization", () => {
  test("treats a toJSON field as ordinary JSON data", () => {
    expect(canonicalJson({ z: 1, toJSON: "ordinary-data", a: 2 })).toBe(
      '{"a":2,"toJSON":"ordinary-data","z":1}',
    );
  });
});
