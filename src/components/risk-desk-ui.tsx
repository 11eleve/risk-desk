"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Tone = "neutral" | "low" | "medium" | "high" | "critical";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Overview" },
    { href: "/alerts", label: "Alerts" },
    { href: "/watchlist", label: "Watchlist" },
    { href: "/stocks/600519.SH", label: "Stock detail" },
    { href: "/events/EV-204", label: "Event detail" },
  ];

  return (
    <div className="app-shell">
      <div className="app-shell__glow app-shell__glow--a" />
      <div className="app-shell__glow app-shell__glow--b" />
      <header className="topbar">
        <div>
          <div className="eyebrow">Risk Desk MVP</div>
          <div className="topbar__title">Local-first risk monitor for A-share and Hong Kong names</div>
        </div>
        <div className="topbar__meta">
          <span className="status-chip status-chip--live">Mock feed online</span>
          <span className="status-chip">Ready for API wiring</span>
        </div>
      </header>
      <nav className="nav">
        {navItems.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={active ? "nav__link nav__link--active" : "nav__link"}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <main className="shell-content">{children}</main>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        <p className="page-header__description">{description}</p>
      </div>
      {actions ? <div className="page-header__actions">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  eyebrow,
  children,
  className = "",
}: {
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`.trim()}>
      {eyebrow ? <div className="panel__eyebrow">{eyebrow}</div> : null}
      {title ? <h2 className="panel__title">{title}</h2> : null}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  detail?: string;
  tone?: Tone;
}) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{value}</div>
      {detail ? <div className="stat-card__detail">{detail}</div> : null}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function MiniBars({ values }: { values: number[] }) {
  return (
    <div className="mini-bars" aria-hidden="true">
      {values.map((value, index) => (
        <span key={`${value}-${index}`} className="mini-bars__bar" style={{ height: `${Math.max(12, value)}%` }} />
      ))}
    </div>
  );
}

export function AlertCard({
  id,
  ticker,
  name,
  severity,
  direction,
  title,
  thesis,
  status,
  score,
  createdAt,
  nextSteps,
  evidence,
  eventIds,
}: {
  id: string;
  ticker: string;
  name: string;
  severity: Tone;
  direction: string;
  title: string;
  thesis: string;
  status: string;
  score: number;
  createdAt: string;
  nextSteps: string[];
  evidence: string;
  eventIds: string[];
}) {
  return (
    <article className="alert-card">
      <div className="alert-card__top">
        <div>
          <div className="eyebrow">{ticker}</div>
          <h3 className="alert-card__title">
            <Link href={`/stocks/${ticker}`}>{name}</Link>
          </h3>
        </div>
        <div className="alert-card__meta">
          <Badge tone={severity}>{severity}</Badge>
          <Badge tone={direction === "risk" ? "critical" : direction === "opportunity" ? "low" : "medium"}>{direction}</Badge>
          <span className="status-chip">{status}</span>
        </div>
      </div>
      <div className="alert-card__headline">{title}</div>
      <p className="alert-card__thesis">{thesis}</p>
      <div className="alert-card__footer">
        <div>
          <div className="alert-card__label">Score</div>
          <div className="alert-card__score">{score}</div>
        </div>
        <div>
          <div className="alert-card__label">Created</div>
          <div className="alert-card__value">{createdAt}</div>
        </div>
        <div>
          <div className="alert-card__label">Alert ID</div>
          <div className="alert-card__value">{id}</div>
        </div>
      </div>
      <div className="alert-card__section">
        <div className="panel__eyebrow">Next steps</div>
        <ul className="clean-list">
          {nextSteps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="alert-card__section alert-card__section--split">
        <div>
          <div className="panel__eyebrow">Evidence</div>
          <p className="muted-copy">{evidence}</p>
        </div>
        <div>
          <div className="panel__eyebrow">Linked events</div>
          <div className="chip-row">
            {eventIds.map((eventId) => (
              <Link key={eventId} href={`/events/${eventId}`} className="chip-link">
                {eventId}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export function KeyValueGrid({
  items,
}: {
  items: Array<{ label: string; value: string; tone?: Tone }>;
}) {
  return (
    <div className="key-value-grid">
      {items.map((item) => (
        <div key={item.label} className="key-value-grid__item">
          <div className="key-value-grid__label">{item.label}</div>
          <div className={`key-value-grid__value key-value-grid__value--${item.tone ?? "neutral"}`}>{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__title">{title}</div>
      <div className="empty-state__description">{description}</div>
    </div>
  );
}
