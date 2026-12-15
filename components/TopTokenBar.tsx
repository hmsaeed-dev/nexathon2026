"use client";

import type { UserProfile } from "@/types";

export type FeedViewMode = "for-you" | "popularity" | "saved";
export type MobilePane = "feed" | "controls";

interface TopTokenBarProps {
  user: UserProfile;
  totalCatalogCount: number;
  viewMode: FeedViewMode;
  mobilePane: MobilePane;
  storageMode: "azure-sql" | "memory-fallback";
  geminiActive: boolean;
  isSyncing: boolean;
  savedCount: number;
  onChangeView: (mode: FeedViewMode) => void;
  onChangeMobilePane: (pane: MobilePane) => void;
}

export function TopTokenBar({
  user,
  totalCatalogCount,
  viewMode,
  mobilePane,
  storageMode,
  geminiActive,
  isSyncing,
  savedCount,
  onChangeView,
  onChangeMobilePane,
}: TopTokenBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#C9C7C4] bg-[#FAF6F5]">
      <div className="mx-auto flex min-h-[72px] max-w-[1480px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
        {/* Brand Press Mark & Identity */}
        <div className="flex items-center gap-3.5">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#16181A] bg-[#DCDDF3] font-mono text-[11px] font-bold tracking-[0.06em] text-[#16181A]"
          >
            PG
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-semibold tracking-[-0.02em] text-[#16181A]">
                PulseGram
              </span>
              <span className="border border-[#C9C7C4] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A4D52]">
                For You?!
              </span>
              {isSyncing && (
                <span className="border border-[#16181A] bg-[#16181A] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFFFFF]">
                  Updating
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#4A4D52]">
              <span>USER: {user.handle.toUpperCase()}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                EXPLORE: {Math.round(user.explorationRate * 100)}%
              </span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden tabular-nums sm:inline">
                CATALOG: {totalCatalogCount} MIND
              </span>
            </div>
          </div>
        </div>

        {/* Feed Mode Switcher & System Status Tokens */}
        <div className="flex flex-wrap items-center gap-2">
          <nav
            aria-label="Feed view mode"
            className="flex items-center border border-[#C9C7C4] bg-[#FFFFFF]"
          >
            <button
              type="button"
              onClick={() => onChangeView("for-you")}
              aria-pressed={viewMode === "for-you"}
              className={`px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16181A] ${
                viewMode === "for-you"
                  ? "bg-[#16181A] text-[#FFFFFF]"
                  : "text-[#16181A] hover:bg-[#F5F4F6]"
              }`}
            >
              For You
            </button>
            <button
              type="button"
              onClick={() => onChangeView("popularity")}
              aria-pressed={viewMode === "popularity"}
              className={`border-l border-[#C9C7C4] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16181A] ${
                viewMode === "popularity"
                  ? "bg-[#16181A] text-[#FFFFFF]"
                  : "text-[#16181A] hover:bg-[#F5F4F6]"
              }`}
            >
              Popularity
            </button>
            <button
              type="button"
              onClick={() => onChangeView("saved")}
              aria-pressed={viewMode === "saved"}
              className={`border-l border-[#C9C7C4] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16181A] ${
                viewMode === "saved"
                  ? "bg-[#16181A] text-[#FFFFFF]"
                  : "text-[#16181A] hover:bg-[#F5F4F6]"
              }`}
            >
              Saved ({savedCount})
            </button>
          </nav>

          {/* Mobile Pane Switcher (hidden on lg+) */}
          <div className="flex items-center border border-[#C9C7C4] bg-[#FFFFFF] lg:hidden">
            <button
              type="button"
              onClick={() => onChangeMobilePane("feed")}
              aria-pressed={mobilePane === "feed"}
              className={`px-2.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
                mobilePane === "feed"
                  ? "bg-[#16181A] text-[#FFFFFF]"
                  : "text-[#16181A]"
              }`}
            >
              Feed
            </button>
            <button
              type="button"
              onClick={() => onChangeMobilePane("controls")}
              aria-pressed={mobilePane === "controls"}
              className={`border-l border-[#C9C7C4] px-2.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
                mobilePane === "controls"
                  ? "bg-[#16181A] text-[#FFFFFF]"
                  : "text-[#16181A]"
              }`}
            >
              Signals
            </button>
          </div>

          {/* Live Runtime Telemetry Badges */}
          <div className="hidden items-center gap-1.5 xl:flex">
            <span
              className={`border px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                storageMode === "azure-sql"
                  ? "border-[#047857]/40 bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52]"
              }`}
              title={
                storageMode === "azure-sql"
                  ? "Connected to Azure SQL Server"
                  : "Using seeded local state fallback"
              }
            >
              DB: {storageMode === "azure-sql" ? "AZURE SQL" : "SEED LOCAL"}
            </span>
            <span
              className={`border px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                geminiActive
                  ? "border-[#16181A]/30 bg-[#DCDDF3]/70 text-[#16181A]"
                  : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52]"
              }`}
            >
              {geminiActive ? "GEMINI BRIEF" : "RULE BRIEF"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
