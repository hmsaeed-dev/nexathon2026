import { NextRequest, NextResponse } from "next/server";
import { generateFeedExplanation, isGeminiConfigured } from "@/lib/gemini";
import { getFeedPayload } from "@/lib/store";

/**
 * Non-blocking AI explanation endpoint called asynchronously after the deterministic
 * feed has already rendered. Falls back gracefully if Gemini fails or is unconfigured.
 */
export async function GET(request: NextRequest) {
  try {
    const userId =
      request.nextUrl.searchParams.get("userId") ?? "user-tech-markets";
    const payload = await getFeedPayload(userId);
    const summary = await generateFeedExplanation(
      payload.user,
      payload.feed,
      payload.activeTrends
    );
    return NextResponse.json({
      summary,
      geminiConfigured: isGeminiConfigured(),
      userId: payload.user.id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        summary: "Deterministic ranking active (AI summary unavailable).",
        geminiConfigured: false,
        error: err instanceof Error ? err.message : "Explanation error",
      },
      { status: 200 }
    );
  }
}
