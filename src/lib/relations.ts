import type { RelationType, RelatedTickerRecord } from "./types";

export interface RelatedTickerEdge {
  ticker: string;
  relatedTicker: string;
  relationType: RelationType;
  weight: number;
}

export interface RelatedTickerExpansion {
  ticker: string;
  relatedTicker: string;
  relationType: RelationType;
  weight: number;
  distance: number;
}

export function normalizeTicker(ticker: string): string {
  return ticker.trim().toUpperCase();
}

export function buildRelatedTickerIndex(edges: RelatedTickerRecord[] | RelatedTickerEdge[]) {
  const index = new Map<string, RelatedTickerExpansion[]>();

  for (const edge of edges) {
    const ticker = normalizeTicker(edge.ticker);
    const relatedTicker = normalizeTicker(edge.relatedTicker);

    const current = index.get(ticker) ?? [];
    current.push({
      ticker,
      relatedTicker,
      relationType: edge.relationType,
      weight: edge.weight,
      distance: 1
    });
    index.set(ticker, current);
  }

  return index;
}

export function expandRelatedTickers(
  seedTickers: string[],
  edges: RelatedTickerRecord[] | RelatedTickerEdge[],
  maxDistance = 1
): RelatedTickerExpansion[] {
  const index = buildRelatedTickerIndex(edges);
  const queue = seedTickers.map((ticker) => ({
    ticker: normalizeTicker(ticker),
    distance: 0
  }));
  const seen = new Set<string>(queue.map((item) => item.ticker));
  const results: RelatedTickerExpansion[] = [];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || current.distance >= maxDistance) continue;

    const outgoing = index.get(current.ticker) ?? [];
    for (const edge of outgoing) {
      if (seen.has(edge.relatedTicker)) continue;
      seen.add(edge.relatedTicker);

      const nextDistance = current.distance + 1;
      const expansion = { ...edge, distance: nextDistance };
      results.push(expansion);

      if (nextDistance < maxDistance) {
        queue.push({ ticker: edge.relatedTicker, distance: nextDistance });
      }
    }
  }

  return results.sort((left, right) => {
    if (left.distance !== right.distance) return left.distance - right.distance;
    return right.weight - left.weight;
  });
}

export function mergeRelatedTickerLists(
  ...lists: Array<RelatedTickerExpansion[]>
): RelatedTickerExpansion[] {
  const bestByEdge = new Map<string, RelatedTickerExpansion>();

  for (const list of lists) {
    for (const item of list) {
      const key = `${item.ticker}|${item.relatedTicker}|${item.relationType}`;
      const existing = bestByEdge.get(key);
      if (!existing || item.distance < existing.distance || item.weight > existing.weight) {
        bestByEdge.set(key, item);
      }
    }
  }

  return [...bestByEdge.values()].sort((left, right) => {
    if (left.distance !== right.distance) return left.distance - right.distance;
    return right.weight - left.weight;
  });
}
