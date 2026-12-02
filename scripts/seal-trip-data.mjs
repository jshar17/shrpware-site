#!/usr/bin/env node
// Seal the private trip JSON with the family passcode for /london.
//
//   TRIP_PASSCODE="word word word word word word" node scripts/seal-trip-data.mjs trip-data/trip-data.json
//
// Writes public/london/trip.sealed.json, which is safe to commit: without the
// passcode it can't be read. Never commit the plain trip JSON; keep it in the
// git-ignored trip-data/ folder. Use a long passcode (six random words or more):
// the sealed file is public, so the passcode is the only thing protecting it.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { normalizePasscode, openTrip, sealTrip } from "../app/london/seal.mjs";

const [, , inputPath] = process.argv;
const passcode = process.env.TRIP_PASSCODE ?? "";

if (!inputPath || !passcode) {
  console.error('Usage: TRIP_PASSCODE="six random words ..." node scripts/seal-trip-data.mjs <trip.json>');
  process.exit(1);
}
if (normalizePasscode(passcode).split(" ").length < 6) {
  console.error("Use at least six random words for the passcode: the sealed file is public.");
  process.exit(1);
}

const trip = JSON.parse(await readFile(inputPath, "utf8"));
for (const key of ["title", "countdown", "days", "showNight", "checklist"]) {
  if (!(key in trip)) throw new Error(`Trip JSON is missing "${key}".`);
}

const sealed = await sealTrip(trip, passcode);
const reopened = await openTrip(sealed, passcode);
if (JSON.stringify(reopened) !== JSON.stringify(trip)) throw new Error("Sealed file did not reopen. Nothing written.");

const out = new URL("../public/london/trip.sealed.json", import.meta.url);
await mkdir(new URL(".", out), { recursive: true });
await writeFile(out, `${JSON.stringify(sealed, null, 2)}\n`);
console.log(`Wrote ${out.pathname}. Commit it and deploy as usual.`);
