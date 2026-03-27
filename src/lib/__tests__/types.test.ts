import { describe, expect, it } from "vitest";
import {
  ALERT_DIRECTIONS,
  ALERT_SEVERITIES,
  EVENT_CATEGORIES,
  MARKETS,
  WATCHLIST_BUCKETS
} from "../types";

describe("shared constants", () => {
  it("defines alert and watchlist vocabularies", () => {
    expect(ALERT_SEVERITIES).toEqual(["low", "medium", "high", "critical"]);
    expect(ALERT_DIRECTIONS).toEqual(["risk", "opportunity", "mixed"]);
    expect(WATCHLIST_BUCKETS).toEqual(["holding", "watch"]);
    expect(MARKETS).toEqual(["A", "HK"]);
    expect(EVENT_CATEGORIES).toContain("notice");
  });
});
