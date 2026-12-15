import { NextRequest, NextResponse } from "next/server";
import { getFeedPayload, resetState } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      userId?: string;
      resetAll?: boolean;
    };

    await resetState(body.resetAll ? undefined : body.userId);
    const feedPayload = await getFeedPayload(
      body.userId ?? "user-tech-markets"
    );

    return NextResponse.json({
      ok: true,
      ...feedPayload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to reset state",
      },
      { status: 500 }
    );
  }
}
