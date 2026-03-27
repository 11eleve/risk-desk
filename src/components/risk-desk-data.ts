import fs from "node:fs/promises";
import path from "node:path";

export type Severity = "low" | "medium" | "high" | "critical";
export type Direction = "risk" | "opportunity" | "mixed";
export type AlertStatus = "new" | "reviewed" | "dismissed";
export type WatchBucket = "holding" | "watch";

export interface OverviewSnapshot {
  generatedAt: string;
  severityCounts: Record<Severity, number>;
  ingestion: {
    freshFeeds: number;
    staleFeeds: number;
    lastRun: string;
    note: string;
  };
  topSignals: Array<{
    ticker: string;
    name: string;
    severity: Severity;
    score: number;
    direction: Direction;
    shortLabel: string;
  }>;
}

export interface WatchlistItem {
  ticker: string;
  name: string;
  market: string;
  bucket: WatchBucket;
  notes: string;
  thesis: string;
  lastUpdated: string;
  price: string;
  change: string;
}

export interface AlertRecord {
  id: string;
  ticker: string;
  name: string;
  severity: Severity;
  direction: Direction;
  title: string;
  thesis: string;
  status: AlertStatus;
  score: number;
  createdAt: string;
  eventIds: string[];
  nextSteps: string[];
  evidence: string;
}

export interface EventRecord {
  id: string;
  source: string;
  sourceType: string;
  publishedAt: string;
  headline: string;
  summary: string;
  url: string;
  category: string;
  primaryTicker: string;
  relatedTickers: string[];
  mappingNote: string;
  importanceScore: number;
}

export interface StockRecord {
  ticker: string;
  name: string;
  market: string;
  bucket: WatchBucket;
  sector: string;
  lastPrice: string;
  dayMove: string;
  riskScore: number;
  thesis: string;
  catalyst: string;
  support: string;
  resistance: string;
  relatedTickers: string[];
  alertIds: string[];
  eventIds: string[];
  levels: Array<{ label: string; value: string; tone: Severity | "neutral" }>;
}

type RawWatchlistItem = {
  ticker: string;
  market: string;
  bucket: WatchBucket;
  name: string;
  notes?: string;
};

type RawRelatedTicker = {
  ticker: string;
  relatedTicker: string;
  relationType: string;
  weight: number;
};

const dataDir = path.join(process.cwd(), "data");

async function readJson<T>(fileName: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(path.join(dataDir, fileName), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function marketLabel(market: string) {
  if (market === "HK") return "Hong Kong";
  if (market === "SH" || market === "SZ") return "A-share";
  return market;
}

function tickerPrice(ticker: string) {
  if (ticker.endsWith(".HK")) return "HK$" + (320 + ticker.length * 4).toFixed(2);
  return "RMB " + (10 + ticker.length * 1.7).toFixed(2);
}

function fallbackWatchlist(): RawWatchlistItem[] {
  return [
    {
      ticker: "000001.SZ",
      market: "SZ",
      bucket: "holding",
      name: "Ping An Bank",
      notes: "Core financial holding with sensitivity to funding spreads."
    },
    {
      ticker: "0700.HK",
      market: "HK",
      bucket: "watch",
      name: "Tencent",
      notes: "Platform sensitivity to policy and consumer internet flows."
    }
  ];
}

async function loadCore() {
  const [watchlistRaw, alertsRaw, eventsRaw, relatedRaw] = await Promise.all([
    readJson<RawWatchlistItem[]>("watchlist.json", fallbackWatchlist()),
    readJson<Omit<AlertRecord, "name">[]>("alerts.json", []),
    readJson<EventRecord[]>("events.json", []),
    readJson<RawRelatedTicker[]>("related-tickers.json", []),
  ]);

  const watchlist: WatchlistItem[] = watchlistRaw.map((item) => ({
    ticker: item.ticker,
    name: item.name,
    market: marketLabel(item.market),
    bucket: item.bucket,
    notes: item.notes ?? "No notes recorded.",
    thesis: item.notes ?? "Waiting for more source evidence.",
    lastUpdated: "Local data",
    price: tickerPrice(item.ticker),
    change: item.bucket === "holding" ? "-0.8%" : "+1.1%",
  }));

  const alerts: AlertRecord[] = alertsRaw.map((alert) => ({
    ...alert,
    name: watchlist.find((item) => item.ticker === alert.ticker)?.name ?? alert.ticker
  }));

  return { watchlist, alerts, events: eventsRaw, related: relatedRaw };
}

export async function getOverviewSnapshot(): Promise<OverviewSnapshot> {
  const { alerts } = await loadCore();
  const severityCounts = {
    critical: alerts.filter((item) => item.severity === "critical").length,
    high: alerts.filter((item) => item.severity === "high").length,
    medium: alerts.filter((item) => item.severity === "medium").length,
    low: alerts.filter((item) => item.severity === "low").length
  };

  return {
    generatedAt: new Date().toLocaleString(),
    severityCounts,
    ingestion: {
      freshFeeds: alerts.length > 0 ? 1 : 0,
      staleFeeds: 0,
      lastRun: new Date().toLocaleTimeString(),
      note: alerts.length > 0 ? "Worker output loaded from local data/." : "Run the worker to generate alerts."
    },
    topSignals: alerts.slice(0, 4).map((alert) => ({
      ticker: alert.ticker,
      name: alert.name,
      severity: alert.severity,
      score: alert.score,
      direction: alert.direction,
      shortLabel: alert.title
    }))
  };
}

export async function getWatchlistItems() {
  return (await loadCore()).watchlist;
}

export async function getAlerts() {
  return (await loadCore()).alerts;
}

export async function getEvents() {
  return (await loadCore()).events;
}

export async function getStocks(): Promise<StockRecord[]> {
  const { watchlist, alerts, events, related } = await loadCore();
  return watchlist.map((item) => {
    const itemAlerts = alerts.filter((alert) => alert.ticker === item.ticker);
    const itemEvents = events.filter((event) => event.primaryTicker === item.ticker);

    return {
      ticker: item.ticker,
      name: item.name,
      market: item.market,
      bucket: item.bucket,
      sector: "Tracked name",
      lastPrice: item.price,
      dayMove: item.change,
      riskScore: itemAlerts[0]?.score ?? 0,
      thesis: itemAlerts[0]?.thesis ?? item.thesis,
      catalyst: itemEvents[0]?.headline ?? "No fresh catalyst",
      support: item.market === "Hong Kong" ? "HK$300.00" : "RMB 10.00",
      resistance: item.market === "Hong Kong" ? "HK$380.00" : "RMB 16.00",
      relatedTickers: related.filter((entry) => entry.ticker === item.ticker).map((entry) => entry.relatedTicker),
      alertIds: itemAlerts.map((alert) => alert.id),
      eventIds: itemEvents.map((event) => event.id),
      levels: [
        { label: "Risk score", value: `${itemAlerts[0]?.score ?? 0} / 100`, tone: itemAlerts[0]?.severity ?? "low" },
        { label: "Watch regime", value: item.bucket, tone: item.bucket === "holding" ? "high" : "medium" },
        { label: "Focus", value: itemAlerts[0]?.title ?? "Waiting for worker", tone: "neutral" },
        { label: "Signals", value: `${itemEvents.length} event(s)`, tone: "neutral" }
      ]
    };
  });
}

export async function getStock(ticker: string) {
  return (await getStocks()).find((stock) => stock.ticker === ticker);
}

export async function getAlert(id: string) {
  return (await getAlerts()).find((alert) => alert.id === id);
}

export async function getEvent(id: string) {
  return (await getEvents()).find((event) => event.id === id);
}

export async function getRelatedTickers(ticker: string) {
  const { watchlist, related } = await loadCore();
  return related
    .filter((entry) => entry.ticker === ticker)
    .map((entry) => ({
      ticker: entry.relatedTicker,
      name: watchlist.find((item) => item.ticker === entry.relatedTicker)?.name ?? entry.relatedTicker,
      relation: entry.relationType,
      distance: entry.weight >= 0.8 ? 1 : 2
    }));
}

export async function getAlertsForTicker(ticker: string) {
  return (await getAlerts()).filter((alert) => alert.ticker === ticker);
}

export async function getEventsForTicker(ticker: string) {
  return (await getEvents()).filter(
    (event) => event.primaryTicker === ticker || event.relatedTickers.includes(ticker)
  );
}

export async function getWatchlistForBucket(bucket: WatchBucket) {
  return (await getWatchlistItems()).filter((item) => item.bucket === bucket);
}
