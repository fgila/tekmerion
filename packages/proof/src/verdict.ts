import {
  aggregateVerdictSchema,
  predicateTruthSchema,
  type AggregateVerdict,
  type PredicateTruth,
} from "@tekmerion/domain";

export function aggregateVerdict(
  input: readonly PredicateTruth[],
): AggregateVerdict {
  const results = predicateTruthSchema.array().parse(input);
  if (results.includes("ERROR")) return aggregateVerdictSchema.parse("ERROR");
  if (results.includes("FALSE")) return aggregateVerdictSchema.parse("FAIL");
  if (results.includes("UNKNOWN")) {
    return aggregateVerdictSchema.parse("UNKNOWN");
  }
  return aggregateVerdictSchema.parse("PASS");
}
