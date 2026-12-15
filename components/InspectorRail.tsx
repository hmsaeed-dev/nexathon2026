"use client";

import type { CSSProperties } from "react";
import { Activity, ChevronDown, Flame, RotateCcw, Sliders, Terminal } from "lucide-react";
import type {
  ContentPost,
  Interaction,
  TopicTrend,
  UserProfile,
} from "@/types";
import { ALL_TOPICS, getTopicVisual } from "@/lib/topic-theme";

interface InspectorRailProps {
  user: UserProfile;
  trends: TopicTrend[];
  affinities: Record<string, number>;
  recentInteractions: Interaction[];
  postsById: Map<string, ContentPost>;
  onUpdateWeight: (topic: string, weight: number) => void;
  onUpdateExploration: (rate: number) => void;
  onToggleTrendSpike: (topic: string) => void;
  onResetUser: () => void;
}

export function InspectorRail({
  user,
  trends,
  affinities,
  recentInteractions,
  postsById,
  onUpdateWeight,
  onUpdateExploration,
  onToggleTrendSpike,
  onResetUser,
}: InspectorRailProps) {
  const trendMap = new Map(trends.map((t) => [t.topic, t]));
  const explorePct = Math.round(user.explorationRate * 100);

  return (
    <aside
      aria-label="Algorithm Signal Controls"
      className="scroll-panel border-t border-[#C9C7C4] bg-[#FAF6F5] p-5 lg:sticky lg:top-[73px] lg:max-h-[calc(100dvh-73px)] lg:overflow-y-auto lg:border-t-0 lg:border-l lg:p-6"
    >
      <div className="space-y-6">
        {/* Exploration & Diversity Control */}
        <section className="border border-[#C9C7C4] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-2.5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16181A]">
              Exploration &amp; Diversity
            </h2>
            <span className="bg-[#DCDDF3] px-2 py-0.5 font-mono text-[11px] font-bold text-[#16181A] tabular-nums">
              {explorePct}%
            </span>
          </div>

          <div className="mt-3">
            <label
              htmlFor="exploration-slider"
              className="block text-xs text-[#4A4D52]"
            >
              Balances core matches with adjacent topic discovery and streak limits.
            </label>
            <input
              id="exploration-slider"
              type="range"
              min={0}
              max={50}
              step={5}
              value={explorePct}
              aria-valuetext={`${explorePct}% exploration rate`}
              onChange={(e) => onUpdateExploration(Number(e.target.value) / 100)}
              style={
                {
                  "--control-value": explorePct,
                  "--attr-min": 0,
                  "--attr-max": 50,
                } as CSSProperties
              }
              className="annual-slider mt-2"
            />
          </div>

          <button
            type="button"
            onClick={onResetUser}
            className="mt-3 flex w-full items-center justify-center gap-2 border border-[#C9C7C4] bg-[#FAF6F5] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#16181A] hover:border-[#16181A] lg:hidden"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset Active Signals
          </button>
        </section>

        {/* Explicit Topic Weights */}
        <section className="border border-[#C9C7C4] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-2.5">
            <h2 className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16181A]">
              <Sliders className="size-3.5 text-[#16181A]" aria-hidden="true" />
              Explicit Topic Weights
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#4A4D52]">
              8 TOPICS
            </span>
          </div>

          <div className="mt-3.5 space-y-3">
            {ALL_TOPICS.map((topic) => {
              const visual = getTopicVisual(topic);
              const weight = user.preferenceWeights[topic] ?? 0;
              const pct = Math.round(weight * 100);
              const sliderId = `weight-${topic}`;

              return (
                <div key={topic}>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor={sliderId}
                      className="flex items-center gap-2 font-medium text-[#16181A]"
                    >
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0"
                        style={{ backgroundColor: visual.dotColor }}
                      />
                      {visual.label}
                    </label>
                    <span className="font-mono text-[11px] text-[#4A4D52] tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <input
                    id={sliderId}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pct}
                    aria-valuetext={`${visual.label} weight ${pct}%`}
                    onChange={(e) =>
                      onUpdateWeight(topic, Number(e.target.value) / 100)
                    }
                    style={
                      {
                        "--control-value": pct,
                        "--attr-min": 0,
                        "--attr-max": 100,
                      } as CSSProperties
                    }
                    className="annual-slider mt-0.5"
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Trend Spike Simulator */}
        <section className="border border-[#C9C7C4] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-2.5">
            <h2 className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16181A]">
              <Flame className="size-3.5 text-[#B91C1C]" aria-hidden="true" />
              Simulate Trend Spike
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#4A4D52]">
              LIVE ADAPT
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {ALL_TOPICS.map((topic) => {
              const visual = getTopicVisual(topic);
              const trend = trendMap.get(topic);
              const spiking = Boolean(trend?.isSpiking);
              return (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={spiking}
                  onClick={() => onToggleTrendSpike(topic)}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A] ${
                    spiking
                      ? "border-[#B91C1C] bg-[#FEE2E2] font-semibold text-[#7F1D1D]"
                      : "border-[#C9C7C4] bg-[#FAF6F5] text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
                  }`}
                >
                  <Flame
                    className={`size-3 ${spiking ? "text-[#B91C1C]" : "text-[#71717A]"}`}
                    aria-hidden="true"
                  />
                  {visual.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Inferred Behavioral Signals & Recent Log */}
        <section className="border border-[#C9C7C4] bg-[#FFFFFF] p-4">
          <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-2.5">
            <h2 className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16181A]">
              <Activity className="size-3.5 text-[#047857]" aria-hidden="true" />
              Inferred Activity Signals
            </h2>
            <span className="font-mono text-[10px] text-[#4A4D52] tabular-nums">
              12H HALF-LIFE
            </span>
          </div>

          {Object.keys(affinities).length === 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-[#4A4D52]">
              No activity recorded yet. Like, Read, Save, or Skip any story plate to watch decaying topic affinities update.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {ALL_TOPICS.filter((t) => (affinities[t] ?? 0) !== 0).map(
                (topic) => {
                  const val = affinities[topic] ?? 0;
                  const pct = Math.min(100, Math.round(Math.abs(val) * 100));
                  const visual = getTopicVisual(topic);
                  return (
                    <div key={topic}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#16181A]">{visual.label}</span>
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            val >= 0 ? "text-[#065F46]" : "text-[#991B1B]"
                          }`}
                        >
                          {val >= 0 ? "+" : ""}
                          {val.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full border border-[#C9C7C4] bg-[#F5F4F6]">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full ${
                            val >= 0 ? "bg-[#047857]" : "bg-[#B91C1C]"
                          }`}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}

          {recentInteractions.length > 0 && (
            <div className="mt-4 border-t border-[#C9C7C4] pt-3">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A4D52]">
                Recent Actions
              </div>
              <ul className="divide-y divide-[#C9C7C4]/70">
                {recentInteractions.slice(0, 6).map((item) => {
                  const post = postsById.get(item.postId);
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-1.5 text-xs"
                    >
                      <span className="truncate text-[#27272A]">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#16181A]">
                          {item.actionType}
                        </span>{" "}
                        · {post?.title ?? item.postId}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                          item.signalWeight >= 0
                            ? "text-[#065F46]"
                            : "text-[#991B1B]"
                        }`}
                      >
                        {item.signalWeight >= 0 ? "+" : ""}
                        {item.signalWeight.toFixed(1)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        {/* Judge API Endpoints Reference */}
        <details className="group border border-[#C9C7C4] bg-[#FFFFFF]">
          <summary className="flex cursor-pointer items-center justify-between px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#16181A] hover:bg-[#F5F4F6]">
            <span className="inline-flex items-center gap-2">
              <Terminal className="size-3.5 text-[#4A4D52]" aria-hidden="true" />
              Judge API Endpoints
            </span>
            <ChevronDown
              className="size-3.5 text-[#4A4D52] transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="space-y-1.5 border-t border-[#C9C7C4] px-4 py-3 font-mono text-[11px] text-[#4A4D52]">
            <li>GET /api/health</li>
            <li>GET /api/feed?userId={user.id}</li>
            <li>POST /api/users</li>
            <li>POST /api/interact</li>
            <li>POST /api/preferences</li>
            <li>GET | POST /api/trends</li>
            <li>POST /api/reset</li>
          </ul>
        </details>
      </div>
    </aside>
  );
}
