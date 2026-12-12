/**
 * **Does the replay give back what happened?** — story 4.2.
 *
 * That is the question the witness exists for. `packages/match-log` knows how
 * to **compare** two lists of moves; this very file knows how to **replay** a
 * kept match in order to build the second one.
 *
 * ## The two things we confront, and they do not say the same
 *
 * | | What we compare | What a disagreement means |
 * |---|---|---|
 * | `theyAgree` | the match's typed lines **against** those of the witness | the two halves of the recording have come apart: the witness is missing moves, or it carries others |
 * | `driftOf` | what the engine **had** answered **against** what it answers **today** | **the engine has changed behaviour**, and the first move that differs is the defect |
 *
 * ⚠️ **Without this call, both functions were dead code** — and yet the story
 * claimed that the duplication of the typed lines was "held by a test". It was
 * not: review of 2026-11-30, findings 4 and 7.
 */
import type { Card } from '@card/engine';
import { type LinePlayed, type MoveRecorded, driftOf, driftSays, moveRecorded, theyAgree } from '@card/match-log';

import { type SavedMatch, whatLineDid } from './saved-match';

/**
 * **The hour of a replayed move: none.**
 *
 * ⚠️ **We do not know it, and we do not make it up.** The engine does not know
 * the time — that is what keeps it deterministic —, so replaying does not give
 * it back. `driftOf` ignores it on purpose: two replays never land on the same
 * millisecond, and if the hour counted, **every** match would look as if it
 * had drifted.
 */
export const NO_HOUR = '';

/**
 * **From which line this match played its own moves.**
 *
 * ⚠️ **A DERIVED match carries its mother's lines** — that is what justifies
 * the `played` column, and the story writes it. But they were played under
 * **another identifier**, so its witness does not carry them: it starts at the
 * first move the match played itself.
 *
 * Without this offset, **every derived match that had played a move was
 * reported** as having come apart from its witness — review of 2026-11-30,
 * second pass.
 *
 * ⚠️ **But that offset was only half of the defect**, and the sentence that
 * stood here said the opposite: *« le défaut était dans la comparaison, pas
 * dans les données »*. The fourth pass showed the other half, and it **was**
 * in the data — the branch that derives a match dropped what the engine had
 * just answered, so a derived match was kept with zero moves in its witness.
 * Fixed at the root, in `saved-match.ts` *(`lines: played.lines`)*, and not
 * here.
 *
 * ## ⚠️ What the comparison stops checking, and why that is harmless
 *
 * **The events of the mother's moves are never confronted on the derived
 * match.** It replays them — one has to go through them to reach its own —
 * but it has no witness to compare them to: they were recorded under the
 * mother's identifier.
 *
 * **A defect set aside, with its reason**: those moves are checked **on the
 * mother**, where their witness is, and both matches are reopened in the same
 * way. Going to read another match's witness to check this one would require
 * that a derived match no longer replays on its own — and its mother **may
 * have been erased**, which is allowed on both backing stores: the daughter
 * keeps its link and reopens in silence *(that is why `derived_from` carries
 * no foreign key — finding 25)*.
 *
 * So what is **not** covered: a derived match whose mother has disappeared no
 * longer has its first moves checked by anybody.
 */
export const itsOwnFrom = (saved: SavedMatch): number => saved.derivedFrom?.atMove ?? 0;

/**
 * **The match replayed, move by move, as the engine answers today.**
 *
 * It replays the **whole** match from its typed lines — one has to go through
 * its mother's to reach its own — and returns only **the moves that are its
 * own**, numbered from 1 just as its witness numbers them.
 */
export function replayedMoves(saved: SavedMatch, cards: readonly Card[]): readonly MoveRecorded[] {
  const from = itsOwnFrom(saved);
  return saved.played.slice(from).map((line, at) => {
    const done = whatLineDid(saved, cards, from + at);
    const played: LinePlayed = { side: line.by, typed: `${line.by} ${line.action}`, events: done.events };
    return moveRecorded(played, at + 1, NO_HOUR);
  });
}

/**
 * **What we print when we review a match** — nothing at all if all is well.
 *
 * ⚠️ **Silence is the right answer.** An "all is well" line on every replay
 * would be noise, and it is the disagreement we want to make people look up at.
 *
 * ⚠️ **And a match with no witness says nothing either.** Every match written
 * before this story has none, and nor do the matches **the game ships** — the
 * seed file writes their typed lines, never a move-by-move record: treating
 * them as having drifted would cry wolf on the only matches the repository
 * ships.
 */
export function driftIn(
  saved: SavedMatch,
  cards: readonly Card[],
  recorded: readonly MoveRecorded[],
): readonly string[] {
  if (recorded.length === 0) return [];

  // **The source and the witness first.** If the two halves of the recording
  // have come apart, comparing the events would make no sense: we would be
  // comparing two different moves.
  const its = saved.played.slice(itsOwnFrom(saved));
  if (!theyAgree(its, recorded)) {
    return [
      `⚠ this match and what was recorded of it no longer line up:` +
        ` ${its.length} lines of its own, ${recorded.length} moves recorded`,
    ];
  }

  const drift = driftOf(recorded, replayedMoves(saved, cards));
  return drift === undefined ? [] : [`⚠ the engine no longer answers what it answered — ${driftSays(drift)}`];
}
