"use client";

import { Plus, RotateCcw } from "lucide-react";
import type { UserProfile } from "@/types";
import { getTopicVisual } from "@/lib/topic-theme";

interface PersonaRailProps {
  users: UserProfile[];
  selectedUserId: string;
  signalCount: number;
  onSelectUser: (userId: string) => void;
  onOpenCreateUser: () => void;
  onResetUser: () => void;
}

function getShortStoryLabel(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2 && (parts[0] === "Dr." || parts[0] === "New")) {
    return parts[0] === "Dr." ? `${parts[0]} ${parts[1]}` : parts[1];
  }
  return parts[0] ?? name;
}

export function PersonaRail({
  users,
  selectedUserId,
  signalCount,
  onSelectUser,
  onOpenCreateUser,
  onResetUser,
}: PersonaRailProps) {
  const activeUser = users.find((u) => u.id === selectedUserId) ?? users[0];

  return (
    <aside
      aria-label="Persona Stories & Profile Switcher"
      className="border-b border-[#C9C7C4] bg-[#F5F4F6] lg:border-r lg:border-b-0"
    >
      {/* Mobile & Tablet: Instagram Stories Horizontal Strip */}
      <div className="px-4 py-2.5 lg:hidden">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#4A4D52]">
            Persona Stories
          </h2>
          <button
            type="button"
            onClick={onOpenCreateUser}
            className="inline-flex items-center gap-1 border border-[#16181A] bg-[#16181A] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#2B2E31]"
          >
            <Plus className="size-3" aria-hidden="true" />
            New User
          </button>
        </div>

        <div className="flex items-start gap-3 overflow-x-auto pb-0.5">
          {users.map((user) => {
            const isSelected = user.id === selectedUserId;
            const primaryTopic = user.explicitInterests[0];
            const visual = primaryTopic ? getTopicVisual(primaryTopic) : null;
            const initials = user.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onSelectUser(user.id)}
                aria-pressed={isSelected}
                className="group flex shrink-0 flex-col items-center gap-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A]"
              >
                <span
                  className={`flex size-11 items-center justify-center rounded-full border p-[2px] transition-transform duration-150 group-hover:scale-105 ${
                    isSelected
                      ? "border-[#16181A] bg-[#DCDDF3]"
                      : "border-[#C9C7C4] bg-[#FFFFFF]"
                  }`}
                >
                  <span
                    className={`flex size-full items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                      isSelected
                        ? "bg-[#16181A] text-[#FFFFFF]"
                        : "bg-[#F5F4F6] text-[#16181A]"
                    }`}
                  >
                    {initials}
                  </span>
                </span>
                <span
                  className={`max-w-[72px] truncate text-[11px] ${
                    isSelected
                      ? "font-semibold text-[#16181A]"
                      : "font-normal text-[#4A4D52]"
                  }`}
                >
                  {getShortStoryLabel(user.name)}
                </span>
                <span
                  className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                    visual
                      ? visual.badgeClass
                      : "border-[#B45309]/35 bg-[#FEF3C7]/75 text-[#78350F]"
                  }`}
                >
                  {primaryTopic ?? "cold"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Left Rail (lg+): Full Index Roster + Active Plate Summary */}
      <div className="hidden lg:sticky lg:top-[73px] lg:flex lg:max-h-[calc(100dvh-73px)] lg:flex-col lg:justify-between lg:overflow-y-auto lg:p-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-3">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#4A4D52]">
              Active Personas
            </h2>
            <span className="font-mono text-[11px] text-[#4A4D52] tabular-nums">
              {users.length} PROFILES
            </span>
          </div>

          <ul className="divide-y divide-[#C9C7C4] border-b border-[#C9C7C4]">
            {users.map((user) => {
              const isSelected = user.id === selectedUserId;
              const primaryTopic = user.explicitInterests[0];
              const visual = primaryTopic ? getTopicVisual(primaryTopic) : null;
              const initials = user.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <li key={user.id}>
                  <button
                    type="button"
                    onClick={() => onSelectUser(user.id)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center justify-between gap-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#16181A] ${
                      isSelected
                        ? "bg-[#FFFFFF] px-2.5"
                        : "px-1 hover:bg-[#FFFFFF]/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold ${
                          isSelected
                            ? "border-[#16181A] bg-[#DCDDF3] text-[#16181A]"
                            : "border-[#C9C7C4] bg-[#FFFFFF] text-[#4A4D52]"
                        }`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`truncate text-sm ${
                            isSelected
                              ? "font-semibold text-[#16181A]"
                              : "font-normal text-[#16181A]"
                          }`}
                        >
                          {user.name}
                        </div>
                        <div className="truncate font-mono text-[11px] text-[#4A4D52]">
                          {user.handle}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
                        visual
                          ? visual.badgeClass
                          : "border-[#B45309]/35 bg-[#FEF3C7]/75 text-[#78350F]"
                      }`}
                    >
                      {primaryTopic ?? "COLD"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenCreateUser}
              className="flex w-full items-center justify-center gap-2 border border-[#16181A] bg-[#16181A] px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#2C2F33] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A]"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Create Test User
            </button>

            <button
              type="button"
              onClick={onResetUser}
              className="flex w-full items-center justify-center gap-2 border border-[#16181A] bg-transparent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#16181A] transition-colors hover:bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16181A]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset Active Signals
            </button>
          </div>
        </div>

        {/* Architectural Dot-Matrix Void & Active Persona Ledger */}
        <div className="mt-6 space-y-4">
          <div className="dot-matrix h-14 w-full border border-[#C9C7C4]/60" aria-hidden="true" />
          {activeUser && (
            <div className="border border-[#C9C7C4] bg-[#FFFFFF] p-3.5">
              <div className="flex items-center justify-between border-b border-[#C9C7C4] pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#4A4D52]">
                <span>ACTIVE PROFILE</span>
                <span className="tabular-nums">{signalCount} SIGNALS</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#4A4D52]">
                {activeUser.bio ??
                  "Cold-start profile ready for real-time interaction testing."}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
