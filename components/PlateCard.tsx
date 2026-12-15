"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  EyeOff,
  FastForward,
  Flame,
  Heart,
} from "lucide-react";
import type { InteractionAction, RankedPost } from "@/types";
import { formatRelativeHours, getTopicVisual } from "@/lib/topic-theme";
import { ScoreXRay } from "./ScoreXRay";

interface PlateCardProps {
  post: RankedPost;
  displayRank: number;
  activeActions: Set<InteractionAction>;
  isTrendingTopic: boolean;
  isPopularityMode: boolean;
  onInteract: (
    postId: string,
    action: InteractionAction,
    options?: { toggle?: boolean }
  ) => void;
}

export function PlateCard({
  post,
  displayRank,
  activeActions,
  isTrendingTopic,
  isPopularityMode,
  onInteract,
}: PlateCardProps) {
  const [heartPulse, setHeartPulse] = useState(false);
  const visual = getTopicVisual(post.primaryTopic);
  const rankDelta =
    !isPopularityMode && post.previousRank !== undefined
      ? post.previousRank - post.rank
      : 0;

  const isLiked = activeActions.has("like");
  const isBookmarked = activeActions.has("bookmark");
  const isRead = activeActions.has("read");
  const isSkipped = activeActions.has("skip");

  const initials = post.creatorName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const sealTextId = `seal-path-${post.id}`;
  const showLetterpressSeal = displayRank <= 3 || isTrendingTopic;

  function handleDoubleLike() {
    setHeartPulse(true);
    setTimeout(() => setHeartPulse(false), 550);
    if (!isLiked) {
      onInteract(post.id, "like");
    }
  }

  return (
    <article className="relative border border-[#C9C7C4] bg-[#FFFFFF]">
      {/* Registration Crosshair Ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1.5 font-mono text-[10px] leading-none text-[#8C8A87]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 right-1.5 font-mono text-[10px] leading-none text-[#8C8A87]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-1.5 font-mono text-[10px] leading-none text-[#8C8A87]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 bottom-1 font-mono text-[10px] leading-none text-[#8C8A87]"
      >
        +
      </span>

      {/* Letterpressed Periwinkle Attribution Seal on Lead & Spiking Plates */}
      {showLetterpressSeal && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 -right-3 z-10 hidden size-16 sm:block"
        >
          <svg viewBox="0 0 100 100" className="seal-orbit size-full">
            <defs>
              <path
                id={sealTextId}
                d="M 50, 50 m -32, 0 a 32,32 0 1,1 64,0 a 32,32 0 1,1 -64,0"
              />
            </defs>
            <circle cx="50" cy="50" r="46" fill="#DCDDF3" stroke="#C9C7C4" strokeWidth="1" />
            <text
              fill="#16181A"
              fontSize="7.6"
              fontFamily="var(--font-mono)"
              letterSpacing="1.8"
            >
              <textPath href={`#${sealTextId}`}>
                {isPopularityMode
                  ? `POPULARITY #${String(displayRank).padStart(2, "0")} · BASELINE ·`
                  : `RANK #${String(displayRank).padStart(2, "0")} · FOR YOU ·`}
              </textPath>
            </text>
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-[#16181A] tabular-nums">
            #{displayRank}
          </span>
        </div>
      )}

      {/* Instagram-Style Post Header */}
      <header className="flex items-start justify-between gap-2.5 border-b border-[#C9C7C4] px-4 py-3 sm:items-center sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#16181A] bg-[#F5F4F6] font-mono text-xs font-bold text-[#16181A]"
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-[#16181A]">
                {post.creatorName}
              </span>
              <span className="font-mono text-[11px] text-[#4A4D52]">
                · {formatRelativeHours(post.publishedAt)}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                className={`border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${visual.badgeClass}`}
              >
                {visual.label}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
                {post.format}
              </span>
              {isTrendingTopic && (
                <span className="inline-flex items-center gap-1 border border-[#B91C1C]/40 bg-[#FEE2E2]/80 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#7F1D1D]">
                  <Flame className="size-2.5" aria-hidden="true" />
                  Spiking
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Deterministic Rank & Popularity Comparison Strip */}
        <div className="flex shrink-0 items-center gap-1.5 pr-0 sm:pr-10">
          {rankDelta !== 0 && (
            <span
              className={`inline-flex items-center gap-0.5 border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                rankDelta > 0
                  ? "border-[#047857]/40 bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#B91C1C]/40 bg-[#FEF2F2] text-[#991B1B]"
              }`}
              title={`Moved ${rankDelta > 0 ? "up" : "down"} ${Math.abs(rankDelta)} spots on last signal`}
            >
              {rankDelta > 0 ? (
                <ArrowUpRight className="size-3" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="size-3" aria-hidden="true" />
              )}
              {Math.abs(rankDelta)}
            </span>
          )}

          <span className="border border-[#16181A] bg-[#16181A] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FFFFFF] tabular-nums">
            #{displayRank}
          </span>

          {post.popularityRank !== undefined && (
            <span
              className="border border-[#C9C7C4] bg-[#F5F4F6] px-2 py-0.5 font-mono text-[11px] text-[#4A4D52] tabular-nums"
              title="Where this article ranks in a naive popularity-only feed"
            >
              Pop #{post.popularityRank}
            </span>
          )}
        </div>
      </header>

      {/* Instagram Editorial Media Plate (Double-Click to Like) */}
      <div
        onDoubleClick={handleDoubleLike}
        className={`relative border-b border-[#C9C7C4] ${visual.plateWash} px-6 py-6 select-text`}
      >
        {heartPulse && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#FFFFFF]/40"
          >
            <div className="flex size-16 items-center justify-center rounded-full border border-[#16181A] bg-[#FFFFFF]">
              <Heart className="size-7 fill-[#B91C1C] text-[#B91C1C]" />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 border-b border-[#C9C7C4]/80 pb-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4A4D52]">
          <span className="whitespace-nowrap">ID {post.id}</span>
          <span className="whitespace-nowrap tabular-nums">
            POP {Math.round(post.popularityScore * 100)}% · QUAL{" "}
            {Math.round(post.qualityScore * 100)}%
          </span>
        </div>

        <h3 className="mt-4 text-xl font-medium leading-[1.22] tracking-[-0.02em] text-[#16181A] sm:text-[22px]">
          {post.title}
        </h3>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="border border-[#C9C7C4] bg-[#FFFFFF]/80 px-2 py-0.5 font-mono text-[10px] text-[#4A4D52]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Instagram Action Row & Caption */}
      <div className="px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onInteract(post.id, "like", { toggle: true })}
              aria-pressed={isLiked}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
                isLiked
                  ? "border-[#B91C1C] bg-[#FEE2E2] font-semibold text-[#7F1D1D]"
                  : "border-[#C9C7C4] bg-[#FFFFFF] text-[#16181A] hover:border-[#16181A] hover:bg-[#F5F4F6]"
              }`}
            >
              <Heart
                className={`size-3.5 ${isLiked ? "fill-[#B91C1C] text-[#B91C1C]" : ""}`}
                aria-hidden="true"
              />
              Like
            </button>

            <button
              type="button"
              onClick={() => onInteract(post.id, "read")}
              aria-pressed={isRead}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
                isRead
                  ? "border-[#047857] bg-[#ECFDF5] font-semibold text-[#065F46]"
                  : "border-[#C9C7C4] bg-[#FFFFFF] text-[#16181A] hover:border-[#16181A] hover:bg-[#F5F4F6]"
              }`}
            >
              <BookOpen className="size-3.5" aria-hidden="true" />
              Read
            </button>

            <button
              type="button"
              onClick={() => onInteract(post.id, "skip")}
              aria-pressed={isSkipped}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
                isSkipped
                  ? "border-[#B45309] bg-[#FEF3C7] font-semibold text-[#78350F]"
                  : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
              }`}
            >
              <FastForward className="size-3.5" aria-hidden="true" />
              Skip
            </button>

            <button
              type="button"
              onClick={() => onInteract(post.id, "hide")}
              className="inline-flex items-center gap-1.5 border border-[#C9C7C4] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#4A4D52] transition-colors hover:border-[#B91C1C] hover:bg-[#FEF2F2] hover:text-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A]"
              title="Hide post from feed and penalize matching topic"
            >
              <EyeOff className="size-3.5" aria-hidden="true" />
              Hide
            </button>
          </div>

          <button
            type="button"
            onClick={() => onInteract(post.id, "bookmark", { toggle: true })}
            aria-pressed={isBookmarked}
            aria-label="Save post"
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
              isBookmarked
                ? "border-[#16181A] bg-[#16181A] font-semibold text-[#FFFFFF]"
                : "border-[#C9C7C4] bg-[#FFFFFF] text-[#16181A] hover:border-[#16181A] hover:bg-[#F5F4F6]"
            }`}
          >
            <Bookmark
              className={`size-3.5 ${isBookmarked ? "fill-[#FFFFFF]" : ""}`}
              aria-hidden="true"
            />
            {isBookmarked ? "Saved" : "Save"}
          </button>
        </div>

        {/* Instagram Caption */}
        <p className="mt-3.5 max-w-[68ch] text-[15px] leading-relaxed text-[#27272A]">
          <span className="mr-2 font-semibold text-[#16181A]">
            {post.creatorName}
          </span>
          {post.summary}
        </p>

        {/* Glass-Box Deterministic Score X-Ray */}
        <ScoreXRay score={post.score} />
      </div>
    </article>
  );
}
