/**
 * **A saved match** — what `npm run match` computes, so that `match.ts` only
 * reads its arguments, prints, and sets the exit code.
 *
 * ## A saved match is its history, never a frozen one
 *
 * The row of `match` holds **what was decided**, never the match itself: the
 * position, the camp that opened, each camp's deck, the cards it is played
 * with, and the **lines typed so far**. The match is replayed from all that on
 * every call.
 *
 * Two things fall out of it, and both were asked for:
 *
 *   - a match **replays months later**, even once a card has been dropped from
 *     `simulation/cards.json` or its price has moved, because it carries its
 *     own cards. It is exactly what ADR-02 says of the engine: it is
 *     *handed* its cards, it reads none;
 *   - nothing of a `Match` is ever written to JSON. A board is a class with its
 *     own maps, and serialising it would be a second truth about a position —
 *     the trap the story names first.
 */
import {
  type Action,
  type Card,
  type CardId,
  type Event,
  type Match,
  type Rules,
  LOWER,
  OPENING_SIDE,
  SIDES,
  UPPER,
  type Side,
  type Square,
  type SideStart,
  type Spell,
  type Must,
  type Target,
  BARE_MOVE_COST,
  BLOCKS_NOBODY,
  type Terrain,
  allSquares,
  boardInForce,
  cardCalled,
  drawsFrom,
  newMatch,
  parsePosition,
  play,
  REFUSED,
  renderBoard,
  renderEvents,
  renderPosition,
  squareName,
  squaresFor,
} from '@card/engine';
import type { LinePlayed } from '@card/match-log';
import { type CardRef, type CardStore } from './card-store';
import { ACTION_SEPARATOR, actionOf, paid, sideOf, squareNamed } from './actions';
import { reportOf } from './board-views';
import {
  AFTER_A_MATCH,
  AFTER_A_MATCH_OR_SIDE,
  AFTER_A_SIDE,
  AT,
  BACK,
  BOARD,
  DECK,
  DELETE_GAME,
  END,
  FROM,
  NEXT,
  DEMO_GAME,
  RENAME_GAME,
  UNDEMO_GAME,
  REPLAY_BARE_WORDS,
  REPLAY_WORDS,
  SAVE_POSITION,
  SHOW,
  START_GAME,
  START_GAME_FROM,
  DELETE_POSITION,
  WITHOUT_A_MATCH,
  WHERE,
  orLast,
  orLastWithComma,
} from './verbs';

/** One line as it was typed: which camp, and the action. */
export type Typed = {
  readonly by: Side;
  readonly action: string;
};

/** A match as it is kept: one row of `match`, and its typed lines. */
export type SavedMatch = {
  readonly id: string;
  /**
   * **A free name, typed by hand** (4.1.3) — « le mat du PRD ». Absent means
   * unnamed, which is how every match written before 4.1.3 reads.
   *
   * It lives on the match itself and nowhere else: a second place to keep in
   * step would be a second thing `delete-game` has to remember.
   *
   * ⚠️ **The id never moves.** Renaming a folder
   * is what 3.8.4 forbids by another door: a line names its match by its id.
   */
  readonly name?: string;
  /**
   * **This match is a demonstration match** (4.3.3) — we watch it, we no
   * longer play on it. Absent means "a match like any other", and that is the
   * case of every match written before this story.
   *
   * ⚠️ **This is not `shipped`.** A match shipped with the game is written in
   * SQL, the same for everybody, and nothing can change it. A demonstration is
   * marked by a player: he unmarks it, renames it and erases it whenever he
   * wants *(decisions A and D, settled on 2026-12-06)*.
   */
  readonly demo?: boolean;
  readonly position: string;
  readonly opening: Side;
  /**
   * **The numbers of THIS match** (4.2) — the crystal cap, the hand size, the
   * activations per turn, everything `Rules` carries.
   *
   * ⚠️ **They are written at the birth of the match, and never read back from
   * anywhere else.** Before 4.2 they were not written at all: every read of a
   * match took `packages/rules/default.json` again, so **changing a number
   * changed the replay of every past match**, in silence and without any test
   * seeing it. Yesterday's match replayed with today's rules.
   *
   * It is the same reasoning as `cards`: the match says what it was played
   * with, and nothing from outside can contradict that later.
   */
  readonly rules: Rules;
  readonly decks: Readonly<Record<Side, readonly CardId[]>>;
  readonly cards: SavedCards;
  readonly played: readonly Typed[];
  /**
   * **Where this match's luck starts** (3.10, ADR-18) — the seed the engine
   * draws from. Written down, because a replay has to draw the same squares: the
   * log is the history, and the history includes what was drawn.
   *
   * The entry point makes it, from a source the engine has no business knowing
   * about: `packages/engine` imports nothing, not even `crypto`.
   */
  readonly seed: number;
  /**
   * Where this match broke off from another, when it did — the lineage, as
   * **data** rather than as a folder path, so a branch of a branch stays flat
   * (settled 2026-10-04).
   */
  readonly derivedFrom?: { readonly id: string; readonly atMove: number };
};

/** What `cards.json` holds: the ids in play, and nothing else. */
export type InPlay = { readonly cards: readonly CardId[] };

/**
 * **What a match writes under `cards`** — and it reads two shapes (4.1.4, D9).
 *
 * | | |
 * |---|---|
 * | `readonly CardRef[]` | since the 4.1.4: the cards it uses, **with their version** |
 * | `readonly Card[]` | before it: the whole catalogue, copied in. ~870 lines for a match with no card in play |
 *
 * ⚠️ **The old shape is read, never written.** Matches written before 4.1.4
 * hold whole card bodies; converting them would risk losing a match, and
 * nothing could recover the version of a card copied three weeks ago. One
 * branch, documented here, costs less.
 */
export type SavedCards = readonly CardRef[] | readonly Card[];

/** Two lists of cards as one, each id once — the first wins. */
const allOf = (first: readonly Card[], second: readonly Card[]): readonly Card[] => {
  const byId = new Map(second.map((card) => [card.id, card]));
  for (const card of first) byId.set(card.id, card);
  return [...byId.values()];
};

/** A reference names a card and a number, and carries nothing of the card itself. */
const isRef = (one: unknown): one is CardRef =>
  typeof one === 'object' && one !== null && typeof (one as CardRef).id === 'string' && Number.isInteger((one as CardRef).v);

/**
 * **The cards of a match, whole** — asked of the store, or read off an old file.
 *
 * This is the ONE place that turns what a match's row holds into what the
 * engine is handed. Everything downstream takes the list, never the row.
 * *(It read a `match.json` until 4.3.)*
 */
export function cardsOfMatch(saved: SavedMatch, store: CardStore): readonly Card[] {
  return saved.cards.every(isRef) ? store.read(saved.cards as readonly CardRef[]) : (saved.cards as readonly Card[]);
}

/**
 * ⚠️ **No path is a string from here** (4.1.1, and there is none left at all
 * since 4.3.1). Matches, their moves and the starts of a match are rows of the
 * database; what the repository ships is written in the seed migration. The
 * only file the simulation still writes is the replay's bookmark, and where it
 * sits is `home.ts`'s business.
 */

/**
 * **A starting situation, written down once.**
 *
 * A row of `match_start` holds one: the board, the camp that opens, and each
 * camp's deck. Only the position is required. *(Until 4.3 it was a file of a
 * folder that is gone, and what the repository ships is written in the seed
 * migration since 4.3.1.)*
 *
 * **There is no `hand` field, and there must not be one.** A deck is an
 * ordered list, and a hand is its first `handSize` cards — so a hand beside a
 * deck would be two fields for one fact, and nothing would stop them being
 * written to contradict each other. To start with a card in hand, write it at
 * the head of the deck (settled 2026-10-04).
 */
export type SavedPosition = {
  readonly position: string;
  readonly opening?: Side;
  readonly decks?: Readonly<Partial<Record<Side, readonly CardId[]>>>;
  /**
   * The seed to draw from (3.10). **Left out, the clock gives one** — which is
   * what a real match wants. Written down, the situation plays out the same way
   * every time, which is what a situation written down once is for.
   */
  readonly seed?: number;
};

const POSITION_KEYS: readonly string[] = ['position', 'opening', 'decks', 'seed'];

/**
 * That file, read — or a sentence naming exactly what is wrong with it.
 *
 * **A key that means nothing stops everything.** `deck` written for `decks`
 * would otherwise start the match with two empty decks and say nothing, and the
 * person would hunt for the missing cards in the engine.
 */
export function positionIn(name: string, text: string): SavedPosition {
  // ⚠️ **No file path any more** *(4.3)*: a start of a match is a row of the
  // database, and naming a folder would send people digging through nothing.
  const where = `the start of a match called ${name}`;
  let read: unknown;
  try {
    read = JSON.parse(text);
  } catch {
    throw new Error(`${where} is not readable JSON`);
  }
  if (typeof read !== 'object' || read === null || Array.isArray(read)) {
    throw new Error(`${where} must hold { "position": "…" }`);
  }
  const held = read as Record<string, unknown>;
  const strange = Object.keys(held).filter((key) => !POSITION_KEYS.includes(key));
  if (strange.length > 0) {
    throw new Error(`${where} has keys that mean nothing: ${strange.join(', ')} (expected ${POSITION_KEYS.join(', ')})`);
  }
  if (typeof held.position !== 'string' || held.position.length === 0) {
    throw new Error(`${where} needs a "position": the board, written as one line`);
  }
  if (held.seed !== undefined && !Number.isInteger(held.seed)) {
    throw new Error(`${where} has a "seed" that is not a whole number: ${String(held.seed)}`);
  }
  const opening = held.opening === undefined ? undefined : sideOf(String(held.opening));
  const decks = decksIn(where, held.decks);
  return {
    position: held.position,
    ...(opening === undefined ? {} : { opening }),
    ...(decks === undefined ? {} : { decks }),
    ...(held.seed === undefined ? {} : { seed: held.seed as number }),
  };
}

/** One list of card names per camp, and a sentence for anything else. */
function decksIn(where: string, held: unknown): SavedPosition['decks'] {
  if (held === undefined) return undefined;
  if (typeof held !== 'object' || held === null || Array.isArray(held)) {
    throw new Error(`${where}: decks holds a list per camp, as in { "lower": ["snare"], "upper": [] }`);
  }
  const decks: Record<string, readonly CardId[]> = {};
  for (const [key, list] of Object.entries(held)) {
    const side = sideOf(key);
    if (!Array.isArray(list) || list.some((id) => typeof id !== 'string')) {
      throw new Error(`${where}: the deck of ${side} holds card names, as in ["snare", "bolt"]`);
    }
    decks[side] = list as readonly CardId[];
  }
  return decks;
}

/** A terrain that neither lifts nor hampers — the ground `rangeBonus` of bare earth. */
const NO_RANGE_BONUS = 0;
const NOTHING_THERE = '.';
const AN_OBJECT = '×';
const SOME_GROUND = '#';

/**
 * **Which cards a simulation may use**: the ids of `simulation/cards.json`,
 * checked against the store.
 *
 * ⚠️ **It yields the ids, not the cards** (4.1.4). It used to hand back the
 * whole bodies, and those bodies were copied into every match that was kept.
 * Now a match keeps only what its decks name, and the store says which
 * version.
 *
 * An id no kit carries **stops everything, naming it** — that catches a typo
 * and a card dropped from a kit, which would otherwise show up much later as a
 * card the engine simply refuses.
 */
export function cardsInPlay(listed: unknown, store: CardStore): readonly CardId[] {
  if (typeof listed !== 'object' || listed === null || !Array.isArray((listed as InPlay).cards)) {
    throw new Error('simulation/cards.json must hold { "cards": [ "archer", … ] }');
  }
  const wanted = (listed as InPlay).cards;
  const held = store.everything();
  const missing = wanted.filter((id) => cardCalled(id, held) === undefined);
  if (missing.length > 0) {
    throw new Error(`simulation/cards.json names cards no kit holds: ${missing.join(', ')}`);
  }
  return wanted;
}

/** A match nobody has played on yet. */
export function freshMatch(
  id: string,
  position: string,
  opening: Side,
  cards: readonly CardRef[],
  seed: number,
  rules: Rules,
): SavedMatch {
  parsePosition(position); // said here, where the sentence is still about the position
  return {
    id,
    position,
    opening,
    rules,
    decks: { lower: [], upper: [] },
    cards,
    played: [],
    seed,
  };
}

/**
 * The same saved match with that camp's deck.
 *
 * **Refused once a line has been played.** Setting up is setting up: a deck
 * handed over mid-match would rebuild the match under the player's feet, and
 * the lines he already typed would mean something else.
 */
export function withDeck(
  saved: SavedMatch,
  side: Side,
  ids: readonly CardId[],
  store: CardStore,
  inPlay: readonly CardId[],
): SavedMatch {
  if (saved.played.length > 0) {
    throw new Error('the match has begun: a deck is only given before the first move');
  }
  const missing = ids.filter((id) => !inPlay.includes(id));
  if (missing.length > 0) {
    throw new Error(`not in this simulation: ${missing.join(', ')}`);
  }
  return pinned({ ...saved, decks: { ...saved.decks, [side]: ids } }, store);
}

/**
 * **The cards a match uses, written down with their version** (4.1.4).
 *
 * Two sources, and both are needed:
 *
 * | | |
 * |---|---|
 * | the two **decks** | what the players will draw and play |
 * | the **pieces of the starting position** | a Chamberlain standing on `c1` is a card too: without it the engine has nothing to read his power off, and the board cannot even name him |
 *
 * ⚠️ **The versions freeze here, and only here.** A match is born with two empty
 * decks: at `start-game` nobody knows yet which cards it will use. From the moment a
 * deck is given, the current version of each card — and of everything they
 * bring — is written down, and a replay reads those numbers for ever.
 */
export function pinned(saved: SavedMatch, store: CardStore): SavedMatch {
  const known = new Set(store.everything().map((card) => card.id));
  // A summoned piece is `archer-2`: the card is the stem, and the engine undoes
  // the suffix the same way. A piece no card is named after — the `king` of a
  // test position — is simply not a card, and asking for it would throw.
  const onBoard = parsePosition(saved.position)
    .units()
    .map((unit) => unit.id.replace(/-\d+$/, ''))
    .filter((id) => known.has(id));
  return { ...saved, cards: store.latest([...onBoard, ...saved.decks.lower, ...saved.decks.upper]) };
}

/**
 * The match a saved file describes: the position, each camp dealt **the first
 * `handSize` cards of its deck** — as a real installation deals them — and then
 * every line replayed in order.
 *
 * A line the engine refused stays in the file and is refused again: the history
 * is what was typed, not what worked.
 */
export function matchOf(saved: SavedMatch, cards: readonly Card[], upTo = saved.played.length): Match {
  const { rules } = saved;
  const dealt = (side: Side): SideStart => {
    const deck = saved.decks[side];
    return { hand: deck.slice(0, rules.handSize), deck: deck.slice(rules.handSize) };
  };
  const start: Readonly<Record<Side, SideStart>> = { lower: dealt('lower'), upper: dealt('upper') };

  // The seed the file holds, so every reading of this log draws the same squares
  // (3.10). A file written before the seed existed has none, and then the match
  // plays the unseeded sequence — the same one, every time, which is still a
  // match that replays.
  let match = newMatch(parsePosition(saved.position), rules, start, saved.opening, cards, drawsFrom(saved.seed)).match;
  for (const line of saved.played.slice(0, upTo)) {
    match = play(match, readAction(line, match, cards)).match;
  }
  return match;
}

/**
 * **What one line of the log did** — the events it produced, and nothing else.
 *
 * This is the whole of replaying: the log is never touched, the match is rebuilt
 * from its start up to the line before, and that one line is played again.
 * Going **back** is therefore replaying one line fewer, and costs nothing to
 * invent (3.8.2).
 */
export function whatLineDid(
  saved: SavedMatch,
  cards: readonly Card[],
  at: number,
): { text: string; said: string; line: Typed; match: Match; events: readonly Event[] } {
  const line = saved.played[at];
  if (line === undefined) throw new Error(`this match has no move ${at + 1}: it holds ${saved.played.length}`);
  const before = matchOf(saved, cards, at);
  const played = play(before, readAction(line, before, cards));
  const heading = `> ${at + 1}/${saved.played.length}   ${line.by} ${line.action}`;
  const said = renderEvents(played.events);
  // The halves come back next to the whole, so `full` writes the same words
  // without formatting them a second time — two formattings would drift.
  return { text: `${heading}\n${said}`, said, line, match: played.match, events: played.events };
}

/**
 * **What a camp holds**: its hand, and its deck in the order it will be drawn
 * from — story 4.1.5.

 *
 * Two lists, not two counts: the page makes clickable chips of them to open a
 * card, and a count cannot be clicked.
 */
export type Held = {
  readonly hand: readonly CardId[];
  readonly deck: readonly CardId[];
};

/**
 * **What each camp holds, and in which match** — story 4.1.5.
 *
 * ⚠️ **The identifier is part of it**, and it is not decoration: a replay does
 * not speak of the match the page has opened, so without that name the cards
 * panel would show the hand of one match while passing itself off as another.
 * It says which one it is speaking of.
 */
export type HeldInMatch = {
  readonly id: string;
  readonly sides: Readonly<Record<Side, Held>>;
};

/**
 * **What each camp holds, read off the engine** — story 4.1.5.
 *
 * ⚠️ **One reading, two readers.** The drawing of a board already prints these
 * two lists, at the bottom, in `lower crystals … · hand snare, bolt · deck 0`:
 * it composed them and lost them straight away, and the page had only the
 * sentence. `standing()` goes through here now, so the printed line and the
 * page's chips can no longer say two different things.
 */
export const cardsHeld = (match: Match): Readonly<Record<Side, Held>> =>
  Object.fromEntries(
    SIDES.map((side) => [side, { hand: match.sides[side].hand, deck: match.sides[side].deck }]),
  ) as Readonly<Record<Side, Held>>;

/**
 * **What `deck` answers, before the board** — story 4.1.5.
 *
 * Asked for on 2026-10-28: *« Pourquoi après avoir tapé "lower deck
 * snare,bolt,archer" je n'ai pas d'info qui s'affiche relative au fait que je
 * viens d'attribuer mes cartes au camp ? On peut pas rajouter ça ? »*
 *
 * ⚠️ **The three numbers are counted off the engine**, never copied from what
 * was typed. A hand is the first `handSize` cards of the deck *(4 in the PRD's
 * rules)*: handing over three cards puts them **all** in hand and leaves the
 * deck empty, and that is the confusion of the same day — *« l'affichage me
 * dit que j'ai en main 3 cartes mais rien dans le deck ??? »*. The sentence
 * says both numbers side by side.
 */
export const gotCards = (side: Side, held: Held): string => {
  const count = held.hand.length + held.deck.length;
  return `${side} got ${count} ${count === 1 ? 'card' : 'cards'} — ${held.hand.length} in hand, ${held.deck.length} in deck`;
};

/**
 * **A camp's cards, named.** The drawing says `deck 3`, which is a count and not
 * an answer when one wants to know what is in there (3.8.2).
 *
 * The hand is in the order the cards arrived, the deck in the order they will be
 * drawn — and nothing is ever shuffled, so that second order is a promise.
 */
export function cardsOf(match: Match, side: Side, written: SavedCards): string {
  // **The version beside each name** (4.1.4, D11) — `archer v1`. Which version
  // was played is *written* in the match, never deduced, and this is where one
  // reads it. A match from before the versions says nothing, and that is the
  // honest answer: nothing wrote it down.
  const versions = new Map(written.filter(isRef).map((ref) => [ref.id, ref.v]));
  const named = (id: CardId) => {
    const v = versions.get(id);
    return v === undefined ? id : `${id} v${v}`;
  };
  const some = (cards: readonly CardId[]) => (cards.length === 0 ? 'none' : cards.map(named).join(', '));
  const camp = match.sides[side];
  const order = camp.deck.length === 0 ? '' : '          (in drawing order)';
  return [side, `  hand    ${some(camp.hand)}`, `  deck    ${some(camp.deck)}${order}`].join('\n');
}

/** One typed line, as the action the engine takes — paid for by the command. */
function readAction(line: Typed, match: Match, cards: readonly Card[]): Action {
  return paid(actionOf(line.action, line.by), match, cards);
}

/**
 * One line played on a saved match: the file with the line kept, and what to print.
 *
 * Several actions in one argument are read, as `show-board play` reads them —
 * `consecrate:white,endTurn` — and each is played in turn.
 */
export function playOn(
  saved: SavedMatch,
  by: Side,
  written: string,
  cards: readonly Card[],
): Answer & { match: SavedMatch; took: boolean } {
  const lines = written.split(ACTION_SEPARATOR).map((one) => ({ by, action: one }));
  let match = matchOf(saved, cards);
  const said: string[] = [];
  // **Did the match take anything at all?** A refusal is an answer, and the log
  // keeps it (3.8.2) — but `at` needs to know, so that a typo does not leave a
  // whole new match behind (review 3.8.4, m8).
  let took = false;
  // **What the engine answered, kept as is** (4.2). It serves as the witness
  // at replay time: we recompute, we compare, and the first move that differs
  // is the defect. Refusals are part of it — we want to know what the player
  // tried.
  const recorded: LinePlayed[] = [];

  for (const line of lines) {
    const played = play(match, readAction(line, match, cards));
    said.push(renderEvents(played.events));
    took = took || played.events.some((event) => event.type !== REFUSED);
    recorded.push({ side: by, typed: `${line.by} ${line.action}`, events: played.events });
    match = played.match;
  }

  const after: SavedMatch = { ...saved, played: [...saved.played, ...lines] };
  return { match: after, took, lines: recorded, text: [...said, '', drawMatch(match, cards)].join('\n') };
}

/**
 * **The match, drawn.** The board with every piece on it, then one line per
 * piece naming it and the card it comes from, then where the match stands.
 *
 * The card matters: a board of eight pieces whose ids are `archer-1` and
 * `pike-2` is unreadable without being told what each one is.
 *
 * **`seenBy` draws it from one camp** (3.14): what the other camp hides is
 * left out of the grid, of the legend and of the line one starts again from.
 * Left out, the whole truth is drawn — which is what the simulation wants,
 * since one person plays both camps, and what the journal needs.
 */
export function drawMatch(match: Match, cards: readonly Card[], seenBy?: Side): string {
  const board = boardInForce(match);
  const letters = new Map<Square, string>();
  const legend: string[] = [];
  const taken = new Set<string>();

  for (const unit of board.units()) {
    const letter = freeLetter(unit.id, unit.side === 'lower', taken);
    letters.set(unit.square, letter);
    legend.push(`  ${letter}  ${squareName(unit.square).padEnd(3)} ${describe(unit, cards)}`);
  }
  for (const [square, item] of board.items()) {
    // Hidden from this camp: not drawn, not in the legend, not anywhere.
    if (item.hidden === true && seenBy !== undefined && seenBy !== item.side) continue;
    if (!letters.has(square)) letters.set(square, AN_OBJECT);
    const hides = item.hidden === true ? ', and the other camp does not see it' : '';
    legend.push(
      `  ${AN_OBJECT}  ${squareName(square).padEnd(3)} ${item.side}'s ${item.does} — an object, and it goes once it has served${hides}`,
    );
  }
  // Terrain last: a piece or an object standing on a square wins its letter,
  // because what moves matters more than what it stands on. Without this the
  // board showed no terrain at all — one could lay a wall and not see it.
  for (const square of allSquares()) {
    const ground = board.terrainAt(square);
    if (ground === undefined) continue;
    if (!letters.has(square)) letters.set(square, SOME_GROUND);
    legend.push(`  ${SOME_GROUND}  ${squareName(square).padEnd(3)} ${groundWords(ground)} — the ground here`);
  }

  const grid = renderBoard((square) => letters.get(square) ?? NOTHING_THERE);
  return [grid, '', ...legend, '', ...standing(match, seenBy)].join('\n');
}

/**
 * What a terrain is called and what it does, in the words the notation writes
 * it with.
 *
 * **The name comes first** (3.16): it is what a Ram or a fire has to match, so
 * without it the legend gave six identical lines for four woods, a mountain
 * and a fortress, and there was no way to aim a card but to re-read the
 * position by hand. `protects` was missing too, and a fortress printed as
 * « bare ground ».
 */
function groundWords(ground: Terrain): string {
  const words: string[] = [];
  if (ground.name !== undefined) words.push(`a ${ground.name}`);
  if (ground.blocksMovement !== BLOCKS_NOBODY) words.push(`stops ${ground.blocksMovement}`);
  if (ground.blocksSight) words.push('stops shots, and shelters whoever stands here');
  // ⚠️ **« unless it has acted from here » since story 4.9**: a piece that
  // shot or cast from this square is `exposed`, and what comes from afar
  // reaches it. The line said « nobody is struck here » flat out, which is the
  // only sentence a terminal player reads about a fortress.
  if (ground.protects === true) words.push('nobody is struck here unless it has acted from here, and nobody strikes from here');
  if (ground.moveCost !== BARE_MOVE_COST) words.push(`costs ${ground.moveCost} to leave`);
  // ⚠️ **To whom** (4.9): a positive bonus reaches shooters and casters only,
  // and the ground takes its occupant's neighbouring squares away. A negative
  // one hampers everybody. The line said `gives N of range` flat out, four
  // lines under the `protects` line that does say who — review pass 7, minor 41.
  if (ground.rangeBonus !== undefined) {
    words.push(
      ground.rangeBonus > NO_RANGE_BONUS
        ? `gives ${ground.rangeBonus} of range to whoever shoots or casts here, and takes its neighbours away`
        : `gives ${ground.rangeBonus} of range to whoever stands here`,
    );
  }
  // What goes to the CAMP holding it, not to the piece standing here (3.12).
  // One line per key, so a second bonus is read out without touching this.
  for (const [what, count] of Object.entries(ground.gives ?? {})) {
    words.push(`${what}: +${count} a turn to whoever holds it`);
  }
  return words.length === 0 ? 'bare ground' : words.join(', ');
}

/** What a piece is: its id, its camp, and what its card prints. */
function describe(unit: ReturnType<Match['board']['units']>[number], cards: readonly Card[]): string {
  const from = cardOf(unit.id, cards);
  const words: string[] = [`${unit.id}@${unit.side}`];
  if (unit.hero === true) words.push('hero');
  if (from !== undefined) words.push(`from ${from}`);
  if (unit.coverage !== undefined) {
    const facing = unit.coverage.facing === undefined ? '' : `, facing ${unit.coverage.facing}`;
    words.push(`holds ${unit.coverage.shape} ${unit.coverage.range}${facing}`);
  }
  if (unit.armor !== undefined) words.push(`armor ${unit.armor}`);
  return words.join(' · ');
}

/**
 * The card a piece comes from. A summoned creature is numbered after its card —
 * `archer-1` from `archer` — and a piece put down by hand carries the card's own
 * id. Anything else came from the position typed, and names no card.
 */
function cardOf(id: string, cards: readonly Card[]): string | undefined {
  if (cardCalled(id, cards) !== undefined) return id;
  const cut = id.lastIndexOf('-');
  if (cut < 0) return undefined;
  const stem = id.slice(0, cut);
  return cardCalled(stem, cards) === undefined ? undefined : stem;
}

/** How many activations are left, in words rather than in a template. */
function activationsLeft(count: number): string {
  if (count === 0) return 'no activation left';
  return count === 1 ? 'one activation left' : `${count} activations left`;
}

/** Where the match stands, and **what it is waiting for** — seen from `seenBy`, if given. */
function standing(match: Match, seenBy?: Side): string[] {
  // The engine's own events already say the match ended, so the drawing does
  // not repeat it — it says what is left to do, and there is nothing.
  if (match.over !== undefined) return ['the match is over'];
  const held = cardsHeld(match);
  const awaits =
    match.phase === 'consecrating'
      ? 'awaiting a colour'
      : match.phase === 'discarding'
        ? 'the chamberlain awaits an answer: keep, or set his power off'
        : activationsLeft(match.sides[match.toPlay].activations);

  return [
    `turn ${match.turn} — ${match.toPlay} to play, ${match.phase} · ${awaits}`,
    ...SIDES.map((side) => {
      const camp = match.sides[side];
      const crystals = camp.crystals.available.length === 0 ? 'none' : camp.crystals.available.join(', ');
      // **Both lists come from `cardsHeld`** (4.1.5), which the page reads
      // too: one reading, two readers, so the line printed here and the
      // page's chips can no longer contradict each other.
      const own = held[side];
      const hand = own.hand.length === 0 ? 'none' : own.hand.join(', ');
      return `${side.padEnd(6)} crystals ${crystals} · hand ${hand} · deck ${own.deck.length}`;
    }),
    // The drawing above shows the board IN FORCE — what applies, modifiers and
    // auras folded in. This line is the board as the cards PRINT it, which is
    // what `start-game` takes back: two different things, so two labels (3.8.1).
    `to start again from here: ${renderPosition(match.board, seenBy)}`,
  ];
}

/**
 * **Where that card may be played** — one block per choice it asks for, each
 * read with the clicks already made.
 *
 * It calls `squaresFor`, which is the function the screen of Epic 4 will light
 * the board with. Nothing is played: it answers a question.
 */
export function whereFor(match: Match, side: Side, id: CardId, clicked: readonly Square[]): string {
  const card = cardCalled(id, match.cards);
  if (card === undefined) throw new Error(`not a card of this match: ${id}`);
  if (card.spell === undefined) throw new Error(`${id} asks for nothing: it carries no spell`);

  const wanted = (card.spell as Spell).choices;
  const lines: string[] = [];
  const chosen: Square[] = [...clicked].slice(0, wanted.length);

  for (const [at, target] of wanted.entries()) {
    const already = at < chosen.length ? ` — you clicked ${squareName(chosen[at] as Square)}` : '';
    lines.push(`${id} — choice ${at + 1} of ${wanted.length}: ${asked(target)}${already}`);

    // A choice counted from an earlier one cannot be answered before that one is
    // clicked — the engine would break the match over it rather than reply. So
    // the question is handed back instead of being asked (3.8.1).
    // What makes `squaresFor` safe is that `chosen.slice(0, at)` really holds an
    // element at `target.from` — so BOTH bounds matter: the choice being read
    // and the clicks given. Comparing only the clicks let a card whose choice
    // counts from a later one break the match (review 3.8.1).
    if (typeof target.from === 'number' && target.from >= Math.min(at, chosen.length)) {
      lines.push(`  name choice ${target.from + 1} first: ${WHERE} ${id} <square>`);
      continue;
    }

    const allowed = squaresFor(target, {
      board: boardInForce(match),
      side,
      chosen: chosen.slice(0, at),
      homeZoneDepth: match.rules.homeZoneDepth,
    });
    const squares = allowed.squares().map(squareName);
    lines.push(squares.length === 0 ? '  nowhere' : `  ${squares.join(' ')}`);
  }
  return lines.join('\n');
}

/**
 * What a choice asks for, in a sentence — in English, like everything a
 * development command prints (`language.md`).
 */
const CONDITIONS: Readonly<Record<Must, string>> = {
  empty: 'empty',
  uncontrolled: 'held by nobody',
  homeZone: 'in your own camp',
  awayFromEnemies: 'farther from every enemy',
  hidesNothing: 'hiding no object',
  hasGround: 'carrying terrain',
  protectsNobody: 'sheltering nobody',
};

function asked(target: Target): string {
  const head = [target.whose, target.role, target.what].filter((word) => word !== undefined).join(' ');
  const article = 'aeiou'.includes(head[0] as string) ? 'an' : 'a';
  const where: string[] = [];
  if (target.range !== undefined) {
    // `self` never reaches here: a power is set off by `usePower`, and `where`
    // only ever reads a card's **spell**.
    const named = typeof target.from === 'number' ? `choice ${String(target.from + 1)}` : 'your hero';
    where.push(`within ${target.range} of ${named}`);
  }
  if (target.sight === false) where.push('through anything in the way');
  const conditions = (target.must ?? []).map((one) => CONDITIONS[one]);
  const all = [...where, ...conditions];
  return all.length === 0 ? `${article} ${head}` : `${article} ${head} — ${all.join(', ')}`;
}

/** A letter for a piece: upper case for the lower camp, lower for the upper. */
function freeLetter(id: string, isLower: boolean, taken: Set<string>): string {
  for (const letter of [...id.replace(/[^a-z]/g, ''), ...'abcdefghijklmnopqrstuvwxyz']) {
    const shown = isLower ? letter.toUpperCase() : letter.toLowerCase();
    if (!taken.has(shown)) {
      taken.add(shown);
      return shown;
    }
  }
  return '?';
}

// ------------------------------------------------------------------ the verbs

/** What the command knows when it answers a line. */
export type Context = {
  readonly rules: Rules;
  /**
   * **Where to look when a match is not there** (4.2.2) — the sentence the
   * refusal prints.
   *
   * ⚠️ **Every production caller sets it** — `overStore` puts it on both
   * contexts. Absent, the refusal names no place rather than inventing one:
   * the fallback that named the two folders went away with them (review of
   * 2026-12-01, findings 4 and 8).
   */
  readonly keptIn?: string | undefined;
  /**
   * **Where the cards come from** (4.1.4) — a folder today, a table tomorrow.
   * The verbs ask it for versions; none of them knows what a file is.
   */
  readonly store: CardStore;
  /** What `simulation/cards.json` holds. */
  readonly inPlay: unknown;
  /**
   * Hands back the written form of the start of a match called `<name>`, or
   * throws if there is none — the same shape as the reader `npm run replay` is
   * given, because in both cases the line being answered picks which one, and
   * the entry point must stay free of that choice.
   *
   * ⚠️ **It reads nothing.** `inHandOf()` loads every start from the database
   * before `answer()` is called, because `answer()` is synchronous and reading
   * the base is not *(4.3)*.
   */
  readonly readPosition: (name: string) => string;
  /**
   * **The situations already written down, by name** (4.1.3) — so `save-position`
   * can refuse a name that is taken **purely**, without reading the disk.
   */
  readonly positions: readonly string[];
  /**
   * **Those among them the game ships** — `delete-position` refuses them
   * *(recipe of 2026-12-03)*. The database already refuses it, through a
   * trigger; this one exists so that the player reads a sentence that speaks
   * of their game instead of a Postgres error, exactly like `checkedToWrite`
   * for a shipped match.
   */
  readonly shippedPositions: readonly string[];
  /**
   * **Hands back the log of the match the line names**, or throws if there is
   * none (3.8.4). The line always names it: nothing here guesses which match is
   * meant — not the newest, not the one a replay is showing.
   */
  readonly read: (id: string) => string;
  /** What a new match is named after. The entry hands it the clock. */
  readonly now: string;
  /**
   * **The seed a new match is given** (3.10) — the entry hands it one from a
   * source nothing here has to know about, exactly as it hands the clock. A
   * position written down with its own seed uses that one instead.
   */
  readonly seed: number;
};

/**
 * What a line produces: the saved to write, if it changed, and what to print.
 *
 * ⚠️ **`answer()` never touches the disk.** It says what should be done there,
 * and the two entry points — `scripts/match.ts` and `apps/web/lib/simulation.ts` —
 * do it. The day `answer` erases a folder itself, every test of a refusal
 * becomes a test that can erase a folder.
 */
export type Answer = {
  /** Absent when the line changed nothing — `show` and `where` play nothing. */
  readonly match?: SavedMatch | undefined;
  /** The match whose folder goes away — `delete-game`, and nothing else (4.1.3). */
  readonly removed?: string | undefined;
  /** A starting situation to write down — `save-position`, and nothing else (4.1.3). */
  readonly wrote?: { readonly name: string; readonly written: SavedPosition } | undefined;
  /** A starting situation whose file goes away — `delete-position`, and nothing else. */
  readonly erased?: string | undefined;
  /**
   * **What each camp holds in the match the line concerns** — story 4.1.5. The
   * page makes clickable chips of them to open a card.
   *
   * ⚠️ **Filled in in a single place**, by `answer()` above everything else:
   * every verb would fill it in otherwise, and the first one to forget would
   * make the panel disappear without anything turning red.
   *
   * Absent when the line concerns no readable match — `delete-game`, which has
   * just erased it, and `delete-position`, which does not speak of a match.
   */
  readonly held?: HeldInMatch | undefined;
  /**
   * **The moves this line played, with what the engine answered** — story 4.2.
   * One per action: `consecrate:white,endTurn` gives two.
   *
   * ⚠️ **Without a number and without an hour**, and that is deliberate: the
   * number is known only to whatever keeps the match, the hour only to the
   * host. `answer()` knows neither, and that is what keeps it pure.
   *
   * Absent when the line played no move — `show`, `where`, `rename-game`.
   */
  readonly lines?: readonly LinePlayed[] | undefined;
  readonly text: string;
};

/** Where a replay stands: which match, and how many of its lines are played. */
export type Cursor = {
  readonly id: string;
  readonly at: number;
};

/** What a fresh match's first line says before its name. */
const SAVED = 'saved';

/**
 * **One line of the command, answered.**
 *
 * Everything here throws rather than returning a sentence: a line that is not a
 * line is a mistake of the person typing. What the **engine** refuses is not a
 * mistake — it is printed as an event and the saved keeps it.
 *
 * **Every line but `start-game` and `start-game-from` names its match first** (3.8.4, see
 * STORY-3.8.4 §« La décision de l'utilisateur »). The command used to pick one
 * itself — the newest, or the one a replay was showing — and showed the user a
 * match he had never played, then played a move on the wrong one.
 */
export function answer(args: readonly string[], context: Context): Answer {
  const done = answered(args, context);
  const held = heldAfter(args, done, context);
  return held === undefined ? done : { ...done, held };
}

/**
 * **What each camp holds after this line** — or nothing, when the line speaks
 * of no readable match (4.1.5).
 *
 * The match is the one the line wrote when it wrote one, and otherwise the one
 * its first word names. A `delete-game` returns nothing: its row has just gone
 * away.
 *
 * ⚠️ **It is replayed a second time for this**, after having been replayed to
 * compose the answer. That is the price of a single place where this field is
 * filled in, and it is the price of a development tool: the page already
 * replays the whole match on every typed line.
 *
 * ⚠️ **And it is the WHOLE match, even after an `at <n>`.** The printed board
 * is then the one of move `n`, and the chips stay those of the last move —
 * `at` is a glance into the past, the panel says where the match stands.
 */
function heldAfter(args: readonly string[], done: Answer, context: Context): HeldInMatch | undefined {
  const saved = concerns(args, done, context);
  return saved === undefined ? undefined : heldOf(saved, context);
}

/**
 * **What each camp holds in the named match** — or nothing, if it cannot be
 * read (4.1.5).
 *
 * What the page asks for when the line just typed has been **refused**: the
 * match it spoke of is still there, so its cards panel has no reason to
 * flicker. `answer()` answered nothing, so nobody fills it in — and without
 * this, a typo wiped the panel until the next line *(found during the manual
 * recipe of 2026-10-30)*.
 */
export function heldInMatch(
  id: string,
  context: Holding,
  /** The move to stop at — absent, the whole match. */
  upTo?: number,
): HeldInMatch | undefined {
  try {
    return heldOf(logOf(id, context.read, context.keptIn), context, upTo);
  } catch {
    // This word names no readable match — `delete-position`, a replay verb, a
    // match that has just been erased. We say nothing rather than guess.
    return undefined;
  }
}

/** What it takes to replay a match and read its hands — `Context` and `Replaying` both satisfy it. */
type Holding = {
  readonly rules: Rules;
  readonly store: CardStore;
  readonly read: (id: string) => string;
  /** See `Context.keptIn` — the two contexts that carry it go through here. */
  readonly keptIn?: string | undefined;
};

/**
 * **What each camp holds in this match, at this move** — the single factory,
 * and its three readers: the answer of a line, that of a replay, and the panel
 * the page keeps when a line has been refused.
 */
const heldOf = (saved: SavedMatch, context: Holding, upTo?: number): HeldInMatch => ({
  id: saved.id,
  sides: cardsHeld(matchOf(saved, cardsOfMatch(saved, context.store), upTo)),
});

/** The match this line speaks of, as it stands afterwards — or nothing. */
function concerns(args: readonly string[], done: Answer, context: Context): SavedMatch | undefined {
  if (done.removed !== undefined) return undefined;
  if (done.match !== undefined) return done.match;
  try {
    // **There is necessarily a first word**: `answered` refuses a line with
    // none, and it is that word that names the match since 3.8.4.
    return logOf(args[0] as string, context.read, context.keptIn);
  } catch {
    // The first word is not a match: `delete-position`, and `start-game` when
    // it failed. We say nothing rather than guess.
    return undefined;
  }
}

function answered(args: readonly string[], context: Context): Answer {
  const [first, ...afterId] = args;
  if (first === undefined) {
    // ⚠️ **Composed from `verbs.ts`**, never written out by hand: the page's memo
    // reads that same list, so the sentence and the memo can no longer
    // contradict each other. The prefix stays literal —
    // `documented-errors.test.ts` keeps the longest literal piece of every
    // throw, and a comment written INSIDE the call becomes that piece. Measured
    // right here, eleven tests red.
    throw new Error(
      `a verb is needed: ${WITHOUT_A_MATCH.join(', ')}, or a match followed by ${orLast(AFTER_A_MATCH_OR_SIDE)}`,
    );
  }

  if (first === START_GAME) return started(afterId, context);
  if (first === START_GAME_FROM) return startedFrom(afterId, context);
  if (first === DELETE_POSITION) return erasedPosition(afterId, context);
  if (first === SHOW || (SIDES as readonly string[]).includes(first)) {
    // The line as it was written before 3.8.4. Answering "there is no match
    // called lower" would be true and useless.
    throw new Error(`name the match first, as in <match> ${first} … — ${START_GAME} prints its name`);
  }

  // **`delete-game` runs BEFORE the match is read** (4.1.3): all it needs is the row
  // to be there. That is what makes an unreadable match erasable — until then
  // the message said "delete it" and no verb could.
  const text = textOf(first, context.read, context.keptIn);
  if (afterId[0] === DELETE_GAME) return deleted(first, afterId.slice(1), text);

  const saved = logIn(first, () => text);
  const { upTo, rest } = movesKept(saved, afterId);
  const [word, ...more] = rest;
  if (word === undefined) {
    throw new Error(
      `${saved.id} what? ${AFTER_A_MATCH.join(', ')}, or a camp followed by ${orLast(AFTER_A_SIDE)}`,
    );
  }

  // Reaching `delete-game` HERE means `at` was written before it — the plain line is
  // caught above, before the log is even parsed. Without this, `movesKept` eats
  // the `at 3` and `sideOf('delete-game')` answers « not a side: delete-game ».
  if (word === DELETE_GAME) throw new Error(`${DELETE_GAME} takes no ${AT}: a match is deleted whole`);
  if (word === SHOW) return { text: shown(saved, cardsOfMatch(saved, context.store), upTo, more) };
  if (word === RENAME_GAME) return renamed(saved, more, upTo);
  if (word === DEMO_GAME) return keptAsDemo(saved, more, upTo);
  if (word === UNDEMO_GAME) return playableAgain(saved, upTo);
  if (word === SAVE_POSITION) return savedAs(saved, more, context, upTo);

  const side = sideOf(word);
  const [verb, ...parts] = more;
  if (verb === undefined) throw new Error(`${side} what? a deck, a where, or an action`);

  if (verb === DECK) {
    if (upTo < saved.played.length) throw new Error(`${DECK} takes no ${AT}: a deck is given before the first move`);
    playable(saved);
    const [list] = parts;
    if (list === undefined) throw new Error(`${DECK} needs its cards, as in ${side} ${DECK} snare,bolt,archer`);
    const given = list.split(ACTION_SEPARATOR).filter((id) => id.length > 0);
    const after = withDeck(saved, side, given, context.store, cardsInPlay(context.inPlay, context.store));
    const cards = cardsOfMatch(after, context.store);
    // **The sentence that says it is done** (4.1.5), in front of the board —
    // as `delete-game`, `rename-game` and `save-position` have had one since
    // 4.1.3.
    const played = matchOf(after, cards);
    return { match: after, text: [gotCards(side, cardsHeld(played)[side]), '', drawMatch(played, cards)].join('\n') };
  }

  if (verb === WHERE) {
    const [id, ...clicked] = parts;
    if (id === undefined) throw new Error(`${WHERE} needs a card, as in ${side} ${WHERE} snare`);
    // **`where` is a question, not a move**: it asks where a card COULD be
    // played, so a card nobody drew can be asked about — that is exactly what
    // one wants to try before building a deck.
    //
    // ⚠️ **But the BOARD is the match's own, and only the asked card joins it**
    // *(finding 11, review 4.1.4)*. Handing it every card of the simulation
    // gave a piece that the match does not name a power that `show` did not
    // give it: two verbs, two boards, and nothing saying so. The asked card is
    // added alone, and only if the simulation offers it — a card it does not
    // offer stays unknown, and `whereFor` says so in its own words.
    const own = cardsOfMatch(saved, context.store);
    const offered = cardsInPlay(context.inPlay, context.store).includes(id);
    const held = offered && cardCalled(id, own) === undefined
      ? allOf(own, context.store.read(context.store.latest([id])))
      : own;
    return { text: whereFor(matchOf(saved, held, upTo), side, id, clicked.map(squareNamed)) };
  }

  // **Playing after an earlier move makes the match DERIVE** (settled
  // 2026-10-04, asked for with `at` since 3.8.4). The log it came from is never
  // touched: a new one is written, carrying the lines up to that move plus the
  // line just typed. Nothing is ever lost, and two ways of playing the same
  // position can be compared.
  if (upTo < saved.played.length) {
    const branch: SavedMatch = {
      ...saved,
      id: context.now,
      // ⚠️ **A match derived from a demonstration is not one** (4.3.3): it is
      // a brand new match, which one plays. Without this line it inherited the
      // mark, and the move just typed would have been refused on it — by the
      // database trigger, after the screen had said yes.
      demo: false,
      // **And it does not carry the same name as it** — decision of
      // 2026-12-06, written in the story. An ordinary match, for its part,
      // passes its name on as is: that is the decision of 4.1.3, and nobody
      // has asked to change it.
      ...(saved.demo === true && saved.name !== undefined ? { name: markedApart(saved.name) } : {}),
      played: saved.played.slice(0, upTo),
      derivedFrom: { id: saved.id, atMove: upTo },
    };
    const played = playOn(branch, side, verb, cardsOfMatch(branch, context.store));
    // **A refused move derives nothing** (review 3.8.4, m8). `at` is typed
    // without seeing the board at that move, so it is got wrong often — and a
    // match holding nothing but a refusal is one more row to delete. No `match`
    // comes back, so the entry point writes no folder.
    if (!played.took) {
      return { text: [`${saved.id} derives nothing at move ${upTo}: the move was refused`, '', played.text].join('\n') };
    }
    // ⚠️ **`lines` goes through, as on any other move** *(review of
    // 2026-11-30, third pass)*. Without this, a derived match was kept **with
    // no move at all in its witness**: one line played, zero move recorded,
    // and the replay cried wolf over the disagreement of the counts before
    // having looked for the slightest drift of the engine. The defect was in
    // both backing stores, files included.
    return {
      match: played.match,
      lines: played.lines,
      text: [`${saved.id} derives at move ${upTo} — the new match is ${played.match.id}`, '', played.text].join('\n'),
    };
  }

  playable(saved);
  return playOn(saved, side, verb, cardsOfMatch(saved, context.store));
}

/**
 * `at <n>` at the head of the rest, or nothing: how many moves of the log the
 * line keeps, and what follows. Without it, all of them.
 */
function movesKept(saved: SavedMatch, words: readonly string[]): { upTo: number; rest: readonly string[] } {
  const [word, count, ...rest] = words;
  if (word !== AT) return { upTo: saved.played.length, rest: words };
  const last = saved.played.length;
  const upTo = count === undefined || !/^\d+$/.test(count) ? Number.NaN : Number(count);
  if (!(upTo <= last)) throw new Error(`${AT} needs a move from 0 to ${last}, as in ${AT} ${Math.min(1, last)}`);
  return { upTo, rest };
}

/** `start-game "<position>" [opening camp]` — a match nobody has played on. */
function started(args: readonly string[], context: Context): Answer {
  const [position, opening] = args;
  if (position === undefined || position.length === 0) {
    throw new Error(
      `${START_GAME} needs a position, as in ${START_GAME} "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"`,
    );
  }
  return begun({ position, ...(opening === undefined ? {} : { opening: sideOf(opening) }) }, context);
}

/**
 * `start-game-from <name>` — the same match, out of a position written down once.
 *
 * It spares retyping a position line that runs to five pieces and forty
 * characters, and it spares retyping the decks with it.
 */
function startedFrom(args: readonly string[], context: Context): Answer {
  const [name] = args;
  if (name === undefined || name.length === 0) {
    throw new Error(`${START_GAME_FROM} needs a name, as in ${START_GAME_FROM} checkmate-in-the-corner`);
  }
  let text: string;
  try {
    text = context.readPosition(name);
  } catch {
    throw new Error(`there is no start of a match called ${name}`);
  }
  return begun(positionIn(name, text), context, `the start of a match called ${name}`);
}

/**
 * `<match> delete` — **that match's folder, gone.**
 *
 * It only needs the match to exist, which is why it runs before the match is
 * checked: one nobody can parse is exactly the one worth erasing.
 *
 * **What goes: the row and every move of it.** Erasing half would leave a match
 * nothing could ever reach again. An open replay dies
 * with it, and that is right: a cursor is a bookmark, and `atOf` already says
 * losing one costs nobody anything. Refusing while a replay is open would need
 * a cursor in `Context` and would leave no way out, since no verb closes a
 * replay.
 */
function deleted(id: string, rest: readonly string[], text: string): Answer {
  if (rest.length > 0) throw new Error(`${DELETE_GAME} takes nothing after it`);
  // The count is a courtesy: a log that cannot be read still gets deleted, it
  // just cannot say how far it had got.
  let held: SavedMatch | undefined;
  try {
    held = logIn(id, () => text);
  } catch {
    held = undefined;
  }
  const far = held === undefined ? '' : `${howMany(held.played.length)}, and `;
  // ⚠️ **No more "its whole folder"** *(review of 2026-11-30, finding 14)*: a
  // match the database carries has no folder, and `answer()` is pure — it does
  // not know which backing store is calling it. So we say what is true of
  // both: everything that was kept of it goes away.
  return { removed: id, text: `deleted ${id} — ${far}everything that was kept of it` };
}

/**
 * `delete-position <name>` — a starting situation erased.
 *
 * ⚠️ **The user turned his own arbitration around.** On 2026-10-25 he answered
 * *« non — git s'en occupe »* to the very question; on 2026-10-27, having used
 * the page, he asked for *« une liste déroulante qu'on doit également pouvoir
 * supprimer »*. Both sentences are in the story, annexe 3, with their dates.
 *
 * **Nothing already played suffers.** A match copies the position into its own
 * log the moment it begins — that is why the log is as big as it is — so
 * erasing the situation it came from leaves every match replayable.
 *
 * ⚠️ **And the way back is no longer `git checkout`** *(review of 2026-12-02,
 * finding 5)*: a start of a match is a **row of the database**, no file moves.
 * **And the one the repository ships cannot be erased at all** *(4.3.1)*: the
 * database refuses it, through a trigger. The one written by hand is erased
 * and does not come back. The sentence, for its part, only says what has gone.
 */
function erasedPosition(args: readonly string[], context: Context): Answer {
  const [name, ...rest] = args;
  if (name === undefined) {
    throw new Error(`${DELETE_POSITION} needs a name, as in ${DELETE_POSITION} checkmate-in-the-corner`);
  }
  if (rest.length > 0) throw new Error(`${DELETE_POSITION} takes nothing after a name`);
  checkedToErase(name, context.positions);
  checkedToEraseShipped(name, context.shippedPositions);
  return { erased: name, text: `erased the start of a match called ${name}` };
}

/**
 * **Only a name the store itself lists may be erased.**
 *
 * The same narrow gate `checkedToForget` was, before the 4.3 removed it with
 * the folders, and for the same reason: the words reaching `answer` come from a
 * POST body. Nothing is built from them — they
 * are matched against the names the store handed back, and nothing else.
 */
export function checkedToErase(name: string, listed: readonly string[]): void {
  if (!listed.includes(name)) {
    throw new Error(`there is no start of a match to delete called ${name}`);
  }
}

/**
 * **We do not erase a start of a match the game ships** *(recipe of
 * 2026-12-03)*.
 *
 * ⚠️ **It doubles a trigger of the database, and that is deliberate** — the
 * same fold as `checkedToWrite` for a shipped match. Without it, the database
 * did refuse the erasure, but the player read *« delete from match_start
 * failed: … »*: Postgres's sentence, not the one of their game.
 */
export function checkedToEraseShipped(name: string, shipped: readonly string[]): void {
  if (shipped.includes(name)) {
    throw new Error(`${name} is a start of a match shipped with the game: it can be started from, not erased`);
  }
}

/**
 * ⚠️ **`checkedToBeHere` left on 2026-12-01** *(4.3)*. Back then, up until
 * that day, it used to keep an agent working under `CARD_SIMULATION` from
 * erasing a start of a match that was **committed** in the repository: the
 * package's files served as a fallback when the detour had none. A start of a
 * match is now a **row of the database**, belonging to its own scope — there
 * is no fallback any more, so nothing left to protect that way.
 */


/**
 * ⚠️ **`checkedToForget` left on 2026-12-01** *(4.3, review finding 8)*. It
 * held a narrow door in front of `rmSync`: only a name the folder listed
 * itself could be erased, which closed path traversal. **There is no folder
 * any more** — erasing a match is a deletion of rows by equality on a column,
 * and no path is built from what one types. `checkedToErase`, just above,
 * stays: it holds the same rule on the starts of a match, for which the typed
 * name **is** the key.
 */

/**
 * **We do not play on a match the game ships** — the door, and both entry
 * points go through it before writing *(4.1.7, rewritten at 4.3.1)*.
 *
 * It refuses a line that **names** a shipped match and wants to write it:
 * playing a move on it, renaming it, erasing it. The name is typed in both its
 * shapes — `mate-in-nine` and the fingerprint the database stores —, and
 * `shippedAsTyped()` gives both of them.
 *
 * ⚠️ **It is not the only rampart, and that is deliberate.** The database
 * refuses the same thing, through two triggers: one on the moves, the other on
 * the row of the match, on UPDATE **and** on DELETE *(4.3.1)* — the two events
 * of Postgres, not verbs of the simulation. This one exists so that the player
 * reads **a sentence that speaks of their game** — *« nothing changes it —
 * watch it with --from mate-in-nine »* — instead of a Postgres error that
 * shows them a hexadecimal fingerprint.
 *
 * ⚠️ **And it no longer says "not played"** *(recipe of 2026-12-03)*. Three
 * gestures go through here — playing a move, renaming, erasing —, and
 * answering *« it can be replayed, not played »* to somebody who has just
 * typed `delete-game` answers beside the point: they did not ask to play. The
 * sentence now says what holds for all three.
 *
 * ⚠️ **What it does not forbid**, and that is deliberate: `show`, `where` and
 * `save-position` go through. The first two are readings; the third writes a
 * **start of a match**, not the match.
 *
 * ⚠️ **Called by the entry point, not by `answer()`.** `answer()` stays pure:
 * it does not know what the repository ships, it only says what ought to be
 * written. That is the doctrine of 4.1.3, and it does not move.
 *
 * *(Up until 4.3.1 it used to guard a committed folder, `replays/`, and
 * carried a second refusal for `keep-as`; the folder and the verb have been
 * removed.)*
 */
export function checkedToWrite(words: readonly string[], done: Answer, shipped: readonly string[]): void {
  const [id] = words;
  const writesTheMatch = done.match !== undefined || done.removed !== undefined;
  if (id !== undefined && writesTheMatch && shipped.includes(id)) {
    throw new Error(`${id} is a match shipped with the game: nothing changes it — watch it with ${FROM} ${id}`);
  }
}

/**
 * **The name of a match derived from a demonstration** — story 4.3.3, user's
 * decision of 2026-12-06: *« elle prend le nom suivi d'une marque (« le mat du
 * PRD (2) ») oui »*.
 *
 * A demonstration **always** carries a name *(decision B)*, so without this
 * mark every derivation made two rows of the same name — which `rename-game`
 * refuses elsewhere.
 *
 * ⚠️ **The number is the source's, increased by one**, and that is my reading
 * of "a mark", written in the story: a chain of derivations numbers itself,
 * and nothing needs the list of matches, which this function does not have.
 * **What that lets through**: deriving twice from the same match gives two
 * `(2)`.
 */
export function markedApart(name: string): string {
  const found = /^(.*) \((\d+)\)$/.exec(name);
  return found === null ? `${name} (2)` : `${found[1] as string} (${Number(found[2]) + 1})`;
}

/**
 * **We do not play on a demonstration match** (4.3.3).
 *
 * ⚠️ **The refusal is here AND in the database**, and that is deliberate: the
 * trigger is the rampart, this one is the sentence. Without it the player
 * would read a Postgres constraint violation with a hexadecimal fingerprint in
 * it.
 *
 * ⚠️ **And it only covers what writes ON IT.** With `at <n>`, the move goes
 * into a brand new match and the demonstration is not touched: that is even
 * the way to start again from a position one is showing.
 */
function playable(saved: SavedMatch): void {
  if (saved.demo !== true) return;
  throw new Error(
    `${saved.id} is a demonstration match: ${UNDEMO_GAME} it first, or play from a move with ${AT}`,
  );
}

/**
 * `<match> demo-game "<nom>"` — **it leaves your matches for the
 * demonstrations**, and it takes that name.
 *
 * ⚠️ **The name is compulsory** *(decision B of 2026-12-06)*: a list of
 * demonstrations showing nothing but uuids would be of no use. The database
 * demands it too, through a constraint — here it is the sentence one reads.
 */
function keptAsDemo(saved: SavedMatch, parts: readonly string[], upTo: number): Answer {
  if (upTo < saved.played.length) throw new Error(`${DEMO_GAME} takes no ${AT}: a match is marked whole`);
  const name = parts.join(' ').trim();
  if (name.length === 0) {
    throw new Error(`${DEMO_GAME} needs a name, as in ${DEMO_GAME} "the mate of the PRD"`);
  }
  return { match: { ...saved, demo: true, name }, text: `${saved.id} is a demonstration match now — ${name}` };
}

/**
 * `<match> undemo-game` — **it becomes a match one plays again**, under the
 * same name.
 *
 * ⚠️ **On a match that is not a demonstration, it goes through all the same**:
 * what the line asks for is a state, not a change, and that state is already
 * the right one. Refusing would teach nobody anything — and the page's button
 * only exists on a demonstration.
 */
function playableAgain(saved: SavedMatch, upTo: number): Answer {
  if (upTo < saved.played.length) throw new Error(`${UNDEMO_GAME} takes no ${AT}: a match is unmarked whole`);
  return { match: { ...saved, demo: false }, text: `${saved.id} is played on again` };
}

/**
 * `<match> rename "<name>"` — a free name, and the id does not move.
 *
 * The name is the rest of the line joined back together. Both quoting paths
 * already hand one word — the shell does it for the terminal, `wordsOf()` of
 * `apps/web/lib/simulation-line.ts` does it for the page — so joining only rescues
 * whoever types without quotes, instead of answering something absurd.
 */
function renamed(saved: SavedMatch, parts: readonly string[], upTo: number): Answer {
  if (upTo < saved.played.length) throw new Error(`${RENAME_GAME} takes no ${AT}: a name is the match's own`);
  const name = parts.join(' ').trim();
  if (name.length === 0) throw new Error(`${RENAME_GAME} needs a name, as in ${RENAME_GAME} "the mate of the PRD"`);
  return { match: { ...saved, name }, text: `renamed ${saved.id} — ${name}` };
}

/**
 * **We do not give a match the name of another** — story 4.3.4, settled by the
 * user on 2026-12-05.
 *
 * ⛔ **Why, and why I had recommended the opposite.** I had said to let it be:
 * once the identifier is shown beside the name, two `test` rows can be told
 * apart. The user answered *« on va se retrouver avec 36 parties du meme nom
 * donc »*, and he is right — **the identifier serves to check that one is
 * holding the right match, not to find which one**. Thirty-six rows of the
 * same name are unreadable whatever is written beside them.
 *
 * ⚠️ **It is the verb that refuses, not the database.** The index of `match`
 * on `(scope, name)` is not unique and does not become so: the player must
 * read a sentence that speaks of their game, not a constraint violation. Same
 * reasoning as `checkedToWrite` for a shipped match *(4.3.1)*.
 *
 * ⚠️ **And only on `rename-game`.** A match keeps its name on every move
 * played: looking at `done.match.name` without looking at the verb would
 * refuse to **play** on a match whose name another already carries.
 *
 * ⚠️ **Renaming oneself to one's own name goes through**: that is not a
 * conflict, it is a line that changes nothing.
 */
export function checkedToRename(words: readonly string[], done: Answer, taken: readonly MatchListed[]): void {
  if (words[1] !== RENAME_GAME) return;
  refusedIfTaken(done, taken);
}

/**
 * **And we do not mark two demonstrations of the same name** — story 4.3.3,
 * settled by the user on 2026-12-06: *« Ça ne doit pas être possible… »*.
 *
 * ⚠️ **A door of its own, and not one more condition inside
 * `checkedToRename`**: both verbs lay down a name, but they do not lay it down
 * for the same reason, and a door that read two verbs would read half as well.
 * The body, for its part, is shared — it is the same question.
 */
export function checkedToKeepAsDemo(words: readonly string[], done: Answer, taken: readonly MatchListed[]): void {
  if (words[1] !== DEMO_GAME) return;
  refusedIfTaken(done, taken);
}

/** Is the name the line has just laid down already carried by ANOTHER match? */
function refusedIfTaken(done: Answer, taken: readonly MatchListed[]): void {
  const name = done.match?.name;
  if (name === undefined) return;
  if (taken.some((one) => one.name === name && one.id !== done.match?.id)) {
    throw new Error(`there is already a match called ${name}: pick another name`);
  }
}

/**
 * **What the name of a start of a match may hold.** It is **the key of its
 * row** AND an argument one types back after `start-game-from`, so it holds nothing
 * a shell would eat and nothing a `uuid` holds.
 *
 * ⚠️ **It is what keeps a start's name from ever being a match's id**: a
 * version-7 `uuid` holds `-` and hex digits only — which this accepts — but
 * one is 36 characters of clock, and nobody types that after `save-position`. The
 * two live in two tables anyway, each with its own key *(4.3)*.
 *
 * *(It also sized the name of a committed folder until 4.3.1, when `keep-as`
 * and `replays/` were removed.)*
 */
const A_TYPED_NAME = /^[a-z0-9][a-z0-9-]*$/;

/**
 * `<match> [at <n>] save-position <name>` — **that position, kept as a start.**
 *
 * The exact inverse of `start-game-from <name>`: one reads the start of a match
 * the base holds, the other writes one.
 *
 * **`at <n>` is taken**, and it costs nothing: `movesKept` has already read it,
 * and `matchOf(saved, rules, upTo)` already rebuilds the board at that move —
 * it is the very board `at <n> show board` prints. Refusing it would be an
 * arbitrary hole in a verb that is a **reading**. And it is safe where `at` is
 * not for an action: no match is written, so no derivation and no litter.
 */
function savedAs(saved: SavedMatch, parts: readonly string[], context: Context, upTo: number): Answer {
  const [name, ...more] = parts;
  if (name === undefined || name.length === 0) {
    throw new Error(`${SAVE_POSITION} needs a name, as in ${SAVE_POSITION} a-start-of-mine`);
  }
  if (more.length > 0) throw new Error(`${SAVE_POSITION} takes one name`);
  if (!A_TYPED_NAME.test(name)) {
    // ⚠️ **The glossary's word, here too** *(review of 2026-12-02, finding
    // 4)*: the two other sentences of `save-as` have said "start of a match"
    // since the day before, this one still said "position". One concept, one
    // word.
    throw new Error(`the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine`);
  }
  // **Taken is refused, never overwritten.** ⚠️ **And no longer because a
  // file is committed** *(review of 2026-12-02, finding 4)*: `save-as` no
  // longer writes any file, it is `starts.keep()` that writes a row of the
  // database. The reason has become simpler, and it is enough: silently
  // overwriting somebody else's start of a match is a loss, and typing another
  // name costs nothing. What the repository ships, for its part, can be
  // neither overwritten nor erased: the database refuses it *(4.3.1)*.
  //
  // ⚠️ **No auto-numbering, unlike `freeName`.** That one turns a taken match
  // id into `<id>-2`, because the CLOCK chose that name. A position name is
  // TYPED: handing back `a-start-of-mine-2` would give a name nobody asked for
  // and would hide the collision.
  if (context.positions.includes(name)) {
    // ⚠️ **No file name any more, and the glossary's word** *(review of
    // 2026-12-01, findings 9 and 12)*: a start of a match is a row of the
    // database, and "position" is no longer the word — it is **start of a
    // match**.
    throw new Error(`there is already a start of a match called ${name}: pick another name`);
  }

  const match = matchOf(saved, cardsOfMatch(saved, context.store), upTo);
  // A deck is an ordered list and a hand is its first cards, so what a camp
  // OWNS is hand then deck — which is what `start-game-from` deals back out. There
  // is no `hand` key to write it into, and there must not be one.
  const owned = (side: Side): readonly CardId[] => [...match.sides[side].hand, ...match.sides[side].deck];
  const decks: Readonly<Record<Side, readonly CardId[]>> = { [LOWER]: owned(LOWER), [UPPER]: owned(UPPER) };
  const empty = SIDES.every((side) => decks[side].length === 0);
  const written: SavedPosition = {
    position: renderPosition(match.board),
    opening: match.toPlay,
    ...(empty ? {} : { decks }),
    seed: saved.seed,
  };
  const pieces = match.board.units().length;
  return {
    wrote: { name, written },
    text: [
      // ⚠️ **No file name any more** *(4.3)*: a start of a match lives in the
      // database, and printing a path would send people digging through an
      // empty folder.
      `saved the start of a match called ${name} — ${pieces} pieces, ${match.toPlay} opens, seed ${saved.seed}`,
      `start again with: ${START_GAME_FROM} ${name}`,
      'crystals and the turn are not kept: a situation is a start',
    ].join('\n'),
  };
}


/** The fresh match both of them make: the position, who opens, and the decks. */
function begun(written: SavedPosition, context: Context, from?: string): Answer {
  const inPlay = cardsInPlay(context.inPlay, context.store);
  try {
    const seed = written.seed ?? context.seed;
    // **A fresh match carries no card**, and that is the point: at `start-game`
    // nobody knows yet which ones it will use. `withDeck` writes them down.
    // ⚠️ **The ONLY read of the starting rules, and it is here** (4.2).
    // `context.rules` comes from `packages/rules/default.json`. It is copied
    // onto the match, once, at its birth — after that nothing looks at it any
    // more, and that is what makes a replay insensitive to a number that
    // changes in that file.
    let saved = freshMatch(context.now, written.position, written.opening ?? OPENING_SIDE, [], seed, context.rules);
    for (const side of SIDES) {
      const deck = written.decks?.[side];
      if (deck !== undefined) saved = withDeck(saved, side, deck, context.store, inPlay);
    }
    // **Even with no deck at all**, the pieces already on the board name cards.
    saved = pinned(saved, context.store);
    const cards = cardsOfMatch(saved, context.store);
    const heading = from === undefined ? `${SAVED} ${saved.id}` : `${SAVED} ${saved.id} — from ${from}`;
    return { match: saved, text: [heading, '', drawMatch(matchOf(saved, cards), cards)].join('\n') };
  } catch (wrong) {
    // **Name the file.** "lower has no hero on this board" comes from the
    // engine and said nothing about which of twenty written positions it came
    // from (minor 12, review 3.8.2). A line typed on the command line needs no
    // such help: it is on the screen.
    if (from === undefined) throw wrong;
    throw new Error(`${from}: ${reportOf(wrong)}`);
  }
}

/**
 * **`show board` or `show deck <camp>`, and nothing else.**
 *
 * `show` on its own did not say WHAT to show, which was fair as long as there
 * was one thing to see; since `deck` there are two (3.8.2).
 */
function shown(saved: SavedMatch, cards: readonly Card[], upTo: number, rest: readonly string[]): string {
  const [what, whose, ...tooMany] = rest;
  if (what === BOARD) {
    // **With a camp, it is drawn as that camp sees it** (3.14) — which is how
    // one checks by hand that a hidden object really is hidden. Without one,
    // the whole truth: the simulation is one person playing both camps.
    if (tooMany.length > 0) throw new Error(`${SHOW} ${BOARD} takes nothing after the camp`);
    return drawMatch(matchOf(saved, cards, upTo), cards, whose === undefined ? undefined : sideOf(whose));
  }
  if (what === DECK) {
    if (whose === undefined) throw new Error(`${SHOW} ${DECK} needs a camp, as in ${SHOW} ${DECK} lower`);
    // `show board lower` was refused and `show deck lower nonsense` ignored:
    // two halves of one verb, two degrees of rigour (minor 21, review 3.8.2).
    if (tooMany.length > 0) throw new Error(`${SHOW} ${DECK} takes nothing after the camp`);
    return cardsOf(matchOf(saved, cards, upTo), sideOf(whose), saved.cards);
  }
  throw new Error(`${SHOW} knows ${BOARD} and ${DECK}: say which, as in ${SHOW} ${BOARD}`);
}

/**
 * **Where the replay's bookmark is kept: one file, at the root of the
 * simulation.**
 *
 *     packages/simulation/replay.json    the cursor, ONE for the whole
 *                                        simulation (4.1.7)
 *
 * ⚠️ **It is the only file the simulation writes** *(4.3.1)*. A match and its
 * moves are rows of `match` and `match_move` *(4.3)*; what the repository ships
 * is written in the seed migration. There is no folder left.
 *
 * ⚠️ **The cursor left the match's folder at 4.1.7**, and it carries the id
 * now. It had to: back then a match the repository shipped lived in a
 * **committed** folder, so writing a bookmark beside its log made
 * `git status` go dirty on a `replay --from`. *(That folder is gone since
 * 4.3.1 — what the repository ships is a row of the database —, and the one
 * bookmark at the root stays: it is the simpler shape.)*
 *
 * **And it is a simplification, not a workaround.** There has only ever been
 * **one** replay at a time — that is what the old `keepCursor` built by hand,
 * erasing every other cursor each time it wrote one. One file makes it
 * structural: there is no second cursor to be possible, so there is nothing
 * left to erase.
 */
// ⚠️ **`LOG = 'match.json'` used to be here and was removed on 2026-12-02**
// *(4.3.1, review pass 3, finding 25)*. It used to be the file name of a
// match, and its last reader left in that very batch: a match has been a row
// of the database since 4.3.
export const CURSOR = 'replay.json';

/**
 * **Which match is being replayed, and where it stands** — read from the one
 * cursor file, and **nothing is trusted in it** (4.1.7).
 *
 * It used to choose among several, one per match folder, with a tiebreak on
 * the newest. One file leaves nothing to choose: either it says a match and a
 * move, or there is no replay in progress. A file that says neither is not an
 * error — a bookmark is a bookmark, and `atOf` already says that losing one
 * costs nobody anything.
 *
 * ⚠️ **`atOf` is asked first, and it is the one that parses**: reaching the
 * second line means the text IS json, so nothing here can throw.
 */
export function openCursor(text: string | undefined): Cursor | undefined {
  const at = atOf(text);
  if (at === undefined) return undefined;
  const { id } = JSON.parse(text as string) as { id?: unknown };
  return typeof id === 'string' && id.length > 0 ? { id, at } : undefined;
}

/**
 * ⚠️ **`freeName` and `SAME_MILLISECOND` left on 2026-12-01** *(4.3, review
 * finding 8)*. They cleared a dated name already taken on the same
 * millisecond, by suffixing it `-2`. A brand new match carries a version-7
 * `uuid`: two matches born on the same millisecond are told apart by the
 * eighty bits of randomness that follow, and there is nothing left to clear.
 */


/** That match's log, read through the entry point, and said plainly if it is not one. */
function logIn(id: string, read: (id: string) => string): SavedMatch {
  // ⚠️ **No file path any more** *(4.3, review finding 4)*: a match is a row
  // of the database, and naming the `matches/<id>/match.json` that used to be
  // there, back then, would send people digging through a folder that no
  // longer exists.
  const where = `the match called ${id}`;
  let held: unknown;
  try {
    held = JSON.parse(read(id));
  } catch {
    throw new Error(`${where} is not readable: delete it, or begin a new match with ${START_GAME}`);
  }
  // **The folder's name is the match**, whatever the log says inside (review
  // 3.8.4, M2). A log copied under another name kept its old `id`, and the move
  // typed on the copy was written into the ORIGINAL — the very defect 3.8.4
  // closes, by another door. The move goes where the person said.
  return { ...checkedLog(where, held), id };
}

/**
 * **That log, field by field.**
 *
 * `JSON.parse(…) as SavedMatch` is a type **cast**, not a check: a perfectly
 * well-formed `{}` went straight through it and the command printed raw
 * JavaScript three lines later — `Cannot read properties of undefined`. Found
 * by the review of 3.8.1, still there at the review of 3.8.2, closed here.
 */
export function checkedLog(where: string, held: unknown): SavedMatch {
  const no = (what: string): never => {
    throw new Error(`${where} is not a match: ${what}. Delete it, or begin a new one with ${START_GAME}`);
  };
  if (typeof held !== 'object' || held === null || Array.isArray(held)) no('it is not an object');
  const log = held as Record<string, unknown>;
  if (typeof log.position !== 'string' || log.position.length === 0) no('it has no position');
  if (typeof log.opening !== 'string' || !SIDES.includes(log.opening as Side)) no('it names no opening camp');
  if (!listOfStrings((log.decks as Record<string, unknown> | undefined)?.lower) ||
      !listOfStrings((log.decks as Record<string, unknown> | undefined)?.upper)) {
    no('its decks are not one list of card names per camp');
  }
  if (log.name !== undefined && typeof log.name !== 'string') no('its name is not a line of text');
  if (!Array.isArray(log.cards)) no('it carries no cards');
  // ⚠️ **Demanded, never guessed** (4.2). Taking them from `default.json`
  // when they are missing is exactly the defect this story closes: the match
  // would replay with today's numbers, without anything saying so.
  if (typeof log.rules !== 'object' || log.rules === null || Array.isArray(log.rules)) no('it carries no rules');
  if (!Array.isArray(log.played) || !log.played.every(isTyped)) no('its played lines are not lines');
  return log as unknown as SavedMatch;
}

const listOfStrings = (held: unknown): boolean => Array.isArray(held) && held.every((one) => typeof one === 'string');

const isTyped = (held: unknown): boolean =>
  typeof held === 'object' &&
  held !== null &&
  SIDES.includes((held as Typed).by) &&
  typeof (held as Typed).action === 'string';

/**
 * The move a cursor file names, or nothing at all — an unreadable one is
 * nothing, because a cursor is a bookmark and losing it costs nobody anything.
 */
export function atOf(text: string | undefined): number | undefined {
  if (text === undefined) return undefined;
  try {
    const read = JSON.parse(text) as { at?: unknown };
    return Number.isInteger(read.at) && (read.at as number) >= 0 ? (read.at as number) : undefined;
  } catch {
    return undefined;
  }
}

// ------------------------------------------------------------------ replaying

/** What one line of `npm run replay` produces: a cursor to write, and what to print. */
export type Replayed = {
  /** Absent when the line moved nothing — `show` moves nothing. */
  readonly cursor?: Cursor;
  /**
   * **What each camp held at the move the replay stopped on** — story 4.1.5,
   * and it really is **at the move**, not at the end: we watch the match
   * unfold, so the hand is the one of that moment.
   *
   * ⚠️ **Always there** *(4.3.1)*. It used to be optional, and its "and what
   * if there is none?" was only reachable through the `full` verb, which
   * answered without a replay being open. Every replay line is now read off an
   * open replay, so there is always a hand to show.
   */
  readonly held: HeldInMatch;
  readonly text: string;
};

/**
 * ⚠️ **A replay plays nothing, so it carries no move.** A `lines` key had been
 * put here too, out of symmetry with `Answer`: nobody ever filled it in, and
 * it was dead code declared on a type — review of 2026-11-30, finding 7.
 */

/** What `npm run replay` knows: the rules, where it stands, and how to read a log. */
export type Replaying = {
  readonly rules: Rules;
  /** Where to look when a match is not there — see `Context.keptIn` (4.2.2). */
  readonly keptIn?: string | undefined;
  /** Absent before the first `--from`. */
  readonly cursor?: Cursor | undefined;
  /** Hands back the text of that match's file, or throws if there is none. */
  readonly read: (id: string) => string;
  /** Where the cards come from — a replay asks it for the versions the match wrote down (4.1.4). */
  readonly store: CardStore;
};


/**
 * **Where a replay stands**: which match, how far in, and how far it can go.
 *
 * The printed header says it too — `< 3/5 undone: …` — but a screen cannot
 * read an interface out of a sentence (4.1.3). This is the same three numbers,
 * as numbers.
 */
export type Standing = {
  readonly id: string;
  readonly at: number;
  readonly played: number;
};

/**
 * That cursor, held against that log — **the clamp lives here and nowhere
 * else**, so the page and the command can never disagree about « move 3 of 5 ».
 */
export const standingIn = (cursor: Cursor, saved: SavedMatch): Standing => ({
  id: cursor.id,
  at: Math.min(cursor.at, saved.played.length),
  played: saved.played.length,
});

/**
 * Where the replay stands, or **nothing at all** when none is open.
 *
 * A cursor pointing at a match that is gone is not a replay in progress — which
 * is what makes deleting the replayed match leave no stale state behind.
 */
export function standingOf(context: Replaying): Standing | undefined {
  const open = replayOpen(context);
  return open === undefined ? undefined : standingIn(open.cursor, open.saved);
}

/**
 * **The open replay: its cursor and the match it shows — or nothing at all.**
 *
 * ⚠️ **One question, two readers** (4.1.7). `standingOf` — what the page shows
 * — and `replayAnswer` — what the command answers — both ask it. They did not
 * ask it alike: the page said "no replay" when the shown match was no longer
 * there, while the command went to read it and answered *« there is no match
 * called … »*. Two answers for one and the same disk, and that is exactly the
 * divergence this package exists to avoid.
 *
 * **A bookmark on a match that is no longer there is not a replay in
 * progress** — and nothing becomes unreachable for all that: `--from` opens
 * one again, and `delete-game` erases even an unreadable log since 4.1.3.
 */
function replayOpen(context: Replaying): { cursor: Cursor; saved: SavedMatch } | undefined {
  const { cursor } = context;
  if (cursor === undefined) return undefined;
  try {
    return { cursor, saved: logOf(cursor.id, context.read, context.keptIn) };
  } catch {
    return undefined;
  }
}

/**
 * A match as a list shows it: its id, how far it was played, its free name,
 * and when it was born.
 *
 * ⚠️ **`born` arrived at 4.3.4**: without it, two matches at zero moves are
 * indistinguishable in the list, and the user believed a rename was making a
 * duplicate. It is the `created_at` column of the database, read as is — **not**
 * the hour decoded from the identifier, which would say the same thing in a way
 * nobody can check.
 */
export type MatchListed = {
  readonly id: string;
  readonly played: number;
  readonly name?: string;
  readonly born?: string;
  /**
   * **This is a demonstration match** (4.3.3). The page needs it on the row
   * itself: demonstrations and matches shipped with the game are in the same
   * card — we only watch them — but a demonstration carries four more buttons,
   * and a shipped match none.
   */
  readonly demo?: boolean;
};

/**
 * That log as the list shows it, **trusting nothing in it**.
 *
 * A broken file still gets a row — it is on opening it that you want the
 * engine's sentence, not on drawing the list. Three callers read it: the list
 * itself, the count `delete-game` prints, and the page.
 */
export function listedMatch(id: string, text: string | undefined): MatchListed {
  try {
    const held = JSON.parse(text as string) as {
      played?: unknown;
      name?: unknown;
      born?: unknown;
      demo?: unknown;
    };
    const played = Array.isArray(held.played) ? held.played.length : 0;
    const born = typeof held.born === 'string' && held.born.length > 0 ? { born: held.born } : {};
    const demo = held.demo === true ? { demo: true as const } : {};
    return typeof held.name === 'string' && held.name.length > 0
      ? { id, played, name: held.name, ...born, ...demo }
      : { id, played, ...born, ...demo };
  } catch {
    return { id, played: 0 };
  }
}

/**
 * **What a starting situation says of itself** — counted from the file, never
 * read out of a field.
 *
 * The user asked for exactly this rather than a `description` key, *« justement
 * parce qu'elle ne peut pas mentir »* (2026-10-25).
 */
export type PositionFacts = {
  readonly position: string;
  readonly opening: Side;
  readonly pieces: Readonly<Record<Side, number>>;
  readonly terrain: number;
  readonly items: number;
  readonly decks: Readonly<Record<Side, number>>;
  readonly seed?: number;
};

/** A situation as the page shows it — **and it never throws**. */
export type PositionSeen = {
  readonly name: string;
  readonly facts?: PositionFacts;
  /** The sentence `start-game-from` would print, when the file cannot be read. */
  readonly wrong?: string;
};

/**
 * That file, counted — or the very sentence the command would have printed.
 *
 * The page draws a list of these at every load: one unreadable file must not
 * take the page down with it, so the failure is a **value**, not a throw.
 */
export function seenPosition(name: string, text: string): PositionSeen {
  try {
    const written = positionIn(name, text);
    const board = parsePosition(written.position);
    const units = board.units();
    const count = (side: Side): number => units.filter((unit) => unit.side === side).length;
    const held = (side: Side): number => written.decks?.[side]?.length ?? 0;
    return {
      name,
      facts: {
        position: written.position,
        opening: written.opening ?? OPENING_SIDE,
        pieces: { [LOWER]: count(LOWER), [UPPER]: count(UPPER) },
        terrain: board.terrain().length,
        items: board.items().length,
        decks: { [LOWER]: held(LOWER), [UPPER]: held(UPPER) },
        ...(written.seed === undefined ? {} : { seed: written.seed }),
      },
    };
  } catch (error) {
    return { name, wrong: reportOf(error) };
  }
}


/** How many moves, in words — written here once, said in five places. */
const howMany = (count: number): string => (count === 1 ? '1 move' : `${count} moves`);

/**
 * **One line of `npm run replay`, answered.**
 *
 * The log is **never touched**. What moves is the cursor, and the match is
 * rebuilt from its start up to it — which is what `matchOf` already does. So
 * going back costs exactly as much as going forward, and there is no undo to
 * write.
 */
export function replayAnswer(args: readonly string[], context: Replaying): Replayed {
  const [verb, ...rest] = args;
  if (verb === undefined) {
    throw new Error(`a verb is needed: ${orLastWithComma(REPLAY_WORDS)}`);
  }

  // **`--from` opens the replay**: it is the only verb that names the match,
  // and the only one that answers without a replay already being open.
  if (verb === FROM) {
    const { done, saved } = replayFrom(rest, context);
    return { ...done, held: heldOf(saved, context, 0) };
  }

  const open = replayOpen(context);
  if (open === undefined) throw new Error(`no replay in progress: begin one with ${FROM} <match>`);

  const done = onOpenReplay(open, verb, rest, context);
  // ⚠️ **The cursor the line has just laid down, otherwise the one that was
  // there**: `show` moves nothing and yet must answer for the place where one
  // stands. **And the replay is necessarily open here** — `replayOpen` said so
  // two lines above —, which is the whole point of having asked once only
  // *(4.3.1: the previous version asked again, and its "and what if there is
  // none?" was only reachable through the `full` verb)*.
  const at = standingIn(done.cursor ?? open.cursor, open.saved).at;
  return { ...done, held: heldOf(open.saved, context, at) };
}

/**
 * **What a replay verb answers, before the hand is added to it**: the cursor
 * if it lays one down, and the text. The hand is laid down in a single place,
 * by `replayAnswer`, so that no verb can forget it.
 */
type ReplayedStep = Omit<Replayed, 'held'>;

/** `--from <partie>`: the match one opens, and the replay set at its move 0. */
function replayFrom(
  rest: readonly string[],
  context: Replaying,
): { done: ReplayedStep; saved: SavedMatch } {
  const [id] = rest;
  if (id === undefined) throw new Error(`${FROM} needs the name of a match, as in ${FROM} 01a2366b-cd3b-76b5-b5c7-00ab5058bdf5`);
  const saved = logOf(id, context.read, context.keptIn);
  const cards = cardsOfMatch(saved, context.store);
  return {
    saved,
    done: {
      cursor: { id, at: 0 },
      text: [`replaying ${id} — ${howMany(saved.played.length)}`, '', drawMatch(matchOf(saved, cards, 0), cards)].join(
        '\n',
      ),
    },
  };
}

/** All the other verbs: they are read off the already open replay. */
function onOpenReplay(
  open: { cursor: Cursor; saved: SavedMatch },
  verb: string,
  rest: readonly string[],
  context: Replaying,
): ReplayedStep {
  const { cursor, saved } = open;
  const here = Math.min(cursor.at, saved.played.length);
  const cards = cardsOfMatch(saved, context.store);
  const board = (upTo: number) => drawMatch(matchOf(saved, cards, upTo), cards);

  switch (verb) {
    case SHOW:
      return { text: shown(saved, cards, here, rest) };

    case NEXT: {
      if (here >= saved.played.length) {
        return { text: ['this is the end of the match — nothing more was played', '', board(here)].join('\n') };
      }
      const done = whatLineDid(saved, cards, here);
      return { cursor: { ...cursor, at: here + 1 }, text: [done.text, '', drawMatch(done.match, cards)].join('\n') };
    }

    case BACK: {
      if (here === 0) {
        return { text: ['this is the start of the match — nothing to undo', '', board(0)].join('\n') };
      }
      const undone = saved.played[here - 1] as Typed;
      const heading = `< ${here}/${saved.played.length}   undone: ${undone.by} ${undone.action}`;
      return { cursor: { ...cursor, at: here - 1 }, text: [heading, '', board(here - 1)].join('\n') };
    }

    case END: {
      const last = saved.played.length;
      const many = howMany(last);
      return { cursor: { ...cursor, at: last }, text: [`at the end — ${many} played`, '', board(last)].join('\n') };
    }

    default:
      throw new Error(`no such verb: ${verb} (expected ${orLastWithComma(REPLAY_BARE_WORDS)})`);
  }
}

/**
 * **That match's file, read — or the sentence that says there is none.**
 *
 * Split out of `logOf` at 4.1.3, and it buys a real thing: `delete-game` can run
 * between « does it exist » and « is it a well-formed match », so **a corrupt
 * match becomes erasable**. Until then the message said *« is not readable:
 * delete it »* and no verb could.
 */
function textOf(id: string, read: (id: string) => string, keptIn?: string): string {
  try {
    return read(id);
  } catch {
    // ⚠️ **No more fallback that names a folder** *(4.3, review finding 8)*:
    // it existed only for the tests that do not set `keptIn`, and it sent
    // people digging through `matches/`, which n'existe plus. Without that
    // sentence, the refusal says what it knows: there is no match by that
    // name.
    throw new Error(`there is no match called ${id}${keptIn === undefined ? '' : `: look in ${keptIn}`}`);
  }
}

/** That match's log, read through the entry point — and said plainly if there is none. Both commands ask it. */
function logOf(id: string, read: (id: string) => string, keptIn?: string): SavedMatch {
  // Read once, not twice: `logIn` used to read it again (minor 10, review 3.8.2).
  const text = textOf(id, read, keptIn);
  return logIn(id, () => text);
}
