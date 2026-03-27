from __future__ import annotations

import json
from collections import deque
from datetime import UTC, datetime
from pathlib import Path
from typing import Any, Iterable, Mapping, Sequence

from worker.models import Alert, NormalizedEvent, PipelineResult, WatchlistItem

DEFAULT_WATCHLIST: tuple[WatchlistItem, ...] = (
    WatchlistItem(ticker="000001.SZ", market="SZ", bucket="holding", name="Ping An Bank"),
    WatchlistItem(ticker="0700.HK", market="HK", bucket="watch", name="Tencent"),
)

DEFAULT_RELATIONS: tuple[tuple[str, str], ...] = (
    ("000001.SZ", "000002.SZ"),
    ("0700.HK", "3690.HK"),
    ("0700.HK", "9988.HK"),
)

SAMPLE_PUBLIC_EVENTS: tuple[dict[str, Any], ...] = (
    {
        "source": "exchange_notice",
        "source_type": "public_notice",
        "published_at": "2026-03-28T08:15:00+00:00",
        "headline": "Company issues profit warning",
        "summary": "The board expects a year-on-year decline and cites margin pressure.",
        "url": "https://example.com/notice/000001",
        "raw_ref": "CN0001",
        "category": "notice",
        "primary_ticker": "000001.SZ",
        "related_tickers": ["000002.SZ"],
        "importance_score": 0.8,
    },
    {
        "source": "news_wire",
        "source_type": "public_news",
        "published_at": "2026-03-28T08:35:00+00:00",
        "headline": "Peer supplier sees policy headwind",
        "summary": "A related ticker is mentioned in a broader sector note.",
        "url": "https://example.com/news/0700",
        "raw_ref": "NEWS0700",
        "category": "news",
        "primary_ticker": "0700.HK",
        "related_tickers": ["3690.HK"],
        "importance_score": 0.5,
    },
    {
        "source": "market_watch",
        "source_type": "public_news",
        "published_at": "2026-03-28T09:00:00+00:00",
        "headline": "Regional industrial update",
        "summary": "The event is informative but not directly tied to the sample watchlist.",
        "url": "https://example.com/news/industry",
        "raw_ref": "IND-1",
        "category": "industry",
        "primary_ticker": "600519.SH",
        "related_tickers": ["600887.SH"],
        "importance_score": 0.2,
    },
)


def _coerce_datetime(value: Any) -> datetime:
    if isinstance(value, datetime):
        return value if value.tzinfo is not None else value.replace(tzinfo=UTC)
    if not isinstance(value, str):
        raise ValueError("published_at must be an ISO 8601 string or datetime")
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return parsed if parsed.tzinfo is not None else parsed.replace(tzinfo=UTC)


def _coerce_related_tickers(value: Any) -> tuple[str, ...]:
    if value is None:
        return ()
    if isinstance(value, str):
        return (value,)
    return tuple(str(item) for item in value)


def normalize_public_event(raw_event: Mapping[str, Any]) -> NormalizedEvent:
    required_fields = ("source", "source_type", "published_at", "headline", "summary", "url", "category")
    missing = [field for field in required_fields if field not in raw_event]
    if missing:
        raise ValueError(f"missing required event fields: {', '.join(missing)}")

    return NormalizedEvent(
        source=str(raw_event["source"]),
        source_type=str(raw_event["source_type"]),
        published_at=_coerce_datetime(raw_event["published_at"]),
        headline=str(raw_event["headline"]),
        summary=str(raw_event["summary"]),
        url=str(raw_event["url"]),
        raw_ref=str(raw_event["raw_ref"]) if raw_event.get("raw_ref") is not None else None,
        category=str(raw_event["category"]),
        primary_ticker=str(raw_event["primary_ticker"]) if raw_event.get("primary_ticker") else None,
        related_tickers=_coerce_related_tickers(raw_event.get("related_tickers")),
        importance_score=float(raw_event.get("importance_score", 0.0)),
        payload=dict(raw_event),
    )


def _build_relation_graph(relations: Iterable[tuple[str, str]]) -> dict[str, set[str]]:
    graph: dict[str, set[str]] = {}
    for left, right in relations:
        graph.setdefault(left, set()).add(right)
        graph.setdefault(right, set()).add(left)
    return graph


def relation_distance_for_event(
    event: NormalizedEvent,
    watchlist_tickers: set[str],
    relations: Iterable[tuple[str, str]],
) -> int:
    if event.primary_ticker and event.primary_ticker in watchlist_tickers:
        return 0

    if any(ticker in watchlist_tickers for ticker in event.related_tickers):
        return 1

    if not event.primary_ticker:
        return 3

    graph = _build_relation_graph(relations)
    queue: deque[tuple[str, int]] = deque([(event.primary_ticker, 0)])
    seen = {event.primary_ticker}

    while queue:
        ticker, distance = queue.popleft()
        if ticker in watchlist_tickers:
            return min(distance, 3)
        for neighbor in graph.get(ticker, ()):
            if neighbor not in seen:
                seen.add(neighbor)
                queue.append((neighbor, distance + 1))

    return 3


def _bucket_for_event(event: NormalizedEvent, watchlist: Sequence[WatchlistItem]) -> str:
    if event.primary_ticker:
        for item in watchlist:
            if item.ticker == event.primary_ticker:
                return item.bucket

    for related_ticker in event.related_tickers:
        for item in watchlist:
            if item.ticker == related_ticker:
                return item.bucket

    return "watch"


def score_event(
    *,
    source: str,
    category: str,
    bucket: str,
    relation_distance: int,
    importance_score: float = 0.0,
) -> float:
    score = 24.0
    score += {
        "exchange_notice": 26.0,
        "news_wire": 16.0,
        "market_watch": 10.0,
    }.get(source, 8.0)
    score += {
        "notice": 28.0,
        "policy": 20.0,
        "news": 16.0,
        "industry": 10.0,
    }.get(category, 6.0)
    score += {
        "holding": 16.0,
        "watch": 6.0,
    }.get(bucket, 0.0)
    score += max(0.0, importance_score) * 10.0
    score -= relation_distance * 12.0
    return round(score, 1)


def _severity_for_score(score: float) -> str:
    if score >= 85:
        return "critical"
    if score >= 70:
        return "high"
    if score >= 50:
        return "medium"
    return "low"


def _direction_for_category(category: str) -> str:
    if category in {"notice", "policy"}:
        return "risk"
    if category == "industry":
        return "mixed"
    return "mixed"


def _build_alert(event: NormalizedEvent, *, score: float, relation_distance: int, bucket: str) -> Alert:
    ticker = event.primary_ticker or (event.related_tickers[0] if event.related_tickers else "UNKNOWN")
    return Alert(
        ticker=ticker,
        severity=_severity_for_score(score),
        direction=_direction_for_category(event.category),
        title=event.headline,
        thesis=f"{event.category} signal for {ticker} with {bucket} priority.",
        evidence=(event.url, event.raw_ref or event.source),
        next_steps="Review source details and related ticker links.",
        score=score,
        relation_distance=relation_distance,
    )


def load_public_events(path: str | Path | None) -> list[dict[str, Any]] | None:
    if path is None:
        return None
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    if isinstance(payload, dict):
        return [payload]
    if isinstance(payload, list):
        return [dict(item) for item in payload]
    raise ValueError("input JSON must be an object or array of objects")


def run_pipeline(
    events: Sequence[Mapping[str, Any]] | None = None,
    watchlist: Sequence[WatchlistItem] | None = None,
    relations: Sequence[tuple[str, str]] | None = None,
) -> PipelineResult:
    watchlist = tuple(watchlist or DEFAULT_WATCHLIST)
    relations = tuple(relations or DEFAULT_RELATIONS)
    raw_events = tuple(events or SAMPLE_PUBLIC_EVENTS)
    watchlist_tickers = {item.ticker for item in watchlist}

    normalized_events: list[NormalizedEvent] = []
    alerts: list[Alert] = []

    for raw_event in raw_events:
        event = normalize_public_event(raw_event)
        normalized_events.append(event)
        bucket = _bucket_for_event(event, watchlist)
        distance = relation_distance_for_event(event, watchlist_tickers, relations)
        score = score_event(
            source=event.source,
            category=event.category,
            bucket=bucket,
            relation_distance=distance,
            importance_score=event.importance_score,
        )
        if score >= 40.0:
            alerts.append(_build_alert(event, score=score, relation_distance=distance, bucket=bucket))

    alerts.sort(key=lambda alert: alert.score, reverse=True)
    return PipelineResult(normalized_events=tuple(normalized_events), alerts=tuple(alerts), skipped=())

