import { NextRequest, NextResponse } from "next/server";
import { getFeedPayload, updateUserPreferences } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      userId?: string;
      preferenceWeights?: Record<string, number>;
      explicitInterests?: string[];
      explorationRate?: number;
      formatPreferences?: Record<string, number>;
      previousRanks?: Record<string, number>;
    };

    const userId = body.userId ?? "user-tech-markets";
    await updateUserPreferences({
      userId,
      preferenceWeights: body.preferenceWeights,
      explicitInterests: body.explicitInterests,
      explorationRate: body.explorationRate,
      formatPreferences: body.formatPreferences,
    });

    const prevMap = body.previousRanks
      ? new Map(Object.entries(body.previousRanks))
      : undefined;
    const feedPayload = await getFeedPayload(userId, prevMap);

    return NextResponse.json({
      ok: true,
      ...feedPayload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update preferences",
      },
      { status: 500 }
    );
  }
}
