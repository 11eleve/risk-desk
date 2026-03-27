from __future__ import annotations

import argparse
import sys
import json
from pathlib import Path
from typing import TextIO

from worker.pipeline import load_public_events, run_pipeline


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Risk Desk worker pipeline")
    parser.add_argument(
        "--input-json",
        type=Path,
        help="Optional JSON file containing one public-style event or a list of them.",
    )
    return parser


def main(argv: list[str] | None = None, stream: TextIO | None = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)
    output = stream or sys.stdout

    events = load_public_events(args.input_json) if args.input_json else None
    result = run_pipeline(events=events)
    project_root = Path(__file__).resolve().parent.parent
    data_dir = project_root / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    serialized_events = []
    for index, event in enumerate(result.normalized_events, start=1):
        serialized_events.append(
            {
                "id": f"EV-{200 + index}",
                "source": event.source,
                "sourceType": event.source_type,
                "publishedAt": event.published_at.isoformat(),
                "headline": event.headline,
                "summary": event.summary,
                "url": event.url,
                "category": event.category,
                "primaryTicker": event.primary_ticker,
                "relatedTickers": list(event.related_tickers),
                "mappingNote": "Mapped from sample/public source by the local worker.",
                "importanceScore": round(event.importance_score * 100),
            }
        )

    serialized_alerts = []
    for index, alert in enumerate(result.alerts, start=1):
        serialized_alerts.append(
            {
                "id": f"AL-{100 + index}",
                "ticker": alert.ticker,
                "severity": alert.severity,
                "direction": alert.direction,
                "title": alert.title,
                "thesis": alert.thesis,
                "status": "new",
                "score": round(alert.score),
                "createdAt": serialized_events[min(index - 1, len(serialized_events) - 1)]["publishedAt"]
                if serialized_events
                else "",
                "eventIds": [serialized_events[min(index - 1, len(serialized_events) - 1)]["id"]]
                if serialized_events
                else [],
                "nextSteps": [alert.next_steps],
                "evidence": " | ".join(alert.evidence),
            }
        )

    (data_dir / "events.json").write_text(json.dumps(serialized_events, indent=2), encoding="utf-8")
    (data_dir / "alerts.json").write_text(json.dumps(serialized_alerts, indent=2), encoding="utf-8")

    print(f"processed={len(result.normalized_events)} alerts={len(result.alerts)}", file=output)
    for alert in result.alerts[:3]:
        print(
            f"- {alert.ticker} {alert.severity} score={alert.score:.1f} "
            f"distance={alert.relation_distance} title={alert.title}",
            file=output,
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
