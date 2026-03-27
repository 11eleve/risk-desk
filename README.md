# Risk Desk

Risk Desk is a local-first MVP for personal traders tracking A-share and Hong Kong equities over a 1-10 trading day horizon. It prioritizes risk alerts, shows evidence chains, and expands into related tickers.

## What You Get

- A Next.js dashboard with overview, alerts, watchlist, stock detail, and event detail pages
- Local demo data under `data/` so the app looks useful immediately
- A Python worker that can regenerate `data/events.json` and `data/alerts.json` when Python is available
- Shared scoring, relation, and source modules for future API wiring
- A Prisma schema kept in the repo for the later SQLite migration path

## Quick Start

1. Install dependencies:

```powershell
npm.cmd install
```

2. Start the app:

```powershell
npm.cmd run dev
```

3. Open `http://localhost:3000`

The dashboard will already show seeded alerts from `data/`.

## Optional: Regenerate Demo Data

If Python is installed on the machine, you can refresh the local event/alert files:

```powershell
python worker/main.py
```

This rewrites:

- `data/events.json`
- `data/alerts.json`

## Project Layout

- `src/app`: dashboard pages
- `src/components`: UI shell and data adapter
- `src/lib`: shared scoring, relations, types, and source helpers
- `worker`: Python ingestion and alert generation pipeline
- `data`: local watchlist, related tickers, events, and alerts
- `prisma`: future SQLite schema

## Current Limits

- Watchlist editing UI is still presentation-first; the current MVP reads local files rather than a live DB
- The worker requires a local Python runtime, which is not bundled here
- The sandbox used during build verification blocks some child-process spawns, so `next build` could not be fully verified in-session even though TypeScript checks passed
