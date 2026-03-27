import { ALERT_SEVERITIES, type AlertSeverity, type ScoringInput } from "./types";

const BASE_SCORE = 20;

const SOURCE_WEIGHTS: Record<string, number> = {
  exchange: 30,
  regulator: 28,
  company: 24,
  news: 18,
  derived: 14,
  mock: 12
};

const CATEGORY_WEIGHTS: Record<string, number> = {
  notice: 25,
  policy: 22,
  price_anomaly: 18,
  news: 16,
  industry: 12,
  sentiment: 8
};

const BUCKET_WEIGHTS: Record<string, number> = {
  holding: 20,
  watch: 8
};

const RECENCY_WINDOWS: Array<{ maxAgeHours: number; weight: number }> = [
  { maxAgeHours: 24, weight: 20 },
  { maxAgeHours: 72, weight: 12 },
  { maxAgeHours: 168, weight: 6 }
];

export function sourceWeight(sourceType: string): number {
  return SOURCE_WEIGHTS[sourceType] ?? 10;
}

export function categoryWeight(category: string): number {
  return CATEGORY_WEIGHTS[category] ?? 10;
}

export function bucketWeight(bucket: string): number {
  return BUCKET_WEIGHTS[bucket] ?? 0;
}

export function recencyWeight(publishedAt?: Date | string | number, now: Date = new Date()): number {
  if (!publishedAt) return 0;

  const published = new Date(publishedAt);
  const ageHours = (now.getTime() - published.getTime()) / (1000 * 60 * 60);

  if (!Number.isFinite(ageHours) || ageHours < 0) {
    return 0;
  }

  for (const window of RECENCY_WINDOWS) {
    if (ageHours <= window.maxAgeHours) {
      return window.weight;
    }
  }

  return 0;
}

export function relationPenalty(relationDistance: number): number {
  if (!Number.isFinite(relationDistance) || relationDistance <= 0) return 0;
  return Math.min(30, relationDistance * 10);
}

export function rankAlert(input: ScoringInput): number {
  const score =
    BASE_SCORE +
    sourceWeight(input.sourceType) +
    categoryWeight(input.category) +
    bucketWeight(input.bucket) +
    recencyWeight(input.publishedAt) +
    (input.importanceScore ?? 0) -
    relationPenalty(input.relationDistance);

  return Math.max(0, Math.round(score));
}

export function scoreEvent(input: ScoringInput): number {
  return rankAlert(input);
}

export function scoreToSeverity(score: number): AlertSeverity {
  if (score >= 90) return "critical";
  if (score >= 70) return "high";
  if (score >= 50) return "medium";
  return "low";
}

export function isKnownSeverity(value: string): value is AlertSeverity {
  return (ALERT_SEVERITIES as readonly string[]).includes(value);
}
