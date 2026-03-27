import { describe, expect, it } from "vitest";
import { getMockEvents } from "../sources/mock";

describe("mock source", () => {
  it("returns deterministic events for a watchlist context", async () => {
    const events = await getMockEvents({ watchlistTickers: ["0700.HK", "9988.HK"] });

    expect(events).toHaveLength(2);
    expect(events[0].sourceType).toBe("mock");
    expect(events[0].primaryTicker).toBe("0700.HK");
    expect(events[0].relatedTickers).toContain("9988.HK");
  });
});
