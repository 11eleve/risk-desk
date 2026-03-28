"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Tone = "neutral" | "low" | "medium" | "high" | "critical";

function toneLabel(tone: string) {
  if (tone === "critical") return "严重";
  if (tone === "high") return "高";
  if (tone === "medium") return "中";
  if (tone === "low") return "低";
  return tone;
}

function directionLabel(direction: string) {
  if (direction === "risk") return "风险";
  if (direction === "opportunity") return "机会";
  if (direction === "mixed") return "混合";
  return direction;
}

function statusLabel(status: string) {
  if (status === "new") return "新预警";
  if (status === "reviewed") return "已查看";
  if (status === "dismissed") return "已忽略";
  return status;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "总览" },
    { href: "/alerts", label: "预警" },
    { href: "/watchlist", label: "自选池" },
    { href: "/stocks/600519.SH", label: "个股详情" },
    { href: "/events/EV-204", label: "事件详情" },
  ];

  return (
    <div className="app-shell">
      <div className="app-shell__glow app-shell__glow--a" />
      <div className="app-shell__glow app-shell__glow--b" />
      <header className="topbar">
        <div>
          <div className="eyebrow">Risk Desk MVP</div>
          <div className="topbar__title">面向 A 股与港股的本地化风险监控台</div>
        </div>
        <div className="topbar__meta">
          <span className="status-chip status-chip--live">本地数据在线</span>
          <span className="status-chip">可继续接入 API</span>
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
          <Badge tone={severity}>{toneLabel(severity)}</Badge>
          <Badge tone={direction === "risk" ? "critical" : direction === "opportunity" ? "low" : "medium"}>{directionLabel(direction)}</Badge>
          <span className="status-chip">{statusLabel(status)}</span>
        </div>
      </div>
      <div className="alert-card__headline">{title}</div>
      <p className="alert-card__thesis">{thesis}</p>
      <div className="alert-card__footer">
        <div>
          <div className="alert-card__label">评分</div>
          <div className="alert-card__score">{score}</div>
        </div>
        <div>
          <div className="alert-card__label">生成时间</div>
          <div className="alert-card__value">{createdAt}</div>
        </div>
        <div>
          <div className="alert-card__label">预警编号</div>
          <div className="alert-card__value">{id}</div>
        </div>
      </div>
      <div className="alert-card__section">
        <div className="panel__eyebrow">下一步</div>
        <ul className="clean-list">
          {nextSteps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="alert-card__section alert-card__section--split">
        <div>
          <div className="panel__eyebrow">证据链</div>
          <p className="muted-copy">{evidence}</p>
        </div>
        <div>
          <div className="panel__eyebrow">关联事件</div>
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
