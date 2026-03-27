from __future__ import annotations

import json
from datetime import datetime, timezone
from io import StringIO

from worker.main import main
from worker.pipeline import (
    load_public_events,
    normalize_public_event,
    relation_distance_for_event,
    run_pipeline,
    score_event,
)


def test_normalize_public_event_maps_fields() -> None:
    event = normalize_public_event(
        {
            "source": "exchange_notice",
            "source_type": "public_notice",
            "published_at": "2026-03-28T08:15:00+00:00",
            "headline": "Company issues profit warning",
            "summary": "The board expects a year-on-year decline.",
            "url": "https://example.com/notice",
            "raw_ref": "CN0001",
            "category": "notice",
            "primary_ticker": "000001.SZ",
            "related_tickers": ["000002.SZ"],
            "importance_score": 0.8,
        }
    )

    assert event.source == "exchange_notice"
    assert event.published_at == datetime(2026, 3, 28, 8, 15, tzinfo=timezone.utc)
    assert event.related_tickers == ("000002.SZ",)
    assert event.primary_ticker == "000001.SZ"


def test_relation_distance_for_event_prefers_direct_matches() -> None:
    event = normalize_public_event(
        {
            "source": "news_wire",
            "source_type": "public_news",
            "published_at": "2026-03-28T08:15:00+00:00",
            "headline": "Supplier disruption hits peer chain",
            "summary": "A related ticker is affected through a supply link.",
            "url": "https://example.com/news",
            "raw_ref": "NEWS-1",
            "category": "news",
            "primary_ticker": "600001.SH",
            "related_tickers": ["600002.SH"],
            "importance_score": 0.5,
        }
    )

    direct = relation_distance_for_event(event, {"600001.SH"}, {("600001.SH", "600002.SH")})
    related = relation_distance_for_event(event, {"600002.SH"}, {("600001.SH", "600002.SH")})
    unrelated = relation_distance_for_event(event, {"300001.SZ"}, {("600002.SH", "600001.SH")})

    assert direct == 0
    assert related == 1
    assert unrelated == 3


def test_score_event_penalizes_relation_distance() -> None:
    direct_score = score_event(source="exchange_notice", category="notice", bucket="holding", relation_distance=0)
    distant_score = score_event(source="exchange_notice", category="notice", bucket="holding", relation_distance=2)

    assert direct_score > distant_score


def test_run_pipeline_uses_built_in_sample_source_and_returns_ranked_alerts() -> None:
    result = run_pipeline()

    assert result.normalized_events
    assert result.alerts
    assert result.alerts[0].score >= result.alerts[-1].score
    assert any(alert.ticker == "000001.SZ" for alert in result.alerts)


def test_main_prints_default_summary() -> None:
    buffer = StringIO()

    exit_code = main([], stream=buffer)

    assert exit_code == 0
    output = buffer.getvalue()
    assert "processed=" in output
    assert "alerts=" in output


def test_load_public_events_reads_json_array(tmp_path) -> None:
    path = tmp_path / "events.json"
    path.write_text(
        json.dumps(
            [
                {
                    "source": "news_wire",
                    "source_type": "public_news",
                    "published_at": "2026-03-28T08:15:00+00:00",
                    "headline": "Example headline",
                    "summary": "Example summary",
                    "url": "https://example.com/load",
                    "category": "news",
                }
            ]
        ),
        encoding="utf-8",
    )

    events = load_public_events(path)

    assert events is not None
    assert events[0]["headline"] == "Example headline"
