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

const overviewSnapshot: OverviewSnapshot = {
  generatedAt: "2026-03-28 09:10 CST",
  severityCounts: {
    critical: 1,
    high: 3,
    medium: 5,
    low: 7,
  },
  ingestion: {
    freshFeeds: 14,
    staleFeeds: 2,
    lastRun: "09:02 CST",
    note: "1 feed paused on rate limits; alert coverage remains intact.",
  },
  topSignals: [
    {
      ticker: "600519.SH",
      name: "Kweichow Moutai",
      severity: "critical",
      score: 96,
      direction: "risk",
      shortLabel: "Inventory + guidance watch",
    },
    {
      ticker: "0700.HK",
      name: "Tencent",
      severity: "high",
      score: 88,
      direction: "mixed",
      shortLabel: "Policy headline + sentiment shift",
    },
    {
      ticker: "000001.SZ",
      name: "Ping An Bank",
      severity: "high",
      score: 83,
      direction: "risk",
      shortLabel: "Credit spread pressure",
    },
    {
      ticker: "3690.HK",
      name: "Meituan",
      severity: "medium",
      score: 72,
      direction: "opportunity",
      shortLabel: "Demand recovery watch",
    },
  ],
};

const watchlistItems: WatchlistItem[] = [
  {
    ticker: "600519.SH",
    name: "Kweichow Moutai",
    market: "A-share",
    bucket: "holding",
    notes: "Core holding. Watch for inventory and pricing commentary.",
    thesis: "Brand premium remains intact, but guidance tone is critical.",
    lastUpdated: "Today 08:41",
    price: "¥1,789.30",
    change: "-2.1%",
  },
  {
    ticker: "0700.HK",
    name: "Tencent",
    market: "Hong Kong",
    bucket: "holding",
    notes: "Primary platform exposure; sensitive to policy and capex signals.",
    thesis: "Stable cash generation, but regulatory tone moves the stock fast.",
    lastUpdated: "Today 08:32",
    price: "HK$362.40",
    change: "+1.4%",
  },
  {
    ticker: "000001.SZ",
    name: "Ping An Bank",
    market: "A-share",
    bucket: "watch",
    notes: "Macro-sensitive credit name. Mainly for signal detection.",
    thesis: "Useful as a read-through on retail lending and credit conditions.",
    lastUpdated: "Yesterday",
    price: "¥11.88",
    change: "-0.8%",
  },
  {
    ticker: "3690.HK",
    name: "Meituan",
    market: "Hong Kong",
    bucket: "watch",
    notes: "Consumer recovery proxy with high event sensitivity.",
    thesis: "A cleaner way to track consumer demand than broad index moves.",
    lastUpdated: "Yesterday",
    price: "HK$114.60",
    change: "+3.2%",
  },
  {
    ticker: "601138.SH",
    name: "Foxconn Industrial Internet",
    market: "A-share",
    bucket: "watch",
    notes: "Supply-chain read-through on AI hardware build-outs.",
    thesis: "Useful for industrial policy and order momentum checks.",
    lastUpdated: "2 days ago",
    price: "¥29.66",
    change: "+0.9%",
  },
];

const alerts: AlertRecord[] = [
  {
    id: "AL-104",
    ticker: "600519.SH",
    name: "Kweichow Moutai",
    severity: "critical",
    direction: "risk",
    title: "Distributor inventory commentary suggests softer near-term pricing power",
    thesis: "A public channel note points to lower-than-expected distributor restocking and a cautious tone on price discipline.",
    status: "new",
    score: 96,
    createdAt: "09:03 CST",
    eventIds: ["EV-204", "EV-205"],
    nextSteps: ["Check whether guidance changed versus last quarter", "Watch related liquor names for sympathy moves"],
    evidence: "Cross-links to exchange notice, channel note, and a sell-side summary point to the same inventory direction.",
  },
  {
    id: "AL-103",
    ticker: "0700.HK",
    name: "Tencent",
    severity: "high",
    direction: "mixed",
    title: "Policy headline offsets stronger platform engagement read-through",
    thesis: "The event mix is not purely negative. Regulation chatter is balanced by improved product usage signals.",
    status: "reviewed",
    score: 88,
    createdAt: "08:46 CST",
    eventIds: ["EV-203"],
    nextSteps: ["Check whether the policy headline is already in price", "Compare with 9988.HK and 3690.HK"],
    evidence: "The headline is public, but the scoring comes from its overlap with broader platform commentary and related names.",
  },
  {
    id: "AL-102",
    ticker: "000001.SZ",
    name: "Ping An Bank",
    severity: "high",
    direction: "risk",
    title: "Funding-cost spread pressure is creeping into the bank read-through",
    thesis: "The note does not imply a crisis, but it does move the risk profile for near-term margin assumptions.",
    status: "new",
    score: 83,
    createdAt: "08:31 CST",
    eventIds: ["EV-201", "EV-202"],
    nextSteps: ["Monitor other retail lenders for the same pattern", "Confirm whether deposit pricing commentary changed"],
    evidence: "Multiple public references point to the same squeeze: a slower deposit mix and a tighter loan spread outlook.",
  },
  {
    id: "AL-101",
    ticker: "3690.HK",
    name: "Meituan",
    severity: "medium",
    direction: "opportunity",
    title: "Demand recovery is improving, but the signal is still early",
    thesis: "This is a constructive read-through rather than a thesis changer. It is worth keeping on the desk.",
    status: "new",
    score: 72,
    createdAt: "07:58 CST",
    eventIds: ["EV-206"],
    nextSteps: ["Watch whether traffic and order growth stay consistent", "Look for follow-through from food delivery peers"],
    evidence: "The event chain is mostly trend-based, so the score stays below the policy-led alerts.",
  },
];

const events: EventRecord[] = [
  {
    id: "EV-201",
    source: "Exchange notice",
    sourceType: "public filing",
    publishedAt: "2026-03-28 08:22 CST",
    headline: "Quarterly banking update references tighter deposit pricing",
    summary: "The filing mentions a modest change in funding mix and a more cautious margin outlook for retail banking.",
    url: "#",
    category: "notice",
    primaryTicker: "000001.SZ",
    relatedTickers: ["600036.SH", "601166.SH"],
    mappingNote: "Mapped from direct ticker mention and read-through to retail banking peers.",
    importanceScore: 91,
  },
  {
    id: "EV-202",
    source: "Market brief",
    sourceType: "news",
    publishedAt: "2026-03-28 08:31 CST",
    headline: "Broker note flags spread pressure across consumer lenders",
    summary: "The brief reinforces the same theme as the filing, making the alert more durable than a single-source spike.",
    url: "#",
    category: "research",
    primaryTicker: "000001.SZ",
    relatedTickers: ["600919.SH", "002142.SZ"],
    mappingNote: "Used as confirmation evidence, not the primary driver.",
    importanceScore: 79,
  },
  {
    id: "EV-203",
    source: "Public policy feed",
    sourceType: "news",
    publishedAt: "2026-03-28 08:44 CST",
    headline: "Platform policy headline lands with mixed market interpretation",
    summary: "The signal is not an outright risk event. The important part is the changing tone around platform regulation.",
    url: "#",
    category: "policy",
    primaryTicker: "0700.HK",
    relatedTickers: ["9988.HK", "3690.HK"],
    mappingNote: "Mapped to Tencent as the main platform read-through and to peers with similar policy sensitivity.",
    importanceScore: 87,
  },
  {
    id: "EV-204",
    source: "Distributor update",
    sourceType: "channel check",
    publishedAt: "2026-03-28 08:57 CST",
    headline: "Channel check suggests softer restocking behavior at premium liquor distributors",
    summary: "The check is narrow, but it aligns with the rest of the signal chain and moves the alert into critical territory.",
    url: "#",
    category: "sentiment",
    primaryTicker: "600519.SH",
    relatedTickers: ["000568.SZ", "000858.SZ"],
    mappingNote: "Directly tied to the core holding, with peer mapping to premium liquor names.",
    importanceScore: 96,
  },
  {
    id: "EV-205",
    source: "Sell-side summary",
    sourceType: "news",
    publishedAt: "2026-03-28 09:01 CST",
    headline: "Analyst summary trims near-term sales assumptions for liquor channel checks",
    summary: "This is corroborating evidence for the same watch item, not a separate thesis.",
    url: "#",
    category: "research",
    primaryTicker: "600519.SH",
    relatedTickers: ["000858.SZ"],
    mappingNote: "Used to confirm the severity score and explain the alert chain.",
    importanceScore: 84,
  },
  {
    id: "EV-206",
    source: "App usage feed",
    sourceType: "public data",
    publishedAt: "2026-03-28 07:52 CST",
    headline: "Consumer activity trends continue to firm up week over week",
    summary: "The read-through remains a recovery signal, but it is still too early to call it a decisive trend change.",
    url: "#",
    category: "sentiment",
    primaryTicker: "3690.HK",
    relatedTickers: ["9987.HK", "9999.HK"],
    mappingNote: "Mapped as an opportunity signal with a lower severity tier.",
    importanceScore: 68,
  },
];

const stocks: StockRecord[] = [
  {
    ticker: "600519.SH",
    name: "Kweichow Moutai",
    market: "A-share",
    bucket: "holding",
    sector: "Consumer staples",
    lastPrice: "¥1,789.30",
    dayMove: "-2.1%",
    riskScore: 96,
    thesis: "The issue is near-term pricing power, not franchise quality.",
    catalyst: "Distributor inventory and price discipline commentary.",
    support: "¥1,740.00",
    resistance: "¥1,860.00",
    relatedTickers: ["000858.SZ", "000568.SZ", "002304.SZ"],
    alertIds: ["AL-104"],
    eventIds: ["EV-204", "EV-205"],
    levels: [
      { label: "Risk score", value: "96 / 100", tone: "critical" },
      { label: "Watch regime", value: "Holding", tone: "medium" },
      { label: "Focus", value: "Pricing + inventory", tone: "high" },
      { label: "Source mix", value: "2 public signals", tone: "neutral" },
    ],
  },
  {
    ticker: "0700.HK",
    name: "Tencent",
    market: "Hong Kong",
    bucket: "holding",
    sector: "Internet platform",
    lastPrice: "HK$362.40",
    dayMove: "+1.4%",
    riskScore: 88,
    thesis: "Policy tone matters more than the price action in the short run.",
    catalyst: "Policy headline plus platform engagement update.",
    support: "HK$348.00",
    resistance: "HK$372.00",
    relatedTickers: ["9988.HK", "3690.HK", "9618.HK"],
    alertIds: ["AL-103"],
    eventIds: ["EV-203"],
    levels: [
      { label: "Risk score", value: "88 / 100", tone: "high" },
      { label: "Watch regime", value: "Mixed", tone: "medium" },
      { label: "Focus", value: "Policy + usage", tone: "neutral" },
      { label: "Source mix", value: "1 policy signal", tone: "neutral" },
    ],
  },
  {
    ticker: "000001.SZ",
    name: "Ping An Bank",
    market: "A-share",
    bucket: "watch",
    sector: "Financials",
    lastPrice: "¥11.88",
    dayMove: "-0.8%",
    riskScore: 83,
    thesis: "A useful macro read-through on funding costs and margin pressure.",
    catalyst: "Deposit mix and spread commentary.",
    support: "¥11.40",
    resistance: "¥12.15",
    relatedTickers: ["600919.SH", "601166.SH", "002142.SZ"],
    alertIds: ["AL-102"],
    eventIds: ["EV-201", "EV-202"],
    levels: [
      { label: "Risk score", value: "83 / 100", tone: "high" },
      { label: "Watch regime", value: "Watch", tone: "medium" },
      { label: "Focus", value: "Funding cost", tone: "neutral" },
      { label: "Source mix", value: "2 linked signals", tone: "neutral" },
    ],
  },
  {
    ticker: "3690.HK",
    name: "Meituan",
    market: "Hong Kong",
    bucket: "watch",
    sector: "Consumer internet",
    lastPrice: "HK$114.60",
    dayMove: "+3.2%",
    riskScore: 72,
    thesis: "A constructive, early opportunity signal rather than a confirmed trend.",
    catalyst: "Consumer activity and order growth recovery.",
    support: "HK$108.00",
    resistance: "HK$118.50",
    relatedTickers: ["9987.HK", "9999.HK", "9618.HK"],
    alertIds: ["AL-101"],
    eventIds: ["EV-206"],
    levels: [
      { label: "Risk score", value: "72 / 100", tone: "medium" },
      { label: "Watch regime", value: "Opportunity", tone: "low" },
      { label: "Focus", value: "Traffic + orders", tone: "neutral" },
      { label: "Source mix", value: "1 trend signal", tone: "neutral" },
    ],
  },
];

const relatedTickers = {
  "600519.SH": [
    { ticker: "000858.SZ", name: "Wuliangye", relation: "peer", distance: 1 },
    { ticker: "000568.SZ", name: "Luzhou Laojiao", relation: "peer", distance: 1 },
    { ticker: "002304.SZ", name: "Yanghe", relation: "peer", distance: 2 },
  ],
  "0700.HK": [
    { ticker: "9988.HK", name: "Alibaba", relation: "platform peer", distance: 1 },
    { ticker: "3690.HK", name: "Meituan", relation: "platform peer", distance: 1 },
    { ticker: "9618.HK", name: "JD.com", relation: "platform peer", distance: 2 },
  ],
  "000001.SZ": [
    { ticker: "600919.SH", name: "Bank of Jiangsu", relation: "peer", distance: 1 },
    { ticker: "601166.SH", name: "Industrial Bank", relation: "peer", distance: 1 },
    { ticker: "002142.SZ", name: "Nanjing Bank", relation: "peer", distance: 2 },
  ],
  "3690.HK": [
    { ticker: "9987.HK", name: "Yum China", relation: "consumer peer", distance: 1 },
    { ticker: "9999.HK", name: "NetEase", relation: "consumer internet peer", distance: 2 },
    { ticker: "9618.HK", name: "JD.com", relation: "consumer internet peer", distance: 2 },
  ],
};

function delay<T>(value: T): Promise<T> {
  return Promise.resolve(value);
}

export async function getOverviewSnapshot() {
  return delay(overviewSnapshot);
}

export async function getWatchlistItems() {
  return delay(watchlistItems);
}

export async function getAlerts() {
  return delay(alerts);
}

export async function getEvents() {
  return delay(events);
}

export async function getStocks() {
  return delay(stocks);
}

export async function getStock(ticker: string) {
  return delay(stocks.find((stock) => stock.ticker === ticker));
}

export async function getAlert(id: string) {
  return delay(alerts.find((alert) => alert.id === id));
}

export async function getEvent(id: string) {
  return delay(events.find((event) => event.id === id));
}

export async function getRelatedTickers(ticker: string) {
  return delay(relatedTickers[ticker as keyof typeof relatedTickers] ?? []);
}

export async function getAlertsForTicker(ticker: string) {
  return delay(alerts.filter((alert) => alert.ticker === ticker));
}

export async function getEventsForTicker(ticker: string) {
  return delay(events.filter((event) => event.primaryTicker === ticker || event.relatedTickers.includes(ticker)));
}

export async function getWatchlistForBucket(bucket: WatchBucket) {
  return delay(watchlistItems.filter((item) => item.bucket === bucket));
}
