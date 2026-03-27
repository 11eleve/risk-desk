import Link from "next/link";
import { Badge, EmptyState, KeyValueGrid, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlerts, getEvent } from "@/components/risk-desk-data";

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [event, alerts] = await Promise.all([getEvent(id), getAlerts()]);

  if (!event) {
    return (
      <Panel eyebrow="Event detail" title={id}>
        <EmptyState title="Event not found in local data." description="Try EV-201 through EV-203." />
      </Panel>
    );
  }

  const linkedAlerts = alerts.filter((alert) => alert.eventIds.includes(event.id));

  return (
    <>
      <PageHeader
        title={event.headline}
        description="Source title, mapping explanation, and the alert chain are kept visible so the user can inspect why this event matters."
        actions={
          <>
            <Link href={`/stocks/${event.primaryTicker}`} className="button button--ghost">
              Open stock
            </Link>
            <a href={event.url} className="button">
              Source link
            </a>
          </>
        }
      />

      <section className="grid grid--3">
        <StatCard label="Primary ticker" value={event.primaryTicker} detail="Mapped from the event body" tone="medium" />
        <StatCard label="Importance" value={event.importanceScore} detail={event.category} tone="high" />
        <StatCard label="Published" value={event.publishedAt} detail={event.sourceType} tone="low" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="Event body" title="Source summary">
            <div className="hero-band">
              <div className="hero-band__eyebrow">{event.source}</div>
              <div className="hero-band__title">{event.headline}</div>
              <div className="hero-band__body">{event.summary}</div>
              <div className="hero-band__chips">
                <Badge tone="medium">{event.category}</Badge>
                <Badge tone="low">{event.sourceType}</Badge>
                <span className="chip-static">{event.publishedAt}</span>
              </div>
            </div>
          </Panel>

          <Panel eyebrow="Linked alerts" title="Why this matters">
            <div className="timeline">
              {linkedAlerts.map((item) => (
                <div key={item.id} className="timeline__item">
                  <div className="timeline__top">
                    <div className="timeline__headline">
                      <Link href={`/alerts`}>{item.title}</Link>
                    </div>
                    <Badge tone={item.severity}>{item.severity}</Badge>
                  </div>
                  <div className="timeline__summary">{item.thesis}</div>
                  <div className="timeline__meta">Score {item.score}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="Mapping" title="How the event was interpreted">
            <KeyValueGrid
              items={[
                { label: "Category", value: event.category, tone: "medium" },
                { label: "Primary ticker", value: event.primaryTicker, tone: "high" },
                { label: "Related tickers", value: event.relatedTickers.join(", "), tone: "neutral" },
                { label: "Mapping note", value: event.mappingNote, tone: "neutral" },
              ]}
            />
          </Panel>

          <Panel eyebrow="Related names" title="Cross-read">
            <div className="chip-row">
              {event.relatedTickers.map((ticker) => (
                <Link key={ticker} href={`/stocks/${ticker}`} className="chip-link">
                  {ticker}
                </Link>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
