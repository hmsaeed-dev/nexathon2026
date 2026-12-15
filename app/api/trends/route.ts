import { NextRequest, NextResponse } from "next/server";
import { getFeedPayload, listTrends, updateTrend } from "@/lib/store";

export async function GET() {
  try {
    const trends = await listTrends();
    return NextResponse.json({ trends });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to list trends",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      topic?: string;
      isSpiking?: boolean;
      velocity?: number;
      userId?: string;
      previousRanks?: Record<string, number>;
    };

    if (!body.topic) {
      return NextResponse.json(
        { error: "Missing topic string." },
        { status: 400 }
      );
    }

    await updateTrend({
      topic: body.topic,
      isSpiking: body.isSpiking,
      velocity: body.velocity,
    });

    const prevMap = body.previousRanks
      ? new Map(Object.entries(body.previousRanks))
      : undefined;
    const feedPayload = await getFeedPayload(
      body.userId ?? "user-tech-markets",
      prevMap
    );

    return NextResponse.json({
      ok: true,
      ...feedPayload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to update trend",
      },
      { status: 500 }
    );
  }
}
