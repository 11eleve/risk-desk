import { describe, expect, it } from "vitest";
import { rankAlert, recencyWeight, scoreEvent, scoreToSeverity } from "../scoring";

describe("scoring helpers", () => {
  it("ranks exchange notices for holdings above weaker watchlist news", () => {
    const strong = rankAlert({
      sourceType: "exchange",
      category: "notice",
      bucket: "holding",
      relationDistance: 0,
      publishedAt: new Date("2026-03-28T08:00:00.000Z")
    });

    const weaker = rankAlert({
      sourceType: "news",
      category: "industry",
      bucket: "watch",
      relationDistance: 1,
      publishedAt: new Date("2026-03-24T08:00:00.000Z")
    });

    expect(strong).toBeGreaterThan(weaker);
  });

  it("maps score bands into alert severity", () => {
    expect(scoreToSeverity(95)).toBe("critical");
    expect(scoreToSeverity(75)).toBe("high");
    expect(scoreToSeverity(55)).toBe("medium");
    expect(scoreToSeverity(20)).toBe("low");
  });

  it("applies recency decay for older events", () => {
    const now = new Date("2026-03-28T08:00:00.000Z");

    expect(recencyWeight(new Date("2026-03-28T04:00:00.000Z"), now)).toBeGreaterThan(
      recencyWeight(new Date("2026-03-20T04:00:00.000Z"), now)
    );
  });

  it("scoreEvent is an alias for rankAlert", () => {
    const input = {
      sourceType: "mock",
      category: "news",
      bucket: "watch",
      relationDistance: 2,
      publishedAt: new Date("2026-03-28T08:00:00.000Z")
    };

    expect(scoreEvent(input)).toBe(rankAlert(input));
  });
});
