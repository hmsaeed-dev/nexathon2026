-- Azure SQL Server (T-SQL) Schema for Adaptive Recommendation Engine
-- Idempotent: safe to run multiple times against the `nexathon` database.

IF OBJECT_ID(N'dbo.interactions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.interactions (
        id              BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        user_id         NVARCHAR(64) NOT NULL,
        post_id         NVARCHAR(64) NOT NULL,
        action_type     NVARCHAR(32) NOT NULL, -- 'like' | 'bookmark' | 'read' | 'share' | 'skip' | 'hide' | 'dwell'
        dwell_seconds   INT NOT NULL CONSTRAINT DF_interactions_dwell DEFAULT 0,
        signal_weight   FLOAT NOT NULL,
        created_at      DATETIME2 NOT NULL CONSTRAINT DF_interactions_created DEFAULT SYSUTCDATETIME()
    );
END;

IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.users (
        id                      NVARCHAR(64) NOT NULL PRIMARY KEY,
        name                    NVARCHAR(120) NOT NULL,
        handle                  NVARCHAR(80) NOT NULL,
        bio                     NVARCHAR(500) NULL,
        explicit_interests_json NVARCHAR(MAX) NOT NULL CONSTRAINT DF_users_interests DEFAULT N'[]',
        preference_weights_json NVARCHAR(MAX) NOT NULL CONSTRAINT DF_users_weights DEFAULT N'{}',
        format_preferences_json NVARCHAR(MAX) NOT NULL CONSTRAINT DF_users_formats DEFAULT N'{}',
        exploration_rate        FLOAT NOT NULL CONSTRAINT DF_users_explore DEFAULT 0.15,
        created_at              DATETIME2 NOT NULL CONSTRAINT DF_users_created DEFAULT SYSUTCDATETIME(),
        updated_at              DATETIME2 NOT NULL CONSTRAINT DF_users_updated DEFAULT SYSUTCDATETIME()
    );
END;

IF OBJECT_ID(N'dbo.posts', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.posts (
        id               NVARCHAR(64) NOT NULL PRIMARY KEY,
        title            NVARCHAR(240) NOT NULL,
        summary          NVARCHAR(1000) NOT NULL,
        creator_id       NVARCHAR(64) NOT NULL,
        creator_name     NVARCHAR(120) NOT NULL,
        primary_topic    NVARCHAR(80) NOT NULL,
        tags_json        NVARCHAR(MAX) NOT NULL CONSTRAINT DF_posts_tags DEFAULT N'[]',
        format           NVARCHAR(40) NOT NULL, -- 'article' | 'video' | 'thread' | 'case-study' | 'tutorial'
        popularity_score FLOAT NOT NULL CONSTRAINT DF_posts_pop DEFAULT 0,
        trend_velocity   FLOAT NOT NULL CONSTRAINT DF_posts_trend DEFAULT 0,
        quality_score    FLOAT NOT NULL CONSTRAINT DF_posts_quality DEFAULT 0.7,
        published_at     DATETIME2 NOT NULL CONSTRAINT DF_posts_published DEFAULT SYSUTCDATETIME(),
        created_at       DATETIME2 NOT NULL CONSTRAINT DF_posts_created DEFAULT SYSUTCDATETIME()
    );
END;

IF OBJECT_ID(N'dbo.topic_trends', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.topic_trends (
        topic       NVARCHAR(80) NOT NULL PRIMARY KEY,
        velocity    FLOAT NOT NULL CONSTRAINT DF_trends_velocity DEFAULT 0,
        is_spiking  BIT NOT NULL CONSTRAINT DF_trends_spiking DEFAULT 0,
        updated_at  DATETIME2 NOT NULL CONSTRAINT DF_trends_updated DEFAULT SYSUTCDATETIME()
    );
END;

-- Foreign Keys (added only if missing)
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_interactions_users')
BEGIN
    ALTER TABLE dbo.interactions
        ADD CONSTRAINT FK_interactions_users
        FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE CASCADE;
END;

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = N'FK_interactions_posts')
BEGIN
    ALTER TABLE dbo.interactions
        ADD CONSTRAINT FK_interactions_posts
        FOREIGN KEY (post_id) REFERENCES dbo.posts(id) ON DELETE CASCADE;
END;

-- Query performance indexes
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_interactions_user_created' AND object_id = OBJECT_ID(N'dbo.interactions'))
BEGIN
    CREATE INDEX IX_interactions_user_created
        ON dbo.interactions (user_id, created_at DESC);
END;

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_posts_topic_published' AND object_id = OBJECT_ID(N'dbo.posts'))
BEGIN
    CREATE INDEX IX_posts_topic_published
        ON dbo.posts (primary_topic, published_at DESC);
END;
