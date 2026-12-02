#!/usr/bin/env node
// Pack the private trip JSON into the TRIP_DATA Worker secret format.
//
//   node scripts/pack-trip-data.mjs trip-data/trip-data.json
//   node scripts/pack-trip-data.mjs trip-data/trip-data.json --dev-vars "family passcode"
//
// Prints "gz:<base64>" and its size. Cloudflare caps each secret at 5 KB.
// With --dev-vars, also writes .dev.vars (git-ignored) so `npm run dev` can
// serve the real trip locally. Never commit the trip JSON or .dev.vars.

import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const SECRET_LIMIT_BYTES = 5 * 1024;
const [, , inputPath, flag, passcode] = process.argv;

if (!inputPath) {
  console.error("Usage: node scripts/pack-trip-data.mjs <trip.json> [--dev-vars <passcode>]");
  process.exit(1);
}

const data = JSON.parse(await readFile(inputPath, "utf8"));
for (const key of ["title", "countdown", "days", "showNight", "checklist"]) {
  if (!(key in data)) throw new Error(`Trip JSON is missing "${key}".`);
}

const packed = `gz:${gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 }).toString("base64")}`;
const size = Buffer.byteLength(packed);
console.log(packed);
console.error(`\nTRIP_DATA is ${size} bytes of ${SECRET_LIMIT_BYTES} allowed.`);
if (size > SECRET_LIMIT_BYTES) {
  console.error("Too large for one Cloudflare secret. Trim the trip JSON and pack it again.");
  process.exit(2);
}

if (flag === "--dev-vars") {
  if (!passcode) throw new Error("--dev-vars needs the passcode as the next argument.");
  const quote = (value) => JSON.stringify(value);
  await writeFile(".dev.vars", `TRIP_PASSCODE=${quote(passcode)}\nTRIP_DATA=${quote(packed)}\n`, { mode: 0o600 });
  console.error("Wrote .dev.vars for local preview.");
}
