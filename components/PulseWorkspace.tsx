"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FeedResponse, InteractionAction } from "@/types";
import { getUserActionsByPost } from "@/lib/signals";
import { CreateUserDialog } from "./CreateUserDialog";
import { FeedStream } from "./FeedStream";
import { InspectorRail } from "./InspectorRail";
import { PersonaRail } from "./PersonaRail";
import {
  TopTokenBar,
  type FeedViewMode,
  type MobilePane,
} from "./TopTokenBar";

interface PulseWorkspaceProps {
  initialData: FeedResponse;
}

export function PulseWorkspace({ initialData }: PulseWorkspaceProps) {
  const [data, setData] = useState<FeedResponse>(initialData);
  const [viewMode, setViewMode] = useState<FeedViewMode>("for-you");
  const [mobilePane, setMobilePane] = useState<MobilePane>("feed");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [geminiSummary, setGeminiSummary] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const explainAbortRef = useRef<AbortController | null>(null);

  const fetchNonBlockingExplanation = useCallback((userId: string) => {
    explainAbortRef.current?.abort();
    const controller = new AbortController();
    explainAbortRef.current = controller;

    fetch(`/api/explain?userId=${encodeURIComponent(userId)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { summary?: string; geminiConfigured?: boolean } | null) => {
        if (body?.summary && body.geminiConfigured) {
          setGeminiSummary(body.summary);
        } else {
          setGeminiSummary(null);
        }
      })
      .catch(() => {
        // Silent deterministic fallback — never block UI on Gemini
      });
  }, []);

  useEffect(() => {
    fetchNonBlockingExplanation(initialData.user.id);
    return () => explainAbortRef.current?.abort();
  }, [fetchNonBlockingExplanation, initialData.user.id]);

  function getPreviousRanksRecord(): Record<string, number> {
    const map: Record<string, number> = {};
    for (const post of data.feed) {
      map[post.id] = post.rank;
    }
    return map;
  }

  async function runMutation(
    url: string,
    payload: Record<string, unknown>,
    method: "GET" | "POST" = "POST"
  ) {
    setIsSyncing(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        url,
        method === "GET"
          ? { method: "GET" }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            }
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }
      const next = (await res.json()) as FeedResponse;
      setData(next);
      setGeminiSummary(null);
      fetchNonBlockingExplanation(next.user.id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not sync feed update."
      );
    } finally {
      setIsSyncing(false);
    }
  }

  function handleSelectUser(userId: string) {
    void runMutation(`/api/feed?userId=${encodeURIComponent(userId)}`, {}, "GET");
  }

  function handleInteract(
    postId: string,
    action: InteractionAction,
    options?: { toggle?: boolean }
  ) {
    void runMutation("/api/interact", {
      userId: data.user.id,
      postId,
      actionType: action,
      toggle: options?.toggle ?? false,
      previousRanks: getPreviousRanksRecord(),
    });
  }

  function handleUpdateWeight(topic: string, weight: number) {
    void runMutation("/api/preferences", {
      userId: data.user.id,
      preferenceWeights: { [topic]: weight },
      previousRanks: getPreviousRanksRecord(),
    });
  }

  function handleUpdateExploration(rate: number) {
    void runMutation("/api/preferences", {
      userId: data.user.id,
      explorationRate: rate,
      previousRanks: getPreviousRanksRecord(),
    });
  }

  function handleToggleTrendSpike(topic: string) {
    void runMutation("/api/trends", {
      userId: data.user.id,
      topic,
      previousRanks: getPreviousRanksRecord(),
    });
  }

  function handleResetUser() {
    void runMutation("/api/reset", {
      userId: data.user.id,
    });
  }

  function handleCreateUser(input: { name: string; interests: string[] }) {
    void runMutation("/api/users", input);
  }

  const users = data.users ?? [data.user];
  const recentInteractions = data.recentInteractions ?? [];
  const affinities = data.affinities ?? {};

  const actionsByPost = useMemo(
    () => getUserActionsByPost(recentInteractions),
    [recentInteractions]
  );

  const postsById = useMemo(
    () => new Map(data.feed.map((p) => [p.id, p])),
    [data.feed]
  );

  const savedCount = useMemo(() => {
    let count = 0;
    for (const post of data.feed) {
      const acts = actionsByPost.get(post.id);
      if (acts?.has("bookmark") || acts?.has("like")) count++;
    }
    return count;
  }, [actionsByPost, data.feed]);

  return (
    <div className="min-h-dvh bg-[#F5F4F6] text-[#16181A]">
      <TopTokenBar
        user={data.user}
        totalCatalogCount={data.feed.length}
        viewMode={viewMode}
        mobilePane={mobilePane}
        storageMode={data.storageMode ?? "memory-fallback"}
        geminiActive={Boolean(geminiSummary)}
        isSyncing={isSyncing}
        savedCount={savedCount}
        onChangeView={(mode) => {
          setViewMode(mode);
          setMobilePane("feed");
        }}
        onChangeMobilePane={setMobilePane}
      />

      {errorMsg && (
        <div
          role="alert"
          className="border-b border-[#B91C1C] bg-[#FEF2F2] px-4 py-2.5 text-center font-mono text-xs text-[#7F1D1D]"
        >
          {errorMsg}
        </div>
      )}

      <div className="mx-auto grid max-w-[1480px] grid-cols-1 lg:grid-cols-[312px_minmax(0,1fr)_360px]">
        <PersonaRail
          users={users}
          selectedUserId={data.user.id}
          signalCount={recentInteractions.length}
          onSelectUser={handleSelectUser}
          onOpenCreateUser={() => setDialogOpen(true)}
          onResetUser={handleResetUser}
        />

        <main
          className={
            mobilePane === "feed" ? "block min-w-0" : "hidden min-w-0 lg:block"
          }
        >
          <FeedStream
            posts={data.feed}
            actionsByPost={actionsByPost}
            trends={data.activeTrends}
            adaptationSummary={
              geminiSummary ??
              data.geminiSummary ??
              "Deterministic personalized ranking active."
            }
            isGeminiSummary={Boolean(geminiSummary)}
            viewMode={viewMode}
            onChangeView={setViewMode}
            onInteract={handleInteract}
            onResetUser={handleResetUser}
          />
        </main>

        <div
          className={
            mobilePane === "controls" ? "block" : "hidden lg:block"
          }
        >
          <InspectorRail
            user={data.user}
            trends={data.activeTrends}
            affinities={affinities}
            recentInteractions={recentInteractions}
            postsById={postsById}
            onUpdateWeight={handleUpdateWeight}
            onUpdateExploration={handleUpdateExploration}
            onToggleTrendSpike={handleToggleTrendSpike}
            onResetUser={handleResetUser}
          />
        </div>
      </div>

      <CreateUserDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreate={handleCreateUser}
      />
    </div>
  );
}
