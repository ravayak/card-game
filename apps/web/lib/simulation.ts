/**
 * **The simulation, server side** — story 4.1.1.
 *
 * The browser does not talk to the database: the key that opens it is the
 * service key, and it must never go out to the browser. So the page sends the
 * line that was typed, and this file does for it what `scripts/match.ts` does
 * for the terminal: it answers, and it keeps.
 *
 * ⚠️ *(Rewritten on 2026-12-04, finding 48: the reason written here was « le
 * navigateur ne lit pas le disque, et les parties sont des fichiers ». The
 * premise has been false since 4.3 — a match is a row of `match` — and it was
 * the one serving as the reason for the whole file. The conclusion does not
 * change.)*
 *
 * ⚠️ **It writes no verb and no rule.** `answer()` and `replayAnswer()` are in
 * `@card/simulation`, and it is the same code the command line calls, to the
 * letter. If a line of game logic appears here, the story has failed.
 *
 * ⚠️ **It runs on the server, never in the browser**: it touches the disk,
 * through the package. The route that calls it is the border.
 */
import { randomInt } from 'node:crypto';
import {
  type CardStore,
  type Scope,
  LOCAL,
  SCOPES,
  answer,
  cardStore,
  catalogueOf,
  appendAll,
  RENAME_GAME,
  checkedToKeepAsDemo,
  checkedToRename,
  everyNameTaken,
  checkedToWrite,
  storeChosen,
  contextOnDisk,
  heldInMatch,
  idOfShipped,
  keepCursor,
  namedInLine,
  overStore,
  replayAnswer,
  replayingOnDisk,
  seenOf,
  shippedAsTyped,
  standingOf,
  type HeldInMatch,
  type MatchListed,
  type PositionSeen,
  type Replaying,
  type SavedMatch,
  type Standing,
  type StartStore,
  type StartsInHand,
} from '@card/simulation';
import { type Chosen, type MatchStore, FROM, keptInBase } from '@card/simulation';
import { type LinePlayed, newMatchId } from '@card/match-log';
import type { ScopeLink } from './cards';
import { DEMO_GAME, REPLAY, beginsAMatch } from './simulation-line';

/** What the page receives on each exchange: the text, and enough to redraw itself. */
export type Simulation = {
  /** What the command would have printed — refusals included. */
  readonly text: string;
  /**
   * **True when the command could not take the line at all** — what it would
   * have printed on its error output, with exit code 1: a verb it does not
   * know, a match that does not exist, a damaged log.
   *
   * ⚠️ **The ENGINE's refusal is not this.** Playing `upper endTurn` when it
   * is `lower`'s turn exits with 0 in the terminal, prints `refused endTurn by
   * upper: it is not upper to play` followed by the board, **and the line is
   * recorded in the match log** — measured on 2026-10-25. It is an answer, not
   * a failure, and it therefore arrives in `text` like all the others.
   */
  readonly failed: boolean;
  /** The matches of this environment, the most recent first. */
  readonly matches: readonly MatchListed[];
  /**
   * **The matches shipped with the game**, by their name (4.1.7) — we replay
   * them, we do not play in them, and the database refuses it through two
   * triggers.
   *
   * ⚠️ **Two lists, and never a flag on a shared list.** The page makes two
   * cards out of them; a flag would force every reader to redo the sorting,
   * and the first one to forget it would show the writing buttons on a shipped
   * match.
   */
  readonly shipped: readonly MatchListed[];
  /**
   * **The demonstration matches** (4.3.3) — marked from the page, in this
   * environment. The card « Regarder une partie de démonstration » shows them
   * together with those the game ships: we only watch both. What separates
   * them is what can be done with them — and every row carries it, through
   * `MatchListed.demo`.
   */
  readonly demos: readonly MatchListed[];
  /**
   * The saved starts, **summarised** — what the page shows on hover. Everything
   * is counted from their row, nothing is written there, and an unreadable
   * start carries the command's sentence instead of bringing the page down.
   */
  readonly positions: readonly PositionSeen[];
  /**
   * **Where the replay stands** — absent when none is open, which is the normal
   * state. `at === 0` greys out *back*, `at === played` greys out *next* and
   * *end*.
   */
  readonly replay?: Standing;
  /** The match the line created, if there is one — the page opens it. */
  readonly began?: string;
  /** The match the line erased, if there is one — the page closes it. */
  readonly removed?: string;
  /**
   * **The hand and the deck of each side**, for the match the last line talked
   * about — story 4.1.5. The page turns them into pills you click to open the
   * card.
   *
   * ⚠️ **They are NEVER looked for in the printed text.** Finding `snare` and
   * `bolt` in there would mean the page learning the shape of the package's
   * sentences: `bolt` would get caught in the middle of a refusal or of a piece
   * identifier, and the day a sentence changes the pills would disappear **in
   * silence**.
   *
   * ⚠️ **And they carry the name of their match**: a replay does not talk about
   * the one the page has opened.
   *
   * Absent before a line has been played, just as the window is empty before a
   * line has been played.
   */
  readonly inHand?: HeldInMatch;
  /** The matches folder, so that the page can say where they live. */
  readonly where: string;
};

/**
 * **The state of the simulation at opening, or the sentence that says why we do
 * not have it** *(4.3, review finding 15)*.
 *
 * ⚠️ **The database may not be running**, and the page must not fall over for
 * that: it then shows what the command would print — for example that a
 * variable is missing, or that nobody answers.
 *
 * ⚠️ **It lives here, and not in `page.tsx`.** A Next page is an entry point:
 * it carries no logic, and nothing measures it. This `catch` is the only thing
 * that keeps the page standing when the database is off — so it needs a test,
 * and for that it needs to be in a measured file.
 *
 * `open` is passed as an argument rather than called here for the same reason
 * as elsewhere in this file: a test hands over a function that breaks, and it
 * needs neither a database nor an environment to prove the fallback.
 */
export async function openedOr(
  open: () => Promise<{ store: MatchStore; starts: StartStore; cards: CardStore }>,
  chosen: Chosen,
): Promise<{ opening: Simulation; cards: CardStore }> {
  try {
    const { store, starts, cards } = await open();
    return { opening: await simulationNow(store, starts, chosen, cards), cards };
  } catch (error) {
    // ⚠️ **And an empty catalogue, not nothing** *(4.4, review pass 1,
    // finding 12)*: the page shows the cards from the same opening, so it
    // needs a store even when the database has not answered. Without this it
    // read the table a second time, through a second client.
    return {
      opening: {
        text: (error as Error).message,
        failed: true,
        matches: [],
        shipped: [],
        demos: [],
        positions: [],
        where: whereMatchesLive(chosen),
      },
      cards: cardStore(catalogueOf([])),
    };
  }
}

/**
 * **A match shipped with the game, under the identifier the database gives it**
 * — *hand-run recipe of 2026-12-03, and nothing else saw it.*
 *
 * A shipped match has **two names you can type**: `mate-in-nine`, and the
 * fingerprint `idOfShipped()` computes from it, which is its key in the
 * database. The replay bookmark keeps **what was typed**. The page, for its
 * part, compares that identifier to the list of shipped matches, which carries
 * nothing but the fingerprint — so, opened by its name, the §11 match showed
 * *« mate-in-nine · une des vôtres »*, and by its fingerprint *« le mat du §11
 * du PRD · une partie livrée avec le jeu »*. **The same match, two labels, one
 * of them false** — and that is exactly the distinction 4.3.1 built.
 *
 * ⚠️ **Here, and not in the package.** What the terminal prints follows what
 * was typed, and that is right: *« replaying mate-in-nine »* answers the line.
 * The page does not try to repeat the line — it **points at a match** in a
 * list, and it needs the key of that list.
 *
 * ⚠️ **And the fingerprint of an identifier that is not a shipped name appears
 * in no list**, so one of your own matches goes through unchanged.
 */
const asTheBaseKnowsThem = (said: Simulation): Simulation => {
  const real = (id: string): string => {
    const print = idOfShipped(id);
    return said.shipped.some((one) => one.id === print) ? print : id;
  };
  return {
    ...said,
    ...(said.replay === undefined ? {} : { replay: { ...said.replay, id: real(said.replay.id) } }),
    ...(said.inHand === undefined ? {} : { inHand: { ...said.inHand, id: real(said.inHand.id) } }),
  };
};

/**
 * **The environment, read back the way the terminal reads it back.**
 *
 * It arrives as one field — a query parameter, a form field — and we turn it
 * back into an option to pass it to `storeChosen`: **a single reading** for
 * the terminal and for the page, so both refuse exactly the same things — an
 * environment we do not know, or no environment at all.
 *
 * ⚠️ **Here, and no longer in the route** *(4.4, review pass 1, finding 4)*:
 * the cards page needs it too, and it wrote `local` in hard — so the `prod`
 * rows the seed puts down were read by nobody.
 */
export const chosenIn = (scope: string | undefined, words: readonly string[]): Chosen =>
  storeChosen([...(scope === undefined ? [] : ['--scope', scope]), ...words]);

/**
 * The state of the simulation, without playing anything — what the page asks
 * for when it opens.
 *
 * ⚠️ **It no longer counts or summarises anything itself** (4.1.3). Reading a
 * log without trusting it and counting the pieces of a position are the
 * package's job, not the application's: the command line wants the same
 * answers.
 */
export async function simulationNow(
  store: MatchStore,
  starts: StartStore,
  chosen: Chosen,
  cards: CardStore,
): Promise<Simulation> {
  // ⚠️ **The replay is read through the chosen store too** (4.2.2). The
  // bookmark stays a file — there is only one, and it carries only one
  // identifier — but **the match it points at** lives where the choice says.
  // Without this, opening a replay on a match from the database showed no
  // replay bar at all: the page went looking for a file that does not exist.
  const replay = standingOf(await replayingOver(store, chosen, cards));
  return asTheBaseKnowsThem({
    text: '',
    failed: false,
    // ⚠️ **Through the store, not through the disk** (4.2.2). That is what
    // makes choosing the database change what the drop-down list shows —
    // otherwise the choice would only affect writing, and the page would offer
    // matches it no longer knows how to open.
    matches: [...(await store.listed())].reverse(),
    // **By their name, not reversed**: a name is not a clock, so "the most
    // recent" means nothing here.
    // **The matches shipped with the game, and the saved starts** — read from
    // the database since 4.3, like everything else. It is the **seed
    // migration** that puts them there, played by `npm run db:reset`
    // *(4.3.1)*.
    shipped: [...(await store.shipped())],
    // **The demonstrations, the most recent first** — like your own matches,
    // and for the same reason: the one you have just marked is the one you
    // want to show.
    demos: [...(await store.demos())].reverse(),
    positions: [...seenOf(await starts.all())],
    ...(replay === undefined ? {} : { replay }),
    where: whereMatchesLive(chosen),
  });
}

/**
 * **The context of a replay, through the chosen store.**
 *
 * The match the bookmark points at is loaded beforehand, because `standingOf`
 * and `replayAnswer` are synchronous — it is the same fold as in the terminal.
 */
async function replayingOver(store: MatchStore, chosen: Chosen, cards: CardStore): Promise<Replaying> {
  // ⚠️ **No more exception for matches shipped with the game** (4.3): they
  // are in the database like the others, so the store returns them like the
  // others. That is all « tout en base » meant.
  const disk = replayingOnDisk(cards);
  const on = disk.cursor?.id;
  const named = on;
  const loaded = named === undefined ? undefined : await store.read(named);
  return overStore(chosen, disk, named, loaded);
}

/**
 * **Where the matches live, told to the page** — the database and its
 * environment, and nothing else *(corrected on 2026-12-04, finding 49: it
 * announced « un dossier, ou la base », and the folder branch died with the
 * file backend in 4.3 — the body is nothing but
 * `keptInBase(chosen.scope)`)*. The page prints it under the list, and it said
 * « les fichiers » whatever happened before 4.2.2.
 */
export const whereMatchesLive = (chosen: Chosen): string => keptInBase(chosen.scope);

/**
 * **A line, played.**
 *
 * The words are the terminal's, identically. A refusal is not a failure: the
 * command breaks through an exception, and we return its message the way the
 * command prints it on its error output.
 */
export async function play(
  store: MatchStore,
  starts: StartStore,
  held: StartsInHand,
  chosen: Chosen,
  cards: CardStore,
): Promise<Simulation> {
  const { words } = chosen;
  const now = await simulationNow(store, starts, chosen, cards);
  if (words.length === 0) return { ...now, text: 'type a line, as in lower endTurn', failed: true };

  try {
    const shipped = (await store.shipped()).map((one) => one.id);
    const done =
      words[0] === REPLAY
        ? await onReplay(store, chosen, cards, words.slice(1))
        : await onMatch(store, starts, held, shipped, chosen, cards, words);
    return asTheBaseKnowsThem({ ...(await simulationNow(store, starts, chosen, cards)), ...done });
  } catch (error) {
    // ⚠️ **No second case, and that is deliberate.** Everything thrown here
    // is an `Error`: the package throws nothing else, and `JSON.parse` throws
    // a `SyntaxError`, which is one. An `error instanceof Error ? … : …` adds
    // a branch no test can reach — dead code, in a repository at 100%. And
    // `String(error)` would not do: it would give « Error: there is no match
    // called… », where the command prints the bare message, and the page must
    // answer **word for word** like it.
    return asTheBaseKnowsThem({
      ...now,
      text: (error as Error).message,
      failed: true,
      ...(await stillHeld(store, chosen, cards, words, now)),
    });
  }
}

/**
 * **What the cards panel keeps when the line has been refused** (4.1.5).
 *
 * A refused line changes no match: the one it was talking about is still
 * there, and its panel has no reason to flicker. Without this, a typo erased
 * it until the next line — **found during the hand-run recipe of 2026-10-30**,
 * by typing `replay show`, which wants `show board`.
 *
 * The match is the one the line names, and for a replay line the one the
 * replay shows.
 */
async function stillHeld(
  store: MatchStore,
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
  now: Simulation,
): Promise<{ inHand?: HeldInMatch }> {
  // **And at the move where the replay stopped**, not at the end of the match
  // *(2026-10-31)*: without `at`, a typo during a replay made the panel jump
  // to the hand of the last hand-over — thirteen cards instead of four, under
  // a correct label. Seen against the server.
  const replaying = words[0] === REPLAY ? now.replay : undefined;
  // `play` has already returned on a line without any word, so there is one.
  const id = replaying?.id ?? (words[0] as string);
  // **The match comes from the database** (4.3): we load it, then we read its
  // hand. It may not exist — the line has just been refused, after all — and
  // the store then answers « nothing », without breaking: there is no panel to
  // keep. ⚠️ **And we catch nothing here**: an unreachable database must show,
  // not get lost in a panel that does not appear.
  const loaded = await store.read(id);
  const context = overStore(chosen, contextOnDisk(id, randomInt(0, 2 ** 32), cards), id, loaded);
  const inHand = loaded === undefined ? undefined : heldInMatch(id, context, replaying?.at);
  return inHand === undefined ? {} : { inHand };
}

/**
 * **The words that decide are in `lib/simulation-line.ts`**, which the
 * component reads as well — this file touches the disk, so the browser cannot
 * import it. One list, two readers.
 */
export { REPLAY } from './simulation-line';

/**
 * A line of `npm run match`, played and kept.
 *
 * ⚠️ **This is where we touch the disk, and nowhere else.** `answer()` is
 * pure: it says what should be written or erased, and these three lines do it
 * — exactly as `scripts/match.ts` does on its side.
 */
async function onMatch(
  store: MatchStore,
  starts: StartStore,
  held: StartsInHand,
  shipped: readonly string[],
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
): Promise<{
  text: string;
  began?: string;
  removed?: string;
  inHand?: HeldInMatch;
}> {
  // **The identifier of a new match is a `uuid`**, as in the terminal.
  const now = newMatchId();

  // ⚠️ **The match AND the saved starts are loaded BEFORE `answer()`**, which
  // is synchronous and must stay so. Reading the database is not.
  const named = namedInLine(words);
  const loaded = named === undefined ? undefined : await store.read(named);
  const disk = contextOnDisk(now, randomInt(0, 2 ** 32), cards);
  const context = {
    ...overStore(chosen, disk, named, loaded),
    // **The saved starts come from the database** (4.3), no longer from any folder.
    readPosition: held.read,
    positions: held.names,
    shippedPositions: held.shipped,
  };
  const done = answer(words, context);

  // **The same gate as `scripts/match.ts`, in the same place** (4.1.7): before
  // the first write. Forgetting one of the two would leave the defect silent
  // in half the application.
  checkedToWrite(words, done, shippedAsTyped(words, shipped));

  // **And we do not give a match the name of another** (4.3.4).
  //
  // ⚠️ **Two queries, and only for the two verbs that set a name** —
  // `rename-game` and `demo-game` *(4.3.3, review pass 2, finding 10)*. This
  // comment used to say *« la page a déjà la liste sous la main, donc elle ne
  // redemande rien à la base »* — and that was true as long as `listed()`
  // carried every match. Since the demonstrations left it, the displayed list
  // is only half of them: `everyNameTaken()` reads both, without which the
  // refusal is blind to the other half. Measured against the real database by
  // the review.
  const naming = words[1] === RENAME_GAME || words[1] === DEMO_GAME ? await everyNameTaken(store) : [];
  checkedToRename(words, done, naming);
  // **And `demo-game` sets a name too** *(4.3.3, settled on 2026-12-06)*.
  checkedToKeepAsDemo(words, done, naming);

  // ⚠️ **THROUGH THE STORE, like the terminal** (4.2, review of 2026-11-30,
  // finding 4). Before, this page wrote the match with `keepMatch` and added
  // **no move to the witness**: a match started in the terminal and then
  // carried on here saw its witness silently come loose from its typed lines,
  // and the replay would have cried wolf on a healthy match.
  await keptBy(store, done);
  if (done.removed !== undefined) await store.forget(done.removed);
  if (done.wrote !== undefined) await starts.keep({ name: done.wrote.name, written: done.wrote.written });
  if (done.erased !== undefined) await starts.forget(done.erased);

  // A new match is the one the line named itself: `start-game` and
  // `start-game-from` are the only two verbs that create one.
  const began = done.match !== undefined && beginsAMatch(words) ? done.match.id : undefined;
  return {
    text: done.text,
    ...(began === undefined ? {} : { began }),
    ...(done.removed === undefined ? {} : { removed: done.removed }),
    ...(done.held === undefined ? {} : { inHand: done.held }),
  };
}

/**
 * **The match, and the moves it has just played, kept through the store.**
 *
 * ⚠️ **A function of its own, and not two `if`s in `onMatch`.** The coverage
 * tool counted **−67** passes through the `else` of an `if` that was played a
 * hundred times: `v8-to-istanbul` misattributes the regions of an `if` that
 * awaits, inside a function that has already awaited. Taking the two lines out
 * of there gives it a correct measure — and the file reads better.
 */
async function keptBy(
  store: MatchStore,
  done: { readonly match?: SavedMatch | undefined; readonly lines?: readonly LinePlayed[] | undefined },
): Promise<void> {
  if (done.match === undefined) return;
  await store.keep(done.match);
  if (done.lines !== undefined) await appendAll(store, done.match.id, done.lines, new Date().toISOString());
}

/** A line of `npm run replay`, played and kept. */
async function onReplay(
  store: MatchStore,
  chosen: Chosen,
  cards: CardStore,
  words: readonly string[],
): Promise<{ text: string; inHand?: HeldInMatch }> {
  // **The match the line looks back over**: the one `--from` names, otherwise
  // the one the bookmark stands on — loaded beforehand, for the same reason as
  // above.
  const disk = await replayingOver(store, chosen, cards);
  // ⚠️ **The only replay verb that NAMES a match**: `--from`. The others start
  // again from the bookmark.
  const asked = words[0] === FROM ? words[1] : undefined;
  const loaded = asked === undefined ? undefined : await store.read(asked);
  const done = replayAnswer(words, asked === undefined ? disk : overStore(chosen, disk, asked, loaded));
  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  // ⚠️ **Always a hand** *(4.3.1)*: every replay line is read on an open
  // replay, so `Replayed.held` is no longer optional.
  return { text: done.text, inHand: done.held };
}

/**
 * What the package's types name, re-exported for the route and for the page.
 *
 * ⚠️ **None of them is redefined here.** `MatchListed` carried a second name —
 * `MatchOnTable` — until the rename of 2026-10-27: two names for a match as
 * the list shows it, while `listedMatch` is the only reader and it serves
 * three callers, the list, the count `delete-game` prints, and the page.
 */
export type { HeldInMatch, MatchListed, PositionSeen, SavedMatch, Standing };

/**
 * **The environment the cards page opens** — story 4.4, *review pass 2,
 * blocker 14*.
 *
 * ⚠️ **Here, and not in the `.tsx`.** Coverage does not measure `.tsx` files;
 * what decides therefore lives in `apps/web/lib/`, which is at 100%. It is the
 * rule that has already served twice this week.
 *
 * ⚠️ **And in THIS file, not in `lib/cards.ts`.** I had put it there, and the
 * development server fell over on the first render: *« the chunking context
 * does not support external modules (request: node:fs) »*. `lib/cards.ts` is
 * read by a **client** component, so it cannot import `@card/simulation`,
 * which touches the disk. This file runs only on the server — it is written at
 * the top.
 *
 * ⚠️ **`local` by default, and it is needed.** The page answered **500** for a
 * whole day because it passed the parameter as it was to the terminal's
 * reading, which refuses a missing environment — *« --scope local or prod is
 * needed: it is never guessed »*. Yet **an address without a parameter must
 * open something**: typed by hand, bookmarked, copied from a report.
 *
 * *(This reason said « la page d'accueil met `/cards` en lien tout court »
 * until 2026-12-07; the home page carries `?scope=local` on both links, and
 * the default stays necessary for every other path.)*
 *
 * **Why `local` and not `prod`**: it is the environment where we try things,
 * never the one with the real data — the same reason as `AT_FIRST` on
 * `/simulation`. And `?scope=prod` opens the other, which was the whole point
 * of finding 4: the `prod` rows the seed puts down are readable.
 *
 * ⚠️ **An unknown word returns a SENTENCE, not a 500**: the terminal's, word
 * for word, and the page shows it in place of the cards.
 */
export function cardsScope(asked: string | undefined): { readonly scope: Scope } | { readonly wrong: string } {
  if (asked === undefined) return { scope: LOCAL };
  try {
    return { scope: storeChosen(['--scope', asked]).scope };
  } catch (error) {
    return { wrong: (error as Error).message };
  }
}

/**
 * **The two links the cards page shows** — story 4.4, settled by the user on
 * 2026-12-07: *« Deux liens en haut »*.
 *
 * **The rule this sets**: *a page that reads an environment says which one,
 * and you change it from the page.* `/cards` opened on `local` **without
 * saying so**, and you could only change it by typing an address — so the
 * `prod` rows the seed puts down were read by nobody.
 *
 * ⚠️ **Links, not a drop-down list**: the page is a server component, and a
 * link asks for no JavaScript. The drop-down list of `/simulation` does need
 * it — it replays a line on each choice.
 *
 * ⚠️ **And here, not in the `.tsx`**: coverage does not measure `.tsx` files.
 * The component receives three facts per link and has nothing to decide.
 */
export const cardsScopes = (active: Scope): readonly ScopeLink[] =>
  SCOPES.map((scope) => ({ scope, href: `/cards?scope=${scope}`, active: scope === active }));
