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
      <Panel eyebrow="个股详情" title={ticker}>
        <EmptyState title="本地数据里没有这个代码。" description="可以试试 600519.SH、0700.HK 或 000001.SZ。" />
      </Panel>
    );
  }

  return (
    <>
      <PageHeader
        title={`${stock.name} (${stock.ticker})`}
        description={`${stock.market} | ${stock.sector} | ${stock.bucket === "holding" ? "持仓" : "观察"}标的，展示与之相关的预警、事件和关联股票。`}
        actions={
          <>
            <Link href="/alerts" className="button button--ghost">
              查看相关预警
            </Link>
            <Link href={`/events/${stock.eventIds[0]}`} className="button">
              打开事件
            </Link>
          </>
        }
      />

      <section className="grid grid--4">
        <StatCard label="最新价格" value={stock.lastPrice} detail={stock.dayMove} tone="medium" />
        <StatCard label="风险评分" value={stock.riskScore} detail="由关联事件推导" tone="critical" />
        <StatCard label="支撑位" value={stock.support} detail="当前演示区间" tone="low" />
        <StatCard label="压力位" value={stock.resistance} detail="当前演示区间" tone="high" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="风险画像" title="当前最需要关注的内容">
            <KeyValueGrid items={stock.levels} />
            <div style={{ marginTop: 18 }} className="hero-band">
              <div className="hero-band__eyebrow">核心判断</div>
              <div className="hero-band__body">{stock.thesis}</div>
              <div className="hero-band__chips">
                <span className="chip-static">{stock.catalyst}</span>
                <span className="chip-static">{stock.market}</span>
                <span className="chip-static">{stock.bucket}</span>
              </div>
            </div>
          </Panel>

          <Panel eyebrow="近期预警" title="该标的相关预警">
            <div className="timeline">
              {alerts.map((alert) => (
                <div key={alert.id} className="timeline__item">
                  <div className="timeline__top">
                    <div className="timeline__headline">
                      <Link href="/alerts">{alert.title}</Link>
                    </div>
                    <Badge tone={alert.severity}>{alert.severity === "critical" ? "严重" : alert.severity === "high" ? "高" : alert.severity === "medium" ? "中" : "低"}</Badge>
                  </div>
                  <div className="timeline__summary">{alert.thesis}</div>
                  <div className="timeline__meta">
                    评分 {alert.score} | {alert.createdAt}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="关联标的" title="相关股票">
            <div className="chip-row">
              {related.map((item) => (
                <Link key={item.ticker} href={`/stocks/${item.ticker}`} className="chip-link">
                  {item.ticker} | {item.name}
                </Link>
              ))}
            </div>
          </Panel>

          <Panel eyebrow="事件" title="近期映射事件">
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
