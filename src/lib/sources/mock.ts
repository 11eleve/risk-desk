import type { EventRecord } from "../types";
import type { SourceAdapter, SourceContext } from "./base";

const MOCK_SOURCE_ID = "mock-public-feed";

function createMockEvent(overrides: Partial<EventRecord> & Pick<EventRecord, "headline" | "url">): EventRecord {
  return {
    source: MOCK_SOURCE_ID,
    sourceType: "mock",
    publishedAt: new Date("2026-03-28T08:00:00.000Z"),
    headline: overrides.headline,
    summary: overrides.summary ?? overrides.headline,
    url: overrides.url,
    rawRef: overrides.rawRef ?? null,
    category: overrides.category ?? "news",
    primaryTicker: overrides.primaryTicker ?? null,
    relatedTickers: overrides.relatedTickers ?? [],
    importanceScore: overrides.importanceScore ?? 0.5
  };
}

export class MockSourceAdapter implements SourceAdapter {
  readonly id = MOCK_SOURCE_ID;
  readonly name = "Mock Public Feed";
  readonly sourceType = "mock" as const;

  constructor(private readonly context: SourceContext) {}

  async fetchEvents(): Promise<EventRecord[]> {
    const tickers = this.context.watchlistTickers.map((ticker) => ticker.toUpperCase());
    const primaryTicker = tickers[0] ?? "0700.HK";

    return [
      createMockEvent({
        headline: `${primaryTicker} announces material board update`,
        summary: "Mock exchange-style notice for local MVP smoke testing.",
        url: "https://example.com/mock/exchange-notice",
        category: "notice",
        primaryTicker,
        relatedTickers: tickers.slice(1, 3),
        importanceScore: 0.9
      }),
      createMockEvent({
        headline: "Sector sentiment shifts after public policy headline",
        summary: "Mock secondary event to exercise ranking and relations.",
        url: "https://example.com/mock/sector-news",
        category: "industry",
        primaryTicker: tickers[1] ?? null,
        relatedTickers: tickers.slice(0, 2),
        importanceScore: 0.45
      })
    ];
  }
}

export function createMockSource(context: SourceContext): SourceAdapter {
  return new MockSourceAdapter(context);
}

export function getMockEvents(context: SourceContext): Promise<EventRecord[]> {
  return createMockSource(context).fetchEvents();
}
