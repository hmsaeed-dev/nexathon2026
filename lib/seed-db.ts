import { sql, type ConnectionPool } from "./db.ts";
import {
  SEED_INTERACTIONS,
  SEED_POSTS,
  SEED_TRENDS,
  SEED_USERS,
} from "./seed.ts";

let seededOnce = false;

/**
 * Ensures the Azure SQL database has the curated MIND seed data if empty.
 */
export async function ensureSeeded(pool: ConnectionPool): Promise<void> {
  if (seededOnce) return;

  const countResult = await pool
    .request()
    .query("SELECT COUNT(*) AS cnt FROM dbo.posts");
  const count = Number(countResult.recordset[0]?.cnt ?? 0);

  if (count === 0) {
    await seedDatabase(pool, { resetAll: false });
  }
  seededOnce = true;
}

/**
 * Resets a single user back to seed state, or re-seeds the entire database.
 */
export async function seedDatabase(
  pool: ConnectionPool,
  options: { resetAll?: boolean; userId?: string } = {}
): Promise<void> {
  const { resetAll = true, userId } = options;

  if (userId && !resetAll) {
    await pool
      .request()
      .input("userId", sql.NVarChar(64), userId)
      .query("DELETE FROM dbo.interactions WHERE user_id = @userId");

    const seedUser = SEED_USERS.find((u) => u.id === userId);
    if (seedUser) {
      await upsertUser(pool, seedUser);
      for (const inter of SEED_INTERACTIONS.filter((i) => i.userId === userId)) {
        await insertSeedInteraction(pool, inter);
      }
    }
    return;
  }

  // Full reset
  await pool.request().query(`
    DELETE FROM dbo.interactions;
    DELETE FROM dbo.topic_trends;
    DELETE FROM dbo.posts;
    DELETE FROM dbo.users;
  `);

  for (const user of SEED_USERS) {
    await upsertUser(pool, user);
  }

  for (const post of SEED_POSTS) {
    await pool
      .request()
      .input("id", sql.NVarChar(64), post.id)
      .input("title", sql.NVarChar(240), post.title)
      .input("summary", sql.NVarChar(1000), post.summary)
      .input("creator_id", sql.NVarChar(64), post.creatorId)
      .input("creator_name", sql.NVarChar(120), post.creatorName)
      .input("primary_topic", sql.NVarChar(80), post.primaryTopic)
      .input("tags_json", sql.NVarChar(sql.MAX), JSON.stringify(post.tags))
      .input("format", sql.NVarChar(40), post.format)
      .input("popularity_score", sql.Float, post.popularityScore)
      .input("trend_velocity", sql.Float, post.trendVelocity)
      .input("quality_score", sql.Float, post.qualityScore)
      .input("published_at", sql.DateTime2, new Date(post.publishedAt))
      .query(`
        INSERT INTO dbo.posts (
          id, title, summary, creator_id, creator_name, primary_topic,
          tags_json, format, popularity_score, trend_velocity, quality_score, published_at
        ) VALUES (
          @id, @title, @summary, @creator_id, @creator_name, @primary_topic,
          @tags_json, @format, @popularity_score, @trend_velocity, @quality_score, @published_at
        )
      `);
  }

  for (const trend of SEED_TRENDS) {
    await pool
      .request()
      .input("topic", sql.NVarChar(80), trend.topic)
      .input("velocity", sql.Float, trend.velocity)
      .input("is_spiking", sql.Bit, trend.isSpiking ? 1 : 0)
      .query(`
        INSERT INTO dbo.topic_trends (topic, velocity, is_spiking)
        VALUES (@topic, @velocity, @is_spiking)
      `);
  }

  for (const inter of SEED_INTERACTIONS) {
    await insertSeedInteraction(pool, inter);
  }

  seededOnce = true;
}

async function upsertUser(
  pool: ConnectionPool,
  user: (typeof SEED_USERS)[number]
): Promise<void> {
  await pool
    .request()
    .input("id", sql.NVarChar(64), user.id)
    .input("name", sql.NVarChar(120), user.name)
    .input("handle", sql.NVarChar(80), user.handle)
    .input("bio", sql.NVarChar(500), user.bio ?? null)
    .input(
      "explicit_interests_json",
      sql.NVarChar(sql.MAX),
      JSON.stringify(user.explicitInterests)
    )
    .input(
      "preference_weights_json",
      sql.NVarChar(sql.MAX),
      JSON.stringify(user.preferenceWeights)
    )
    .input(
      "format_preferences_json",
      sql.NVarChar(sql.MAX),
      JSON.stringify(user.formatPreferences)
    )
    .input("exploration_rate", sql.Float, user.explorationRate)
    .query(`
      MERGE dbo.users AS target
      USING (SELECT @id AS id) AS src
      ON target.id = src.id
      WHEN MATCHED THEN
        UPDATE SET
          name = @name,
          handle = @handle,
          bio = @bio,
          explicit_interests_json = @explicit_interests_json,
          preference_weights_json = @preference_weights_json,
          format_preferences_json = @format_preferences_json,
          exploration_rate = @exploration_rate,
          updated_at = SYSUTCDATETIME()
      WHEN NOT MATCHED THEN
        INSERT (
          id, name, handle, bio, explicit_interests_json,
          preference_weights_json, format_preferences_json, exploration_rate
        )
        VALUES (
          @id, @name, @handle, @bio, @explicit_interests_json,
          @preference_weights_json, @format_preferences_json, @exploration_rate
        );
    `);
}

async function insertSeedInteraction(
  pool: ConnectionPool,
  inter: (typeof SEED_INTERACTIONS)[number]
): Promise<void> {
  const createdAt = new Date(Date.now() - inter.minutesAgo * 60 * 1000);
  await pool
    .request()
    .input("user_id", sql.NVarChar(64), inter.userId)
    .input("post_id", sql.NVarChar(64), inter.postId)
    .input("action_type", sql.NVarChar(32), inter.actionType)
    .input("dwell_seconds", sql.Int, inter.dwellSeconds)
    .input("signal_weight", sql.Float, inter.signalWeight)
    .input("created_at", sql.DateTime2, createdAt)
    .query(`
      INSERT INTO dbo.interactions (
        user_id, post_id, action_type, dwell_seconds, signal_weight, created_at
      )
      VALUES (
        @user_id, @post_id, @action_type, @dwell_seconds, @signal_weight, @created_at
      )
    `);
}
