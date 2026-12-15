"use client";

import type { RankedPost } from "@/types";
import { ScoreBreakdown } from "./ScoreBreakdown";

interface FeedCardProps {
  post: RankedPost;
}

export function FeedCard({ post }: FeedCardProps) {
  return (
    <article>
      <h3>
        #{post.rank} {post.title}
      </h3>
      <p>{post.summary}</p>
      <ScoreBreakdown score={post.score} />
    </article>
  );
}
