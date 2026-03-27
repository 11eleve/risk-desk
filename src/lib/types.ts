export const MARKETS = ["A", "HK"] as const;
export type Market = (typeof MARKETS)[number];

export const WATCHLIST_BUCKETS = ["holding", "watch"] as const;
export type WatchlistBucket = (typeof WATCHLIST_BUCKETS)[number];

export const EVENT_CATEGORIES = [
  "notice",
  "news",
  "policy",
  "industry",
  "sentiment",
  "price_anomaly"
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const ALERT_SEVERITIES = ["low", "medium", "high", "critical"] as const;
export type AlertSeverity = (typeof ALERT_SEVERITIES)[number];

export const ALERT_DIRECTIONS = ["risk", "opportunity", "mixed"] as const;
export type AlertDirection = (typeof ALERT_DIRECTIONS)[number];

export const ALERT_STATUSES = ["new", "reviewed", "dismissed"] as const;
export type AlertStatus = (typeof ALERT_STATUSES)[number];

export const SOURCE_TYPES = ["exchange", "company", "news", "regulator", "derived", "mock"] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export const RELATION_TYPES = [
  "same_board",
  "same_theme",
  "same_industry",
  "supply_chain",
  "peer",
  "ownership"
] as const;
export type RelationType = (typeof RELATION_TYPES)[number];

export interface WatchlistItem {
  id?: number;
  ticker: string;
  market: Market;
  name?: string | null;
  bucket: WatchlistBucket;
  notes?: string | null;
  createdAt?: Date;
}

export interface EventRecord {
  id?: number;
  source: string;
  sourceType: SourceType;
  publishedAt: Date;
  headline: string;
  summary: string;
  url: string;
  rawRef?: string | null;
  category: EventCategory;
  primaryTicker?: string | null;
  relatedTickers: string[];
  importanceScore: number;
  createdAt?: Date;
}

export interface AlertRecord {
  id?: number;
  ticker: string;
  severity: AlertSeverity;
  direction: AlertDirection;
  title: string;
  thesis: string;
  evidence: string[];
  nextSteps: string;
  status: AlertStatus;
  score: number;
  createdAt?: Date;
}

export interface RelatedTickerRecord {
  id?: number;
  ticker: string;
  relatedTicker: string;
  relationType: RelationType;
  weight: number;
}

export interface ScoringInput {
  sourceType: SourceType | string;
  category: EventCategory | string;
  bucket: WatchlistBucket | string;
  relationDistance: number;
  publishedAt?: Date | string | number;
  importanceScore?: number;
}

export interface SourceEventInput {
  source: string;
  sourceType: SourceType;
  publishedAt: Date;
  headline: string;
  summary: string;
  url: string;
  rawRef?: string | null;
  category: EventCategory;
  primaryTicker?: string | null;
  relatedTickers?: string[];
  importanceScore?: number;
}
