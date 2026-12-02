"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { SafeLink } from "@/app/components/SafeLink";
import { site } from "@/app/lib/site";
import { useNow } from "./hooks";
import { BoardingPass, Checklist, Crew, Postcards, Route, ShowTicket, Tips } from "./sections";
import { Bus, Skyline, Stars } from "./Skyline";
import { DepartureBoard, GateBoard } from "./SplitFlap";
import { forgetStored, readStored, writeStored } from "./storage";
import { at, clockIn, fullDate, longDay, placeTime, splitDuration, todayIn, wallDate, wallTime } from "./time";
import { openTrip, SEALED_TRIP_PATH, type SealedTrip } from "./seal.mjs";
import type { TripData, TripDay, TripMoment } from "./trip-types";

const PASSCODE_KEY = "london-trip-passcode";
const TRIP_KEY = "london-trip-data";
const DAY_MS = 86_400_000;

type Problem = "wrong" | "setup" | "offline" | "unavailable";

const PROBLEMS: Record<Problem, string> = {
  wrong: "That passcode didn't match. Check the family text and try again.",
  setup: "The trip details aren't set up on this site yet.",
  offline: "Couldn't reach the trip details. Check your connection and try again.",
  unavailable: "The trip details couldn't be loaded. Try again in a minute.",
};

/** Fetch the sealed trip and open it with the passcode, entirely in the browser. */
async function requestTrip(passcode: string): Promise<{ trip: TripData } | { problem: Problem }> {
  let sealed: SealedTrip;
  try {
    const response = await fetch(SEALED_TRIP_PATH, { cache: "no-cache" });
    if (response.status === 404) return { problem: "setup" };
    if (!response.ok) return { problem: "unavailable" };
    sealed = (await response.json()) as SealedTrip;
  } catch {
    return { problem: "offline" };
  }
  const trip = (await openTrip(sealed, passcode)) as TripData | null;
  return trip ? { trip } : { problem: "wrong" };
}

function cachedTrip(): TripData | null {
  try {
    const parsed = JSON.parse(readStored(TRIP_KEY) ?? "null") as TripData | null;
    return parsed && Array.isArray(parsed.days) ? parsed : null;
  } catch {
    return null;
  }
}

function remember(passcode: string, trip: TripData) {
  writeStored(PASSCODE_KEY, passcode);
  writeStored(TRIP_KEY, JSON.stringify(trip));
}

function forgetAll() {
  forgetStored(PASSCODE_KEY);
  forgetStored(TRIP_KEY);
}

type Phase = "starting" | "locked" | "checking";

export default function LondonTrip() {
  const [trip, setTrip] = useState<TripData | null>(null);
  const [phase, setPhase] = useState<Phase>("starting");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Open from a link (/london#word-word-word), from this device's saved copy,
  // or show the gate. A saved copy shows at once and refreshes quietly behind it.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const fromLink = decodeURIComponent(window.location.hash.slice(1)).trim();
      if (fromLink) window.history.replaceState(null, "", window.location.pathname + window.location.search);
      const saved = fromLink || readStored(PASSCODE_KEY);
      if (!saved) {
        if (!cancelled) setPhase("locked");
        return;
      }
      const cached = fromLink ? null : cachedTrip();
      if (cached && !cancelled) setTrip(cached);

      const result = await requestTrip(saved);
      if (cancelled) return;
      if ("trip" in result) {
        remember(saved, result.trip);
        setTrip(result.trip);
        return;
      }
      if (result.problem === "wrong") {
        forgetAll();
        setTrip(null);
        setProblem(fromLink ? "wrong" : null);
        setPhase("locked");
        return;
      }
      // Offline or a server hiccup: keep the saved copy if there is one.
      if (!cached) {
        setProblem(result.problem);
        setPhase("locked");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Tapping the family link while /london is already open only changes the
  // #passcode part, which doesn't reload the page. Reload so the code above
  // picks it up.
  useEffect(() => {
    function onHash() {
      if (window.location.hash.length > 1) window.location.reload();
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  async function unlock(passcode: string) {
    setPhase("checking");
    setProblem(null);
    const result = await requestTrip(passcode);
    if ("trip" in result) {
      remember(passcode, result.trip);
      setTrip(result.trip);
    } else {
      setProblem(result.problem);
      setAttempt((n) => n + 1);
      setPhase("locked");
    }
  }

  function lock() {
    forgetAll();
    setTrip(null);
    setProblem(null);
    setPhase("locked");
  }

  return (
    <div className="london">
      {trip ? (
        <OpenTrip trip={trip} onLock={lock} />
      ) : (
        <Gate phase={phase} problem={problem} attempt={attempt} onSubmit={unlock} />
      )}
    </div>
  );
}

/* ---------- gate ---------- */

function Gate({
  phase,
  problem,
  attempt,
  onSubmit,
}: {
  phase: Phase;
  problem: Problem | null;
  attempt: number;
  onSubmit: (passcode: string) => void;
}) {
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const busy = phase !== "locked";

  // After a wrong try, keep the keyboard up and the text ready to fix.
  useEffect(() => {
    if (attempt > 0) input.current?.select();
  }, [attempt]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value.trim() && !busy) onSubmit(value);
  }

  const shake = problem === "wrong" ? (attempt % 2 ? " shake-a" : " shake-b") : "";

  return (
    <header className="sky sky-gate">
      <Stars />
      <div className="gate">
        <GateBoard word="Family trip" />
        {phase === "starting" ? (
          <p className="gate-wait">Opening the trip…</p>
        ) : (
          <>
            <h1 className="gate-title">Passcode, please</h1>
            <form className="gate-form" onSubmit={submit}>
              <label htmlFor="trip-passcode">Family passcode</label>
              <p id="trip-hint" className="gate-hint">It&rsquo;s in the family text. Opening the link in that text fills it in for you.</p>
              <div className={`gate-row${shake}`}>
                <input
                  ref={input}
                  id="trip-passcode"
                  name="passcode"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  aria-describedby={problem ? "trip-hint trip-problem" : "trip-hint"}
                  aria-invalid={problem === "wrong" || undefined}
                  readOnly={busy}
                />
                <button type="submit" disabled={!value.trim()} aria-disabled={busy || undefined}>
                  {phase === "checking" ? "Opening…" : "Open the trip"}
                </button>
              </div>
              <p id="trip-problem" className="gate-problem" role="alert">
                {problem ? PROBLEMS[problem] : ""}
              </p>
            </form>
          </>
        )}
      </div>
      <Skyline />
    </header>
  );
}

/* ---------- the trip ---------- */

function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

type HeroState =
  | { mode: "countdown"; target: TripMoment }
  | { mode: "today"; day: TripDay; number: number; of: number }
  | { mode: "done" };

/**
 * Before departure the board counts down to wheels up. During the trip it shows
 * today, and counts down only to a moment that's less than a day away. After
 * the last moment it says welcome home.
 */
function heroState(trip: TripData, now: number): HeroState {
  if (now < at(trip.countdown.at)) return { mode: "countdown", target: trip.countdown };
  const upcoming = trip.moments.filter((m) => at(m.at) > now).sort((a, b) => at(a.at) - at(b.at));
  const next = upcoming[0];
  if (next && at(next.at) - now <= DAY_MS) return { mode: "countdown", target: next };
  const today = todayIn(now, trip.localTz);
  const index = trip.days.findIndex((d) => d.date === today);
  if (index >= 0) return { mode: "today", day: trip.days[index], number: index + 1, of: trip.days.length };
  if (next) return { mode: "countdown", target: next };
  return { mode: "done" };
}

function Hero({ trip }: { trip: TripData }) {
  const now = useNow(1000);
  const minute = Math.floor(now / 60_000) * 60_000;
  const state = heroState(trip, now);
  const departure = at(trip.countdown.at);
  const since = trip.countdown.since ? Date.parse(`${trip.countdown.since}T00:00:00Z`) : NaN;
  const waited = Number.isFinite(since) && departure > since ? Math.min(1, Math.max(0, (now - since) / (departure - since))) : now >= departure ? 1 : 0;
  const percent = Math.floor(waited * 100);

  let board;
  if (state.mode === "countdown") {
    const left = splitDuration(at(state.target.at) - now);
    const leftByMinute = splitDuration(at(state.target.at) - minute);
    board = (
      <>
        <DepartureBoard
          label={state.target.label}
          groups={[
            { value: pad(left.days, left.days >= 100 ? 3 : 2), unit: left.days === 1 ? "day" : "days" },
            { value: pad(left.hours), unit: "hours" },
            { value: pad(left.minutes), unit: "minutes" },
            { value: pad(left.seconds), unit: "seconds" },
          ]}
        />
        <p className="sr-only">
          {leftByMinute.days} days, {leftByMinute.hours} hours and {leftByMinute.minutes} minutes until {state.target.label}.
        </p>
        <p className="hero-when">
          {longDay(wallDate(state.target.at))} at {wallTime(state.target.at)}, {placeTime(state.target.at, trip.clocks)}
        </p>
      </>
    );
  } else if (state.mode === "today") {
    board = (
      <>
        <DepartureBoard label={`Day ${state.number} of ${state.of}`} groups={[]} />
        <p className="hero-today">
          Today: <strong>{state.day.title}</strong>{" "}
          <a href={`#day-${state.day.date}`}>See today&rsquo;s plan</a>
        </p>
      </>
    );
  } else {
    board = (
      <>
        <DepartureBoard label="Welcome home" groups={[]} />
        <p className="hero-when">{trip.days.length} days in the books. What a trip.</p>
      </>
    );
  }

  return (
    <header className="sky" style={{ ["--dawn" as string]: String(now >= departure ? 1 : waited) }}>
      <Stars />
      <div className="hero">
        <h1 className="hero-title">{trip.title}</h1>
        <p className="hero-tagline">{trip.tagline}</p>
        {board}

        <ul className="clocks">
          {trip.clocks.map((clock) => (
            <li key={clock.tz}>
              In {clock.label} it&rsquo;s <strong>{now ? clockIn(minute, clock.tz) : "…"}</strong>
            </li>
          ))}
        </ul>

        {Number.isFinite(since) && now < departure && (
          <div className="wait">
            <div className="wait-road" role="img" aria-label={`${percent}% of the wait is behind us`}>
              <span className="wait-done" style={{ width: `${waited * 100}%` }} />
              <span className="wait-bus" style={{ left: `clamp(28px, ${waited * 100}%, calc(100% - 28px))` }}><Bus /></span>
            </div>
            <p className="wait-caption">
              <span>Since {fullDate(trip.countdown.since!)}</span>
              <strong>{percent}% of the wait is behind us</strong>
            </p>
          </div>
        )}
      </div>
      <Skyline />
    </header>
  );
}

function LockButton({ onLock }: { onLock: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);
  return (
    <button type="button" className={armed ? "foot-lock is-armed" : "foot-lock"} onClick={() => (armed ? onLock() : setArmed(true))}>
      {armed ? "Tap again to lock" : "Lock this page on this device"}
    </button>
  );
}

function OpenTrip({ trip, onLock }: { trip: TripData; onLock: () => void }) {
  const now = useNow(60_000);
  const show = trip.showNight;
  const lastDay = trip.days[trip.days.length - 1]?.date ?? "";
  const tripOver = now > 0 && lastDay !== "" && todayIn(now, trip.localTz) > lastDay;
  const showChecklist = !tripOver && trip.checklist.length > 0;

  const jumps = [
    { id: "days", label: "Days" },
    show ? { id: "show", label: "Show night" } : null,
    trip.flights.length ? { id: "flights", label: "Flights" } : null,
    showChecklist ? { id: "todo", label: "To-do" } : null,
    trip.picks.length ? { id: "places", label: "Places" } : null,
  ].filter((j): j is { id: string; label: string } => j !== null);

  return (
    <>
      <Hero trip={trip} />
      <nav className="jump" aria-label="Jump to">
        <ul>
          {jumps.map((j) => (
            <li key={j.id}><a href={`#${j.id}`}>{j.label}</a></li>
          ))}
        </ul>
      </nav>
      <main className="trip">
        <section className="part part-crew" aria-labelledby="crew-title">
          <h2 id="crew-title">Who&rsquo;s going</h2>
          <Crew crew={trip.crew} mark={trip.title} />
        </section>

        <section id="days" className="part part-route" aria-labelledby="route-title">
          <h2 id="route-title">Day by day</h2>
          {trip.tour.hotelArea && <p className="part-lede">Home base: {trip.tour.hotelArea}</p>}
          <Route days={trip.days} now={now} tz={trip.localTz} departure={at(trip.countdown.at)} />
        </section>

        {show && (
          <section id="show" className="part part-show" aria-labelledby="show-title">
            <h2 id="show-title">The big night</h2>
            <ShowTicket show={show} now={now} />
          </section>
        )}

        {trip.flights.length > 0 && (
          <section id="flights" className="part part-flights" aria-labelledby="flights-title">
            <h2 id="flights-title">Getting there and back</h2>
            <div className="passes">
              {trip.flights.map((flight) => (
                <BoardingPass key={`${flight.label}-${flight.who}`} flight={flight} />
              ))}
            </div>
          </section>
        )}

        {showChecklist && (
          <section id="todo" className="part part-checklist" aria-labelledby="checklist-title">
            <h2 id="checklist-title">Before we go</h2>
            <Checklist items={trip.checklist} />
          </section>
        )}

        {trip.tips.length > 0 && (
          <section className="part part-tips" aria-labelledby="tips-title">
            <h2 id="tips-title">Good to know</h2>
            <Tips tips={trip.tips} />
          </section>
        )}

        {trip.picks.length > 0 && (
          <section id="places" className="part part-picks" aria-labelledby="picks-title">
            <h2 id="picks-title">Places to try</h2>
            <Postcards picks={trip.picks} />
          </section>
        )}
      </main>

      <footer className="trip-foot">
        <p className="foot-tour">
          {trip.tour.name}, {trip.tour.dates}
          {trip.tour.url && (
            <>
              {" "}
              <a href={trip.tour.url} target="_blank" rel="noopener noreferrer">See the tour itinerary</a>
            </>
          )}
        </p>
        {trip.notes && <p className="foot-note">{trip.notes}</p>}
        <div className="foot-line">
          <span>
            Made with love by <SafeLink href="/">ShrpWare</SafeLink>. © 2026 {site.legalName}
          </span>
          <LockButton onLock={onLock} />
        </div>
      </footer>
    </>
  );
}
