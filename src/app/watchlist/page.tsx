import Link from "next/link";
import { Badge, EmptyState, PageHeader, Panel, StatCard } from "@/components/risk-desk-ui";
import { getWatchlistItems } from "@/components/risk-desk-data";

export default async function WatchlistPage() {
  const watchlist = await getWatchlistItems();

  return (
    <>
      <PageHeader
        title="Watchlist"
        description="Track holdings and observation names in one place. This MVP currently reads local watchlist data from the repo so the desk stays reproducible."
        actions={
          <Link href="/" className="button button--ghost">
            Back to overview
          </Link>
        }
      />

      <section className="grid grid--3">
        <StatCard label="Tracked names" value={watchlist.length} detail="Current local desk coverage" tone="medium" />
        <StatCard label="Holdings" value={watchlist.filter((item) => item.bucket === "holding").length} detail="Priority bucket" tone="high" />
        <StatCard label="Watch names" value={watchlist.filter((item) => item.bucket === "watch").length} detail="Secondary bucket" tone="low" />
      </section>

      <div className="detail-grid">
        <Panel eyebrow="Manage" title="Add a ticker">
          <form className="grid">
            <div className="form-row">
              <div className="field">
                <label htmlFor="ticker">Ticker</label>
                <input id="ticker" defaultValue="601318.SH" placeholder="600519.SH" />
              </div>
              <div className="field">
                <label htmlFor="bucket">Bucket</label>
                <select id="bucket" defaultValue="watch">
                  <option value="holding">Holding</option>
                  <option value="watch">Watch</option>
                </select>
              </div>
              <button type="button" className="button">
                Add symbol
              </button>
            </div>
            <div className="field">
              <label htmlFor="notes">Notes</label>
              <textarea id="notes" placeholder="Why this ticker matters, what to watch, and how urgent it is." />
            </div>
          </form>
        </Panel>

        <Panel eyebrow="Coverage" title="Watchlist mix">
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
                  <Badge tone={item.bucket === "holding" ? "high" : "medium"}>{item.bucket}</Badge>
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

      <Panel eyebrow="Future API wiring" title="Local UI contract">
        <EmptyState
          title="This page is intentionally non-destructive."
          description="The current version reads from local files. The form layout is already in place for a later create/update/delete flow without changing the page structure."
        />
      </Panel>
    </>
  );
}
