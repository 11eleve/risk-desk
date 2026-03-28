import Link from "next/link";
import { Badge, EmptyState, KeyValueGrid, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlertsForTicker, getEventsForTicker, getRelatedTickers, getStock } from "@/components/risk-desk-data";

export default async function StockDetailPage({ params }: { params: { ticker: string } }) {
  const { ticker } = params;
  const [stock, alerts, events, related] = await Promise.all([
    getStock(ticker),
    getAlertsForTicker(ticker),
    getEventsForTicker(ticker),
    getRelatedTickers(ticker),
  ]);

  if (!stock) {
    return (
      <Panel eyebrow="Stock detail" title={ticker}>
        <EmptyState title="Ticker not found in mock data." description="Try 600519.SH, 0700.HK, 000001.SZ, or 3690.HK." />
      </Panel>
    );
  }

  return (
    <>
      <PageHeader
        title={`${stock.name} (${stock.ticker})`}
        description={`${stock.market} | ${stock.sector} | ${stock.bucket} name with local mock coverage for alerts, events, and related tickers.`}
        actions={
          <>
            <Link href="/alerts" className="button button--ghost">
              Related alerts
            </Link>
            <Link href={`/events/${stock.eventIds[0]}`} className="button">
              Open event
            </Link>
          </>
        }
      />

      <section className="grid grid--4">
        <StatCard label="Last price" value={stock.lastPrice} detail={stock.dayMove} tone="medium" />
        <StatCard label="Risk score" value={stock.riskScore} detail="Derived from linked events" tone="critical" />
        <StatCard label="Support" value={stock.support} detail="Mock support level" tone="low" />
        <StatCard label="Resistance" value={stock.resistance} detail="Mock resistance level" tone="high" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="Risk profile" title="What matters right now">
            <KeyValueGrid items={stock.levels} />
            <div style={{ marginTop: 18 }} className="hero-band">
              <div className="hero-band__eyebrow">Thesis</div>
              <div className="hero-band__body">{stock.thesis}</div>
              <div className="hero-band__chips">
                <span className="chip-static">{stock.catalyst}</span>
                <span className="chip-static">{stock.market}</span>
                <span className="chip-static">{stock.bucket}</span>
              </div>
            </div>
          </Panel>

          <Panel eyebrow="Recent alerts" title="Ticker-specific alerts">
            <div className="timeline">
              {alerts.map((alert) => (
                <div key={alert.id} className="timeline__item">
                  <div className="timeline__top">
                    <div className="timeline__headline">
                      <Link href="/alerts">{alert.title}</Link>
                    </div>
                    <Badge tone={alert.severity}>{alert.severity}</Badge>
                  </div>
                  <div className="timeline__summary">{alert.thesis}</div>
                  <div className="timeline__meta">
                    Score {alert.score} | {alert.createdAt}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="Related names" title="Linked tickers">
            <div className="chip-row">
              {related.map((item) => (
                <Link key={item.ticker} href={`/stocks/${item.ticker}`} className="chip-link">
                  {item.ticker} | {item.name}
                </Link>
              ))}
            </div>
          </Panel>

          <Panel eyebrow="Events" title="Recent mapped events">
            <div className="timeline">
              {events.map((event) => (
                <div key={event.id} className="timeline__item">
                  <div className="timeline__top">
                    <div>
                      <div className="eyebrow">{event.source}</div>
                      <div className="timeline__headline">
                        <Link href={`/events/${event.id}`}>{event.headline}</Link>
                      </div>
                    </div>
                    <Badge tone="medium">{event.category}</Badge>
                  </div>
                  <div className="timeline__summary">{event.summary}</div>
                  <div className="timeline__meta">{event.publishedAt}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
