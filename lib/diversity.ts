import type { RankedPost } from "../types/index.ts";

/**
 * Applies greedy MMR-style topic and creator diversity reranking so top slots
 * never collapse into a single-topic filter bubble.
 */
export function applyDiversityReranking(
  candidates: RankedPost[],
  explorationRate = 0.15
): RankedPost[] {
  const remaining = [...candidates].sort(
    (a, b) => b.score.finalScore - a.score.finalScore
  );
  const selected: RankedPost[] = [];
  const topicCounts: Record<string, number> = {};
  const creatorCounts: Record<string, number> = {};

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestAdjusted = -Infinity;
    let bestPenalty = 0;

    const prev1 = selected[selected.length - 1];
    const prev2 = selected[selected.length - 2];

    for (let i = 0; i < remaining.length; i++) {
      const item = remaining[i];
      let penalty = 0;

      // Strong consecutive topic streak guard (never 3 in a row without major penalty)
      if (
        prev1?.primaryTopic === item.primaryTopic &&
        prev2?.primaryTopic === item.primaryTopic
      ) {
        penalty += 0.28;
      } else if (prev1?.primaryTopic === item.primaryTopic) {
        penalty += 0.12;
      }

      // Soft global topic saturation penalty scaled gently by exploration
      const seenTopicCount = topicCounts[item.primaryTopic] ?? 0;
      if (seenTopicCount > 0) {
        penalty += Math.min(0.18, seenTopicCount * (0.04 + explorationRate * 0.08));
      }

      // Creator diversity penalty to prevent one desk/creator dominating
      if (prev1?.creatorId === item.creatorId) {
        penalty += 0.08;
      }
      const seenCreatorCount = creatorCounts[item.creatorId] ?? 0;
      if (seenCreatorCount >= 2) {
        penalty += 0.05 * (seenCreatorCount - 1);
      }

      const adjusted = item.score.finalScore - penalty;
      if (adjusted > bestAdjusted) {
        bestAdjusted = adjusted;
        bestIdx = i;
        bestPenalty = penalty;
      }
    }

    const [chosen] = remaining.splice(bestIdx, 1);
    const roundedPenalty = Number(bestPenalty.toFixed(3));
    const finalScore = Number((chosen.score.finalScore - roundedPenalty).toFixed(3));
    const reasons = [...chosen.score.reasons];

    if (roundedPenalty >= 0.08) {
      reasons.push(
        `Diversity adjustment (-${roundedPenalty.toFixed(2)}): balanced topic & creator flow`
      );
    }

    selected.push({
      ...chosen,
      rank: selected.length + 1,
      score: {
        ...chosen.score,
        diversityPenalty: roundedPenalty,
        finalScore,
        reasons: reasons.slice(0, 4),
      },
    });

    topicCounts[chosen.primaryTopic] = (topicCounts[chosen.primaryTopic] ?? 0) + 1;
    creatorCounts[chosen.creatorId] = (creatorCounts[chosen.creatorId] ?? 0) + 1;
  }

  return selected;
}
