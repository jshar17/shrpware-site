// Seal and open the private trip with the family passcode.
//
// The sealed file (public/london/trip.sealed.json) is public, but without the
// passcode it is unreadable: the passcode is stretched with PBKDF2-SHA-256
// (600,000 rounds) into an AES-256-GCM key, and GCM refuses to open with the
// wrong key. The page, scripts/seal-trip-data.mjs and the tests all use this
// one file, which runs the same in browsers and in Node (Web Crypto).

export const SEALED_TRIP_PATH = "/london/trip.sealed.json";
const ITERATIONS = 600_000;

/**
 * Family members type the passcode on phones or open it from a link like
 * /london#word-word-word: ignore case, and treat spaces, hyphens, dots,
 * plus signs and underscores between words as the same.
 * @param {string} value
 */
export function normalizePasscode(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\-_.+]+/g, " ").trim();
}

/** @param {Uint8Array} bytes */
function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** @param {string} text */
function fromBase64(text) {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}

/**
 * @param {string} passcode
 * @param {Uint8Array} salt
 * @param {number} iterations
 * @param {KeyUsage[]} usages
 */
async function deriveKey(passcode, salt, iterations, usages) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalizePasscode(passcode)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    usages,
  );
}

/**
 * @typedef {{ v: 1, kdf: { name: "PBKDF2", hash: "SHA-256", iterations: number, salt: string }, cipher: { name: "AES-GCM", iv: string }, data: string }} SealedTrip
 */

/**
 * Encrypt any JSON value with the passcode.
 * @param {unknown} value
 * @param {string} passcode
 * @returns {Promise<SealedTrip>}
 */
export async function sealTrip(value, passcode) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passcode, salt, ITERATIONS, ["encrypt"]);
  const plain = new TextEncoder().encode(JSON.stringify(value));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return {
    v: 1,
    kdf: { name: "PBKDF2", hash: "SHA-256", iterations: ITERATIONS, salt: toBase64(salt) },
    cipher: { name: "AES-GCM", iv: toBase64(iv) },
    data: toBase64(sealed),
  };
}

/**
 * Decrypt a sealed trip. Returns null when the passcode is wrong or the file is damaged.
 * @param {SealedTrip} sealed
 * @param {string} passcode
 * @returns {Promise<unknown | null>}
 */
export async function openTrip(sealed, passcode) {
  try {
    if (sealed?.v !== 1 || sealed.kdf?.name !== "PBKDF2" || sealed.cipher?.name !== "AES-GCM") return null;
    const key = await deriveKey(passcode, fromBase64(sealed.kdf.salt), sealed.kdf.iterations, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(sealed.cipher.iv) }, key, fromBase64(sealed.data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    return null;
  }
}
