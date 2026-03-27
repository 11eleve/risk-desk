import Link from "next/link";
import { AlertCard, Badge, KeyValueGrid, MiniBars, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlerts, getOverviewSnapshot, getWatchlistItems } from "@/components/risk-desk-data";

export default async function OverviewPage() {
  const [overview, alerts, watchlist] = await Promise.all([getOverviewSnapshot(), getAlerts(), getWatchlistItems()]);

  const activeHoldings = watchlist.filter((item) => item.bucket === "holding").length;
  const watchItems = watchlist.filter((item) => item.bucket === "watch").length;

  return (
    <>
      <PageHeader
        title="Overview"
        description="A compact command center for triaging the highest-value risk signals, reviewing local ingestion output, and jumping into detail pages."
        actions={
          <>
            <Link href="/alerts" className="button button--ghost">
              View alerts
            </Link>
            <Link href="/watchlist" className="button">
              Manage watchlist
            </Link>
          </>
        }
      />

      <section className="grid grid--4">
        <StatCard label="Critical alerts" value={overview.severityCounts.critical} detail="Requires same-day review" tone="critical" />
        <StatCard label="Holding names" value={activeHoldings} detail="Higher priority in scoring" tone="high" />
        <StatCard label="Watch names" value={watchItems} detail="Lower priority but still tracked" tone="medium" />
        <StatCard label="Fresh feeds" value={overview.ingestion.freshFeeds} detail={`Last run ${overview.ingestion.lastRun}`} tone="low" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="Top signals" title="Highest-priority alerts in the current snapshot">
            <div className="timeline">
              {alerts.slice(0, 3).map((alert) => (
                <AlertCard key={alert.id} {...alert} />
              ))}
            </div>
          </Panel>

          <Panel eyebrow="Risk distribution" title="Severity mix">
            <div className="grid grid--3">
              <StatCard label="Critical" value={overview.severityCounts.critical} tone="critical" />
              <StatCard label="High" value={overview.severityCounts.high} tone="high" />
              <StatCard label="Medium" value={overview.severityCounts.medium} tone="medium" />
            </div>
            <div style={{ marginTop: 18 }}>
              <MiniBars values={[18, 26, 42, 56, 48, 63, 79, 92]} />
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="Ingestion health" title="Pipeline status">
            <KeyValueGrid
              items={[
                { label: "Fresh feeds", value: String(overview.ingestion.freshFeeds), tone: "low" },
                { label: "Stale feeds", value: String(overview.ingestion.staleFeeds), tone: "high" },
                { label: "Last run", value: overview.ingestion.lastRun, tone: "medium" },
                { label: "Note", value: overview.ingestion.note, tone: "neutral" },
              ]}
            />
          </Panel>

          <Panel eyebrow="Watchlist snapshot" title="Signals tied to tracked names">
            <div className="timeline">
              {overview.topSignals.map((signal) => (
                <div key={signal.ticker} className="timeline__item">
                  <div className="timeline__top">
                    <div>
                      <div className="eyebrow">{signal.ticker}</div>
                      <div className="timeline__headline">{signal.name}</div>
                    </div>
                    <Badge tone={signal.severity}>{signal.severity}</Badge>
                  </div>
                  <div className="timeline__summary">{signal.shortLabel}</div>
                  <div className="timeline__meta">
                    Score {signal.score} | {signal.direction}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
