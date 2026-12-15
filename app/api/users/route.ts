import { NextRequest, NextResponse } from "next/server";
import { createUserProfile, getFeedPayload } from "@/lib/store";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      handle?: string;
      interests?: string[];
      explicitInterests?: string[];
    };

    const user = await createUserProfile({
      name: body.name ?? "Guest Judge",
      handle: body.handle,
      explicitInterests: body.interests ?? body.explicitInterests ?? [],
    });

    const feedPayload = await getFeedPayload(user.id);
    return NextResponse.json({
      ok: true,
      createdUser: user,
      ...feedPayload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Failed to create user",
      },
      { status: 500 }
    );
  }
}
