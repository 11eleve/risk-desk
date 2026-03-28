import Link from "next/link";
import { AlertCard, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlerts } from "@/components/risk-desk-data";

export default async function AlertsPage() {
  const alerts = await getAlerts();

  return (
    <>
      <PageHeader
        title="预警"
        description="按时间和严重程度查看预警，保留证据链，并可直接进入个股和事件详情。"
        actions={
          <Link href="/watchlist" className="button button--ghost">
            调整自选池
          </Link>
        }
      />

      <section className="grid grid--3">
        <StatCard label="预警总数" value={alerts.length} detail="覆盖全部跟踪标的" tone="medium" />
        <StatCard label="今日新增" value={alerts.filter((alert) => alert.status === "new").length} detail="等待处理" tone="high" />
        <StatCard label="已查看" value={alerts.filter((alert) => alert.status === "reviewed").length} detail="已经确认过" tone="low" />
      </section>

      <Panel eyebrow="筛选" title="缩小预警范围">
        <form className="form-row">
          <div className="field">
            <label htmlFor="alert-ticker">代码</label>
            <input id="alert-ticker" placeholder="600519.SH" />
          </div>
          <div className="field">
            <label htmlFor="alert-severity">严重程度</label>
            <select id="alert-severity" defaultValue="all">
              <option value="all">全部</option>
              <option value="critical">严重</option>
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="alert-status">状态</label>
            <select id="alert-status" defaultValue="all">
              <option value="all">全部</option>
              <option value="new">新预警</option>
              <option value="reviewed">已查看</option>
              <option value="dismissed">已忽略</option>
            </select>
          </div>
        </form>
      </Panel>

      <Panel eyebrow="预警流" title="预警列表">
        <div className="timeline">
          {alerts.map((alert) => (
            <AlertCard key={alert.id} {...alert} />
          ))}
        </div>
      </Panel>
    </>
  );
}
