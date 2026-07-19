import { createSeededIdSource, createVirtualClock } from "@tekmerion/domain";

describe("deterministic execution context", () => {
  test("advances only through explicit virtual-clock calls", () => {
    const clock = createVirtualClock(1_000);
    expect(clock.now()).toBe(1_000);
    expect(clock.advance(10)).toBe(1_010);
    expect(clock.now()).toBe(1_010);
    expect(() => clock.advance(-1)).toThrow("VIRTUAL_CLOCK_INVALID_ADVANCE");
  });

  test("generates byte-stable non-zero identifiers from a seed", () => {
    const first = createSeededIdSource(42);
    const second = createSeededIdSource(42);
    const firstIds = [first.nextHex(16), first.nextHex(8), first.nextHex(8)];
    const secondIds = [
      second.nextHex(16),
      second.nextHex(8),
      second.nextHex(8),
    ];
    expect(firstIds).toEqual(secondIds);
    expect(firstIds[0]).toMatch(/^[0-9a-f]{32}$/u);
    expect(firstIds[1]).toMatch(/^[0-9a-f]{16}$/u);
    expect(firstIds).not.toContain("0000000000000000");
  });

  test("rejects invalid seeds and lengths", () => {
    expect(() => createSeededIdSource(-1)).toThrow(
      "SEEDED_ID_SOURCE_INVALID_SEED",
    );
    expect(() => createSeededIdSource(1).nextHex(0)).toThrow(
      "SEEDED_ID_SOURCE_INVALID_LENGTH",
    );
  });
});
