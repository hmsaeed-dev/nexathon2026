"use client";

import { ChevronDown } from "lucide-react";
import type { ScoreBreakdown } from "@/types";

interface ScoreXRayProps {
  score: ScoreBreakdown;
}

export function ScoreXRay({ score }: ScoreXRayProps) {
  const totalPositive =
    Math.max(0, score.interestMatch) +
    Math.max(0, score.recentAffinity) +
    Math.max(0, score.trendAdaptation) +
    Math.max(0, score.freshness) +
    Math.max(0, score.explorationBonus);

  const scale = totalPositive > 0 ? 100 / Math.max(0.8, totalPositive) : 0;

  return (
    <details className="group mt-3.5 border border-[#C9C7C4] bg-[#FAF6F5]">
      <summary className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#16181A] transition-colors hover:bg-[#F5F4F6] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16181A]">
        <span className="inline-flex items-center gap-2">
          <ChevronDown
            className="size-3.5 shrink-0 text-[#4A4D52] transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
          <span>Why This Ranked Here</span>
        </span>
        <span className="inline-flex items-center gap-2 tabular-nums">
          {score.diversityPenalty > 0 && (
            <span className="border border-[#B91C1C]/35 bg-[#FEE2E2]/80 px-1.5 py-0.5 text-[10px] text-[#7F1D1D]">
              DIV -{score.diversityPenalty.toFixed(2)}
            </span>
          )}
          <span className="bg-[#DCDDF3] px-2 py-0.5 font-bold text-[#16181A]">
            {score.finalScore.toFixed(3)}
          </span>
        </span>
      </summary>

      <div className="space-y-3 border-t border-[#C9C7C4] bg-[#FFFFFF] p-3.5 text-xs">
        {/* Stacked Proportional Signal Bar */}
        <div
          className="flex h-2 w-full overflow-hidden border border-[#C9C7C4] bg-[#F5F4F6]"
          aria-label="Deterministic score composition"
        >
          <div
            style={{ width: `${Math.max(0, score.interestMatch) * scale}%` }}
            className="bg-[#16181A]"
            title={`Interest Match: +${score.interestMatch.toFixed(3)}`}
          />
          <div
            style={{ width: `${Math.max(0, score.recentAffinity) * scale}%` }}
            className="bg-[#047857]"
            title={`Recent Activity: ${score.recentAffinity.toFixed(3)}`}
          />
          <div
            style={{ width: `${Math.max(0, score.trendAdaptation) * scale}%` }}
            className="bg-[#B91C1C]"
            title={`Trend Velocity: +${score.trendAdaptation.toFixed(3)}`}
          />
          <div
            style={{ width: `${Math.max(0, score.freshness) * scale}%` }}
            className="bg-[#71717A]"
            title={`Freshness: +${score.freshness.toFixed(3)}`}
          />
          <div
            style={{
              width: `${Math.max(0, score.explorationBonus) * scale}%`,
            }}
            className="bg-[#4338CA]"
            title={`Exploration: +${score.explorationBonus.toFixed(3)}`}
          />
        </div>

        {/* Hairline Credit Matrix */}
        <div className="grid grid-cols-3 border border-[#C9C7C4] font-mono text-[11px] tabular-nums sm:grid-cols-6">
          <div className="border-r border-b border-[#C9C7C4] p-2 sm:border-b-0">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Interest
            </div>
            <div className="mt-0.5 font-semibold text-[#16181A]">
              +{score.interestMatch.toFixed(2)}
            </div>
          </div>
          <div className="border-r border-b border-[#C9C7C4] p-2 sm:border-b-0">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Activity
            </div>
            <div
              className={`mt-0.5 font-semibold ${
                score.recentAffinity >= 0 ? "text-[#065F46]" : "text-[#991B1B]"
              }`}
            >
              {score.recentAffinity >= 0 ? "+" : ""}
              {score.recentAffinity.toFixed(2)}
            </div>
          </div>
          <div className="border-b border-[#C9C7C4] p-2 sm:border-r sm:border-b-0">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Trend
            </div>
            <div className="mt-0.5 font-semibold text-[#991B1B]">
              +{score.trendAdaptation.toFixed(2)}
            </div>
          </div>
          <div className="border-r border-[#C9C7C4] p-2">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Fresh
            </div>
            <div className="mt-0.5 font-semibold text-[#4A4D52]">
              +{score.freshness.toFixed(2)}
            </div>
          </div>
          <div className="border-r border-[#C9C7C4] p-2">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Explore
            </div>
            <div className="mt-0.5 font-semibold text-[#312E81]">
              +{score.explorationBonus.toFixed(2)}
            </div>
          </div>
          <div className="p-2">
            <div className="text-[10px] uppercase tracking-[0.08em] text-[#4A4D52]">
              Diversity
            </div>
            <div className="mt-0.5 font-semibold text-[#991B1B]">
              -{score.diversityPenalty.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Deterministic Reasoning Bullets */}
        <ul className="space-y-1 text-xs leading-relaxed text-[#4A4D52]">
          {score.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 size-1.5 shrink-0 bg-[#16181A]"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
