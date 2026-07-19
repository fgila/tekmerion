function fail(): never {
  throw new SyntaxError("TELEMETRY_JSON_INVALID");
}

export function assertNoDuplicateJsonKeys(text: string): void {
  let index = 0;

  function skipWhitespace(): void {
    while (/\s/u.test(text[index] ?? "")) index += 1;
  }

  function parseString(): string {
    if (text[index] !== '"') fail();
    const start = index;
    index += 1;
    let escaped = false;
    while (index < text.length) {
      const character = text[index];
      if (escaped) {
        escaped = false;
        index += 1;
        continue;
      }
      if (character === "\\") {
        escaped = true;
        index += 1;
        continue;
      }
      if (character === '"') {
        index += 1;
        try {
          return JSON.parse(text.slice(start, index)) as string;
        } catch {
          fail();
        }
      }
      if (character !== undefined && character.charCodeAt(0) < 0x20) fail();
      index += 1;
    }
    return fail();
  }

  function parseNumber(): void {
    const remainder = text.slice(index);
    const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/u.exec(
      remainder,
    );
    if (match === null) fail();
    index += match[0].length;
  }

  function parseArray(): void {
    index += 1;
    skipWhitespace();
    if (text[index] === "]") {
      index += 1;
      return;
    }
    while (true) {
      parseValue();
      skipWhitespace();
      if (text[index] === "]") {
        index += 1;
        return;
      }
      if (text[index] !== ",") fail();
      index += 1;
      skipWhitespace();
    }
  }

  function parseObject(): void {
    index += 1;
    skipWhitespace();
    const keys = new Set<string>();
    if (text[index] === "}") {
      index += 1;
      return;
    }
    while (true) {
      const key = parseString();
      if (keys.has(key)) {
        throw new SyntaxError("TELEMETRY_JSON_DUPLICATE_KEY");
      }
      keys.add(key);
      skipWhitespace();
      if (text[index] !== ":") fail();
      index += 1;
      parseValue();
      skipWhitespace();
      if (text[index] === "}") {
        index += 1;
        return;
      }
      if (text[index] !== ",") fail();
      index += 1;
      skipWhitespace();
    }
  }

  function parseValue(): void {
    skipWhitespace();
    const character = text[index];
    if (character === "{") parseObject();
    else if (character === "[") parseArray();
    else if (character === '"') void parseString();
    else if (character === "-" || /\d/u.test(character ?? "")) parseNumber();
    else if (text.startsWith("true", index)) index += 4;
    else if (text.startsWith("false", index)) index += 5;
    else if (text.startsWith("null", index)) index += 4;
    else fail();
  }

  parseValue();
  skipWhitespace();
  if (index !== text.length) fail();
}
