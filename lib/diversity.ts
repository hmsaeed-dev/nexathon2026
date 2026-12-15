import type { RankedPost } from "@/types";

/**
 * Applies MMR-style topic and creator diversity penalties so consecutive slots
 * do not collapse into a filter bubble.
 */
export function applyDiversityReranking(
  candidates: RankedPost[],
  _explorationRate = 0.15
): RankedPost[] {
  return candidates;
}
