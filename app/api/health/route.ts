import { NextResponse } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { isGeminiConfigured } from "@/lib/gemini";
import { getStorageState } from "@/lib/store";

export async function GET() {
  let dbStatus: "connected" | "unconfigured" | "fallback" = "unconfigured";

  if (isDbConfigured()) {
    const state = await getStorageState();
    dbStatus = state === "connected" ? "connected" : "fallback";
  }

  return NextResponse.json({
    status: "ok",
    service: "adaptive-feed",
    database: dbStatus,
    geminiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
}
