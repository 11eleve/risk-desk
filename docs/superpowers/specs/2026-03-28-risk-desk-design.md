# Risk Desk Design

**Date:** 2026-03-28

**Goal**

Build a local-first MVP for personal traders covering A-shares and Hong Kong equities over a 1-10 trading day horizon. The product prioritizes risk alerts for a user-managed watchlist, with limited opportunity discovery as a secondary capability.

## Product Definition

Risk Desk is not an auto-trading system and does not attempt to predict prices directly. Its job is to continuously monitor public information, detect material changes around the user's watchlist, expand to directly related tickers, and present ranked alerts with a clear evidence chain in a web dashboard.

The MVP must provide:

- Watchlist management for A-share and Hong Kong tickers
- Event ingestion from public data sources
- Event normalization into a common schema
- Alert generation with severity and rationale
- Related ticker expansion
- A web dashboard for review and triage
- Written setup and usage instructions

The MVP explicitly excludes:

- Broker integration or order execution
- Intraday or HFT support
- Paid/proprietary market data requirements
- Multi-user auth and SaaS concerns
- Backtesting and quant factor research platform scope
- Open-ended simulation worlds similar to MiroFish

## User and Workflow

The target user is an individual trader managing positions and a broader observation list. The system should save time on repetitive monitoring and reduce the chance of missing a material public signal.

Primary workflow:

1. User creates or uploads a watchlist.
2. Background jobs fetch public market information on a schedule or on demand.
3. Research agents classify and map events to tickers.
4. Risk analysis produces structured alerts.
5. The dashboard shows prioritized alerts, source links, and related tickers.
6. User drills into an alert or stock page to inspect the evidence chain.

## Architecture

The MVP uses a single repository with a Next.js frontend and API layer plus a lightweight Python worker for ingestion and alert generation. SQLite stores the local working set so the app can run on one machine without external infrastructure.

The system has four logical layers:

### 1. Ingestion Layer

Responsibilities:

- Fetch news, notices, and simple market anomaly inputs from public sources
- Convert raw payloads into a common `Event` shape
- Persist raw fetch metadata for traceability

### 2. Research Layer

Responsibilities:

- Classify events into categories such as notice, news, policy, industry, sentiment, and price anomaly
- Map events to watchlist tickers
- Expand to related tickers through manually curated relationships and simple rule-based mappings

### 3. Decision Layer

Responsibilities:

- Convert one or more events into ranked `Alert` records
- Assign severity, confidence, and time horizon
- Generate short rationale and next-check suggestions
- Deduplicate overlapping events

### 4. Delivery Layer

Responsibilities:

- Present alerts, stock pages, and watchlist pages
- Support manual refresh and filtering
- Keep all evidence clickable and inspectable

## Data Model

### WatchlistItem

- `id`
- `ticker`
- `market`
- `name`
- `bucket` (`holding` or `watch`)
- `notes`
- `created_at`

### Event

- `id`
- `source`
- `source_type`
- `published_at`
- `headline`
- `summary`
- `url`
- `raw_ref`
- `category`
- `primary_ticker`
- `related_tickers_json`
- `importance_score`
- `created_at`

### Alert

- `id`
- `ticker`
- `severity` (`low`, `medium`, `high`, `critical`)
- `direction` (`risk`, `opportunity`, `mixed`)
- `title`
- `thesis`
- `evidence_json`
- `next_steps`
- `status` (`new`, `reviewed`, `dismissed`)
- `score`
- `created_at`

### RelatedTicker

- `id`
- `ticker`
- `related_ticker`
- `relation_type`
- `weight`

## Agent Workflow

The MVP uses pipeline-style agents rather than anthropomorphic multi-agent personas.

### Collector Agent

- Pulls public data
- Normalizes basic fields
- Stores raw event payloads and normalized records

### Mapper Agent

- Resolves ticker references from titles, aliases, or source metadata
- Expands to related A/H or industry-linked symbols

### Risk Analyst Agent

- Applies rule-based scoring first
- Produces severity, direction, and short rationale
- Optionally uses an LLM only for summarization if configured later

### Merge Agent

- Groups duplicate or near-duplicate events
- Prevents dashboard spam

### Briefing Agent

- Writes dashboard-friendly alert copy
- Preserves source evidence and timestamp ordering

## UI Scope

The MVP dashboard includes five pages:

### Overview

- Top alerts today
- Counts by severity
- Recent ingestion status

### Alerts Feed

- Chronological and severity-ranked alerts
- Filters by ticker, severity, and status

### Stock Detail

- Recent alerts for one ticker
- Recent events and related tickers
- Quick risk profile summary

### Watchlist

- Add/edit/remove tracked symbols
- Bucket selection between holdings and watch

### Event Detail

- Source title, summary, published time, source link
- Mapping explanation and linked alerts

## Source Strategy

The MVP must work with public sources only. Public source adapters should be implemented behind an interface so additional sources can be added later without changing the core alert pipeline.

The first version should prefer:

- Public news/RSS-style endpoints
- Public exchange notices where accessible
- Simple market anomaly inputs that can be derived from public quote endpoints

## Ranking Logic

Alert ranking should be simple and transparent in the MVP:

- Source credibility weight
- Event category weight
- Recency decay
- Watchlist bucket multiplier (`holding` gets higher priority)
- Relation distance penalty for non-primary tickers

This ranking is intentionally interpretable. The system should avoid opaque scoring in the first version.

## Error Handling

- Source fetch errors must be logged and surfaced in the dashboard
- Bad or partial events should be stored with failure metadata when possible
- One broken source must not stop the full ingestion run
- Empty runs should not crash the UI

## Testing Strategy

The MVP needs:

- Unit tests for normalization, mapping, and scoring
- API route tests for watchlist and alerts endpoints
- One end-to-end smoke path from watchlist creation to visible alert

## Success Criteria

The MVP is successful if by the end of implementation it can:

1. Start locally with documented steps
2. Accept a watchlist with A-share and Hong Kong symbols
3. Ingest at least one public event source end-to-end
4. Produce visible alerts with evidence links
5. Show related tickers on stock pages
6. Provide documentation sufficient for a next-day evaluation

## Risks and Mitigations

- Public data quality will be uneven.
  Mitigation: keep source metadata visible and make scoring transparent.
- Ticker mapping can be noisy.
  Mitigation: keep mappings conservative in the MVP and support manual relation data.
- Time budget is short.
  Mitigation: prioritize the full loop over advanced analysis.
