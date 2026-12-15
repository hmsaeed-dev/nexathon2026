import type { ContentPost, TopicTrend, UserProfile } from "@/types";

export const SEED_USERS: Omit<UserProfile, "createdAt" | "updatedAt">[] = [
  {
    id: "user-systems",
    name: "Amina Tariq",
    handle: "@amina_sys",
    bio: "Distributed systems engineer exploring ML infra and high-throughput databases.",
    explicitInterests: ["distributed-systems", "ai-infra", "databases"],
    preferenceWeights: {
      "distributed-systems": 0.95,
      "ai-infra": 0.85,
      databases: 0.8,
    },
    formatPreferences: { "deep-dive": 0.9, article: 0.7 },
    explorationRate: 0.15,
  },
  {
    id: "user-design",
    name: "Zain Malik",
    handle: "@zain_ui",
    bio: "Product designer focused on typography, motion systems, and creative tooling.",
    explicitInterests: ["design-systems", "typography", "frontend-motion"],
    preferenceWeights: {
      "design-systems": 0.95,
      typography: 0.85,
      "frontend-motion": 0.8,
    },
    formatPreferences: { "case-study": 0.9, video: 0.75 },
    explorationRate: 0.2,
  },
  {
    id: "user-science",
    name: "Dr. Sara Khan",
    handle: "@sara_bio",
    bio: "Computational biologist following longevity science, endurance training, and climate tech.",
    explicitInterests: ["biotech", "sports-science", "climate-tech"],
    preferenceWeights: {
      biotech: 0.9,
      "sports-science": 0.85,
      "climate-tech": 0.75,
    },
    formatPreferences: { article: 0.85, tutorial: 0.6 },
    explorationRate: 0.18,
  },
];

export const SEED_TRENDS: Omit<TopicTrend, "updatedAt">[] = [
  { topic: "ai-infra", velocity: 0.6, isSpiking: false },
  { topic: "distributed-systems", velocity: 0.35, isSpiking: false },
  { topic: "design-systems", velocity: 0.4, isSpiking: false },
  { topic: "climate-tech", velocity: 0.5, isSpiking: false },
];

export const SEED_POSTS: ContentPost[] = [];
