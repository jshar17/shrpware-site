"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SafeLink } from "@/app/components/SafeLink";
import { site } from "@/app/lib/site";
import { useNow } from "./hooks";
import { BoardingPass, Checklist, Crew, Postcards, Route, ShowTicket, Tips } from "./sections";
import { Bus, Skyline, Stars } from "./Skyline";
import { DepartureBoard, GateBoard } from "./SplitFlap";
import { forgetStored, readStored, writeStored } from "./storage";
import { at, clockIn, fullDate, longDay, splitDuration, wallDate, wallTime } from "./time";
import { TRIP_API_PATH, type TripData, type TripError, type TripMoment } from "./trip-types";

const PASSCODE_KEY = "london-trip-passcode";

type Problem = "wrong" | "setup" | "offline" | "unavailable";

const PROBLEMS: Record<Problem, string> = {
  wrong: "That passcode didn't match. Check the family text and try again.",
  setup: "The trip details aren't set up on this site yet.",
  offline: "Couldn't reach the trip details. Check your connection and try again.",
  unavailable: "The trip details couldn't be loaded. Try again in a minute.",
};

async function requestTrip(passcode: string): Promise<{ trip: TripData } | { problem: Problem }> {
  let response: Response;
  try {
    response = await fetch(TRIP_API_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ passcode }),
      cache: "no-store",
    });
  } catch {
    return { problem: "offline" };
  }
  if (response.ok) {
    try {
      return { trip: (await response.json()) as TripData };
    } catch {
      return { problem: "unavailable" };
    }
  }
  const body = (await response.json().catch(() => null)) as TripError | null;
  if (response.status === 401 || body?.error === "bad-passcode") return { problem: "wrong" };
  if (response.status === 503) return { problem: "setup" };
  return { problem: "unavailable" };
}

export default function LondonTrip() {
  const [trip, setTrip] = useState<TripData | null>(null);
  const [phase, setPhase] = useState<"starting" | "locked" | "checking">("starting");
  const [problem, setProblem] = useState<Problem | null>(null);

  // A device that opened the trip before goes straight in.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = readStored(PASSCODE_KEY);
      if (!saved) {
        if (!cancelled) setPhase("locked");
        return;
      }
      const result = await requestTrip(saved);
      if (cancelled) return;
      if ("trip" in result) {
        setTrip(result.trip);
      } else {
        if (result.problem === "wrong") forgetStored(PASSCODE_KEY);
        setProblem(result.problem === "wrong" ? null : result.problem);
        setPhase("locked");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function unlock(passcode: string) {
    setPhase("checking");
    setProblem(null);
    const result = await requestTrip(passcode);
    if ("trip" in result) {
      writeStored(PASSCODE_KEY, passcode);
      setTrip(result.trip);
    } else {
      setProblem(result.problem);
      setPhase("locked");
    }
  }

  function forget() {
    forgetStored(PASSCODE_KEY);
    setTrip(null);
    setProblem(null);
    setPhase("locked");
  }

  return (
    <div className="london">
      {trip ? <OpenTrip trip={trip} onForget={forget} /> : <Gate phase={phase} problem={problem} onSubmit={unlock} />}
    </div>
  );
}

/* ---------- gate ---------- */

function Gate({
  phase,
  problem,
  onSubmit,
}: {
  phase: "starting" | "locked" | "checking";
  problem: Problem | null;
  onSubmit: (passcode: string) => void;
}) {
  const [value, setValue] = useState("");
  const busy = phase !== "locked";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value.trim()) onSubmit(value);
  }

  return (
    <header className="sky sky-gate">
      <Stars />
      <div className="gate">
        <GateBoard word="Family trip" />
        <h1 className="gate-title">Passcode, please</h1>
        <form className={problem === "wrong" ? "gate-form is-wrong" : "gate-form"} onSubmit={submit} key={problem ?? "ok"}>
          <label htmlFor="trip-passcode">Family passcode</label>
          <div className="gate-row">
            <input
              id="trip-passcode"
              name="passcode"
              type="password"
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-describedby={problem ? "trip-problem" : undefined}
              aria-invalid={problem === "wrong" || undefined}
              disabled={busy}
            />
            <button type="submit" disabled={busy || !value.trim()}>
              {phase === "checking" ? "Opening…" : phase === "starting" ? "One moment…" : "Open the trip"}
            </button>
          </div>
          <p id="trip-problem" className="gate-problem" role="alert">
            {problem ? PROBLEMS[problem] : ""}
          </p>
        </form>
      </div>
      <Skyline />
    </header>
  );
}

/* ---------- the trip ---------- */

function nextMoment(trip: TripData, now: number): TripMoment | null {
  const all = [trip.countdown, ...trip.moments].filter((m) => at(m.at) > now);
  all.sort((a, b) => at(a.at) - at(b.at));
  return all[0] ?? null;
}

function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

function Hero({ trip }: { trip: TripData }) {
  const now = useNow(1000);
  const minute = Math.floor(now / 60_000) * 60_000;
  const target = nextMoment(trip, now);
  const departure = at(trip.countdown.at);
  const since = trip.countdown.since ? Date.parse(`${trip.countdown.since}T00:00:00Z`) : NaN;
  const waited = Number.isFinite(since) && departure > since ? Math.min(1, Math.max(0, (now - since) / (departure - since))) : now >= departure ? 1 : 0;
  const percent = Math.floor(waited * 100);
  const left = target ? splitDuration(at(target.at) - now) : null;
  const leftByMinute = target ? splitDuration(at(target.at) - minute) : null;

  return (
    <header className="sky" style={{ ["--dawn" as string]: String(now >= departure ? 1 : waited) }}>
      <Stars />
      <div className="hero">
        <h1 className="hero-title">{trip.title}</h1>
        <p className="hero-tagline">{trip.tagline}</p>

        {target && left ? (
          <>
            <DepartureBoard
              label={target.label}
              groups={[
                { value: pad(left.days, left.days >= 100 ? 3 : 2), unit: left.days === 1 ? "day" : "days" },
                { value: pad(left.hours), unit: "hours" },
                { value: pad(left.minutes), unit: "minutes" },
                { value: pad(left.seconds), unit: "seconds" },
              ]}
            />
            {leftByMinute && (
              <p className="sr-only">
                {leftByMinute.days} days, {leftByMinute.hours} hours and {leftByMinute.minutes} minutes until {target.label}.
              </p>
            )}
            <p className="hero-when">
              {longDay(wallDate(target.at))} at {wallTime(target.at)}, local time
            </p>
          </>
        ) : (
          <>
            <DepartureBoard label="Welcome home" groups={[]} />
            <p className="hero-when">What a trip.</p>
          </>
        )}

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
              <span className="wait-bus" style={{ left: `${waited * 100}%` }}><Bus /></span>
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

function OpenTrip({ trip, onForget }: { trip: TripData; onForget: () => void }) {
  const now = useNow(60_000);
  const show = trip.showNight;

  return (
    <>
      <Hero trip={trip} />
      <main className="trip">
        <section className="part part-crew" aria-labelledby="crew-title">
          <h2 id="crew-title">Who&rsquo;s going</h2>
          <Crew crew={trip.crew} />
        </section>

        <section className="part part-route" aria-labelledby="route-title">
          <h2 id="route-title">Day by day</h2>
          {trip.tour.hotelArea && <p className="part-lede">Home base: {trip.tour.hotelArea}</p>}
          <Route days={trip.days} now={now} tz={trip.localTz} />
        </section>

        {show && (
          <section className="part part-show" aria-labelledby="show-title">
            <h2 id="show-title">The big night</h2>
            <ShowTicket show={show} now={now} />
          </section>
        )}

        <section className="part part-flights" aria-labelledby="flights-title">
          <h2 id="flights-title">Getting there and back</h2>
          <div className="passes">
            {trip.flights.map((flight) => (
              <BoardingPass key={`${flight.label}-${flight.who}`} flight={flight} />
            ))}
          </div>
        </section>

        <section className="part part-checklist" aria-labelledby="checklist-title">
          <h2 id="checklist-title">Before we go</h2>
          <Checklist items={trip.checklist} />
        </section>

        {trip.tips.length > 0 && (
          <section className="part part-tips" aria-labelledby="tips-title">
            <h2 id="tips-title">Good to know</h2>
            <Tips tips={trip.tips} />
          </section>
        )}

        {trip.picks.length > 0 && (
          <section className="part part-picks" aria-labelledby="picks-title">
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
          <button type="button" className="foot-forget" onClick={onForget}>
            Forget this device
          </button>
        </div>
      </footer>
    </>
  );
}
