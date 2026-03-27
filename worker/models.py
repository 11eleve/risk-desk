from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any


@dataclass(frozen=True, slots=True)
class WatchlistItem:
    ticker: str
    market: str
    bucket: str
    name: str = ""
    notes: str = ""


@dataclass(frozen=True, slots=True)
class NormalizedEvent:
    source: str
    source_type: str
    published_at: datetime
    headline: str
    summary: str
    url: str
    raw_ref: str | None
    category: str
    primary_ticker: str | None
    related_tickers: tuple[str, ...]
    importance_score: float
    payload: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True, slots=True)
class Alert:
    ticker: str
    severity: str
    direction: str
    title: str
    thesis: str
    evidence: tuple[str, ...]
    next_steps: str
    score: float
    relation_distance: int


@dataclass(frozen=True, slots=True)
class PipelineResult:
    normalized_events: tuple[NormalizedEvent, ...]
    alerts: tuple[Alert, ...]
    skipped: tuple[str, ...] = ()

