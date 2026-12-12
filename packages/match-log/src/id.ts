/**
 * **A match's identifier** — story 4.2.
 *
 * It is a **version 7** UUID: its first six bytes are the time of its birth,
 * in milliseconds, and the rest is drawn at random. Two consequences, and they
 * are the two reasons for choosing it:
 *
 * - **two identifiers born in order sort in that order**, even compared as
 *   text. The database therefore writes at the end of its index instead of
 *   fragmenting it, and "the latest matches" is read without sorting;
 * - **the time is found again inside the identifier**, without going to read
 *   the row.
 *
 * ## ⚠️ Why this is here and not in the database
 *
 * Postgres knows how to make a random UUID (`gen_random_uuid()`), but not a
 * version 7 UUID: it would take the `pg_uuidv7` extension, and **it is not
 * shipped in the Supabase image** — measured on 2026-11-29, `create extension`
 * answers *« extension "pg_uuidv7" is not available »*. Postgres's own
 * `uuidv7()` only arrives in version 18, and we are on 17.
 *
 * Having it would therefore mean building our own Postgres image, and betting
 * that it exists on the hosted side too. Fifteen lines here cost less, and it
 * is already the server that creates the match.
 *
 * ## ⚠️ The time and the randomness are PARAMETERS
 *
 * `matchIdFrom` reads neither the clock nor the random generator: they are
 * given to it. That is what makes it entirely verifiable — an expected
 * identifier is written out literally in a test. `newMatchId` is the only one
 * that touches the platform, and it does nothing else.
 *
 * It is the same boundary as in the engine, which receives its seed instead of
 * drawing it.
 */

/** How many random bytes an identifier asks for. */
export const RANDOM_BYTES = 10;

/** The largest millisecond that fits in the 48 bits reserved for the time. */
export const LAST_MILLISECOND = 2 ** 48 - 1;

/** The version number, in the four high bits of the seventh byte. */
const VERSION = 0x70;

/** The two bits that say "this is a UUID", in the ninth byte. */
const VARIANT = 0x80;

/** Where the dashes fall among the thirty-two characters. */
const DASHES = [8, 13, 18, 23] as const;

const hex = (byte: number): string => byte.toString(16).padStart(2, '0');

/**
 * **A match's identifier, at that time, with that randomness.**
 *
 * It refuses a time or a randomness it cannot write, rather than give back a
 * truncated identifier: a wrong identifier is worse than an error, because it
 * is written to the database and nobody ever notices.
 */
export function matchIdFrom(at: number, random: Uint8Array): string {
  if (!Number.isInteger(at)) throw new Error(`match id needs a whole millisecond, not ${at}`);
  if (at < 0 || at > LAST_MILLISECOND) throw new Error(`match id cannot hold the millisecond ${at}`);
  if (random.length !== RANDOM_BYTES) throw new Error(`match id needs ${RANDOM_BYTES} random bytes, got ${random.length}`);

  const bytes = new Uint8Array(16);

  // The first six bytes: the time, from the most significant to the least.
  // `Math.floor(at / 2 ** 8)` rather than a bit shift: a shift works on 32
  // bits in JavaScript, and a millisecond asks for 48.
  let left = at;
  for (let i = 5; i >= 0; i -= 1) {
    bytes[i] = left % 256;
    left = Math.floor(left / 256);
  }

  // The seventh byte carries the version in its four high bits, and
  // randomness in the four others.
  bytes[6] = VERSION | ((random[0] as number) & 0x0f);
  bytes[7] = random[1] as number;

  // The ninth carries the two variant bits, and randomness in the six others.
  bytes[8] = VARIANT | ((random[2] as number) & 0x3f);

  for (let i = 0; i < 7; i += 1) bytes[9 + i] = random[3 + i] as number;

  const written = Array.from(bytes, hex).join('');
  let said = '';
  for (let i = 0; i < written.length; i += 1) {
    if ((DASHES as readonly number[]).includes(said.length)) said += '-';
    said += written[i];
  }
  return said;
}

/**
 * ⚠️ **There used to be a reader here, `timeOfMatchId`, which read back the
 * millisecond of an identifier. It was removed on 2026-11-30: nobody called
 * it, and a reader nothing reads is dead code** — review of story 4.2, finding
 * 7.
 *
 * What it proved is proved otherwise, and better: the tests of this file
 * confront `matchIdFrom` with identifiers **written out literally**, so the
 * place of the millisecond is pinned without any code of the repository
 * reading it back. The day somebody needs it — to date a match without opening
 * its row — it can be rewritten in six lines.
 */

/**
 * **A fresh identifier**, at the time it is now.
 *
 * ⚠️ **The only function of this package that touches the platform.** `crypto`
 * and `Date` are in it, like `Math` — these are not dependencies, and that is
 * what keeps this package usable in the terminal, in the browser and on the
 * server.
 */
export function newMatchId(): string {
  return matchIdFrom(Date.now(), crypto.getRandomValues(new Uint8Array(RANDOM_BYTES)));
}
