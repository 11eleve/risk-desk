import Link from "next/link";
import { Badge, EmptyState, KeyValueGrid, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlerts, getEvent } from "@/components/risk-desk-data";

export default async function EventDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const [event, alerts] = await Promise.all([getEvent(id), getAlerts()]);

  if (!event) {
    return (
      <Panel eyebrow="事件详情" title={id}>
        <EmptyState title="本地数据里没有这个事件。" description="可以试试 EV-201 到 EV-203。" />
      </Panel>
    );
  }

  const linkedAlerts = alerts.filter((alert) => alert.eventIds.includes(event.id));

  return (
    <>
      <PageHeader
        title={event.headline}
        description="保留源标题、映射说明和关联预警链，方便你判断这条事件为什么重要。"
        actions={
          <>
            <Link href={`/stocks/${event.primaryTicker}`} className="button button--ghost">
              打开个股
            </Link>
            <a href={event.url} className="button">
              来源链接
            </a>
          </>
        }
      />

      <section className="grid grid--3">
        <StatCard label="主标的" value={event.primaryTicker} detail="由事件内容映射" tone="medium" />
        <StatCard label="重要度" value={event.importanceScore} detail={event.category} tone="high" />
        <StatCard label="发布时间" value={event.publishedAt} detail={event.sourceType} tone="low" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="事件正文" title="来源摘要">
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

          <Panel eyebrow="关联预警" title="为什么重要">
            <div className="timeline">
              {linkedAlerts.map((item) => (
                <div key={item.id} className="timeline__item">
                  <div className="timeline__top">
                    <div className="timeline__headline">
                      <Link href={`/alerts`}>{item.title}</Link>
                    </div>
                    <Badge tone={item.severity}>{item.severity === "critical" ? "严重" : item.severity === "high" ? "高" : item.severity === "medium" ? "中" : "低"}</Badge>
                  </div>
                  <div className="timeline__summary">{item.thesis}</div>
                  <div className="timeline__meta">评分 {item.score}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="映射" title="事件如何被解释">
            <KeyValueGrid
              items={[
                { label: "类别", value: event.category, tone: "medium" },
                { label: "主标的", value: event.primaryTicker, tone: "high" },
                { label: "关联标的", value: event.relatedTickers.join(", "), tone: "neutral" },
                { label: "映射说明", value: event.mappingNote, tone: "neutral" },
              ]}
            />
          </Panel>

          <Panel eyebrow="关联标的" title="交叉观察">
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
