# /london — private family trip page

A countdown and itinerary for a family trip, unlocked by a family passcode. It lives at `https://shrpware.com/london`. Nothing links to it, and it stays out of the sitemap and search results.

This repository is public, so the trip is **never committed in readable form**: no names, dates, flights, venues, seats, hotel, booking or order numbers. The page code is generic; all trip content comes from a sealed file that only the passcode opens.

## How it works

| Piece | Where | Public? |
| --- | --- | --- |
| Page design and code | `app/london/` | Yes |
| Data shape (types only) | `app/london/trip-types.ts` | Yes |
| Seal and open (PBKDF2 + AES-GCM) | `app/london/seal.mjs` | Yes (code only) |
| The trip, sealed with the passcode | `public/london/trip.sealed.json` | Yes, but unreadable without the passcode |
| Fake data for tests | `tests/fixtures/demo-trip.json` | Yes (placeholder only) |
| The trip, readable | `/trip-data/trip-data.json` (git-ignored) | **No** |
| The family passcode | Kept by the owner; shared in the family text | **No** |

The page fetches `/london/trip.sealed.json` and opens it in the browser. The passcode is stretched with PBKDF2-SHA-256 (600,000 rounds) into an AES-256-GCM key, and a wrong passcode simply fails to open the file. Nothing about the trip passes through the Worker, and there are no Cloudflare secrets to manage.

Because the sealed file is public, the passcode is the only protection: use at least six random words (the seal script refuses fewer). Passcodes are compared ignoring case, and spaces, hyphens, dots, plus signs and underscores between words count as the same, so `/london#word-word-word-word-word-word` works as a one-tap link.

## The page

The audience is family of all ages, mostly on phones. The page is meant to feel like a celebration of the trip, not a business page, so it doesn't follow the ShrpWare product-page look.

### Design

- **One bold element:** a split-flap station departure board (`SplitFlap.tsx`) counting down to the next moment: `countdown`, then each entry in `moments`. On first open its characters arrive one after another; after that only changed tiles flip.
- **Night sky:** stars, a moon and an original SVG skyline (`Skyline.tsx`) drawn from simple shapes: a clock tower, a big wheel that turns once every four minutes, a dome, a glass spire and a bridge. The horizon warms toward dawn as departure approaches (`--dawn`, 0 to 1). A double-decker shows how much of the wait since `countdown.since` has passed.
- **Body** on an overcast grey-blue. Each section takes the form of a travel object: crew as ink stamps, the itinerary as one transit line with a stop per day, the show as a theatre ticket, flights as boarding passes, the checklist with "Done" stamps, and places as postcards.
- **Type:** Libre Caslon Display and Text (a classic English face), with Geist for small interface text. **Colour:** Thames-night ink, bus red, theatre brass, Thames teal.
- Original artwork only: no photos, logos, Underground roundel, or show or film artwork. Names appear as text only.

### Behaviour

- **Gate:** the server renders only the passcode form. A device that opened the trip before goes straight in (the passcode is kept in `localStorage`; "Forget this device" in the footer clears it). Error copy distinguishes a wrong passcode, a page that isn't set up (no sealed file), and no connection.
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
| `app/london/trip-types.ts` | Data shape |
| `app/london/seal.mjs` | Seal and open the trip; shared by the page, `scripts/seal-trip-data.mjs` and the tests |

### Rules for changes

- Never hard-code trip text, and never commit real data or screenshots of it.
- Native `<a>` or `SafeLink` only (never `next/link`). Don't touch the global header, footer or sitemap.
- Keep it working at about 380 px wide, by keyboard, with reduced motion, and at WCAG AA contrast.

## Local preview

`npm run dev`, then open `http://localhost:3000/london#<passcode with hyphens>`. With no sealed file, the page says the trip isn't set up yet.

To design with placeholder data, seal `tests/fixtures/demo-trip.json` with a throwaway passcode. Don't commit that sealed file.

## Updating the trip

1. Edit `/trip-data/trip-data.json` (git-ignored).
2. Seal it: `TRIP_PASSCODE="<the family passcode>" node scripts/seal-trip-data.mjs trip-data/trip-data.json`
3. Commit only `public/london/trip.sealed.json` and deploy as usual.

To change the passcode, seal again with the new one and send the family the new link. Devices that saved the old passcode will drop back to the gate on their next visit.
