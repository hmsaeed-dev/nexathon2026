import { NextRequest, NextResponse } from "next/server";
import { getFeedPayload } from "@/lib/store";

export async function GET(request: NextRequest) {
  try {
    const userId =
      request.nextUrl.searchParams.get("userId") ?? "user-tech-markets";
    const payload = await getFeedPayload(userId);
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to compute feed",
      },
      { status: 500 }
    );
  }
}
