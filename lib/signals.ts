import type { Interaction, InteractionAction, UserProfile } from "../types/index.ts";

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
    return Math.min(1.2, 0.2 + dwellSeconds / 60);
  }
  return base;
}

/**
 * Computes decaying topic affinity weights from recent user interactions.
 * Implementation stub — to be expanded in the ranking engine milestone.
 */
export function computeRecentTopicAffinities(
  _user: UserProfile,
  _interactions: Interaction[]
): Record<string, number> {
  return {};
}
