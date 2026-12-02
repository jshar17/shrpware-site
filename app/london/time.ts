// Small date helpers for the trip page. Times in the trip data carry their own
// UTC offset, so "wall" helpers read the local clock time straight from the ISO
// string (8:50 PM at the departure airport) instead of converting it.

const DAY = 86_400_000;

export function at(iso: string): number {
  return Date.parse(iso);
}

/** "8:50 PM" from "2030-01-01T20:50:00-06:00". */
export function wallTime(iso: string): string {
  const match = iso.match(/T(\d{2}):(\d{2})/);
  if (!match) return "";
  const hour = Number(match[1]);
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12}:${match[2]}\u00a0${suffix}`;
}

/** The calendar date written in an ISO string, ignoring its offset: "2030-01-01". */
export function wallDate(iso: string): string {
  return iso.slice(0, 10);
}

function calendar(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(`${date}T12:00:00Z`));
}

/** "Friday, June 4" */
export function longDay(date: string): string {
  return calendar(date, { weekday: "long", month: "long", day: "numeric" });
}

/** { weekday: "Fri", month: "Jun", day: "4" } */
export function shortDay(date: string): { weekday: string; month: string; day: string } {
  return {
    weekday: calendar(date, { weekday: "short" }),
    month: calendar(date, { month: "short" }),
    day: calendar(date, { day: "numeric" }),
  };
}

/** Today's date in a time zone, "YYYY-MM-DD". */
export function todayIn(now: number, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** "12:31 PM" in a time zone. */
export function clockIn(now: number, tz: string): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(now);
}

export function splitDuration(ms: number): { days: number; hours: number; minutes: number; seconds: number } {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** { short: "9h 20m", words: "9 hours 20 minutes" }, or null when the times don't make sense. */
export function flightLength(departIso: string, arriveIso: string): { short: string; words: string } | null {
  const minutes = Math.round((at(arriveIso) - at(departIso)) / 60_000);
  if (!(minutes > 0)) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = `${h} hour${h === 1 ? "" : "s"}`;
  return {
    short: `${h}h ${String(m).padStart(2, "0")}m`,
    words: m ? `${hours} ${m} minute${m === 1 ? "" : "s"}` : hours,
  };
}

/** "in 186 days", "in 5 hours", "in 12 minutes", "now" */
export function relative(ms: number): string {
  if (ms <= 60_000) return "any minute now";
  if (ms < 3_600_000) {
    const m = Math.round(ms / 60_000);
    return `in ${m} minute${m === 1 ? "" : "s"}`;
  }
  if (ms < 2 * DAY) {
    const h = Math.round(ms / 3_600_000);
    return `in ${h} hour${h === 1 ? "" : "s"}`;
  }
  const d = Math.floor(ms / DAY);
  return `in ${d} days`;
}

/** "October 3, 2026" from "2026-10-03" */
export function fullDate(date: string): string {
  return calendar(date, { month: "long", day: "numeric", year: "numeric" });
}

/** The UTC offset written in an ISO string, in minutes ("-05:00" → -300). */
function writtenOffset(iso: string): number | null {
  const match = iso.match(/([+-])(\d{2}):(\d{2})$/);
  if (!match) return iso.endsWith("Z") ? 0 : null;
  return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3]));
}

/** A time zone's UTC offset at an instant, in minutes. */
function zoneOffset(instant: number, tz: string): number | null {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" })
    .formatToParts(instant)
    .find((p) => p.type === "timeZoneName")?.value;
  if (!part) return null;
  if (part === "GMT") return 0;
  const match = part.match(/GMT([+-])(\d{2}):(\d{2})/);
  return match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : null;
}

/** "London time" when the moment's offset matches one of the page's clocks, else "local time". */
export function placeTime(iso: string, clocks: { label: string; tz: string }[]): string {
  const offset = writtenOffset(iso);
  const instant = at(iso);
  const clock = offset === null ? undefined : clocks.find((c) => zoneOffset(instant, c.tz) === offset);
  return clock ? `${clock.label} time` : "local time";
}
