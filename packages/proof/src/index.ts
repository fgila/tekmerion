export { assessBaselinePair } from "./baseline.ts";
export {
  assessAlreadyTestableControl,
  assessP2BaselinePair,
} from "./baseline-sufficiency.ts";
export {
  R05_COVERAGE_ANNOTATION,
  assessSelectedTrace,
  evaluateR05,
} from "./r05.ts";
export type { R05RuntimeIntegrity } from "./r05.ts";
export {
  comparePrimaryCost,
  compareTieBreakKey,
  evaluateClaimSurface,
  exactSelect,
} from "./selector.ts";
export type {
  ClaimSurfaceEvaluationInput,
  ExactOracleInput,
  ExactOracleResult,
  OraclePredicate,
  OracleProbe,
  OracleSynthesisExample,
} from "./selector.ts";
export { createToyOracleInput } from "./toy-universe.ts";
export { aggregateVerdict } from "./verdict.ts";
