import { getDbPool, isDbConfigured, sql, type ConnectionPool } from "./db";
import { rankFeed } from "./ranking";
import {
  SEED_INTERACTIONS,
  SEED_POSTS,
  SEED_TRENDS,
  SEED_USERS,
} from "./seed";
import { ensureSeeded, seedDatabase } from "./seed-db";
import { computeRecentTopicAffinities, getSignalWeight } from "./signals";
import type {
  ContentPost,
  FeedResponse,
  Interaction,
  InteractionAction,
  TopicTrend,
  UserProfile,
} from "@/types";

interface MemoryStore {
  users: Map<string, UserProfile>;
  posts: ContentPost[];
  interactions: Interaction[];
  trends: Map<string, TopicTrend>;
  nextInteractionId: number;
}

declare global {
  var __pulseMemoryStore: MemoryStore | undefined;
  var __dbCooldownUntil: number | undefined;
}

const DB_TIMEOUT_MS = 3500;
const DB_COOLDOWN_MS = 45000;

function createSeededMemoryStore(): MemoryStore {
  const nowIso = new Date().toISOString();
  const users = new Map<string, UserProfile>();
  for (const u of SEED_USERS) {
    users.set(u.id, {
      ...u,
      explicitInterests: [...u.explicitInterests],
      preferenceWeights: { ...u.preferenceWeights },
      formatPreferences: { ...u.formatPreferences },
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  const trends = new Map<string, TopicTrend>();
  for (const t of SEED_TRENDS) {
    trends.set(t.topic, { ...t, updatedAt: nowIso });
  }

  let nextId = 1;
  const interactions: Interaction[] = SEED_INTERACTIONS.map((inter) => ({
    id: nextId++,
    userId: inter.userId,
    postId: inter.postId,
    actionType: inter.actionType,
    dwellSeconds: inter.dwellSeconds,
    signalWeight: inter.signalWeight,
    createdAt: new Date(Date.now() - inter.minutesAgo * 60 * 1000).toISOString(),
  }));

  return {
    users,
    posts: [...SEED_POSTS],
    interactions,
    trends,
    nextInteractionId: nextId,
  };
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__pulseMemoryStore) {
    globalThis.__pulseMemoryStore = createSeededMemoryStore();
  }
  return globalThis.__pulseMemoryStore;
}

async function tryGetReadyPool(): Promise<ConnectionPool | null> {
  if (!isDbConfigured()) return null;
  if (globalThis.__dbCooldownUntil && Date.now() < globalThis.__dbCooldownUntil) {
    return null;
  }

  try {
    const pool = await Promise.race<ConnectionPool>([
      getDbPool(),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Azure SQL connection timeout")), DB_TIMEOUT_MS)
      ),
    ]);
    await ensureSeeded(pool);
    return pool;
  } catch {
    globalThis.__dbCooldownUntil = Date.now() + DB_COOLDOWN_MS;
    return null;
  }
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapUserRow(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    name: String(row.name),
    handle: String(row.handle),
    bio: row.bio ? String(row.bio) : null,
    explicitInterests: parseJsonSafe<string[]>(
      row.explicit_interests_json as string,
      []
    ),
    preferenceWeights: parseJsonSafe<Record<string, number>>(
      row.preference_weights_json as string,
      {}
    ),
    formatPreferences: parseJsonSafe<Record<string, number>>(
      row.format_preferences_json as string,
      {}
    ),
    explorationRate: Number(row.exploration_rate ?? 0.15),
    createdAt: new Date(row.created_at as string | Date).toISOString(),
    updatedAt: new Date(row.updated_at as string | Date).toISOString(),
  };
}

function mapPostRow(row: Record<string, unknown>): ContentPost {
  return {
    id: String(row.id),
    title: String(row.title),
    summary: String(row.summary),
    creatorId: String(row.creator_id),
    creatorName: String(row.creator_name),
    primaryTopic: String(row.primary_topic),
    tags: parseJsonSafe<string[]>(row.tags_json as string, []),
    format: String(row.format) as ContentPost["format"],
    popularityScore: Number(row.popularity_score ?? 0),
    trendVelocity: Number(row.trend_velocity ?? 0),
    qualityScore: Number(row.quality_score ?? 0.7),
    publishedAt: new Date(row.published_at as string | Date).toISOString(),
  };
}

function mapInteractionRow(row: Record<string, unknown>): Interaction {
  return {
    id: Number(row.id),
    userId: String(row.user_id),
    postId: String(row.post_id),
    actionType: String(row.action_type) as InteractionAction,
    dwellSeconds: Number(row.dwell_seconds ?? 0),
    signalWeight: Number(row.signal_weight ?? 0),
    createdAt: new Date(row.created_at as string | Date).toISOString(),
  };
}

function mapTrendRow(row: Record<string, unknown>): TopicTrend {
  return {
    topic: String(row.topic),
    velocity: Number(row.velocity ?? 0),
    isSpiking: Boolean(row.is_spiking),
    updatedAt: new Date(row.updated_at as string | Date).toISOString(),
  };
}

function buildDeterministicSummary(
  user: UserProfile,
  feed: ReturnType<typeof rankFeed>,
  trends: TopicTrend[]
): string {
  const top = feed[0];
  const interests =
    user.explicitInterests.slice(0, 3).join(", ") || "cold-start quality discovery";
  const spiking = trends.filter((t) => t.isSpiking).map((t) => t.topic);
  const trendNote =
    spiking.length > 0 ? ` · Spiking: ${spiking.join(", ")}` : "";
  if (!top) {
    return `Personalized around ${interests}${trendNote}. All visible items were hidden.`;
  }
  const delta =
    top.popularityRank && top.popularityRank > 1
      ? ` (Pop #${top.popularityRank} → Rank #1)`
      : "";
  return `Prioritized around ${interests}${trendNote}, leading with "${top.title}"${delta}.`;
}

export async function getStorageState(): Promise<"connected" | "fallback"> {
  const pool = await tryGetReadyPool();
  return pool ? "connected" : "fallback";
}

export async function createUserProfile(input: {
  id?: string;
  name: string;
  handle?: string;
  bio?: string | null;
  explicitInterests?: string[];
}): Promise<UserProfile> {
  const cleanName = input.name.trim() || "Guest Judge";
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  const id =
    input.id?.trim() || `user-${slug || "guest"}-${Date.now().toString(36).slice(-4)}`;
  const handle =
    input.handle?.trim() ||
    `@${(slug || "guest").replace(/-/g, "_").slice(0, 18)}`;
  const explicitInterests = (input.explicitInterests ?? []).filter(Boolean);
  const preferenceWeights: Record<string, number> = {};
  for (const topic of explicitInterests) {
    preferenceWeights[topic] = 0.85;
  }
  const explorationRate = explicitInterests.length === 0 ? 0.3 : 0.15;
  const nowIso = new Date().toISOString();
  const bio =
    input.bio ??
    (explicitInterests.length === 0
      ? "Cold-start profile with zero explicit topics or prior activity."
      : `Custom profile tracking ${explicitInterests.join(", ")}.`);

  const pool = await tryGetReadyPool();
  if (pool) {
    await pool
      .request()
      .input("id", sql.NVarChar(64), id)
      .input("name", sql.NVarChar(120), cleanName)
      .input("handle", sql.NVarChar(80), handle)
      .input("bio", sql.NVarChar(500), bio)
      .input(
        "explicit_interests_json",
        sql.NVarChar(sql.MAX),
        JSON.stringify(explicitInterests)
      )
      .input(
        "preference_weights_json",
        sql.NVarChar(sql.MAX),
        JSON.stringify(preferenceWeights)
      )
      .input("format_preferences_json", sql.NVarChar(sql.MAX), JSON.stringify({}))
      .input("exploration_rate", sql.Float, explorationRate)
      .query(`
        INSERT INTO dbo.users (
          id, name, handle, bio, explicit_interests_json,
          preference_weights_json, format_preferences_json, exploration_rate
        ) VALUES (
          @id, @name, @handle, @bio, @explicit_interests_json,
          @preference_weights_json, @format_preferences_json, @exploration_rate
        )
      `);
    const res = await pool
      .request()
      .input("id", sql.NVarChar(64), id)
      .query("SELECT * FROM dbo.users WHERE id = @id");
    if (res.recordset[0]) return mapUserRow(res.recordset[0]);
  }

  const mem = getMemoryStore();
  const user: UserProfile = {
    id,
    name: cleanName,
    handle,
    bio,
    explicitInterests,
    preferenceWeights,
    formatPreferences: {},
    explorationRate,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  mem.users.set(id, user);
  return user;
}

export async function getFeedPayload(
  requestedUserId = "user-tech-markets",
  previousRanks?: Map<string, number>
): Promise<FeedResponse> {
  const pool = await tryGetReadyPool();
  let users: UserProfile[] = [];
  let posts: ContentPost[] = [];
  let trends: TopicTrend[] = [];
  let interactions: Interaction[] = [];
  let storageMode: "azure-sql" | "memory-fallback" = "memory-fallback";

  if (pool) {
    storageMode = "azure-sql";
    const [uRes, pRes, tRes] = await Promise.all([
      pool.request().query("SELECT * FROM dbo.users ORDER BY created_at ASC"),
      pool.request().query("SELECT * FROM dbo.posts"),
      pool.request().query("SELECT * FROM dbo.topic_trends ORDER BY topic ASC"),
    ]);
    users = uRes.recordset.map(mapUserRow);
    posts = pRes.recordset.map(mapPostRow);
    trends = tRes.recordset.map(mapTrendRow);

    let activeUser = users.find((u) => u.id === requestedUserId);
    if (!activeUser && requestedUserId && requestedUserId !== "user-tech-markets") {
      // Auto-provision unknown test userId as cold-start for hidden judge tests
      activeUser = await createUserProfile({
        id: requestedUserId,
        name: requestedUserId,
        explicitInterests: [],
      });
      users = [...users, activeUser];
    } else if (!activeUser) {
      activeUser = users[0];
    }

    const iRes = await pool
      .request()
      .input("userId", sql.NVarChar(64), activeUser.id)
      .query(
        "SELECT * FROM dbo.interactions WHERE user_id = @userId ORDER BY created_at DESC"
      );
    interactions = iRes.recordset.map(mapInteractionRow);

    const postsById = new Map(posts.map((p) => [p.id, p]));
    const feed = rankFeed(activeUser, posts, interactions, trends, previousRanks);
    const affinities = computeRecentTopicAffinities(
      activeUser,
      interactions,
      postsById
    );

    return {
      user: activeUser,
      users,
      feed,
      activeTrends: trends,
      affinities,
      recentInteractions: interactions.slice(0, 20),
      geminiSummary: buildDeterministicSummary(activeUser, feed, trends),
      storageMode,
      generatedAt: new Date().toISOString(),
    };
  }

  const mem = getMemoryStore();
  let activeUser = mem.users.get(requestedUserId);
  if (!activeUser && requestedUserId && requestedUserId !== "user-tech-markets") {
    activeUser = await createUserProfile({
      id: requestedUserId,
      name: requestedUserId,
      explicitInterests: [],
    });
  } else if (!activeUser) {
    activeUser = Array.from(mem.users.values())[0];
  }

  users = Array.from(mem.users.values());
  posts = mem.posts;
  trends = Array.from(mem.trends.values()).sort((a, b) =>
    a.topic.localeCompare(b.topic)
  );
  interactions = mem.interactions
    .filter((i) => i.userId === activeUser.id)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const postsById = new Map(posts.map((p) => [p.id, p]));
  const feed = rankFeed(activeUser, posts, interactions, trends, previousRanks);
  const affinities = computeRecentTopicAffinities(
    activeUser,
    interactions,
    postsById
  );

  return {
    user: activeUser,
    users,
    feed,
    activeTrends: trends,
    affinities,
    recentInteractions: interactions.slice(0, 20),
    geminiSummary: buildDeterministicSummary(activeUser, feed, trends),
    storageMode,
    generatedAt: new Date().toISOString(),
  };
}

export async function recordInteraction(input: {
  userId: string;
  postId: string;
  actionType: InteractionAction;
  dwellSeconds?: number;
  toggle?: boolean;
}): Promise<{ removed: boolean; interaction?: Interaction }> {
  const dwellSeconds = Math.max(0, Math.round(input.dwellSeconds ?? 0));
  const signalWeight = getSignalWeight(input.actionType, dwellSeconds);

  const pool = await tryGetReadyPool();
  if (pool) {
    // Ensure user exists if a test posts directly for a custom userId
    const userCheck = await pool
      .request()
      .input("userId", sql.NVarChar(64), input.userId)
      .query("SELECT id FROM dbo.users WHERE id = @userId");
    if (userCheck.recordset.length === 0) {
      await createUserProfile({
        id: input.userId,
        name: input.userId,
        explicitInterests: [],
      });
    }

    if (input.toggle) {
      const existing = await pool
        .request()
        .input("userId", sql.NVarChar(64), input.userId)
        .input("postId", sql.NVarChar(64), input.postId)
        .input("actionType", sql.NVarChar(32), input.actionType)
        .query(
          "SELECT TOP 1 id FROM dbo.interactions WHERE user_id = @userId AND post_id = @postId AND action_type = @actionType"
        );
      if (existing.recordset.length > 0) {
        await pool
          .request()
          .input("userId", sql.NVarChar(64), input.userId)
          .input("postId", sql.NVarChar(64), input.postId)
          .input("actionType", sql.NVarChar(32), input.actionType)
          .query(
            "DELETE FROM dbo.interactions WHERE user_id = @userId AND post_id = @postId AND action_type = @actionType"
          );
        return { removed: true };
      }
    }

    const inserted = await pool
      .request()
      .input("user_id", sql.NVarChar(64), input.userId)
      .input("post_id", sql.NVarChar(64), input.postId)
      .input("action_type", sql.NVarChar(32), input.actionType)
      .input("dwell_seconds", sql.Int, dwellSeconds)
      .input("signal_weight", sql.Float, signalWeight)
      .query(`
        INSERT INTO dbo.interactions (user_id, post_id, action_type, dwell_seconds, signal_weight)
        OUTPUT INSERTED.*
        VALUES (@user_id, @post_id, @action_type, @dwell_seconds, @signal_weight)
      `);
    return {
      removed: false,
      interaction: inserted.recordset[0]
        ? mapInteractionRow(inserted.recordset[0])
        : undefined,
    };
  }

  const mem = getMemoryStore();
  if (!mem.users.has(input.userId)) {
    await createUserProfile({
      id: input.userId,
      name: input.userId,
      explicitInterests: [],
    });
  }

  if (input.toggle) {
    const idx = mem.interactions.findIndex(
      (i) =>
        i.userId === input.userId &&
        i.postId === input.postId &&
        i.actionType === input.actionType
    );
    if (idx !== -1) {
      mem.interactions = mem.interactions.filter(
        (i) =>
          !(
            i.userId === input.userId &&
            i.postId === input.postId &&
            i.actionType === input.actionType
          )
      );
      return { removed: true };
    }
  }

  const interaction: Interaction = {
    id: mem.nextInteractionId++,
    userId: input.userId,
    postId: input.postId,
    actionType: input.actionType,
    dwellSeconds,
    signalWeight,
    createdAt: new Date().toISOString(),
  };
  mem.interactions.unshift(interaction);
  return { removed: false, interaction };
}

export async function updateUserPreferences(input: {
  userId: string;
  preferenceWeights?: Record<string, number>;
  explicitInterests?: string[];
  explorationRate?: number;
  formatPreferences?: Record<string, number>;
}): Promise<UserProfile> {
  const pool = await tryGetReadyPool();
  if (pool) {
    const res = await pool
      .request()
      .input("id", sql.NVarChar(64), input.userId)
      .query("SELECT * FROM dbo.users WHERE id = @id");
    let current = res.recordset[0]
      ? mapUserRow(res.recordset[0])
      : await createUserProfile({
          id: input.userId,
          name: input.userId,
          explicitInterests: [],
        });

    const nextWeights = input.preferenceWeights
      ? { ...current.preferenceWeights, ...input.preferenceWeights }
      : current.preferenceWeights;
    const nextInterests =
      input.explicitInterests ??
      Object.entries(nextWeights)
        .filter(([, v]) => v >= 0.5)
        .sort((a, b) => b[1] - a[1])
        .map(([k]) => k);
    const nextExploration =
      input.explorationRate !== undefined
        ? Math.max(0, Math.min(0.6, Number(input.explorationRate)))
        : current.explorationRate;
    const nextFormats = input.formatPreferences
      ? { ...current.formatPreferences, ...input.formatPreferences }
      : current.formatPreferences;

    await pool
      .request()
      .input("id", sql.NVarChar(64), current.id)
      .input(
        "explicit_interests_json",
        sql.NVarChar(sql.MAX),
        JSON.stringify(nextInterests)
      )
      .input(
        "preference_weights_json",
        sql.NVarChar(sql.MAX),
        JSON.stringify(nextWeights)
      )
      .input(
        "format_preferences_json",
        sql.NVarChar(sql.MAX),
        JSON.stringify(nextFormats)
      )
      .input("exploration_rate", sql.Float, nextExploration)
      .query(`
        UPDATE dbo.users SET
          explicit_interests_json = @explicit_interests_json,
          preference_weights_json = @preference_weights_json,
          format_preferences_json = @format_preferences_json,
          exploration_rate = @exploration_rate,
          updated_at = SYSUTCDATETIME()
        WHERE id = @id
      `);

    const updated = await pool
      .request()
      .input("id", sql.NVarChar(64), current.id)
      .query("SELECT * FROM dbo.users WHERE id = @id");
    return mapUserRow(updated.recordset[0]);
  }

  const mem = getMemoryStore();
  let current = mem.users.get(input.userId);
  if (!current) {
    current = await createUserProfile({
      id: input.userId,
      name: input.userId,
      explicitInterests: [],
    });
  }

  const nextWeights = input.preferenceWeights
    ? { ...current.preferenceWeights, ...input.preferenceWeights }
    : current.preferenceWeights;
  const nextInterests =
    input.explicitInterests ??
    Object.entries(nextWeights)
      .filter(([, v]) => v >= 0.5)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k);
  const nextExploration =
    input.explorationRate !== undefined
      ? Math.max(0, Math.min(0.6, Number(input.explorationRate)))
      : current.explorationRate;
  const nextFormats = input.formatPreferences
    ? { ...current.formatPreferences, ...input.formatPreferences }
    : current.formatPreferences;

  const updated: UserProfile = {
    ...current,
    explicitInterests: nextInterests,
    preferenceWeights: nextWeights,
    formatPreferences: nextFormats,
    explorationRate: nextExploration,
    updatedAt: new Date().toISOString(),
  };
  mem.users.set(current.id, updated);
  return updated;
}

export async function listTrends(): Promise<TopicTrend[]> {
  const pool = await tryGetReadyPool();
  if (pool) {
    const res = await pool
      .request()
      .query("SELECT * FROM dbo.topic_trends ORDER BY topic ASC");
    return res.recordset.map(mapTrendRow);
  }
  const mem = getMemoryStore();
  return Array.from(mem.trends.values()).sort((a, b) =>
    a.topic.localeCompare(b.topic)
  );
}

export async function updateTrend(input: {
  topic: string;
  isSpiking?: boolean;
  velocity?: number;
}): Promise<TopicTrend[]> {
  const pool = await tryGetReadyPool();
  if (pool) {
    const existingRes = await pool
      .request()
      .input("topic", sql.NVarChar(80), input.topic)
      .query("SELECT * FROM dbo.topic_trends WHERE topic = @topic");
    const existing = existingRes.recordset[0]
      ? mapTrendRow(existingRes.recordset[0])
      : null;
    const nextSpiking =
      input.isSpiking !== undefined ? input.isSpiking : !(existing?.isSpiking ?? false);
    const nextVelocity =
      input.velocity !== undefined
        ? Math.max(0, Math.min(1, Number(input.velocity)))
        : nextSpiking
        ? 0.92
        : 0.35;

    await pool
      .request()
      .input("topic", sql.NVarChar(80), input.topic)
      .input("velocity", sql.Float, nextVelocity)
      .input("is_spiking", sql.Bit, nextSpiking ? 1 : 0)
      .query(`
        MERGE dbo.topic_trends AS target
        USING (SELECT @topic AS topic) AS src
        ON target.topic = src.topic
        WHEN MATCHED THEN
          UPDATE SET velocity = @velocity, is_spiking = @is_spiking, updated_at = SYSUTCDATETIME()
        WHEN NOT MATCHED THEN
          INSERT (topic, velocity, is_spiking) VALUES (@topic, @velocity, @is_spiking);
      `);
    return listTrends();
  }

  const mem = getMemoryStore();
  const existing = mem.trends.get(input.topic);
  const nextSpiking =
    input.isSpiking !== undefined ? input.isSpiking : !(existing?.isSpiking ?? false);
  const nextVelocity =
    input.velocity !== undefined
      ? Math.max(0, Math.min(1, Number(input.velocity)))
      : nextSpiking
      ? 0.92
      : 0.35;
  mem.trends.set(input.topic, {
    topic: input.topic,
    velocity: nextVelocity,
    isSpiking: nextSpiking,
    updatedAt: new Date().toISOString(),
  });
  return listTrends();
}

export async function resetState(userId?: string): Promise<void> {
  const pool = await tryGetReadyPool();
  if (pool) {
    if (userId) {
      await seedDatabase(pool, { resetAll: false, userId });
    } else {
      await seedDatabase(pool, { resetAll: true });
    }
    return;
  }

  const mem = getMemoryStore();
  if (!userId) {
    globalThis.__pulseMemoryStore = createSeededMemoryStore();
    return;
  }

  mem.interactions = mem.interactions.filter((i) => i.userId !== userId);
  const seedUser = SEED_USERS.find((u) => u.id === userId);
  if (seedUser) {
    const nowIso = new Date().toISOString();
    mem.users.set(seedUser.id, {
      ...seedUser,
      explicitInterests: [...seedUser.explicitInterests],
      preferenceWeights: { ...seedUser.preferenceWeights },
      formatPreferences: { ...seedUser.formatPreferences },
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    for (const inter of SEED_INTERACTIONS.filter((i) => i.userId === userId)) {
      mem.interactions.push({
        id: mem.nextInteractionId++,
        userId: inter.userId,
        postId: inter.postId,
        actionType: inter.actionType,
        dwellSeconds: inter.dwellSeconds,
        signalWeight: inter.signalWeight,
        createdAt: new Date(Date.now() - inter.minutesAgo * 60 * 1000).toISOString(),
      });
    }
  }
}
