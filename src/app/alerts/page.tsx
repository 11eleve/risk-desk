import Link from "next/link";
import { AlertCard, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getAlerts } from "@/components/risk-desk-data";

export default async function AlertsPage() {
  const alerts = await getAlerts();

  return (
    <>
      <PageHeader
        title="Alerts"
        description="Chronological, severity-ranked alerts with visible evidence chains and direct links into stock and event detail."
        actions={
          <Link href="/watchlist" className="button button--ghost">
            Refine watchlist
          </Link>
        }
      />

      <section className="grid grid--3">
        <StatCard label="Total alerts" value={alerts.length} detail="Across all tracked names" tone="medium" />
        <StatCard label="New today" value={alerts.filter((alert) => alert.status === "new").length} detail="Awaiting review" tone="high" />
        <StatCard label="Reviewed" value={alerts.filter((alert) => alert.status === "reviewed").length} detail="Already acknowledged" tone="low" />
      </section>

      <Panel eyebrow="Filters" title="Narrow the feed">
        <form className="form-row">
          <div className="field">
            <label htmlFor="alert-ticker">Ticker</label>
            <input id="alert-ticker" placeholder="600519.SH" />
          </div>
          <div className="field">
            <label htmlFor="alert-severity">Severity</label>
            <select id="alert-severity" defaultValue="all">
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="alert-status">Status</label>
            <select id="alert-status" defaultValue="all">
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>
        </form>
      </Panel>

      <Panel eyebrow="Feed" title="Alert stream">
        <div className="timeline">
          {alerts.map((alert) => (
            <AlertCard key={alert.id} {...alert} />
          ))}
        </div>
      </Panel>
    </>
  );
}
