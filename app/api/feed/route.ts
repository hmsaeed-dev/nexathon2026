import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") ?? "user-systems";
  return NextResponse.json({
    status: "scaffold",
    endpoint: "/api/feed",
    userId,
    feed: [],
    message: "Feed endpoint scaffold ready.",
  });
}
