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
        title="总览"
        description="集中查看当前最重要的风险信号、本地研究结果，以及通往个股和事件详情的入口。"
        actions={
          <>
            <Link href="/alerts" className="button button--ghost">
              查看预警
            </Link>
            <Link href="/watchlist" className="button">
              管理自选池
            </Link>
          </>
        }
      />

      <section className="grid grid--4">
        <StatCard label="严重预警" value={overview.severityCounts.critical} detail="需要当日优先处理" tone="critical" />
        <StatCard label="持仓标的" value={activeHoldings} detail="评分权重更高" tone="high" />
        <StatCard label="观察标的" value={watchItems} detail="次级优先级，但持续跟踪" tone="medium" />
        <StatCard label="新鲜信号" value={overview.ingestion.freshFeeds} detail={`最近运行 ${overview.ingestion.lastRun}`} tone="low" />
      </section>

      <div className="detail-grid">
        <div className="detail-stack">
          <Panel eyebrow="重点信号" title="当前最值得先看的预警">
            <div className="timeline">
              {alerts.slice(0, 3).map((alert) => (
                <AlertCard key={alert.id} {...alert} />
              ))}
            </div>
          </Panel>

          <Panel eyebrow="风险分布" title="严重程度分层">
            <div className="grid grid--3">
              <StatCard label="严重" value={overview.severityCounts.critical} tone="critical" />
              <StatCard label="高" value={overview.severityCounts.high} tone="high" />
              <StatCard label="中" value={overview.severityCounts.medium} tone="medium" />
            </div>
            <div style={{ marginTop: 18 }}>
              <MiniBars values={[18, 26, 42, 56, 48, 63, 79, 92]} />
            </div>
          </Panel>
        </div>

        <div className="detail-stack">
          <Panel eyebrow="采集状态" title="研究流水线状态">
            <KeyValueGrid
              items={[
                { label: "新鲜信号", value: String(overview.ingestion.freshFeeds), tone: "low" },
                { label: "滞后信号", value: String(overview.ingestion.staleFeeds), tone: "high" },
                { label: "最近运行", value: overview.ingestion.lastRun, tone: "medium" },
                { label: "说明", value: overview.ingestion.note, tone: "neutral" },
              ]}
            />
          </Panel>

          <Panel eyebrow="自选池快照" title="与你跟踪标的直接相关的信号">
            <div className="timeline">
              {overview.topSignals.map((signal) => (
                <div key={signal.ticker} className="timeline__item">
                  <div className="timeline__top">
                    <div>
                      <div className="eyebrow">{signal.ticker}</div>
                      <div className="timeline__headline">{signal.name}</div>
                    </div>
                    <Badge tone={signal.severity}>{signal.severity === "critical" ? "严重" : signal.severity === "high" ? "高" : signal.severity === "medium" ? "中" : "低"}</Badge>
                  </div>
                  <div className="timeline__summary">{signal.shortLabel}</div>
                  <div className="timeline__meta">
                    评分 {signal.score} | {signal.direction === "risk" ? "风险" : signal.direction === "opportunity" ? "机会" : "混合"}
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
