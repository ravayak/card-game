/**
 * **Where the matches are kept** — the door of story 4.2.
 *
 * The repository has already settled this question for the cards, at story
 * 4.1.4: `CardStore` is a door, and behind it there is a folder today, a table
 * tomorrow. **No caller builds a file path.** That is
 * [ADR-20](../../../Docs/architecture.md).
 *
 * We do the same for the matches:
 *
 * ```
 *   npm run match  ·  /simulation  ·  tomorrow the server
 *                       ↓
 *                  MatchStore
 *                  ↙        ↘
 *          files            the database
 * ```
 *
 * ## Why the files stay behind the door
 *
 * Today `npm run match` and the whole test suite run **without installing
 * anything**. If the database became compulsory, Docker and `supabase start`
 * would be needed to play a single move. The door leaves the choice, and that
 * is what keeps the repository playable by anybody — an agent included.
 *
 * ## ⚠️ Why it is asynchronous, where `CardStore` is synchronous
 *
 * `CardStore` was kept synchronous on purpose *(settled on 2026-10-27)*: it
 * loads the whole catalogue at start-up, and that is what leaves `answer()`
 * synchronous. **A write to the database, on the other hand, cannot be**: the
 * Supabase client returns a promise, and no trick makes it immediate.
 *
 * That does not contaminate `answer()`, because **it is not `answer()` that
 * writes**. The sequence is the one the story describes: the program answers
 * the player, **then** it keeps. The write is off the answer's path, so
 * waiting for it is not noticeable while playing.
 *
 * ## Two things kept, never just one
 *
 * - **the set-up**, written once at the birth of the match;
 * - **a move**, which is **appended**. It rewrites nothing, so a program cut
 *   off in the middle of a move keeps all the previous ones.
 *
 * It is the correction of a defect of Duelyst's, measured in
 * [the study](../../../artifacts/etudes/etude-journalisation-jeu-deploye.md):
 * they only recorded at each **end of turn**, so a server that fell over lost
 * the whole turn.
 */
import { type LinePlayed, type MoveRecorded, checkedToAppend, moveRecorded, nextMoveNumber } from '@card/match-log';
import { idOfShipped } from './match-store-db';
import { type MatchListed, type SavedMatch, listedMatch } from './saved-match';

/**
 * **The door.** Seven questions, and not one more — that is all that playing,
 * replaying, listing and erasing need. *(Six up to 4.2.2, which adds
 * `listed`: without it, choosing the database changed only the writing, and
 * the page offered matches it no longer knew how to open.)*
 */
export type MatchStore = {
  /** **Keeps the set-up** of a match: its birth. */
  keep(saved: SavedMatch): Promise<void>;
  /**
   * **Appends a move.** Its number must be the next one — neither one already
   * taken, nor one that leaves a hole.
   */
  append(id: string, move: MoveRecorded): Promise<void>;
  /** **The match**, or nothing if nobody keeps it. */
  read(id: string): Promise<SavedMatch | undefined>;
  /** **Its moves**, in the order they were played. */
  moves(id: string): Promise<readonly MoveRecorded[]>;
  /** **The identifiers of the kept matches**, from the oldest to the newest. */
  list(): Promise<readonly string[]>;
  /**
   * **The matches as a list shows them**: their free name, and how many moves
   * they carry — story 4.2.2.
   *
   * ⚠️ **This is not `list()` plus one read per match.** The database answers
   * it with a single query, where reading each match would make one per row.
   * And it is the page that needs it: without it, choosing the database would
   * change nothing to what the drop-down list shows.
   */
  listed(): Promise<readonly MatchListed[]>;
  /**
   * **The matches shipped with the game** — story 4.3. They are finished, we
   * watch them move by move, and nothing can play on them: the database
   * refuses it.
   *
   * ⚠️ **Two lists, never a flag on a common list.** The page makes two cards
   * of them; a flag would force every reader to redo the sorting, and the
   * first one to forget would show the writing buttons on a match one does not
   * play.
   */
  shipped(): Promise<readonly MatchListed[]>;
  /**
   * **The demonstration matches** — story 4.3.3. Marked from the page, in this
   * scope: we watch them, we no longer play on them.
   *
   * ⚠️ **A question of its own, and not `shipped()`.** Both lists are shown in
   * the same card, but what we do with them differs: a demonstration can be
   * unmarked, renamed and erased; a shipped match cannot. Mixing them in the
   * door would force every caller to redo the sorting — and the first one to
   * forget would offer to erase the match of §11 of the PRD.
   */
  demos(): Promise<readonly MatchListed[]>;
  /** **Erases a match, and its moves with it.** */
  forget(id: string): Promise<void>;
};

/**
 * **Every name already taken** — the matches we play **and** the
 * demonstrations.
 *
 * ⚠️ **It exists because of a regression** *(4.3.3, review pass 2, finding
 * 10)*. `listed()` leaves the demonstrations out since that story, and it was
 * `listed()` that `checkedToRename` received: the refusal of a duplicate name,
 * laid down at 4.3.4, had become **blind to the demonstrations** — renaming a
 * match with the name of a demonstration went through. Measured on the real
 * database.
 *
 * ⚠️ **Two queries, and only for the two verbs that lay down a name** —
 * `rename-game` and `demo-game`. The two entry points only call it there,
 * because `show board` has no use for the list.
 */
export async function everyNameTaken(store: MatchStore): Promise<readonly MatchListed[]> {
  const [yours, shown] = await Promise.all([store.listed(), store.demos()]);
  return [...yours, ...shown];
}

/**
 * ### ⚠️ **`MOVES`, `movesIn` and `moveWritten` left on 2026-12-01**
 * *(4.3, review finding 8)*
 *
 * They read and wrote `moves.jsonl`, one JSON object per line. The file no
 * longer exists: a move is a row of `match_move`. The three of them had no
 * caller left outside the tests — code that no longer proved anything but
 * itself.
 */

/**
 * ### ⚠️ **The FILE backing store was removed on 2026-12-01** — story 4.3
 *
 * `matchesInFiles()` used to live here. The user settled it: *« on va
 * transférer les parties dans la base je ne veux plus de fichier en local »*.
 *
 * What we lose by it, said frankly: **playing a move now requires the database
 * to be running**, hence Docker. That was the whole reason this backing store
 * existed at story 4.2, and we are going back on it knowingly.
 *
 * Two backing stores are left: the **database**, and **memory** — which is not
 * a pretence for the tests, but the backing store of a match in progress on
 * the server side.
 */

/**
 * **The door, held in memory** — without a disk and without a database.
 *
 * ⚠️ **It is not a pretence for the tests.** It is what makes the door
 * measurable without installing anything, and it is the server's backing store
 * while a match is in progress: the story
 * [« les parties en cours survivent au serveur »](../../../artifacts/stories/STORY-les-parties-en-cours-survivent-au-serveur.md)
 * starts from it.
 *
 * It refuses exactly what the other two refuse, and that is the point: three
 * backing stores that behave alike, or the door is of no use.
 */
export function matchesHeld(
  comesWithTheGame: readonly SavedMatch[] = [],
  /**
   * **The clock, and it can be handed in** *(review of 2026-12-05, finding
   * 2)*. Without this parameter, the birth date could not be compared to any
   * value written in plain sight: the comparison of the two backing stores
   * therefore left it out, and nothing said any more that they put the same
   * thing in it. A given clock makes the date comparable, and the two backing
   * stores are confronted in full.
   */
  now: () => string = () => new Date().toISOString(),
): MatchStore {
  const kept = new Map<string, SavedMatch>();
  // **When each match was born** — the database knows it through
  // `created_at`, and this door must answer like it *(4.3.4)*.
  const born = new Map<string, string>();
  // **What the game brings along** (4.3): kept apart, as the database keeps
  // it apart — `listed()` shows your matches, `shipped()` shows those.
  const given = new Map(comesWithTheGame.map((one) => [one.id, one]));
  // ⚠️ **A shipped match carries a date too** *(review of 2026-12-05, finding
  // 8)*: the database reads it in the `created_at` of its row, and this door
  // answered without a date — so the "demonstration match" card showed a date
  // with the database and none with memory.
  for (const one of comesWithTheGame) born.set(one.id, now());
  const played = new Map<string, MoveRecorded[]>();

  return {
    async keep(saved) {
      if (!born.has(saved.id)) born.set(saved.id, now());
      kept.set(saved.id, saved);
    },
    async append(id, move) {
      const moves = played.get(id) ?? [];
      checkedToAppend(move, moves.length);
      moves.push(move);
      played.set(id, moves);
    },
    async read(id) {
      // ⚠️ **A shipped match is also read by its name** *(recipe of
      // 2026-12-03)*, because that is what one types — `--from mate-in-nine`.
      // The database has done so since 2026-12-01, through `asked()`; this
      // very door did not, whereas its whole business is to **answer like the
      // database**. A test of the page could therefore not open a shipped
      // match the way a player opens it.
      return kept.get(id) ?? given.get(id) ?? given.get(idOfShipped(id));
    },
    async moves(id) {
      return played.get(id) ?? [];
    },
    async list() {
      return [...kept.keys()].sort();
    },
    async listed() {
      // ⚠️ **The demonstrations are not in it** (4.3.3): they have their own
      // question, as the shipped matches have theirs.
      return [...kept.keys()]
        .filter((id) => kept.get(id)?.demo !== true)
        .sort()
        .map((id) => listedMatch(id, JSON.stringify({ ...kept.get(id), born: born.get(id) })));
    },
    async demos() {
      return [...kept.keys()]
        .filter((id) => kept.get(id)?.demo === true)
        .sort()
        .map((id) => listedMatch(id, JSON.stringify({ ...kept.get(id), born: born.get(id) })));
    },
    async shipped() {
      return [...given.values()].map((one) => listedMatch(one.id, JSON.stringify({ ...one, born: born.get(one.id) })));
    },
    async forget(id) {
      if (!kept.has(id)) throw new Error(`no match is called ${id}`);
      kept.delete(id);
      born.delete(id);
      played.delete(id);
    },
  };
}

/**
 * **The moves of a typed line, appended to the match** — numbered here, at the
 * hour the host gives.
 *
 * ⚠️ **The counting lives in ONE single place.** Each move needs a number one
 * greater than what is kept; doing it in every entry point would give two
 * counts that can drift apart, and a drift leaves a hole that nothing reports
 * at replay time.
 *
 * ⚠️ **And the hour is the same for every move of a line.** The hour at which
 * the line was typed: `consecrate:white,endTurn` is **one** gesture of the
 * player's, and pretending that the two moves arrived two milliseconds apart
 * would be invented precision.
 */
export async function appendAll(
  store: MatchStore,
  id: string,
  lines: readonly LinePlayed[],
  at: string,
): Promise<void> {
  let kept = (await store.moves(id)).length;
  for (const line of lines) {
    kept = nextMoveNumber(kept);
    await store.append(id, moveRecorded(line, kept, at));
  }
}
