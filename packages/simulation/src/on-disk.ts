/**
 * **The disk, read and written once for everybody.**
 *
 * `answer()` and `replayAnswer()` are pure functions: give them a `Context`,
 * they return text. **This file is the only one that builds that context from
 * the disk**, and that is all it does.
 *
 * ⚠️ **Why here and not in every caller.** Story 4.1.1 said the command entry
 * point and the web route would each read the disk on their own side. Written
 * that way, the same twenty lines existed twice — and that is exactly the
 * divergence the story's decision forbids: *« Pas de sources discordantes et
 * pas de risques de deltas entre 2 dossiers qui font la même chose. »* The
 * context **stays injected**: `answer(args, context)` has not changed by one
 * character, and a test still hands it its own.
 *
 * What the callers keep: reading `process.argv` or a request body, printing or
 * returning an answer, and the exit code.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import defaultRules from '@card/rules/default.json';
import type { Rules } from '@card/engine';
import type { CardStore } from './card-store';
import { cardsInPlayAt, simulationHome } from './home';
import {
  CURSOR,
  type Context,
  type Replaying,
  openCursor,
} from './saved-match';

/** The rules of a simulated match: the ones from the PRD, as data. */
export const RULES = defaultRules as Rules;

/**
 * **The replay bookmark: ONE file, at the root of the simulation** (4.1.7).
 *
 * ⚠️ **It left the match folder** because back then, at 4.1.7, a match shipped
 * with the game used to live in a **committed** folder: putting a bookmark
 * there dirtied `git status` on every `replay --from`. *(That folder no longer
 * exists since 4.3.1; the single bookmark stays, it is the simplest shape.)*
 * The detail is on `CURSOR`, in `saved-match.ts`.
 *
 * ⚠️ **And so it lands at the root of the package, which is NOT ignored by
 * git** — hence a `packages/simulation/replay.json` line in `.gitignore`,
 * added on 2026-10-30. Without it, this story **made the previous code
 * worse**: the old bookmark lived in `matches/`, which git has ignored since
 * 3.8.1, and the new one dirtied `git status` on every replay — exactly what
 * §2 of the story meant to avoid. Found by the review, which measured it.
 *
 * **Exported so that a test can ask git**, instead of a string copied by hand:
 * this is the path we hand to `git check-ignore`.
 */
export const cursorAt = (): string => join(simulationHome(), CURSOR);

/**
 * **The context `answer()` expects**, filled in from the disk.
 *
 * The seed is **handed in**, never drawn here: the engine imports nothing, not
 * even `crypto` (ADR-18), and it is whoever starts the match who supplies it.
 */
export const contextOnDisk = (now: string, seed: number, cards: CardStore): Context => ({
  rules: RULES,
  // ⚠️ **The cards are HANDED IN, they are no longer read here** *(4.4)*. They
  // come from the database, and a database read is asynchronous where this
  // context is synchronous: it is the caller who awaits it, just as it already
  // awaits the named match and the starts of a match. Without this parameter,
  // a single line of this file was enough to reopen `packages/cards/` at run
  // time, and criterion 2 of the story was no longer proven.
  store: cards,
  inPlay: JSON.parse(readFileSync(cardsInPlayAt(), 'utf8')),
  // ⚠️ **Three things the CALLER puts in place** *(4.3)*: the starts of a match
  // and the named match come from the database, loaded before calling
  // `answer()`, which is synchronous. What we put here is never read — it is
  // `overStore` and the two lines that follow it which replace them — but the
  // type demands them, and a function that breaks says better than nothing
  // that we got it wrong.
  readPosition: (name: string) => {
    throw new Error(`the start of a match ${name} is handed in by the caller, never read here`);
  },
  positions: [],
  shippedPositions: [],
  read: (id: string) => {
    throw new Error(`the match ${id} is handed in by the caller, never read here`);
  },
  now,
  seed,
});

/** The context `replayAnswer()` expects, filled in from the disk. */
export const replayingOnDisk = (cards: CardStore): Replaying => ({
  rules: RULES,
  cursor: openCursor(existsSync(cursorAt()) ? readFileSync(cursorAt(), 'utf8') : undefined),
  read: (id: string) => {
    throw new Error(`the match ${id} is handed in by the caller, never read here`);
  },
  store: cards,
});


/**
 * **The replay bookmark: one file, overwritten** (4.1.7).
 *
 * There is **nothing left to erase**. The previous version walked the matches
 * to remove the other bookmarks, because there was one per folder; a single
 * file makes "one replay at a time" structural instead of building it by hand.
 *
 * ⚠️ **And there is no match folder at all any more** *(4.3, 4.3.1)*: a match
 * is a row of the database. Back then, at 4.1.7, the folder of a shipped match
 * used to be **committed**, and a bookmark inside it dirtied `git status` on
 * every `replay --from` — that is why the bookmark sits at the root, and stays
 * there.
 */
export function keepCursor(id: string, at: number): void {
  mkdirSync(simulationHome(), { recursive: true });
  writeFileSync(cursorAt(), `${JSON.stringify({ id, at })}\n`);
}
