"use client";

import type { ScoreBreakdown as ScoreBreakdownType } from "@/types";

interface ScoreBreakdownProps {
  score: ScoreBreakdownType;
}

export function ScoreBreakdown({ score }: ScoreBreakdownProps) {
  return (
    <div>
      <span>Final Score: {score.finalScore.toFixed(3)}</span>
    </div>
  );
}
