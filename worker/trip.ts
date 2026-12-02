// Private family-trip data for /london.
//
// The page design is public, but the trip itself (names, dates, flights, seats)
// is not. It lives in two Worker secrets that are never committed:
//
//   TRIP_PASSCODE  the family passcode
//   TRIP_DATA      the trip JSON, either plain or "gz:" + base64(gzip(JSON))
//
// The page POSTs { passcode } to TRIP_API_PATH and renders the JSON it gets back.
// See docs/LONDON-TRIP-PAGE.md for setup and updates.

import { TRIP_API_PATH } from "../app/london/trip-types";

export { TRIP_API_PATH };

export interface TripEnv {
  TRIP_PASSCODE?: string;
  TRIP_DATA?: string;
}

const MAX_BODY_BYTES = 1024;
const WRONG_PASSCODE_DELAY_MS = 600;

function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      ...extra,
    },
  });
}

/**
 * Family members type this on phones or open it from a link like
 * /london#word-word-word: ignore case, and treat spaces, hyphens, dots and
 * underscores between words as the same.
 */
export function normalizePasscode(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\-_.+]+/g, " ").trim();
}

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

/** Compare fixed-length digests so the time taken does not reveal how much of a guess was right. */
async function passcodeMatches(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(normalizePasscode(given)), sha256(normalizePasscode(expected))]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function gunzipBase64(encoded: string): Promise<string> {
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

/** Decode the TRIP_DATA secret. Accepts raw JSON or the packed "gz:" form from scripts/pack-trip-data.mjs. */
export async function decodeTripData(raw: string): Promise<unknown> {
  const text = raw.startsWith("gz:") ? await gunzipBase64(raw.slice(3).trim()) : raw;
  return JSON.parse(text);
}

export async function handleTripRequest(request: Request, env: TripEnv): Promise<Response> {
  if (request.method !== "POST") {
    return json({ error: "bad-request" }, 405, { Allow: "POST" });
  }

  if (!env.TRIP_PASSCODE || !env.TRIP_DATA) {
    return json({ error: "not-configured" }, 503);
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ error: "bad-request" }, 413);
  }

  let passcode: unknown;
  try {
    const body = await request.text();
    if (body.length > MAX_BODY_BYTES) return json({ error: "bad-request" }, 413);
    passcode = (JSON.parse(body) as { passcode?: unknown }).passcode;
  } catch {
    return json({ error: "bad-request" }, 400);
  }

  if (typeof passcode !== "string" || passcode.trim() === "") {
    return json({ error: "bad-request" }, 400);
  }

  if (!(await passcodeMatches(passcode, env.TRIP_PASSCODE))) {
    // Slow down guessing a little. The passcode itself should still be hard to guess.
    await new Promise((resolve) => setTimeout(resolve, WRONG_PASSCODE_DELAY_MS));
    return json({ error: "bad-passcode" }, 401);
  }

  try {
    return json(await decodeTripData(env.TRIP_DATA), 200);
  } catch {
    return json({ error: "unavailable" }, 500);
  }
}
