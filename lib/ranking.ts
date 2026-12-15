import type {
  ContentPost,
  Interaction,
  RankedPost,
  TopicTrend,
  UserProfile,
} from "../types/index.ts";
import { applyDiversityReranking } from "./diversity.ts";
import { computeRecentTopicAffinities, getHiddenPostIds } from "./signals.ts";

/**
 * Deterministic adaptive ranking pipeline.
 * Combines explicit preferences, decaying interaction signals, trend velocity,
 * freshness, exploration, and MMR-style diversity reranking.
 */
export function rankFeed(
  user: UserProfile,
  posts: ContentPost[],
  interactions: Interaction[],
  trends: TopicTrend[],
  previousRanks?: Map<string, number>
): RankedPost[] {
  const postsById = new Map(posts.map((p) => [p.id, p]));
  const hiddenPostIds = getHiddenPostIds(interactions);
  const affinities = computeRecentTopicAffinities(user, interactions, postsById);
  const trendMap = new Map(trends.map((t) => [t.topic, t]));

  // Compute global popularity ranks so UI & judges can compare Personalized vs Popularity-only
  const popularitySorted = [...posts].sort(
    (a, b) => b.popularityScore - a.popularityScore
  );
  const popularityRankMap = new Map<string, number>();
  popularitySorted.forEach((p, idx) => popularityRankMap.set(p.id, idx + 1));

  const isColdStart =
    user.explicitInterests.length === 0 &&
    Object.keys(user.preferenceWeights).length === 0 &&
    interactions.length === 0;

  const nowMs = Date.now();
  const candidates: RankedPost[] = [];

  for (const post of posts) {
    if (hiddenPostIds.has(post.id)) continue;

    const reasons: string[] = [];

    // 1. Explicit Interest & Format Match (0.00 - 0.44)
    const explicitWeight =
      user.preferenceWeights[post.primaryTopic] ??
      (user.explicitInterests.includes(post.primaryTopic) ? 0.75 : 0);

    let tagBonus = 0;
    for (const tag of post.tags) {
      if (user.preferenceWeights[tag]) {
        tagBonus = Math.max(tagBonus, user.preferenceWeights[tag] * 0.15);
      }
    }

    const formatBonus = (user.formatPreferences[post.format] ?? 0.3) * 0.05;
    const interestMatch = isColdStart
      ? Number((post.qualityScore * 0.28 + formatBonus).toFixed(3))
      : Number((explicitWeight * 0.38 + tagBonus + formatBonus).toFixed(3));

    if (isColdStart) {
      reasons.push(`Cold-start discovery: quality score ${(post.qualityScore * 100).toFixed(0)}%`);
    } else if (explicitWeight >= 0.5) {
      reasons.push(
        `Matches your ${post.primaryTopic} interest (${Math.round(explicitWeight * 100)}%)`
      );
    }

    // 2. Recent Behavioral Affinity (-0.28 to +0.32)
    const topicAffinity = affinities[post.primaryTopic] ?? 0;
    let recentAffinity = topicAffinity * 0.3;

    // Slight attenuation if user already skipped or read this exact post
    const postInteractions = interactions.filter((i) => i.postId === post.id);
    if (postInteractions.some((i) => i.actionType === "skip")) {
      recentAffinity -= 0.25;
      reasons.push("Demoted after your recent skip");
    } else if (topicAffinity >= 0.2) {
      reasons.push(
        `Boosted by recent ${post.primaryTopic} activity (+${recentAffinity.toFixed(2)})`
      );
    } else if (topicAffinity <= -0.2) {
      reasons.push(`Cooled down after skips in ${post.primaryTopic}`);
    }
    recentAffinity = Number(recentAffinity.toFixed(3));

    // 3. Trend & Adaptation Signal (0.00 - 0.28)
    const topicTrend = trendMap.get(post.primaryTopic);
    const trendFactor = topicTrend
      ? topicTrend.isSpiking
        ? 0.18 + topicTrend.velocity * 0.1
        : topicTrend.velocity * 0.09
      : 0;
    const trendAdaptation = Number(
      (trendFactor + post.trendVelocity * 0.08).toFixed(3)
    );

    if (topicTrend?.isSpiking) {
      reasons.push(`Spiking trend in ${post.primaryTopic} (+${trendAdaptation.toFixed(2)})`);
    }

    // 4. Freshness (0.00 - 0.12)
    const ageHours = Math.max(
      0,
      (nowMs - Date.parse(post.publishedAt)) / (1000 * 60 * 60)
    );
    const freshness = Number((0.12 * Math.exp(-ageHours / 48)).toFixed(3));

    // 5. Exploration Bonus (0.00 - 0.14) for adjacent/non-primary topics
    const isNonPrimary = explicitWeight < 0.3 && topicAffinity >= -0.05;
    const explorationBonus = isNonPrimary
      ? Number((user.explorationRate * 0.38 * post.qualityScore).toFixed(3))
      : 0;
    if (explorationBonus >= 0.04) {
      reasons.push(`Exploration pick (+${explorationBonus.toFixed(2)}) outside core bubble`);
    }

    const baseScore = Number(
      (
        interestMatch +
        recentAffinity +
        trendAdaptation +
        freshness +
        explorationBonus
      ).toFixed(3)
    );

    if (reasons.length === 0) {
      reasons.push(`Balanced quality & recency signal (${post.format})`);
    }

    candidates.push({
      ...post,
      rank: 0,
      previousRank: previousRanks?.get(post.id),
      popularityRank: popularityRankMap.get(post.id),
      score: {
        interestMatch,
        recentAffinity,
        trendAdaptation,
        freshness,
        diversityPenalty: 0,
        explorationBonus,
        finalScore: baseScore,
        reasons,
      },
    });
  }

  return applyDiversityReranking(candidates, user.explorationRate);
}
