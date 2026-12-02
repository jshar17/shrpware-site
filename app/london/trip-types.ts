// Shape of the private trip data for /london.
//
// The real values never live in this public repository. They are stored as the
// Worker secret TRIP_DATA and served by worker/trip.ts only after the family
// passcode checks out. See docs/LONDON-TRIP-PAGE.md.

/** Where the page asks for the trip. Shared by the page and worker/trip.ts. */
export const TRIP_API_PATH = "/london/api/trip";

/** An ISO 8601 timestamp with its UTC offset, e.g. "2030-01-01T09:00:00-06:00". */
export type Instant = string;

export type TripMoment = { label: string; at: Instant };

/** The main countdown. `since` (YYYY-MM-DD) is when the wait began, for a progress bar. */
export type TripCountdown = TripMoment & { since?: string };

export type TripClock = { label: string; tz: string };

export type TripCrew = { names: string; note?: string };

export type TripFlight = {
  who: string;
  label: string;
  flight: string;
  from?: string;
  to?: string;
  depart?: Instant;
  arrive?: Instant;
  note?: string;
};

/** booked = confirmed; idea = family suggestion; option = paid add-on */
export type TripPlanTag = "booked" | "idea" | "option";

export type TripPlan = { time?: string; label: string; note?: string; tag: TripPlanTag };

/** travel = flying; free = no tour; tour = guided-tour day; show = the big theatre night */
export type TripDayKind = "travel" | "free" | "tour" | "show";

export type TripDay = {
  /** Local London calendar date, YYYY-MM-DD. */
  date: string;
  kind: TripDayKind;
  /** The tour's own day number when the day is part of the tour. */
  tourDay?: number;
  title: string;
  summary: string;
  plans?: TripPlan[];
};

export type TripShow = {
  name: string;
  date: Instant;
  venue: string;
  address: string;
  seats: string;
  notes: string[];
};

export type TripChecklistItem = { id: string; label: string; detail?: string; url?: string };

export type TripTip = { title: string; body: string; source?: string };

export type TripPick = { name: string; blurb: string; area?: string; url?: string };

export type TripData = {
  version: 1;
  title: string;
  tagline: string;
  /** IANA time zone of the destination; decides which itinerary day is "today". */
  localTz: string;
  tour: { name: string; dates: string; hotelArea?: string; url?: string };
  /** The main countdown target. */
  countdown: TripCountdown;
  /** Secondary milestones; the page can count down to whichever is next. */
  moments: TripMoment[];
  clocks: TripClock[];
  crew: TripCrew[];
  flights: TripFlight[];
  days: TripDay[];
  showNight: TripShow;
  checklist: TripChecklistItem[];
  tips: TripTip[];
  picks: TripPick[];
  notes?: string;
};

/** Response of POST /london/api/trip when the passcode is wrong or the page is not set up. */
export type TripError = { error: "bad-passcode" | "not-configured" | "bad-request" | "unavailable" };
