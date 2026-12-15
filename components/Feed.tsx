"use client";

import type { RankedPost } from "@/types";
import { FeedCard } from "./FeedCard";

interface FeedProps {
  posts: RankedPost[];
}

export function Feed({ posts }: FeedProps) {
  if (posts.length === 0) {
    return (
      <section aria-label="Recommended feed">
        <p>No feed items loaded yet. Scaffold ready.</p>
      </section>
    );
  }

  return (
    <section aria-label="Recommended feed">
      {posts.map((post) => (
        <FeedCard key={post.id} post={post} />
      ))}
    </section>
  );
}
