"use client";

import { useState } from "react";
import { forgetStored, readStored, writeStored } from "./storage";
import { at, flightLength, longDay, relative, shortDay, todayIn, wallDate, wallTime } from "./time";
import type {
  TripChecklistItem,
  TripCrew,
  TripDay,
  TripFlight,
  TripPick,
  TripPlan,
  TripShow,
  TripTip,
} from "./trip-types";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function host(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/* ---------- crew: one inked passport stamp per entry ---------- */

export function Crew({ crew, mark }: { crew: TripCrew[]; mark: string }) {
  return (
    <>
      {/* Roughens the stamp edges like real ink. */}
      <svg className="ink-defs" aria-hidden="true" focusable="false">
        <filter id="london-ink">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
        </filter>
      </svg>
      <ul className="crew">
        {crew.map((member) => (
          <li key={member.names} className="stamp">
            <span className="stamp-mark">{mark}</span>
            <span className="stamp-names">{member.names}</span>
            {member.note && <span className="stamp-note">{member.note}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- itinerary ---------- */

const TAGS: Record<TripPlan["tag"], string> = { booked: "Booked", idea: "Idea", option: "Optional add-on" };

function TagIcon({ tag }: { tag: TripPlan["tag"] }) {
  if (tag === "booked") return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>;
  if (tag === "option") return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>;
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v2M3.6 4.3l1.4 1.4M12.4 4.3 11 5.7M5.5 9.5a2.5 2.5 0 1 1 5 0c0 1-.7 1.6-1 2.1V13h-3v-1.4c-.3-.5-1-1.1-1-2.1Z" /></svg>;
}

function StopMarker({ kind }: { kind: TripDay["kind"] }) {
  if (kind === "travel") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" className="m-disc" />
        <path className="m-glyph" d="M23.5 15.2 18 12.4V8.6c0-1-.9-1.9-2-1.9s-2 .9-2 1.9v3.8l-5.5 2.8v2l5.5-1.4v3.7l-1.8 1.4v1.5l3.8-1 3.8 1v-1.5L18 19.6v-3.7l5.5 1.4Z" />
      </svg>
    );
  }
  if (kind === "show") {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" className="m-disc" />
        <path className="m-glyph" d="m16 7 2.6 5.6 6.1.7-4.5 4.2 1.2 6L16 20.5 10.6 23.5l1.2-6-4.5-4.2 6.1-.7Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13" className="m-disc" />
      <circle cx="16" cy="16" r="6" className="m-dot" />
    </svg>
  );
}

/**
 * Before wheels up nothing is "today" yet (on departure evening the trip's own
 * time zone is already on the next day). After that, today is the date in the
 * trip's time zone.
 */
export function Route({ days, now, tz, departure }: { days: TripDay[]; now: number; tz: string; departure: number }) {
  const last = days[days.length - 1]?.date ?? "";
  const today = now >= departure ? todayIn(now, tz) : "";
  const phase = !today ? "before" : today > last ? "after" : "during";
  const tourDays = Math.max(0, ...days.map((d) => d.tourDay ?? 0));

  return (
    <ol className="route">
      {days.map((day, i) => {
        const isToday = phase === "during" && day.date === today;
        const isFirst = phase === "before" && i === 0;
        const isPast = phase === "after" || (phase === "during" && day.date < today);
        const d = shortDay(day.date);
        return (
          <li
            key={day.date}
            id={`day-${day.date}`}
            className={`stop stop-${day.kind}${isToday ? " is-today" : ""}${isPast ? " is-past" : ""}`}
            aria-current={isToday ? "date" : undefined}
          >
            <p className="stop-date">
              <span className="stop-weekday">{d.weekday}</span>
              <span className="stop-num">{d.day}</span>
              <span className="stop-month">{d.month}</span>
            </p>
            <span className="stop-marker"><StopMarker kind={day.kind} /></span>
            <div className="stop-body">
              {(isToday || isFirst) && <p className="stop-flag">{isToday ? "Today" : "First stop"}</p>}
              <h3>{day.title}</h3>
              {day.tourDay ? <p className="stop-daynum">Tour day {day.tourDay} of {tourDays}</p> : null}
              <p className="stop-summary">{day.summary}</p>
              {day.plans && day.plans.length > 0 && (
                <ul className="plans">
                  {day.plans.map((plan) => (
                    <li key={plan.label} className={`plan plan-${plan.tag}`}>
                      {plan.time && <span className="plan-time">{plan.time}</span>}
                      <span className="plan-what">
                        <span className="plan-label">{plan.label}</span>
                        {plan.note && <span className="plan-note">{plan.note}</span>}
                      </span>
                      <span className="plan-tag"><TagIcon tag={plan.tag} />{TAGS[plan.tag]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- show night ---------- */

export function ShowTicket({ show, now }: { show: TripShow; now: number }) {
  const until = at(show.date) - now;
  const status = !now ? "" : until > 0 ? `Curtain up ${relative(until)}` : until > -3 * 3_600_000 ? "The curtain is up" : "What a night that was";
  const d = shortDay(wallDate(show.date));
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${show.venue}, ${show.address}`)}`;

  return (
    <article className="ticket">
      <div className="ticket-main">
        {status && <p className="ticket-status">{status}</p>}
        <h3 className="ticket-title">{show.name}</h3>
        <p className="ticket-when">{longDay(wallDate(show.date))} at {wallTime(show.date)}</p>
        <p className="ticket-venue">
          <span>{show.venue}</span>
          <span>{show.address}</span>
        </p>
        <a className="ticket-link" href={maps} {...external}>Get directions</a>
        <p className="ticket-seats">{show.seats}</p>
        {show.notes.length > 0 && (
          <ul className="ticket-notes">
            {show.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        )}
      </div>
      <div className="ticket-stub" aria-hidden="true">
        <span className="stub-month">{d.month}</span>
        <span className="stub-day">{d.day}</span>
        <span className="stub-time">{wallTime(show.date)}</span>
      </div>
    </article>
  );
}

/* ---------- flights ---------- */

function Plane() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12.6 13.6 9V4.2c0-.9-.7-1.7-1.6-1.7s-1.6.8-1.6 1.7V9L3 12.6v2l7.4-2.2v4.8l-2.2 1.6V20l3.8-1 3.8 1v-1.2l-2.2-1.6v-4.8l7.4 2.2Z" transform="rotate(90 12 12)" />
    </svg>
  );
}

function PassEnd({ code, time, className = "" }: { code?: string; time?: string; className?: string }) {
  return (
    <div className={`pass-end ${className}`}>
      {code && <span className="pass-code">{code}</span>}
      {time && <span className="pass-time">{wallTime(time)}</span>}
      {time && <span className="pass-date">{longDay(wallDate(time))}</span>}
    </div>
  );
}

export function BoardingPass({ flight }: { flight: TripFlight }) {
  const length = flight.depart && flight.arrive ? flightLength(flight.depart, flight.arrive) : null;
  const oneEnded = !flight.from && !flight.depart;
  return (
    <article className="pass">
      <header className="pass-head">
        <span className="pass-label">{flight.label}</span>
        <span className="pass-who">{flight.who}</span>
      </header>
      {oneEnded ? (
        <div className="pass-route pass-arrives">
          <span className="pass-arrives-word">Arrives</span>
          <span className="pass-path" aria-hidden="true"><span className="pass-line" /><Plane /></span>
          <PassEnd code={flight.to} time={flight.arrive} className="pass-to" />
        </div>
      ) : (
        <div className="pass-route">
          <PassEnd code={flight.from} time={flight.depart} />
          <div className="pass-path" aria-hidden="true">
            <span className="pass-line" />
            <Plane />
            {length && <span className="pass-length">{length.short}</span>}
          </div>
          <PassEnd code={flight.to} time={flight.arrive} className="pass-to" />
        </div>
      )}
      <p className="pass-flight">{flight.flight}{length ? `. About ${length.words} in the air.` : ""}</p>
      {flight.note && <p className="pass-note">{flight.note}</p>}
    </article>
  );
}

/* ---------- checklist ---------- */

const CHECKLIST_KEY = "london-trip-checklist";

function loadDone(): string[] {
  try {
    const parsed: unknown = JSON.parse(readStored(CHECKLIST_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function Checklist({ items }: { items: TripChecklistItem[] }) {
  // Only rendered after the trip unlocks in the browser, so reading storage here is safe.
  const [done, setDone] = useState<string[]>(loadDone);
  const count = items.filter((item) => done.includes(item.id)).length;
  const share = items.length ? count / items.length : 0;
  const circumference = 2 * Math.PI * 26;

  function toggle(id: string) {
    const nextDone = done.includes(id) ? done.filter((v) => v !== id) : [...done, id];
    setDone(nextDone);
    if (nextDone.length) writeStored(CHECKLIST_KEY, JSON.stringify(nextDone));
    else forgetStored(CHECKLIST_KEY);
  }

  return (
    <div className="checklist">
      <div className="checklist-progress">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="26" className="ring-track" />
          <circle
            cx="32"
            cy="32"
            r="26"
            className="ring-fill"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - share)}
          />
        </svg>
        <p><strong>{count} of {items.length}</strong> done. Your ticks are saved on this device.</p>
      </div>
      <ul className="checks">
        {items.map((item) => {
          const checked = done.includes(item.id);
          return (
            <li key={item.id} className={checked ? "check is-done" : "check"}>
              <label className="check-row">
                <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
                <span className="check-box" aria-hidden="true">
                  <svg viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                </span>
                <span className="check-text">
                  <span className="check-label">{item.label}</span>
                  {item.detail && <span className="check-detail">{item.detail}</span>}
                </span>
              </label>
              {item.url && (
                <a className="check-link" href={item.url} {...external}>Open {host(item.url)}</a>
              )}
              {checked && <span className="check-stamp" aria-hidden="true">Done</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- tips and places ---------- */

export function Tips({ tips }: { tips: TripTip[] }) {
  return (
    <dl className="tips">
      {tips.map((tip) => (
        <div key={tip.title} className="tip">
          <dt>{tip.title}</dt>
          <dd>
            {tip.body}
            {tip.source && <span className="tip-source">From {tip.source}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Postcards on wide screens, a compact list on phones. The whole card is the link. */
export function Postcards({ picks }: { picks: TripPick[] }) {
  return (
    <ul className="postcards">
      {picks.map((pick) => {
        const body = (
          <>
            <span className="postcard-stamp" aria-hidden="true">{pick.name.replace(/^the\s+/i, "").charAt(0)}</span>
            {pick.area && <span className="postcard-mark">{pick.area}</span>}
            <h3>{pick.name}</h3>
            <p>{pick.blurb}</p>
            {pick.url && <span className="postcard-link">{host(pick.url)}</span>}
          </>
        );
        return (
          <li key={pick.name} className="postcard-item">
            {pick.url ? (
              <a className="postcard" href={pick.url} {...external}>{body}</a>
            ) : (
              <div className="postcard">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
