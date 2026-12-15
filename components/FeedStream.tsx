"use client";

import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import type { InteractionAction, RankedPost, TopicTrend } from "@/types";
import { ALL_TOPICS, getTopicVisual } from "@/lib/topic-theme";
import { PlateCard } from "./PlateCard";
import type { FeedViewMode } from "./TopTokenBar";

interface FeedStreamProps {
  posts: RankedPost[];
  actionsByPost: Map<string, Set<InteractionAction>>;
  trends: TopicTrend[];
  adaptationSummary: string;
  isGeminiSummary: boolean;
  viewMode: FeedViewMode;
  onChangeView: (mode: FeedViewMode) => void;
  onInteract: (
    postId: string,
    action: InteractionAction,
    options?: { toggle?: boolean }
  ) => void;
  onResetUser: () => void;
}

export function FeedStream({
  posts,
  actionsByPost,
  trends,
  adaptationSummary,
  isGeminiSummary,
  viewMode,
  onChangeView,
  onInteract,
  onResetUser,
}: FeedStreamProps) {
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const spikingSet = new Set(
    trends.filter((t) => t.isSpiking).map((t) => t.topic)
  );

  // Order posts by active view mode
  const modePosts = (() => {
    if (viewMode === "popularity") {
      return [...posts].sort((a, b) => b.popularityScore - a.popularityScore);
    }
    if (viewMode === "saved") {
      return posts.filter((post) => {
        const acts = actionsByPost.get(post.id);
        return Boolean(acts?.has("bookmark") || acts?.has("like"));
      });
    }
    return posts;
  })();

  const visiblePosts =
    topicFilter === "all"
      ? modePosts
      : modePosts.filter((p) => p.primaryTopic === topicFilter);

  return (
    <section
      aria-label="Personalized Editorial Feed"
      className="min-w-0 bg-[#EEF3EF] px-3.5 py-3.5 sm:px-8 sm:py-6 lg:px-10"
    >
      <div className="mx-auto w-full min-w-0 max-w-[660px] space-y-3.5 sm:space-y-6">
        {/* Adaptation Brief Strip */}
        <div className="border border-[#C9C7C4] bg-[#FFFFFF] px-3.5 py-2.5 sm:px-4 sm:py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9C7C4] pb-1.5 sm:pb-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#16181A] sm:text-[11px]">
              <Sparkles className="size-3.5 text-[#16181A]" aria-hidden="true" />
              {viewMode === "popularity"
                ? "Popularity Baseline Comparison"
                : isGeminiSummary
                ? "Gemini Adaptation Brief"
                : "Deterministic Adaptation Brief"}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A4D52] tabular-nums">
              {visiblePosts.length} OF {posts.length} PLATES
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#27272A] sm:mt-2.5 sm:text-sm">
            {viewMode === "popularity"
              ? "Showing unpersonalized global popularity order (Pop #1 first). Switch back to For You to inspect how explicit weights, activity decay, and diversity rerank this stream."
              : adaptationSummary}
          </p>
        </div>

        {/* Topic Filter Strip */}
        <div
          role="group"
          aria-label="Filter feed by topic"
          className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible"
        >
          <button
            type="button"
            onClick={() => setTopicFilter("all")}
            aria-pressed={topicFilter === "all"}
            className={`shrink-0 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
              topicFilter === "all"
                ? "border-[#16181A] bg-[#16181A] text-[#FFFFFF]"
                : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
            }`}
          >
            All Topics
          </button>
          {ALL_TOPICS.map((topic) => {
            const visual = getTopicVisual(topic);
            const active = topicFilter === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setTopicFilter(active ? "all" : topic)}
                aria-pressed={active}
                className={`shrink-0 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
                  active
                    ? "border-[#16181A] bg-[#16181A] text-[#FFFFFF]"
                    : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
                }`}
              >
                {visual.label}
              </button>
            );
          })}
        </div>

        {/* Feed Stream or Recovery Empty States */}
        {posts.length === 0 ? (
          <div className="border border-[#C9C7C4] bg-[#FFFFFF] p-8 text-center">
            <h2 className="text-base font-semibold text-[#16181A]">
              Every plate in this feed was hidden
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4A4D52]">
              Reset this persona&apos;s signals to restore the 44-article Microsoft MIND catalog and start a fresh ranking pass.
            </p>
            <button
              type="button"
              onClick={onResetUser}
              className="mt-5 inline-flex items-center gap-2 border border-[#16181A] bg-[#16181A] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#2C2F33]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset User Signals
            </button>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="border border-[#C9C7C4] bg-[#FFFFFF] p-8 text-center">
            <h2 className="text-base font-semibold text-[#16181A]">
              {viewMode === "saved"
                ? "No liked or saved plates yet"
                : "No plates match this topic filter"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4A4D52]">
              {viewMode === "saved"
                ? "Double-click any story plate or tap Like / Save in the For You feed to collect items here."
                : "Clear the active topic filter to inspect the full ranked stream."}
            </p>
            <button
              type="button"
              onClick={() => {
                setTopicFilter("all");
                if (viewMode === "saved") onChangeView("for-you");
              }}
              className="mt-5 inline-flex items-center gap-2 border border-[#16181A] bg-[#16181A] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#2C2F33]"
            >
              {viewMode === "saved" ? "Return to For You Feed" : "Show All Topics"}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {visiblePosts.map((post, index) => (
              <PlateCard
                key={post.id}
                post={post}
                displayRank={
                  viewMode === "popularity"
                    ? post.popularityRank ?? index + 1
                    : post.rank
                }
                activeActions={actionsByPost.get(post.id) ?? new Set()}
                isTrendingTopic={spikingSet.has(post.primaryTopic)}
                isPopularityMode={viewMode === "popularity"}
                onInteract={onInteract}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
