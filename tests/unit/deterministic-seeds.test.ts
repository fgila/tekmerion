import { createSeededIdSource } from "@tekmerion/domain";

describe("seeded identifier separation", () => {
  test("never emits an all-zero identifier", () => {
    const source = createSeededIdSource(2_026_0719);
    const identifiers = [
      source.nextHex(16),
      source.nextHex(8),
      source.nextHex(8),
      source.nextHex(16),
    ];
    for (const identifier of identifiers) {
      expect(identifier).not.toMatch(/^0+$/u);
    }
  });

  test("distinct seeds produce distinct streams", () => {
    const first = createSeededIdSource(1);
    const second = createSeededIdSource(2);
    const firstStream = [first.nextHex(16), first.nextHex(8), first.nextHex(8)];
    const secondStream = [
      second.nextHex(16),
      second.nextHex(8),
      second.nextHex(8),
    ];
    expect(firstStream).not.toEqual(secondStream);
  });
});
