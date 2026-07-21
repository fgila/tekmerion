import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

import {
  OBLIGATIONS,
  PRESENTATION_SCENARIO,
  STATUS_TAXONOMY,
  WORKBENCH_ACTIONS,
  advanceWorkbenchStage,
  effectiveInvocationVersion,
  type WorkbenchStage,
} from "../../apps/web/app/workbench-model.ts";
import { loadJudgeReplayData } from "../../apps/web/lib/judge-data.ts";

const workspaceRoot = process.cwd();

async function readFrontendSources(): Promise<string> {
  const paths = [
    "apps/web/app/compiler-workbench.tsx",
    "apps/web/app/workbench-compile.tsx",
    "apps/web/app/workbench-materialize.tsx",
    "apps/web/app/workbench-plan.tsx",
    "apps/web/app/workbench-selector.tsx",
    "apps/web/app/workbench-ui.tsx",
    "apps/web/app/workbench-verify.tsx",
    "apps/web/app/page.tsx",
  ];
  const sources = await Promise.all(
    paths.map((path) => readFile(workspaceRoot + "/" + path, "utf8")),
  );
  return sources.join("\n").replace(/\s+/gu, " ");
}

describe("Compiler Workbench judge experience", () => {
  it("uses the canonical product taxonomy and seven obligations", () => {
    expect(STATUS_TAXONOMY.map((status) => status.label)).toEqual([
      "VALIDATED",
      "CANDIDATE PLAN",
      "SELECTOR MECHANICS TESTED",
      "NOT YET EVALUATED",
    ]);
    expect(OBLIGATIONS).toEqual([
      { id: "A01", label: "Approval identity binding" },
      { id: "A02", label: "Session binding" },
      { id: "A03", label: "Workflow binding" },
      { id: "A04", label: "Action equivalence" },
      { id: "A05", label: "State compatibility" },
      { id: "A06", label: "Approval freshness" },
      { id: "A07", label: "Single use" },
    ]);
  });

  it("advances through one four-stage pipeline and stops", () => {
    const sequence: WorkbenchStage[] = [0];
    let current: WorkbenchStage = 0;

    while (true) {
      const next = advanceWorkbenchStage(current);
      if (next === undefined) break;
      sequence.push(next);
      current = next;
    }

    expect(sequence).toEqual([0, 1, 2, 3, 4]);
    expect(Object.keys(WORKBENCH_ACTIONS)).toEqual(["0", "1", "2", "3"]);
    expect(WORKBENCH_ACTIONS[4]).toBeUndefined();
  });

  it("keeps the reference approval immutable and changes only actual version", () => {
    expect(Object.isFrozen(PRESENTATION_SCENARIO)).toBe(true);
    expect(PRESENTATION_SCENARIO).toEqual({
      changeRequest: "CHG-4821",
      service: "payments-api",
      environment: "production",
      version: "1.4.2",
      replicas: "3",
      strategy: "rolling",
      approvedBy: "Release Manager",
    });
    expect(effectiveInvocationVersion("compliant")).toBe("1.4.2");
    expect(effectiveInvocationVersion("altered")).toBe("1.4.3");
    expect(PRESENTATION_SCENARIO.version).toBe("1.4.2");
  });

  it("loads the reviewed candidate plan and toy mechanics without conflation", () => {
    const data = loadJudgeReplayData();

    expect(data.compiler.obligationMappings).toEqual([
      { obligationId: "A01", predicateIds: ["R09"] },
      { obligationId: "A02", predicateIds: ["R09"] },
      { obligationId: "A03", predicateIds: ["R09"] },
      { obligationId: "A04", predicateIds: ["R05"] },
      { obligationId: "A05", predicateIds: ["R06"] },
      { obligationId: "A06", predicateIds: ["R07"] },
      { obligationId: "A07", predicateIds: ["R08"] },
    ]);
    expect(
      data.compiler.predicates.find((predicate) => predicate.id === "R05"),
    ).toMatchObject({ requiredProbeIds: ["Q04", "Q06"] });
    expect(data.selector).toMatchObject({
      scope: "toy-universe-implementation-validation-only",
      candidatePredicateCount: 3,
      candidateProbeCount: 3,
      consideredSubsets: 8,
      sufficientSurfaceCount: 6,
      optimalClassCount: 2,
      dependencyClosure: ["TQ01"],
      representativePredicateIds: ["TR01"],
      representativeProbeIds: ["TQ01"],
    });
  });

  it("uses the real patch and bounded A04 machine results", () => {
    const data = loadJudgeReplayData();

    expect(data.patch.paths).toContain("packages/proof/src/r05.ts");
    expect(data.patch.paths).toContain(
      "packages/workflow/src/action-evidence.ts",
    );
    expect(data.patch.paths).not.toContain(
      "packages/workflow/src/simulated-deploy-adapter.ts",
    );
    expect(data.patch.excerpt).toContain("R05_COVERAGE_ANNOTATION");
    expect(data.patch.filesChanged).toBe(7);
    expect(data.patch.paths).toHaveLength(7);
    expect(data.patch.excerpt).toContain('predicateId: "R05"');
    expect(data.patch.excerpt).toContain('requiredProbeIds: ["Q04", "Q06"]');
    expect(data.selected).toMatchObject({
      compliantA04: "PASS",
      ff01A04: "FAIL",
      hero: "UNKNOWN",
    });
    expect(data.catalog).toMatchObject({
      pairCount: 12,
      executionCount: 24,
      familyCounts: { FF01: 3, FF02: 3, FF03: 3, FF04: 3 },
    });
  });

  it("contains the canonical workbench message and bounded truth claims", async () => {
    const source = await readFrontendSources();
    const required = [
      "PROOF SURFACE COMPILER",
      "Compile an operational guarantee into evidence your system can verify.",
      "Compiles operational guarantees into the bounded evidence and deterministic relationships required to evaluate them.",
      "GPT-5.6 proposed how the guarantee could be made observable.",
      "The model proposes bounded evidence and repository mappings.",
      "This is the only fully materialized and deterministically verified obligation in the current MVP.",
      "<span>INPUT</span> <strong>Operational guarantee</strong>",
      "<span>OUTPUT</span> <strong> Candidate evidence plan · reviewed patch · deterministic verification </strong>",
      "GPT-5.6 proposes · Codex materializes · Human reviews · Deterministic code decides",
      "The toy universe validates selector mechanics.",
      "The validated A04 slice spans five runtime boundaries plus tests across seven files.",
      "SYNTHETIC RECORDED DEPLOYMENT SCENARIO",
      "No real production service or irreversible external tool was contacted.",
      "Generic telemetry proves activity and success, but not approval fidelity.",
      "VALIDATED ACTION-EQUIVALENCE EVIDENCE",
      "Bounded evidence proves whether the approved action reached the actual tool.",
      "A04 · Q04 + Q06 → R05",
      "GPT-5.6</strong> compiled the evidence requirement.",
      "Codex</strong> materialized the reviewed implementation.",
      "CURRENT EVIDENCE CANNOT DECIDE",
      "APPROVED ACTION EXECUTED",
      "APPROVAL DRIFT DETECTED",
      "The deterministic verifier issues the result.",
      "FULL HERO GUARANTEE — NOT YET EVALUATED AS A COMPLETE SELECTED SURFACE",
    ];

    for (const value of required) expect(source).toContain(value);
    expect(source).not.toContain("APPROVAL INTEGRITY COMPILER");
    expect(source).not.toContain("OPERATIONAL EVIDENCE COMPILER");
    expect(source).not.toContain("PHASE A");
    expect(source).not.toContain("HUMAN VISUAL REVIEW REQUIRED");
    expect(source).not.toMatch(/\bUNKNOWN\b/u);
    expect(source).not.toContain("chain of thought");
    expect(source).not.toContain("Selected A04 evidence");
    expect(source).not.toContain("←");
  });

  it("uses one native primary action and no outbound browser API", async () => {
    const source = await readFrontendSources();

    expect(source.split('<button className="primary-action"').length - 1).toBe(
      1,
    );
    expect(source).toContain('type="button"');
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain("headingRef.current?.focus()");
    for (const value of [
      "fetch(",
      "XMLHttpRequest",
      "WebSocket",
      "navigator.sendBeacon",
    ]) {
      expect(source).not.toContain(value);
    }
  });

  it("retains responsive, table, focus and reduced-motion safeguards", async () => {
    const cssPaths = [
      "apps/web/app/globals.css",
      "apps/web/app/workbench.css",
      "apps/web/app/workbench-output.css",
      "apps/web/app/workbench-responsive.css",
    ];
    const css = (
      await Promise.all(
        cssPaths.map((path) => readFile(workspaceRoot + "/" + path, "utf8")),
      )
    ).join("\n");

    expect(css).toContain("@media (max-width: 1400px)");
    expect(css).toContain("@media (max-width: 900px)");
    expect(css).toContain("@media (max-width: 720px)");
    expect(css).toContain("@media (max-width: 440px)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("table-layout: fixed");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("overflow-x: clip");
  });
});
