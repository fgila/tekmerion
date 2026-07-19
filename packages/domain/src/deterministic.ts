export interface VirtualClock {
  now(): number;
  advance(milliseconds: number): number;
}

export function createVirtualClock(initialMilliseconds: number): VirtualClock {
  if (!Number.isSafeInteger(initialMilliseconds) || initialMilliseconds < 0) {
    throw new RangeError("VIRTUAL_CLOCK_INVALID_INITIAL_TIME");
  }

  let current = initialMilliseconds;
  return {
    now: () => current,
    advance(milliseconds: number): number {
      if (!Number.isSafeInteger(milliseconds) || milliseconds < 0) {
        throw new RangeError("VIRTUAL_CLOCK_INVALID_ADVANCE");
      }
      current += milliseconds;
      if (!Number.isSafeInteger(current)) {
        throw new RangeError("VIRTUAL_CLOCK_OVERFLOW");
      }
      return current;
    },
  };
}

export interface SeededIdSource {
  nextHex(bytes: number): string;
}

export function createSeededIdSource(seed: number): SeededIdSource {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffff_ffff) {
    throw new RangeError("SEEDED_ID_SOURCE_INVALID_SEED");
  }

  let state = seed >>> 0;
  if (state === 0) {
    state = 0x6d2b79f5;
  }

  function nextUint32(): number {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  }

  return {
    nextHex(bytes: number): string {
      if (!Number.isSafeInteger(bytes) || bytes <= 0) {
        throw new RangeError("SEEDED_ID_SOURCE_INVALID_LENGTH");
      }
      let result = "";
      while (result.length < bytes * 2) {
        result += nextUint32().toString(16).padStart(8, "0");
      }
      const identifier = result.slice(0, bytes * 2);
      return /^0+$/u.test(identifier)
        ? `${identifier.slice(0, -1)}1`
        : identifier;
    },
  };
}
