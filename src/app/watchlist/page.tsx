import Link from "next/link";
import { Badge, EmptyState, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getWatchlistItems } from "@/components/risk-desk-data";

export default async function WatchlistPage() {
  const watchlist = await getWatchlistItems();

  return (
    <>
      <PageHeader
        title="自选池"
        description="在一个页面里管理持仓和观察标的。当前 MVP 直接读取本地文件，保证结果可复现。"
        actions={
          <Link href="/" className="button button--ghost">
            返回总览
          </Link>
        }
      />

      <section className="grid grid--3">
        <StatCard label="跟踪标的" value={watchlist.length} detail="当前本地覆盖范围" tone="medium" />
        <StatCard label="持仓" value={watchlist.filter((item) => item.bucket === "holding").length} detail="优先级更高" tone="high" />
        <StatCard label="观察" value={watchlist.filter((item) => item.bucket === "watch").length} detail="次级优先级" tone="low" />
      </section>

      <div className="detail-grid">
        <Panel eyebrow="管理" title="添加标的">
          <form className="grid">
            <div className="form-row">
              <div className="field">
                <label htmlFor="ticker">代码</label>
                <input id="ticker" defaultValue="601318.SH" placeholder="600519.SH" />
              </div>
              <div className="field">
                <label htmlFor="bucket">分组</label>
                <select id="bucket" defaultValue="watch">
                  <option value="holding">持仓</option>
                  <option value="watch">观察</option>
                </select>
              </div>
              <button type="button" className="button">
                添加标的
              </button>
            </div>
            <div className="field">
              <label htmlFor="notes">备注</label>
              <textarea id="notes" placeholder="记录为什么关注这个标的、要盯什么、紧急程度如何。" />
            </div>
          </form>
        </Panel>

        <Panel eyebrow="覆盖情况" title="自选池结构">
          <div className="timeline">
            {watchlist.map((item) => (
              <div key={item.ticker} className="timeline__item">
                <div className="timeline__top">
                  <div>
                    <div className="eyebrow">{item.market}</div>
                    <div className="timeline__headline">
                      <Link href={`/stocks/${item.ticker}`}>{item.name}</Link>
                    </div>
                  </div>
                  <Badge tone={item.bucket === "holding" ? "high" : "medium"}>{item.bucket === "holding" ? "持仓" : "观察"}</Badge>
                </div>
                <div className="timeline__summary">{item.notes}</div>
                <div className="chip-row" style={{ marginTop: 12 }}>
                  <span className="chip-static">{item.price}</span>
                  <span className="chip-static">{item.change}</span>
                  <span className="chip-static">{item.lastUpdated}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel eyebrow="后续接入" title="本地界面约定">
        <EmptyState
          title="当前页面默认不直接改写数据。"
          description="这一版先从本地文件读取。表单结构已经预留好，后续接入增删改接口时不需要重做页面。"
        />
      </Panel>
    </>
  );
}
