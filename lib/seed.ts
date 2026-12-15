import mindSeed from "./mind-seed.json" with { type: "json" };
import type {
  ContentFormat,
  ContentPost,
  InteractionAction,
  TopicTrend,
  UserProfile,
} from "../types/index.ts";
import { getSignalWeight } from "./signals.ts";

interface RawMindArticle {
  id: string;
  title: string;
  summary: string;
  primaryTopic: string;
  mindCategory: string;
  subcategory: string;
  tags: string[];
  url: string;
}

const CREATORS_BY_TOPIC: Record<string, { id: string; name: string }[]> = {
  technology: [
    { id: "creator-tech-1", name: "MSN Tech Desk" },
    { id: "creator-tech-2", name: "Silicon Brief" },
  ],
  news: [
    { id: "creator-news-1", name: "World Wire" },
    { id: "creator-news-2", name: "Capitol Dispatch" },
  ],
  finance: [
    { id: "creator-fin-1", name: "Markets & Policy" },
    { id: "creator-fin-2", name: "Personal Wealth Lab" },
  ],
  sports: [
    { id: "creator-spt-1", name: "Sideline Report" },
    { id: "creator-spt-2", name: "Pro League Wire" },
  ],
  health: [
    { id: "creator-hlt-1", name: "Health & Longevity" },
    { id: "creator-hlt-2", name: "Clinical Digest" },
  ],
  travel: [
    { id: "creator-trv-1", name: "Atlas & Routes" },
    { id: "creator-trv-2", name: "City Dispatch" },
  ],
  foodanddrink: [
    { id: "creator-fod-1", name: "Test Kitchen" },
    { id: "creator-fod-2", name: "Culinary Notes" },
  ],
  autos: [
    { id: "creator-aut-1", name: "Torque & Track" },
    { id: "creator-aut-2", name: "Mobility Weekly" },
  ],
};

const FORMATS: ContentFormat[] = [
  "article",
  "case-study",
  "tutorial",
  "thread",
  "video",
];

// Deterministic popularity baseline where several viral sports/food/auto items
// score high globally (0.86-0.96), while niche tech/finance/health stories
// sit lower (0.28-0.55) so personalization visibly beats popularity-only ranking.
const VIRAL_POST_IDS = new Set([
  "N124534",
  "N96395",
  "N46520",
  "N5219",
  "N42639",
  "N50737",
  "N93187",
  "N23144",
]);

const BASE_TIMESTAMP_MS = Date.parse("2026-12-15T10:00:00.000Z");

export const SEED_POSTS: ContentPost[] = (
  mindSeed.articles as RawMindArticle[]
).map((article, idx) => {
  const creators = CREATORS_BY_TOPIC[article.primaryTopic] ?? [
    { id: "creator-general", name: "Editorial Desk" },
  ];
  const creator = creators[idx % creators.length];
  const format = FORMATS[idx % FORMATS.length];
  const isViral = VIRAL_POST_IDS.has(article.id);

  // Spread popularity deterministically between viral (~0.9) and niche (~0.32-0.58)
  const popularityScore = isViral
    ? Number((0.86 + (idx % 5) * 0.025).toFixed(3))
    : Number((0.3 + ((idx * 7) % 10) * 0.028).toFixed(3));

  const qualityScore = Number((0.68 + ((idx * 3) % 8) * 0.035).toFixed(3));
  const trendVelocity = Number((((idx * 5) % 9) * 0.05).toFixed(3));
  const hoursAgo = 2 + ((idx * 3) % 68);
  const publishedAt = new Date(
    BASE_TIMESTAMP_MS - hoursAgo * 3600 * 1000
  ).toISOString();

  return {
    id: article.id,
    title: article.title,
    summary: article.summary,
    creatorId: creator.id,
    creatorName: creator.name,
    primaryTopic: article.primaryTopic,
    tags: article.tags,
    format,
    popularityScore,
    trendVelocity,
    qualityScore,
    publishedAt,
  };
});

export const SEED_USERS: Omit<UserProfile, "createdAt" | "updatedAt">[] = [
  {
    id: "user-tech-markets",
    name: "Amina Tariq",
    handle: "@amina_tech",
    bio: "Tech & policy reader tracking consumer hardware, security, and personal finance.",
    explicitInterests: ["technology", "finance", "news"],
    preferenceWeights: {
      technology: 0.95,
      finance: 0.85,
      news: 0.6,
    },
    formatPreferences: { article: 0.85, "case-study": 0.75 },
    explorationRate: 0.15,
  },
  {
    id: "user-health-life",
    name: "Dr. Sara Khan",
    handle: "@sara_wellness",
    bio: "Preventive health reader interested in nutrition, food culture, and weekend travel.",
    explicitInterests: ["health", "foodanddrink", "travel"],
    preferenceWeights: {
      health: 0.95,
      foodanddrink: 0.8,
      travel: 0.65,
    },
    formatPreferences: { article: 0.9, tutorial: 0.7 },
    explorationRate: 0.18,
  },
  {
    id: "user-sports-auto",
    name: "Zain Malik",
    handle: "@zain_sports",
    bio: "Follows pro leagues, performance vehicles, and breaking national stories.",
    explicitInterests: ["sports", "autos", "news"],
    preferenceWeights: {
      sports: 0.95,
      autos: 0.85,
      news: 0.55,
    },
    formatPreferences: { video: 0.85, thread: 0.75 },
    explorationRate: 0.15,
  },
  {
    id: "user-cold-start",
    name: "New Explorer",
    handle: "@explorer_01",
    bio: "Cold-start profile with zero explicit topics or prior activity (for hidden test verification).",
    explicitInterests: [],
    preferenceWeights: {},
    formatPreferences: {},
    explorationRate: 0.3,
  },
];

export const SEED_TRENDS: Omit<TopicTrend, "updatedAt">[] = [
  { topic: "technology", velocity: 0.45, isSpiking: false },
  { topic: "finance", velocity: 0.35, isSpiking: false },
  { topic: "news", velocity: 0.5, isSpiking: false },
  { topic: "sports", velocity: 0.4, isSpiking: false },
  { topic: "health", velocity: 0.35, isSpiking: false },
  { topic: "travel", velocity: 0.25, isSpiking: false },
  { topic: "foodanddrink", velocity: 0.3, isSpiking: false },
  { topic: "autos", velocity: 0.3, isSpiking: false },
];

export interface SeedInteractionSeed {
  userId: string;
  postId: string;
  actionType: InteractionAction;
  dwellSeconds: number;
  signalWeight: number;
  minutesAgo: number;
}

export const SEED_INTERACTIONS: SeedInteractionSeed[] = [
  // Amina: active in tech & finance, skipped sports
  {
    userId: "user-tech-markets",
    postId: "N127985",
    actionType: "bookmark",
    dwellSeconds: 185,
    signalWeight: getSignalWeight("bookmark", 185),
    minutesAgo: 45,
  },
  {
    userId: "user-tech-markets",
    postId: "N11163",
    actionType: "like",
    dwellSeconds: 120,
    signalWeight: getSignalWeight("like", 120),
    minutesAgo: 90,
  },
  {
    userId: "user-tech-markets",
    postId: "N124534",
    actionType: "skip",
    dwellSeconds: 3,
    signalWeight: getSignalWeight("skip", 3),
    minutesAgo: 120,
  },
  // Dr. Sara: active in health & food
  {
    userId: "user-health-life",
    postId: "N17957",
    actionType: "like",
    dwellSeconds: 140,
    signalWeight: getSignalWeight("like", 140),
    minutesAgo: 35,
  },
  {
    userId: "user-health-life",
    postId: "N46520",
    actionType: "read",
    dwellSeconds: 95,
    signalWeight: getSignalWeight("read", 95),
    minutesAgo: 80,
  },
  // Zain: active in sports & autos
  {
    userId: "user-sports-auto",
    postId: "N108378",
    actionType: "bookmark",
    dwellSeconds: 160,
    signalWeight: getSignalWeight("bookmark", 160),
    minutesAgo: 25,
  },
  {
    userId: "user-sports-auto",
    postId: "N96395",
    actionType: "like",
    dwellSeconds: 110,
    signalWeight: getSignalWeight("like", 110),
    minutesAgo: 60,
  },
];
