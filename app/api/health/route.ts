import { NextResponse } from "next/server";
import { getDbPool, isDbConfigured } from "@/lib/db";
import { isGeminiConfigured } from "@/lib/gemini";

export async function GET() {
  let dbStatus: "connected" | "unconfigured" | "error" = "unconfigured";
  let dbError: string | undefined;

  if (isDbConfigured()) {
    try {
      const pool = await getDbPool();
      await pool.request().query("SELECT 1 AS ok");
      dbStatus = "connected";
    } catch (err) {
      dbStatus = "error";
      dbError = err instanceof Error ? err.message : "Unknown database error";
    }
  }

  return NextResponse.json(
    {
      status: dbStatus === "error" ? "degraded" : "ok",
      service: "adaptive-feed",
      database: dbStatus,
      geminiConfigured: isGeminiConfigured(),
      ...(dbError ? { dbError } : {}),
      timestamp: new Date().toISOString(),
    },
    { status: dbStatus === "error" ? 503 : 200 }
  );
}
