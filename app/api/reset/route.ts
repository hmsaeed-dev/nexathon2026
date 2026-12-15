import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({
    status: "scaffold",
    endpoint: "/api/reset",
    received: body,
    message: "Reset endpoint scaffold ready.",
  });
}
