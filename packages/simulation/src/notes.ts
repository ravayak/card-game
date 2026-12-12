/**
 * **The technical log** — what a program that plays prints so it can be
 * troubleshooted, story 4.2.
 *
 * ## What it is, and what it is not
 *
 * These are **not the matches**. A match is data: it is kept without limit, by
 * `MatchStore`. The technical log is the other half, and the asymmetry is
 * deliberate — it is the one
 * [the study](../../../artifacts/etudes/etude-journalisation-jeu-deploye.md)
 * notes at Duelyst:
 *
 * | | How many lines | How long we keep them |
 * |---|---|---|
 * | **a match** | one per move | **without limit** |
 * | **the technical log** | a hundred times more | a few days |
 *
 * So the technical log **is printed**, and the host displays it. It does not
 * go into the database.
 *
 * ## ⚠️ Why this file exists, when pino does everything
 *
 * pino formats lines and prints them. **It does not decide what to write** —
 * and that is the only thing that needs to be judged by a test. Deciding
 * therefore lives here, in a measured file; calling pino lives in
 * `scripts/match.ts`, which carries no logic.
 *
 * ⚠️ **And nowhere else** *(review of 2026-12-03, finding 30)*: this comment
 * said "and in the `/simulation` route", and that was false — `grep pino
 * apps/web` returns nothing. The page does not log yet, and the day it does,
 * it is this very file that will decide what to write.
 *
 * ⚠️ **And this file does not import pino.** It only knows the shape of a
 * line. That is what lets it be measured without installing anything, and what
 * will allow changing tools without touching what decides.
 */
import type { Answer } from './saved-match';
import { START_GAME, START_GAME_FROM } from './verbs';

/** The two severities. A log needs no more than that. */
export const INFO = 'info';
export const WARN = 'warn';
export const LEVELS = [INFO, WARN] as const;
export type Level = (typeof LEVELS)[number];

/**
 * **One line of the technical log.**
 *
 * ⚠️ **`match` is not optional**, and that is the rule the story lays down:
 * *« chaque message technique porte l'identifiant de la partie »*. A line that
 * does not say what it is talking about is of no use the day we look for the
 * match of x against y among ten thousand others — that is precisely the
 * question this story answers. A line that names **nothing** is therefore not
 * written.
 *
 * ⚠️ **But a line may speak of a start of a match** *(4.3.1, review pass 1,
 * finding 7)*. A failed write is the only `warn` in this file, and the only
 * failure we know how to provoke today is `delete-position` on a start shipped
 * with the game: the database refuses it. As long as this file only knew
 * `match`, that failure left **no** line at all.
 *
 * **So there are two fields, and never neither of them**: `match` for a match,
 * `Note.start` for a start. ⚠️ **And not a single field for both** *(settled by
 * the review, pass 2)*: a `match` worth `armies-deployed` would make the very
 * definition of that field lie, and the repository separates `match` and
 * `match_start` everywhere else — one concept, one word. It is `says` that
 * says what happened; it is these two fields that say **about what**.
 */
export type Note = {
  readonly level: Level;
  /** The match the line speaks of. Absent **only** if `Note.start` is there. */
  readonly match?: string;
  /** The start of a match the line speaks of (4.3.1). Absent **only** if `match` is there. */
  readonly start?: string;
  readonly says: string;
  /** The line that was typed, when there is one. */
  readonly typed?: string;
  /** What did not work, for a `warn` line. */
  readonly why?: string;
};

/** A match has just been born — `start-game` and `start-game-from`, and them alone. */
export const BEGAN = 'match began';
export const PLAYED = 'match played';
/**
 * ⚠️ **A line that changes the match without playing anything** — `rename-game`,
 * and the deployment of a deck. The log said "match played" for a rename
 * *(review of 2026-11-30, finding 14)*, whereas this file promises "a match
 * has moved forward". What separates them is a piece of data: the moves the
 * line played.
 */
export const CHANGED = 'match changed';
export const FORGOTTEN = 'match forgotten';
export const NOT_KEPT = 'match not kept';
/** **And a start of a match we failed to keep or to erase** (4.3.1). */
export const NOT_KEPT_START = 'start of a match not kept';

/**
 * **What a typed line leaves in the log** — nothing, or one line per fact.
 *
 * It reads the answer, never the disk: it is the answer that says what was
 * decided, and the entry point only has to print.
 *
 * **Four facts, and not one more**: a match was born, a match moved forward, a
 * match changed without moving forward, a match was erased.
 * *(There were five up to 4.3.1 — "a match was kept as a reference", with the
 * `keep-as` verb.)* **A display leaves none of them** — `show` and `where`
 * change nothing, and one line per consultation would drown the others.
 *
 * ⚠️ **And it never writes `Note.start`**: a start of a match written or erased
 * leaves no `info` line, because the story's rule is that the log serves to
 * find **a match** among ten thousand. The only place `Note.start` appears is
 * the `warn` of a failed write — `startNotKept`.
 */
export function notesFor(words: readonly string[], done: Answer): readonly Note[] {
  const notes: Note[] = [];
  if (done.match !== undefined) {
    const says = began(words) ? BEGAN : nothingPlayed(done) ? CHANGED : PLAYED;
    notes.push({ level: INFO, match: done.match.id, says, typed: typedIn(words, done.match.id) });
  }
  if (done.removed !== undefined) notes.push({ level: INFO, match: done.removed, says: FORGOTTEN });
  return notes;
}

/** The two verbs that create a match — the only ones. */
const began = (words: readonly string[]): boolean => words[0] === START_GAME || words[0] === START_GAME_FROM;

/** Did this line play a move? An empty list means "nothing played". */
const nothingPlayed = (done: Answer): boolean => done.lines === undefined || done.lines.length === 0;

/**
 * **The typed line, without the identifier that starts it.**
 *
 * Every command except `start-game` and `start-game-from` starts with the
 * identifier of its match *(3.8.4)*. Repeating it in the line when `match`
 * already carries it would put the same word twice in every message.
 */
export const typedIn = (words: readonly string[], id: string): string =>
  (words[0] === id ? words.slice(1) : words).join(' ');

/**
 * **A match we failed to keep** — said at the `warn` level.
 *
 * ⚠️ **What "warn" means depends on who writes, and this comment said the
 * opposite of what the code does** *(review of 2026-11-30, finding 12)*:
 *
 * | Who writes | What happens next |
 * |---|---|
 * | **the server**, one day | the match goes on: both players already have their answer, and taking back a move they played for real would be worse |
 * | **a terminal command**, today | it **fails**, exit code 1. Nobody has their answer yet, and an unwritten move is a lost move that the next command would not see |
 *
 * In both cases the line is the same: it **says** which one and why. What is
 * done afterwards is not decided here.
 */
export const notKept = (id: string, why: unknown): Note => ({ match: id, ...failed(NOT_KEPT, why) });

/**
 * **A start of a match we failed to keep or to erase** (4.3.1).
 *
 * It carries `Note.start`, never `Note.match`: these are two different things,
 * in two different tables. The only failure we know how to provoke today is
 * `delete-position` on a start shipped with the game, which the database
 * refuses.
 */
export const startNotKept = (name: string, why: unknown): Note => ({ start: name, ...failed(NOT_KEPT_START, why) });

/** What the two `warn` lines have in common: the severity, what happened, why. */
const failed = (says: string, why: unknown): Omit<Note, 'match' | 'start-game'> => ({
  level: WARN,
  says,
  why: why instanceof Error ? why.message : String(why),
});
