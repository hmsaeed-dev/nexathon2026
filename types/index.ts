export type ContentFormat =
  | "article"
  | "video"
  | "thread"
  | "case-study"
  | "tutorial";

export type InteractionAction =
  | "like"
  | "bookmark"
  | "read"
  | "share"
  | "skip"
  | "hide"
  | "dwell";

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  bio: string | null;
  explicitInterests: string[];
  preferenceWeights: Record<string, number>;
  formatPreferences: Record<string, number>;
  explorationRate: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPost {
  id: string;
  title: string;
  summary: string;
  creatorId: string;
  creatorName: string;
  primaryTopic: string;
  tags: string[];
  format: ContentFormat;
  popularityScore: number;
  trendVelocity: number;
  qualityScore: number;
  publishedAt: string;
}

export interface Interaction {
  id: number;
  userId: string;
  postId: string;
  actionType: InteractionAction;
  dwellSeconds: number;
  signalWeight: number;
  createdAt: string;
}

export interface TopicTrend {
  topic: string;
  velocity: number;
  isSpiking: boolean;
  updatedAt: string;
}

export interface ScoreBreakdown {
  interestMatch: number;
  recentAffinity: number;
  trendAdaptation: number;
  freshness: number;
  diversityPenalty: number;
  explorationBonus: number;
  finalScore: number;
  reasons: string[];
}

export interface RankedPost extends ContentPost {
  rank: number;
  previousRank?: number;
  popularityRank?: number;
  score: ScoreBreakdown;
}

export interface FeedResponse {
  user: UserProfile;
  users?: UserProfile[];
  feed: RankedPost[];
  activeTrends: TopicTrend[];
  affinities?: Record<string, number>;
  recentInteractions?: Interaction[];
  geminiSummary?: string;
  storageMode?: "azure-sql" | "memory-fallback";
  generatedAt: string;
}
