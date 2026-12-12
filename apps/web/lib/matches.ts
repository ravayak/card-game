/**
 * **What a line of the match list says** — story 4.3.4.
 *
 * ⛔ **Why this file exists.** The list showed nothing but a name, or a
 * thirty-six character identifier. Two matches with zero moves were therefore
 * indistinguishable, and the user concluded — logically — that a rename was
 * making a duplicate. It was not: the rename was correct, and it was the list
 * that could not say which match it was talking about.
 *
 * What he wrote that day is quoted in the story, not here — see
 * `artifacts/stories/STORY-4.3.4-la-liste-des-parties.md`, « Ce qui ne
 * va pas ». A code comment proves no attribution.
 *
 * ⚠️ **Here, and not in the component.** Coverage does not measure `.tsx`
 * files; what decides therefore lives in `apps/web/lib/`, which is at 100%.
 *
 * ⚠️ **And this file imports nothing but the type of a listed match**: it runs
 * in the browser, so it can touch neither the disk nor the database.
 */
import type { MatchListed } from '@card/simulation';

/**
 * **The first twelve characters of an identifier**, and that is enough.
 *
 * A match identifier is a version 7 `uuid`: its first 48 bits are **the
 * millisecond of its birth**, so two matches cannot share that beginning.
 * Thirty-six characters, on the other hand, do not fit in a list.
 */
export const shortId = (id: string): string => id.slice(0, SHORT);

/** Twelve characters and the dash that follows: `01a2457b-a4e2`. */
const SHORT = 13;

/**
 * **When the match was born, for a human** — `05/12 09:14`.
 *
 * ⚠️ **Without the year**, and that is deliberate: the list serves to
 * recognise a match among yesterday's and today's, not to date an archive. An
 * unreadable date returns the string as it is rather than `Invalid Date`.
 */
export const bornOn = (iso: string): string => {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return iso;
  const two = (count: number): string => String(count).padStart(2, '0');
  return `${two(at.getDate())}/${two(at.getMonth() + 1)} ${two(at.getHours())}:${two(at.getMinutes())}`;
};

/** What a match shows of itself, in at most three pieces. */
export type MatchRow = {
  /** Its free name, if it has one. */
  readonly name?: string;
  /** Its short identifier — **always there**, named or not. */
  readonly id: string;
  /** Its date of birth, when the list knows it. */
  readonly born?: string;
  /** How many moves it carries, already in French. */
  readonly played: string;
};

/**
 * **The line of a match.**
 *
 * ✅ **The identifier is ALWAYS there** — settled by the user on 2026-12-05:
 * *« d'afficher l'uuid en complément de manière optionnel sur une partie
 * renommée »*, and « optionnel » means **in addition to the name**, not behind
 * a setting. It is the one you copy to type a command in the terminal.
 */
export const rowOf = (one: MatchListed): MatchRow => ({
  ...(one.name === undefined ? {} : { name: one.name }),
  id: shortId(one.id),
  ...(one.born === undefined ? {} : { born: bornOn(one.born) }),
  played: howMany(one.played),
});

/** `0 coup`, `3 coups` — the plural is decided here, not in a component. */
export const howMany = (count: number): string => `${count} ${count === 1 ? 'coup' : 'coups'}`;

/** The line, put end to end — what a drop-down list can display. */
export const rowSays = (one: MatchListed): string => {
  const row = rowOf(one);
  return [row.name, row.id, row.born, row.played].filter((piece) => piece !== undefined).join(' · ');
};

/**
 * **What a bulk deletion erases** — the sentence of the confirmation.
 *
 * ⚠️ **It NAMES them**, it does not count them: « supprimer 3 parties ? »
 * does not say which ones, and a box ticked by mistake would never show.
 */
export const aboutToErase = (chosen: readonly MatchListed[]): string =>
  chosen.map((one) => rowSays(one)).join('\n');

/**
 * **`1 partie`, `3 parties`** — the plural of a list of matches.
 *
 * ⚠️ **Here, and not in the component** *(review of 2026-12-05, finding 5)*:
 * it lived there, therefore out of measure, and it was called `howMany2` — two
 * words for two neighbouring concepts, which
 * [`language.md`](../../.claude/rules/language.md) forbids. Its twin
 * {@link howMany} counts **moves**, this one counts **matches**, and both
 * names now say so.
 */
export const howManyMatches = (count: number): string => `${count} partie${count === 1 ? '' : 's'}`;

/**
 * **How a match is called on screen** — its name, or its short identifier.
 *
 * ⚠️ **A single way of naming it, and it is measured** *(review of 2026-12-05,
 * finding 11)*. There used to be two: this one, and an `asClock` that could
 * only read the old clock identifier `2026-10-25T10-00-00-000Z`. Faced with a
 * version 7 `uuid` — the only kind the database has produced since 4.2 — it
 * returned the **raw thirty-six characters**, so the prompt and the
 * confirmation of a deletion showed the whole fingerprint right next to a list
 * that abbreviated it. `asClock` is deleted.
 */
export const titleOf = (one: MatchListed): string => one.name ?? shortId(one.id);
