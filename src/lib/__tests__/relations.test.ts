import { describe, expect, it } from "vitest";
import { expandRelatedTickers, mergeRelatedTickerLists, normalizeTicker } from "../relations";

describe("relations helpers", () => {
  it("normalizes tickers consistently", () => {
    expect(normalizeTicker(" 700.hk ")).toBe("700.HK");
  });

  it("expands related tickers by breadth-first distance", () => {
    const edges = [
      { ticker: "0700.HK", relatedTicker: "0701.HK", relationType: "peer" as const, weight: 0.8 },
      { ticker: "0701.HK", relatedTicker: "9988.HK", relationType: "same_theme" as const, weight: 0.7 },
      { ticker: "0700.HK", relatedTicker: "3690.HK", relationType: "same_industry" as const, weight: 0.6 }
    ];

    const expanded = expandRelatedTickers(["0700.HK"], edges, 2);

    expect(expanded.map((item) => item.relatedTicker)).toEqual(["0701.HK", "3690.HK", "9988.HK"]);
    expect(expanded.find((item) => item.relatedTicker === "9988.HK")?.distance).toBe(2);
  });

  it("merges duplicate relation lists by best distance and weight", () => {
    const merged = mergeRelatedTickerLists(
      [
        {
          ticker: "0700.HK",
          relatedTicker: "0701.HK",
          relationType: "peer" as const,
          weight: 0.5,
          distance: 1
        }
      ],
      [
        {
          ticker: "0700.HK",
          relatedTicker: "0701.HK",
          relationType: "peer" as const,
          weight: 0.9,
          distance: 2
        }
      ]
    );

    expect(merged).toHaveLength(1);
    expect(merged[0].weight).toBe(0.5);
    expect(merged[0].distance).toBe(1);
  });
});
