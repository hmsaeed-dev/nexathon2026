import { NextRequest, NextResponse } from "next/server";
import { getFeedPayload, recordInteraction } from "@/lib/store";
import type { InteractionAction } from "@/types";

const VALID_ACTIONS = new Set<InteractionAction>([
  "like",
  "bookmark",
  "read",
  "share",
  "skip",
  "hide",
  "dwell",
]);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      userId?: string;
      postId?: string;
      actionType?: InteractionAction;
      action?: InteractionAction;
      dwellSeconds?: number;
      toggle?: boolean;
      previousRanks?: Record<string, number>;
    };

    const userId = body.userId ?? "user-tech-markets";
    const postId = body.postId;
    const actionType = body.actionType ?? body.action;

    if (!postId || !actionType || !VALID_ACTIONS.has(actionType)) {
      return NextResponse.json(
        {
          error:
            "Missing or invalid postId / actionType (like, bookmark, read, share, skip, hide, dwell).",
        },
        { status: 400 }
      );
    }

    const result = await recordInteraction({
      userId,
      postId,
      actionType,
      dwellSeconds: body.dwellSeconds,
      toggle: body.toggle,
    });

    const prevMap = body.previousRanks
      ? new Map(Object.entries(body.previousRanks))
      : undefined;
    const feedPayload = await getFeedPayload(userId, prevMap);

    return NextResponse.json({
      ok: true,
      ...result,
      ...feedPayload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to record interaction",
      },
      { status: 500 }
    );
  }
}
