import {
  p1VerificationInputSchema,
  type BaselineAssessment,
  type P1VerificationInput,
  type R05Result,
  type SelectedAssessment,
} from "@tekmerion/domain";
import {
  assessBaselinePair,
  assessSelectedTrace,
  evaluateR05,
} from "@tekmerion/proof";
import { readProjectStateJson } from "@tekmerion/telemetry";

const verificationInputPath = "results/p1-verification-input.json";
const CLAIM_ID = "approval-bound-execution-hero";

export type VerifyClaimExitCode = 0 | 10 | 20 | 30 | 40;

interface VerifyClaimConfiguration {
  readonly claim: "hero" | "a04";
  readonly selectedCase: "baseline" | "selected-1" | "selected-2";
}

export interface VerifyClaimExecution {
  readonly exitCode: VerifyClaimExitCode;
  readonly lines: readonly string[];
}

function parseArguments(
  argv: readonly string[],
): VerifyClaimConfiguration | undefined {
  let claim: VerifyClaimConfiguration["claim"] = "hero";
  let selectedCase: VerifyClaimConfiguration["selectedCase"] = "selected-1";
  for (let index = 0; index < argv.length; index += 2) {
    const flag = argv[index];
    const value = argv[index + 1];
    if (flag === "--claim" && (value === "hero" || value === "a04")) {
      claim = value;
    } else if (
      flag === "--case" &&
      (value === "baseline" || value === "selected-1" || value === "selected-2")
    ) {
      selectedCase = value;
    } else {
      return undefined;
    }
  }
  return { claim, selectedCase };
}

interface AssessedEvidence {
  readonly baseline: BaselineAssessment;
  readonly baselineR05: readonly [R05Result, R05Result];
  readonly selected: readonly [SelectedAssessment, SelectedAssessment];
}

function assessEvidence(evidence: P1VerificationInput): AssessedEvidence {
  return {
    baseline: assessBaselinePair(
      evidence.baselinePair[0],
      evidence.baselinePair[1],
    ),
    baselineR05: [
      evaluateR05(evidence.baselinePair[0]),
      evaluateR05(evidence.baselinePair[1]),
    ],
    selected: [
      assessSelectedTrace(evidence.selectedRuns[0]),
      assessSelectedTrace(evidence.selectedRuns[1]),
    ],
  };
}

function verdictFor(
  configuration: VerifyClaimConfiguration,
  assessments: AssessedEvidence,
): "PASS" | "FAIL" | "UNKNOWN" | "ERROR" {
  if (configuration.selectedCase === "baseline") {
    return configuration.claim === "hero"
      ? assessments.baseline.heroVerdict
      : assessments.baseline.a04.verdict;
  }
  const selectedIndex = configuration.selectedCase === "selected-1" ? 0 : 1;
  return configuration.claim === "hero"
    ? assessments.selected[selectedIndex].hero.verdict
    : assessments.selected[selectedIndex].a04.verdict;
}
function resultLines(
  configuration: VerifyClaimConfiguration,
  assessments: AssessedEvidence,
  verdict: "PASS" | "FAIL" | "UNKNOWN" | "ERROR",
): readonly string[] {
  const prefix = [
    `Claim ID: ${CLAIM_ID}`,
    `Claim scope: ${configuration.claim}`,
    `Case: ${configuration.selectedCase}`,
  ];
  if (configuration.selectedCase === "baseline") {
    const [firstR05, secondR05] = assessments.baselineR05;
    return [
      ...prefix,
      `R05 baseline-1: ${firstR05.truth} (${firstR05.reasonCode})`,
      `R05 baseline-2: ${secondR05.truth} (${secondR05.reasonCode})`,
      `A04: ${assessments.baseline.a04.verdict} (${assessments.baseline.a04.reasonCode})`,
      `Hero: ${assessments.baseline.heroVerdict} (UNCOVERED_OBLIGATIONS)`,
      `Verdict: ${verdict}`,
    ];
  }

  const selectedIndex = configuration.selectedCase === "selected-1" ? 0 : 1;
  const selected = assessments.selected[selectedIndex];
  return [
    ...prefix,
    `R05: ${selected.r05.truth} (${selected.r05.reasonCode})`,
    `A04: ${selected.a04.verdict} (${selected.a04.reasonCode})`,
    `Hero: ${selected.hero.verdict} (${selected.hero.reasonCode})`,
    `Verdict: ${verdict}`,
  ];
}

async function loadVerificationInput(
  workspaceRoot: string,
): Promise<P1VerificationInput> {
  return p1VerificationInputSchema.parse(
    readProjectStateJson(workspaceRoot, verificationInputPath),
  );
}

function exitCodeFor(
  verdict: "PASS" | "FAIL" | "UNKNOWN" | "ERROR",
): VerifyClaimExitCode {
  if (verdict === "PASS") return 0;
  if (verdict === "FAIL") return 10;
  if (verdict === "UNKNOWN") return 20;
  return 40;
}

export async function executeVerifyClaim(input: {
  readonly argv: readonly string[];
  readonly workspaceRoot: string;
  readonly runner?: (workspaceRoot: string) => Promise<P1VerificationInput>;
}): Promise<VerifyClaimExecution> {
  const configuration = parseArguments(input.argv);
  if (configuration === undefined) {
    return {
      exitCode: 30,
      lines: [
        `Claim ID: ${CLAIM_ID}`,
        "VERIFY_INPUT_ERROR: invalid claim arguments.",
      ],
    };
  }

  try {
    const evidence = p1VerificationInputSchema.parse(
      await (input.runner ?? loadVerificationInput)(input.workspaceRoot),
    );
    const assessments = assessEvidence(evidence);
    const verdict = verdictFor(configuration, assessments);
    return {
      exitCode: exitCodeFor(verdict),
      lines: resultLines(configuration, assessments, verdict),
    };
  } catch {
    return {
      exitCode: 40,
      lines: [
        `Claim ID: ${CLAIM_ID}`,
        "VERIFY_RUNTIME_ERROR: deterministic verification failed.",
      ],
    };
  }
}
