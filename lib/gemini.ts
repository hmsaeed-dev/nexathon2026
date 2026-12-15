import { GoogleGenAI } from "@google/genai";
import type { RankedPost, TopicTrend, UserProfile } from "@/types";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

/**
 * Generates an optional natural-language explanation of why the top feed items
 * were ranked for this user, without letting the LLM control deterministic ranking.
 */
export async function generateFeedExplanation(
  user: UserProfile,
  topPosts: RankedPost[],
  activeTrends: TopicTrend[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return buildFallbackExplanation(user, topPosts, activeTrends);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      `Summarize in 2 concise sentences why this feed fits ${user.name} (${user.explicitInterests.join(", ")}).`,
      `Top ranked: ${topPosts
        .slice(0, 3)
        .map((p) => `${p.title} [${p.primaryTopic}]`)
        .join("; ")}.`,
      `Spiking trends: ${
        activeTrends
          .filter((t) => t.isSpiking)
          .map((t) => t.topic)
          .join(", ") || "none"
      }.`,
    ].join(" ");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text?.trim() || buildFallbackExplanation(user, topPosts, activeTrends);
  } catch {
    return buildFallbackExplanation(user, topPosts, activeTrends);
  }
}

function buildFallbackExplanation(
  user: UserProfile,
  topPosts: RankedPost[],
  activeTrends: TopicTrend[]
): string {
  const interests = user.explicitInterests.slice(0, 3).join(", ") || "general discovery";
  const topTitle = topPosts[0]?.title ?? "relevant posts";
  const spiking = activeTrends.filter((t) => t.isSpiking).map((t) => t.topic);
  const trendNote = spiking.length > 0 ? ` while adapting to spiking trends (${spiking.join(", ")})` : "";
  return `Feed prioritized around ${interests}${trendNote}, leading with "${topTitle}".`;
}
