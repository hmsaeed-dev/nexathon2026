import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return NextResponse.json({
    status: "scaffold",
    endpoint: "/api/preferences",
    received: body,
    message: "Preferences endpoint scaffold ready.",
  });
}
