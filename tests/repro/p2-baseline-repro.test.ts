import {
  runP2BaselineCatalog,
  semanticP2CatalogJson,
} from "../../scripts/p2-lib.ts";

describe("P2 full-catalog reset and replay", () => {
  test("produces byte-identical semantic summaries across twenty fresh sessions", async () => {
    const summaries: string[] = [];
    const allContextIds = new Set<string>();
    for (let cycle = 0; cycle < 20; cycle += 1) {
      const result = await runP2BaselineCatalog({
        workspaceRoot: process.cwd(),
        sessionMasterKey: Uint8Array.from(
          { length: 32 },
          (_, index) => (cycle + index + 1) & 0xff,
        ),
      });
      summaries.push(semanticP2CatalogJson(result));
      for (const contextId of result.ephemeralContextIds) {
        expect(allContextIds.has(contextId)).toBe(false);
        allContextIds.add(contextId);
        expect(summaries.at(-1)).not.toContain(contextId);
      }
    }
    expect(new Set(summaries).size).toBe(1);
    expect(allContextIds.size).toBe(20 * 24);
  }, 60_000);
});
