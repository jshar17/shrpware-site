# /london — private family trip page

A countdown and itinerary for a family trip, hidden behind a family passcode. It lives at `https://shrpware.com/london`. Nothing links to it, and it stays out of the sitemap and search results.

This repository is public, so **no trip details may ever be committed**: no names, dates, flights, venues, seats, hotel, booking or order numbers. The page code must be generic. All trip content comes from the private API below at runtime.

## How it works

| Piece | Where | Public? |
| --- | --- | --- |
| Page design and code | `app/london/` | Yes |
| Data shape (types only) | `app/london/trip-types.ts` | Yes |
| Passcode check + data API | `worker/trip.ts`, wired in `worker/index.ts` | Yes (code only) |
| Fake data for tests | `tests/fixtures/demo-trip.json` | Yes (placeholder only) |
| Family passcode | Worker secret `TRIP_PASSCODE` | **No** |
| Trip data | Worker secret `TRIP_DATA` | **No** |
| Local copies | `/trip-data/`, `.dev.vars` (both git-ignored) | **No** |

### API contract

`POST /london/api/trip` with JSON body `{ "passcode": "..." }`

| Status | Body | Meaning |
| --- | --- | --- |
| 200 | `TripData` (see `trip-types.ts`) | Passcode correct |
| 401 | `{ "error": "bad-passcode" }` | Wrong passcode (answers after a short delay) |
| 400 / 413 | `{ "error": "bad-request" }` | Missing or oversized body |
| 405 | `{ "error": "bad-request" }` | Not a POST |
| 503 | `{ "error": "not-configured" }` | Secrets not set yet |
| 500 | `{ "error": "unavailable" }` | `TRIP_DATA` could not be decoded |

Passcodes are compared ignoring case and extra spaces. Every response is `Cache-Control: no-store` and `X-Robots-Tag: noindex`.

## Page brief

The audience is family of all ages, mostly on phones. They should open it and say "whoa." The page should feel like a celebration of the trip. It is not a business page and does not need to match the ShrpWare product pages.

### Feel

- **Night flight to London.** Deep midnight-navy sky with stars, warming toward dawn as departure approaches. Accents: double-decker-bus red, royal gold, Thames teal, cream "paper" for tickets and postcards.
- Fun and warm, never cheesy. Bold display type for the big numbers.
- An original SVG London skyline drawn from simple shapes (clock tower, Tower Bridge, a big observation wheel, a dome, a glass spire). Layer it for gentle parallax. Let the wheel turn slowly.
- Only original artwork: no photos, no logos or trademarked artwork (no Underground roundel, no show or film artwork). The show and studio names can appear as text.

### Sections, in order

1. **Passcode gate**, styled as a boarding gate: "Family trip. Passcode, please." Wrong passcode: a gentle shake and "Not quite. Check the family text." 503: "The trip isn't set up here yet." On success, a short celebratory moment (confetti or flare) and remember the passcode on this device in `localStorage` (always wrapped in try/catch). Add a small "Forget this device" control in the footer.
2. **Hero countdown** to `countdown.at` as a split-flap departure board (days, hours, minutes, seconds) with flipping digits, labelled with `countdown.label`. Under it: live clocks for each entry in `clocks`, plus a chip showing the next upcoming entry in `moments`. A double-decker bus drives along a track showing how much of the wait since `countdown.since` has passed.
3. **The crew** (`crew`): playful badges or passport stamps, one per entry.
4. **Itinerary** (`days`): drawn as an original transit-line diagram where each day is a station. Horizontal on desktop, vertical on phones. Selecting a station opens its card with weekday + date, `title`, `summary` and `plans`. Each `plan` shows `time`, `label`, `note` and a tag chip: booked (check), idea (lightbulb), option (plus). Colour by `kind`: travel, free, tour (show "Day N of M" when `tourDay` is set, where M is the highest `tourDay`), show (gold, a little sparkle). Before the trip, highlight the first day. During the trip, highlight today in London time. After the trip, show a fond "Cheerio" state.
5. **Show night spotlight** (`showNight`): a theatre ticket stub showing `name` with a perforated edge, cream paper and gold foil, its own "curtain up in…" countdown, venue, address (linked to Google Maps), seats and notes.
6. **Flights** (`flights`): boarding-pass cards. Show each time in its own local zone with the zone label, and compute the duration when both times exist.
7. **Before we go** (`checklist`): stamp-style checkboxes saved per device in `localStorage`, with a progress ring. Links open in a new tab.
8. **Good to know** (`tips`) and **Local picks** (`picks`): postcard cards, with links out.
9. **Footer**: `tour.name`, `tour.dates`, `tour.url` link, `notes`, "Made with love by ShrpWare" and `© {site.legalName}`.

### Rules

- Data comes only from the API. Treat every field as optional-safe where the type allows. Never hard-code trip text.
- Mobile first (about 380 px wide), then desktop. Everything works by keyboard and has visible focus.
- Respect `prefers-reduced-motion`: no flipping, parallax or confetti, and the digits just update.
- Don't announce every second to screen readers. Hide the ticking digits from assistive tech and keep a visually hidden summary that updates each minute.
- Text contrast at least WCAG AA.
- No new npm dependencies unless truly necessary. CSS, SVG and React are enough.
- Follow `AGENTS.md`: native `<a>` or `SafeLink` (never `next/link`); don't touch the global header, footer, sitemap or other pages.

### Files to add

- `app/london/page.tsx`: server component. Metadata `title: { absolute: "London" }` and `robots: { index: false, follow: false }`. Renders the client component.
- `app/london/LondonTrip.tsx` (`"use client"`) plus any small components under `app/london/`.
- `app/london/london.css`: everything scoped under a `.london` root class.
- `tests/site-contract.test.mjs`: add `/london` to the public-route list, and assert its HTML has no `__trip` data and no `TRIP_` secret names.

## Local preview

The real trip is loaded from `.dev.vars` (git-ignored):

```sh
node scripts/pack-trip-data.mjs trip-data/trip-data.json --dev-vars "<family passcode>"
npm run dev   # then open http://localhost:3000/london
```

With no `.dev.vars`, the API answers 503. To design with placeholder data, pack `tests/fixtures/demo-trip.json` the same way.

## Going live (owner)

1. Merge the reviewed pull request. The GitHub deploy workflow publishes the Worker.
2. In Cloudflare: **Workers & Pages → shrpware-site → Settings → Variables and Secrets → Add**. Choose type **Secret** for both:
   - `TRIP_PASSCODE`: the family passcode
   - `TRIP_DATA`: the `gz:…` line printed by `node scripts/pack-trip-data.mjs trip-data/trip-data.json`
3. Deploy when the dashboard asks, then open `https://shrpware.com/london`.

Secrets survive later deploys from GitHub. To change the trip, edit `trip-data/trip-data.json` locally, pack it again, and replace `TRIP_DATA`. Each secret is capped at 5 KB; the script warns if the packed data is too large.
