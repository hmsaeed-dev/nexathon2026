import type {
  ContentPost,
  Interaction,
  InteractionAction,
  UserProfile,
} from "../types/index.ts";

export const ACTION_SIGNAL_WEIGHTS: Record<InteractionAction, number> = {
  bookmark: 1.5,
  share: 1.4,
  like: 1.0,
  read: 0.7,
  dwell: 0.5,
  skip: -0.7,
  hide: -1.5,
};

export function getSignalWeight(
  action: InteractionAction,
  dwellSeconds = 0
): number {
  const base = ACTION_SIGNAL_WEIGHTS[action] ?? 0;
  if (action === "dwell" && dwellSeconds > 0) {
    return Number(Math.min(1.2, 0.2 + dwellSeconds / 60).toFixed(3));
  }
  return base;
}

/**
 * Computes time-decayed topic affinity weights from recent user interactions.
 * Positive values indicate emerging/reinforced interests; negative values indicate fatigue/skips.
 */
export function computeRecentTopicAffinities(
  _user: UserProfile,
  interactions: Interaction[],
  postsById: Map<string, ContentPost> = new Map(),
  referenceNowMs = Date.now()
): Record<string, number> {
  const rawSums: Record<string, number> = {};
  const halfLifeMs = 12 * 60 * 60 * 1000;

  for (const interaction of interactions) {
    const post = postsById.get(interaction.postId);
    if (!post) continue;

    const ageMs = Math.max(0, referenceNowMs - Date.parse(interaction.createdAt));
    const decay = Math.pow(0.5, ageMs / halfLifeMs);
    const weighted = interaction.signalWeight * decay;

    rawSums[post.primaryTopic] = (rawSums[post.primaryTopic] ?? 0) + weighted;

    // Smaller spillover to secondary tags
    for (const tag of post.tags) {
      rawSums[tag] = (rawSums[tag] ?? 0) + weighted * 0.25;
    }
  }

  const normalized: Record<string, number> = {};
  for (const [topic, sum] of Object.entries(rawSums)) {
    // Smooth saturation via tanh so repeated clicks don't blow up to infinity
    normalized[topic] = Number(Math.tanh(sum * 0.55).toFixed(3));
  }
  return normalized;
}

export function getHiddenPostIds(interactions: Interaction[]): Set<string> {
  const hidden = new Set<string>();
  for (const interaction of interactions) {
    if (interaction.actionType === "hide") {
      hidden.add(interaction.postId);
    }
  }
  return hidden;
}

export function getUserActionsByPost(
  interactions: Interaction[]
): Map<string, Set<InteractionAction>> {
  const map = new Map<string, Set<InteractionAction>>();
  for (const interaction of interactions) {
    const existing = map.get(interaction.postId) ?? new Set<InteractionAction>();
    existing.add(interaction.actionType);
    map.set(interaction.postId, existing);
  }
  return map;
}
