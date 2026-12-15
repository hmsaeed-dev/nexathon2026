# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Hackathon judges and live testers evaluating the Nexathon 2026 "For You?!" adaptive recommendation engine in a browser during live demo and hidden test verification.
- **Core jobs:** Switch between seed personas (and create custom or cold-start users), interact with feed posts (Like, Bookmark/Save, Read, Share, Skip, Hide, Dwell), adjust explicit topic weights and exploration rate, simulate live topic trend spikes, and inspect real-time deterministic re-ranking, rank deltas, popularity-baseline comparison, and diversity enforcement.

## Product Purpose

Deliver a live, cloud-ready adaptive recommendation platform that ranks a real editorial dataset according to each user's explicit interests, decaying behavioral signals, trend velocity, freshness, exploration, and diversity—proving visibly and transparently why personalized ranking beats naive popularity-only feeds.

## Positioning

A glass-box, deterministic adaptive feed that re-ranks immediately on every user signal and trend change without black-box LLM ranking or blocking calls, pairing an Instagram-inspired social feed experience with transparent per-item score breakdowns and Azure SQL persistence.

## Operating Context

- **Challenge context:** Nexathon 2026 ("For You?! — Can You Beat the Algorithm?", 2-hour build/personalise/adapt/deploy brief in `NEXATHON_2026_Participant_Challenge.pdf`).
- **Workspace:** Single-workspace, responsive web application backed by Next.js 15 App Router, TypeScript, Tailwind CSS v4, Azure SQL (`mssql`), and optional `@google/genai` (Gemini) natural-language summaries.
- **Testing & judging:** Both interactive browser evaluation in a single workspace and direct verification via public API endpoints (`/api/health`, `/api/feed`, `/api/interact`, `/api/preferences`, `/api/trends`, `/api/reset`).

## Capabilities and Constraints

- **Immediate deterministic re-ranking:** Ranking runs via `lib/ranking.ts`, `lib/signals.ts`, and `lib/diversity.ts` combining explicit topic weights, time-decayed interaction signals, trend adaptation, freshness, exploration bonus, and MMR-style topic/creator diversity penalties.
- **Transparent explanations:** Each ranked item exposes component scores (`interestMatch`, `recentAffinity`, `trendAdaptation`, `freshness`, `explorationBonus`, `diversityPenalty`, `finalScore`), human-readable `reasons`, rank movement (`previousRank` vs `rank`), and naive `popularityRank` comparison.
- **Edge-case support:** Must handle cold-start users (zero explicit interests and zero interactions), unseen topics (`getTopicVisual` fallback), negative feedback (`Skip`, `Hide`), user signal resets, and graceful Gemini API failures using deterministic fallback explanations.
- **Hard constraints:**
  - Single-workspace, responsive UI (no multi-page auth walls or login gates).
  - No authentication.
  - No LLM-based ranking and no blocking API calls for explanations.
  - All user interactions and preference changes must persist in Azure SQL (`db/schema.sql`) and remain testable through public API endpoints.
- **Staged reference components:** Existing staged files in `components/` (`Feed.tsx`, `FeedCard.tsx`, `PreferencePanel.tsx`, `ScoreBreakdown.tsx`, `UserSelector.tsx`, `CreateUserDialog.tsx`) serve only as functional reference for the brand-new UI architecture.

## Brand Commitments

- **Binding reference:** Instagram-inspired social content platform experience.
- **Working brand name in metadata:** `PulseGram · For You?!` (may be retained or refined within the Instagram-inspired direction).

## Evidence on Hand

- **Editorial dataset:** `lib/mind-seed.json` — 44 Microsoft MIND articles across 8 primary topics (`technology`: 6, `news`: 5, `finance`: 6, `sports`: 6, `health`: 6, `travel`: 5, `foodanddrink`: 5, `autos`: 5) with `id`, `title`, `summary`, `primaryTopic`, `mindCategory`, `subcategory`, `tags`, and `url`. Note: the dataset contains text metadata and links, with no article photographs.
- **Seeded catalog & personas:** `lib/seed.ts` — maps the 44 MIND articles into 5 content formats (`article`, `case-study`, `tutorial`, `thread`, `video`) across 16 topic-aligned creator desks, 4 seed users (`Amina Tariq`, `Dr. Sara Khan`, `Zain Malik`, `New Explorer` cold-start), 8 topic trend records, and initial seed interactions.
- **Database schema & scripts:** `db/schema.sql`, `lib/db.ts`, `lib/seed-db.ts`, `scripts/init-db.ts`, `scripts/seed-db.ts`.
- **Challenge brief:** `NEXATHON_2026_Participant_Challenge.pdf`.

## Product Principles

1. **Deterministic truth first:** Ranking and diversity math must stay predictable, fast, and inspectable; AI summaries explain rather than decide.
2. **Adaptation must be legible:** Every interaction, slider adjustment, or trend spike should visibly shift rank order, deltas, and score telemetry.
3. **Resilience over fragility:** Cold-start profiles, unseen topics, empty/hidden states, and absent Gemini keys must all degrade cleanly.
4. **API & UI parity:** Every user action in the UI maps cleanly to persistent Azure SQL state and public endpoints judges can test independently.

## Accessibility & Inclusion

- Keyboard-accessible controls, semantic landmarks, clear contrast, and responsive layouts across desktop and mobile viewports; no specific WCAG certification level formally specified beyond standard accessible web practices.
