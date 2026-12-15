import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "scaffold",
    endpoint: "/api/trends",
    trends: [],
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({
    status: "scaffold",
    endpoint: "/api/trends",
    received: body,
    message: "Trends endpoint scaffold ready.",
  });
}
