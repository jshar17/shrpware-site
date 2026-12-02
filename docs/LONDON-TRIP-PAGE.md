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

## The page

The audience is family of all ages, mostly on phones. The page is meant to feel like a celebration of the trip, not a business page, so it doesn't follow the ShrpWare product-page look.

### Design

- **One bold element:** a split-flap station departure board (`SplitFlap.tsx`) counting down to the next moment: `countdown`, then each entry in `moments`. On first open its characters arrive one after another; after that only changed tiles flip.
- **Night sky:** stars, a moon and an original SVG skyline (`Skyline.tsx`) drawn from simple shapes: a clock tower, a big wheel that turns once every four minutes, a dome, a glass spire and a bridge. The horizon warms toward dawn as departure approaches (`--dawn`, 0 to 1). A double-decker shows how much of the wait since `countdown.since` has passed.
- **Body** on an overcast grey-blue. Each section takes the form of a travel object: crew as ink stamps, the itinerary as one transit line with a stop per day, the show as a theatre ticket, flights as boarding passes, the checklist with "Done" stamps, and places as postcards.
- **Type:** Libre Caslon Display and Text (a classic English face), with Geist for small interface text. **Colour:** Thames-night ink, bus red, theatre brass, Thames teal.
- Original artwork only: no photos, logos, Underground roundel, or show or film artwork. Names appear as text only.

### Behaviour

- **Gate:** the server renders only the passcode form. A device that opened the trip before goes straight in (the passcode is kept in `localStorage`; "Forget this device" in the footer clears it). Error copy distinguishes a wrong passcode, a page that isn't set up (503), and no connection.
- **Before, during, after:** before the trip the first stop is marked "First stop". During it, today's stop (in `localTz`) is highlighted and earlier ones fade. After it, the board says "Welcome home".
- **Times** in the data carry their own UTC offset. Flight and show times are shown as the local clock time at that place. The live clocks use each `clocks` time zone.
- **Checklist** ticks are saved per device.
- **Motion:** `prefers-reduced-motion` stops the flips, the reveal, the wheel and the twinkling stars. The ticking digits are hidden from screen readers; a hidden sentence that updates each minute carries the countdown.

### Files

| File | Role |
| --- | --- |
| `app/london/page.tsx` | Server page: fonts, metadata (`noindex`), renders the client component |
| `app/london/LondonTrip.tsx` | Gate, data loading, hero and page layout |
| `app/london/SplitFlap.tsx` | Departure board and flaps |
| `app/london/Skyline.tsx` | Stars, skyline, bus |
| `app/london/sections.tsx` | Crew, itinerary, ticket, boarding passes, checklist, tips, postcards |
| `app/london/hooks.ts`, `time.ts`, `storage.ts` | Shared clock and reduced-motion hooks, date helpers, safe `localStorage` |
| `app/london/london.css` | All styles, scoped under `.london` |
| `app/london/trip-types.ts` | Data shape and the API path |

### Rules for changes

- Never hard-code trip text, and never commit real data or screenshots of it.
- Native `<a>` or `SafeLink` only (never `next/link`). Don't touch the global header, footer or sitemap.
- Keep it working at about 380 px wide, by keyboard, with reduced motion, and at WCAG AA contrast.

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
