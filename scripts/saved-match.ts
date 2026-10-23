/**
 * **A saved match** — what `npm run match` computes, so that `match.ts` only
 * reads its arguments, prints, and sets the exit code.
 *
 * ## A saved match is its history, never a frozen one
 *
 * The file under `matches/<id>/` holds **what was decided**, never the match itself:
 * the position, the camp that opened, each camp's deck, the **full definitions**
 * of the cards it was played with, and the **lines typed so far**. The match is
 * replayed from all that on every call.
 *
 * Two things fall out of it, and both were asked for:
 *
 *   - a match **replays months later**, even once a card has been dropped from
 *     `simulation/cards.json` or its price has moved, because the file carries
 *     its own cards. It is exactly what ADR-02 says of the engine: it is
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
  type Outcome,
  type Phase,
  type SideState,
  type Rules,
  OPENING_SIDE,
  SIDES,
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
  renderBoard,
  renderEvents,
  renderOutcome,
  renderPosition,
  squareName,
  squaresFor,
} from '@card/engine';
import { ACTION_SEPARATOR, actionOf, paid, sideOf, squareNamed } from './actions';
import { reportOf } from './board-views';

/** One line as it was typed: which camp, and the action. */
export type Typed = {
  readonly by: Side;
  readonly action: string;
};

/** A saved match, as its file holds it. */
export type SavedMatch = {
  readonly id: string;
  readonly position: string;
  readonly opening: Side;
  readonly decks: Readonly<Record<Side, readonly CardId[]>>;
  readonly cards: readonly Card[];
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

/** What `simulation/cards.json` holds: the ids in play, and nothing else. */
export type InPlay = { readonly cards: readonly CardId[] };

/** Where the positions written down once and reused live — committed, unlike `matches/`. */
export const POSITIONS = 'simulation/positions';

/**
 * **A starting situation, written down once.**
 *
 * `simulation/positions/<name>.json` holds one: the board, the camp that opens,
 * and each camp's deck. Only the position is required.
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
  const where = `${POSITIONS}/${name}.json`;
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

const WHERE = 'where';
const NOTHING_THERE = '.';
const AN_OBJECT = '×';
const SOME_GROUND = '#';

/**
 * The cards a simulation is played with: the ids of `simulation/cards.json`,
 * looked up in the kits of `packages/cards/`.
 *
 * An id no kit carries **stops everything, naming it** — that catches a typo
 * and a card dropped from a kit, which would otherwise show up much later as a
 * card the engine simply refuses.
 */
export function cardsInPlay(listed: unknown, kits: readonly Card[]): readonly Card[] {
  if (typeof listed !== 'object' || listed === null || !Array.isArray((listed as InPlay).cards)) {
    throw new Error('simulation/cards.json must hold { "cards": [ "archer", … ] }');
  }
  const wanted = (listed as InPlay).cards;
  const missing = wanted.filter((id) => cardCalled(id, kits) === undefined);
  if (missing.length > 0) {
    throw new Error(`simulation/cards.json names cards no kit holds: ${missing.join(', ')}`);
  }
  return wanted.map((id) => cardCalled(id, kits) as Card);
}

/** A match nobody has played on yet. */
export function freshMatch(
  id: string,
  position: string,
  opening: Side,
  cards: readonly Card[],
  seed: number,
): SavedMatch {
  parsePosition(position); // said here, where the sentence is still about the position
  return {
    id,
    position,
    opening,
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
export function withDeck(saved: SavedMatch, side: Side, ids: readonly CardId[]): SavedMatch {
  if (saved.played.length > 0) {
    throw new Error('the match has begun: a deck is only given before the first move');
  }
  const missing = ids.filter((id) => cardCalled(id, saved.cards) === undefined);
  if (missing.length > 0) {
    throw new Error(`not in this simulation: ${missing.join(', ')}`);
  }
  return { ...saved, decks: { ...saved.decks, [side]: ids } };
}

/**
 * The match a saved file describes: the position, each camp dealt **the first
 * `handSize` cards of its deck** — as a real installation deals them — and then
 * every line replayed in order.
 *
 * A line the engine refused stays in the file and is refused again: the history
 * is what was typed, not what worked.
 */
export function matchOf(saved: SavedMatch, rules: Rules, upTo = saved.played.length): Match {
  const dealt = (side: Side): SideStart => {
    const deck = saved.decks[side];
    return { hand: deck.slice(0, rules.handSize), deck: deck.slice(rules.handSize) };
  };
  const start: Readonly<Record<Side, SideStart>> = { lower: dealt('lower'), upper: dealt('upper') };

  // The seed the file holds, so every reading of this log draws the same squares
  // (3.10). A file written before the seed existed has none, and then the match
  // plays the unseeded sequence — the same one, every time, which is still a
  // match that replays.
  let match = newMatch(parsePosition(saved.position), rules, start, saved.opening, saved.cards, drawsFrom(saved.seed)).match;
  for (const line of saved.played.slice(0, upTo)) {
    match = play(match, readAction(line, match, saved.cards)).match;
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
  rules: Rules,
  at: number,
): { text: string; said: string; line: Typed; match: Match; events: readonly Event[] } {
  const line = saved.played[at];
  if (line === undefined) throw new Error(`this match has no move ${at + 1}: it holds ${saved.played.length}`);
  const before = matchOf(saved, rules, at);
  const played = play(before, readAction(line, before, saved.cards));
  const heading = `> ${at + 1}/${saved.played.length}   ${line.by} ${line.action}`;
  const said = renderEvents(played.events);
  // The halves come back next to the whole, so `full` writes the same words
  // without formatting them a second time — two formattings would drift.
  return { text: `${heading}\n${said}`, said, line, match: played.match, events: played.events };
}

/**
 * **A camp's cards, named.** The drawing says `deck 3`, which is a count and not
 * an answer when one wants to know what is in there (3.8.2).
 *
 * The hand is in the order the cards arrived, the deck in the order they will be
 * drawn — and nothing is ever shuffled, so that second order is a promise.
 */
export function cardsOf(match: Match, side: Side): string {
  const some = (cards: readonly string[]) => (cards.length === 0 ? 'none' : cards.join(', '));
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
export function playOn(saved: SavedMatch, by: Side, written: string, rules: Rules): Answer & { match: SavedMatch } {
  const lines = written.split(ACTION_SEPARATOR).map((one) => ({ by, action: one }));
  let match = matchOf(saved, rules);
  const said: string[] = [];

  for (const line of lines) {
    const played = play(match, readAction(line, match, saved.cards));
    said.push(renderEvents(played.events));
    match = played.match;
  }

  const after: SavedMatch = { ...saved, played: [...saved.played, ...lines] };
  return { match: after, text: [...said, '', drawMatch(match, saved.cards)].join('\n') };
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
 * Left out, the whole truth is drawn — which is what the table of play wants,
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
  if (ground.protects === true) words.push('nobody is struck here, and nobody strikes from here');
  if (ground.moveCost !== BARE_MOVE_COST) words.push(`costs ${ground.moveCost} to leave`);
  if (ground.rangeBonus !== undefined) words.push(`gives ${ground.rangeBonus} of range`);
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
      const hand = camp.hand.length === 0 ? 'none' : camp.hand.join(', ');
      return `${side.padEnd(6)} crystals ${crystals} · hand ${hand} · deck ${camp.deck.length}`;
    }),
    // The drawing above shows the board IN FORCE — what applies, modifiers and
    // auras folded in. This line is the board as the cards PRINT it, which is
    // what `start` takes back: two different things, so two labels (3.8.1).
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
  /** Every card of `packages/cards/`, to look the ids of the list up in. */
  readonly kits: readonly Card[];
  /** What `simulation/cards.json` holds. */
  readonly inPlay: unknown;
  /**
   * Hands back the text of `simulation/positions/<name>.json`, or throws if
   * there is no such file — the same shape as the reader `npm run replay` is
   * given, because in both cases the line being answered picks the file and the
   * entry point must stay free of that choice.
   */
  readonly readPosition: (name: string) => string;
  /** The match the lines fall on — none before the first `start`. */
  readonly open?: SavedMatch | undefined;
  /** What a new match is named after. The entry hands it the clock. */
  readonly now: string;
  /**
   * **The seed a new match is given** (3.10) — the entry hands it one from a
   * source nothing here has to know about, exactly as it hands the clock. A
   * position written down with its own seed uses that one instead.
   */
  readonly seed: number;
  /**
   * Where a replay stands, when one is in progress — which match, and how many
   * of its lines are played. Absent, `match` plays at the end of the log, which
   * is the ordinary case.
   */
  readonly cursor?: Cursor | undefined;
};

/** What a line produces: the saved to write, if it changed, and what to print. */
export type Answer = {
  /** Absent when the line changed nothing — `show` and `where` play nothing. */
  readonly match?: SavedMatch | undefined;
  /** The cursor to write, when a line moved it — or made a match derive. */
  readonly cursor?: Cursor | undefined;
  readonly text: string;
};

/** Where a replay stands: which match, and how many of its lines are played. */
export type Cursor = {
  readonly id: string;
  readonly at: number;
};

const START = 'start';
const START_FROM = 'start-from';
/** What a fresh match's first line says before its name. */
const SAVED = 'saved';
const SHOW = 'show';
const BOARD = 'board';
const DECK = 'deck';

/**
 * **One line of the command, answered.**
 *
 * Everything here throws rather than returning a sentence: a line that is not a
 * line is a mistake of the person typing. What the **engine** refuses is not a
 * mistake — it is printed as an event and the saved keeps it.
 */
export function answer(args: readonly string[], context: Context): Answer {
  const [first, ...rest] = args;
  if (first === undefined) {
    throw new Error(
      `a verb is needed: ${START}, ${START_FROM}, ${SHOW}, <camp> ${DECK}, <camp> ${WHERE}, or <camp> <action>`,
    );
  }

  if (first === START) return started(rest, context);
  if (first === START_FROM) return startedFrom(rest, context);

  if (first === SHOW) {
    const saved = open(context);
    return { text: shown(saved, context.rules, at(saved, context), rest) };
  }

  const side = sideOf(first);
  const [verb, ...parts] = rest;
  if (verb === undefined) throw new Error(`${side} what? a deck, a where, or an action`);

  if (verb === DECK) {
    const [list] = parts;
    if (list === undefined) throw new Error(`${DECK} needs its cards, as in ${side} ${DECK} snare,bolt,archer`);
    const after = withDeck(open(context), side, list.split(ACTION_SEPARATOR).filter((id) => id.length > 0));
    return { match: after, text: drawMatch(matchOf(after, context.rules), after.cards) };
  }

  if (verb === WHERE) {
    const [id, ...clicked] = parts;
    if (id === undefined) throw new Error(`${WHERE} needs a card, as in ${side} ${WHERE} snare`);
    const saved = open(context);
    // At the cursor, like `show board` — not at the end of the log. Two verbs
    // of one command answering about two different moments said nothing about
    // it (M5, review 3.8.2).
    const match = matchOf(saved, context.rules, at(saved, context));
    return { text: whereFor(match, side, id, clicked.map(squareNamed)) };
  }

  const saved = open(context);
  const upTo = at(saved, context);

  // **Playing in the middle of a replay makes the match DERIVE** (settled
  // 2026-10-04). The log it came from is never touched: a new one is written,
  // carrying the lines up to the cursor plus the line just typed. Nothing is
  // ever lost, and two ways of playing the same position can be compared.
  if (upTo < saved.played.length) {
    const branch: SavedMatch = {
      ...saved,
      id: context.now,
      played: saved.played.slice(0, upTo),
      derivedFrom: { id: saved.id, atMove: upTo },
    };
    const played = playOn(branch, side, verb, context.rules);
    return {
      match: played.match,
      cursor: { id: played.match.id, at: played.match.played.length },
      text: [`${saved.id} derives at move ${upTo} — the new match is ${played.match.id}`, '', played.text].join('\n'),
    };
  }

  const played = playOn(saved, side, verb, context.rules);

  // **A move added while a replay is open takes the bookmark with it** (B1,
  // review 3.8.2). Leaving it behind made the log one line longer than the
  // cursor, so the NEXT move derived — the match split in silence in the most
  // ordinary sequence there is: look at a match, then go on playing it.
  return context.cursor === undefined
    ? played
    : { ...played, cursor: { id: saved.id, at: played.match.played.length } };
}

/** `start "<position>" [opening camp]` — a match nobody has played on. */
function started(args: readonly string[], context: Context): Answer {
  const [position, opening] = args;
  if (position === undefined || position.length === 0) {
    throw new Error(
      `${START} needs a position, as in ${START} "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"`,
    );
  }
  return begun({ position, ...(opening === undefined ? {} : { opening: sideOf(opening) }) }, context);
}

/**
 * `start-from <name>` — the same match, out of a position written down once.
 *
 * It spares retyping a position line that runs to five pieces and forty
 * characters, and it spares retyping the decks with it.
 */
function startedFrom(args: readonly string[], context: Context): Answer {
  const [name] = args;
  if (name === undefined || name.length === 0) {
    throw new Error(`${START_FROM} needs a name, as in ${START_FROM} checkmate-in-the-corner`);
  }
  let text: string;
  try {
    text = context.readPosition(name);
  } catch {
    throw new Error(`there is no position called ${name}: look in ${POSITIONS}/`);
  }
  return begun(positionIn(name, text), context, `${POSITIONS}/${name}.json`);
}

/** The fresh match both of them make: the position, who opens, and the decks. */
function begun(written: SavedPosition, context: Context, from?: string): Answer {
  const cards = cardsInPlay(context.inPlay, context.kits);
  try {
    const seed = written.seed ?? context.seed;
    let saved = freshMatch(context.now, written.position, written.opening ?? OPENING_SIDE, cards, seed);
    for (const side of SIDES) {
      const deck = written.decks?.[side];
      if (deck !== undefined) saved = withDeck(saved, side, deck);
    }
    const heading = from === undefined ? `${SAVED} ${saved.id}` : `${SAVED} ${saved.id} — from ${from}`;
    return { match: saved, text: [heading, '', drawMatch(matchOf(saved, context.rules), cards)].join('\n') };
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
function shown(saved: SavedMatch, rules: Rules, upTo: number, rest: readonly string[]): string {
  const [what, whose, ...tooMany] = rest;
  if (what === BOARD) {
    // **With a camp, it is drawn as that camp sees it** (3.14) — which is how
    // one checks by hand that a hidden object really is hidden. Without one,
    // the whole truth: the table of play is one person playing both camps.
    if (tooMany.length > 0) throw new Error(`${SHOW} ${BOARD} takes nothing after the camp`);
    return drawMatch(matchOf(saved, rules, upTo), saved.cards, whose === undefined ? undefined : sideOf(whose));
  }
  if (what === DECK) {
    if (whose === undefined) throw new Error(`${SHOW} ${DECK} needs a camp, as in ${SHOW} ${DECK} lower`);
    // `show board lower` was refused and `show deck lower nonsense` ignored:
    // two halves of one verb, two degrees of rigour (minor 21, review 3.8.2).
    if (tooMany.length > 0) throw new Error(`${SHOW} ${DECK} takes nothing after the camp`);
    return cardsOf(matchOf(saved, rules, upTo), sideOf(whose));
  }
  throw new Error(`${SHOW} knows ${BOARD} and ${DECK}: say which, as in ${SHOW} ${BOARD}`);
}

/**
 * How many lines of that match to replay: the cursor's, or all of them.
 *
 * A cursor here always belongs to this match — `lineFallsOn` hands the two over
 * together. `Math.min` is belt and braces: `slice` bounds anyway.
 */
function at(saved: SavedMatch, context: { readonly cursor?: Cursor | undefined }): number {
  const cursor = context.cursor;
  return cursor === undefined ? saved.played.length : Math.min(cursor.at, saved.played.length);
}

/** The saved match the line falls on, or the one sentence that says there is none. */
function open(context: Context): SavedMatch {
  if (context.open === undefined) {
    throw new Error(`no match in progress: begin one with ${START} "<position>"`);
  }
  return context.open;
}

/**
 * **Where a match is kept: a folder of its own, named after it.**
 *
 *     matches/
 *       2026-10-04T12-01-16-806Z/
 *         match.json      the log — position, decks, cards, and every line typed
 *         replay.json     the cursor of THIS match: { "at": 3 }
 *
 * The folder's name is the match, so neither file has to repeat it. A cursor
 * called `.replay`, alone beside the logs, said nothing about which match it
 * followed (settled 2026-10-04).
 */
export const MATCHES = 'matches';
export const LOG = 'match.json';
export const CURSOR = 'replay.json';

/**
 * **The match the lines fall on**: the most recently started one.
 *
 * A match's name is the moment it began, so the newest name is the newest match
 * and no clock is needed — reading the folders' dates was the logic the entry
 * point must not hold (review 3.8.1, second blocker).
 *
 * A log that is not readable JSON **stops everything, naming it**. Saying
 * nothing and falling back to an older match would play on a match the person
 * did not ask for, which is worse than a sentence.
 */
export function newestOf(folders: readonly string[], read: (id: string) => string): SavedMatch | undefined {
  const newest = [...folders].sort()[folders.length - 1];
  if (newest === undefined) return undefined;
  return logIn(newest, read);
}

/**
 * **Which match is being replayed, and where it stands.**
 *
 * A match's cursor lives in its own folder, and **only one exists at a time**:
 * writing one takes the others away. Were several to be found all the same, the
 * newest match wins — a tiebreak, not a rule, because after a derivation the
 * newest folder is the branch, and `--from` on the origin has to win.
 */
export function openCursor(cursors: readonly { readonly id: string; readonly text: string | undefined }[]): Cursor | undefined {
  const open = [...cursors]
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map(({ id, text }) => {
      const at = atOf(text);
      return at === undefined ? undefined : { id, at };
    })
    .filter((one): one is Cursor => one !== undefined);
  return open[open.length - 1];
}

/**
 * **A name no match goes by yet**: the moment, then the moment and a number.
 *
 * The clock hands out the same name twice when two things happen in the same
 * millisecond, and the second derivation used to **erase the first log in
 * silence** — against the story's "nothing is ever lost" (M7, review 3.8.2).
 */
export function freeName(id: string, taken: (id: string) => boolean): string {
  if (!taken(id)) return id;
  for (let next = 2; next <= SAME_MILLISECOND; next += 1) {
    if (!taken(`${id}-${next}`)) return `${id}-${next}`;
  }
  throw new Error(`${MATCHES}/ already holds ${SAME_MILLISECOND} matches named ${id}: move some away`);
}

/** How many matches may share one millisecond before we give up naming them. */
const SAME_MILLISECOND = 99;

/**
 * **Which match the line falls on.**
 *
 * A replay in progress decides: the line falls on the match being replayed —
 * that is what makes a move typed mid-replay derive the match it was replaying.
 * Otherwise it falls on the most recently started one.
 *
 * This lived in the entry point, where nothing could measure it: replacing it
 * there by "always the newest" killed no test at all (M6, review 3.8.2). It is
 * one decision, so it belongs here, next to the two functions it joins.
 *
 * **A folder with no log is not a match**, and the entry point does not list
 * one — so a cursor can never name one. Obeying such a cursor killed every
 * verb of the command, `start` included, while the sentence it printed advised
 * `start` (blocker B2, review 3.8.2).
 */
export function lineFallsOn(
  folders: readonly string[],
  cursor: Cursor | undefined,
  read: (id: string) => string,
): { readonly open?: SavedMatch; readonly cursor?: Cursor } {
  // The match and its cursor leave here **together**, so nothing downstream can
  // hold a cursor belonging to another match — a branch that was unreachable
  // from the command and that only a test could enter (minor 14, review 3.8.2).
  if (cursor !== undefined) return { open: logIn(cursor.id, read), cursor };
  const open = newestOf(folders, read);
  return open === undefined ? {} : { open };
}

/** That match's log, read through the entry point, and said plainly if it is not one. */
function logIn(id: string, read: (id: string) => string): SavedMatch {
  const where = `${MATCHES}/${id}/${LOG}`;
  let held: unknown;
  try {
    held = JSON.parse(read(id));
  } catch {
    throw new Error(`${where} is not readable: delete it, or begin a new match with ${START}`);
  }
  return checkedLog(where, held);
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
    throw new Error(`${where} is not a match: ${what}. Delete it, or begin a new one with ${START}`);
  };
  if (typeof held !== 'object' || held === null || Array.isArray(held)) no('it is not an object');
  const log = held as Record<string, unknown>;
  if (typeof log.position !== 'string' || log.position.length === 0) no('it has no position');
  if (typeof log.opening !== 'string' || !SIDES.includes(log.opening as Side)) no('it names no opening camp');
  if (!listOfStrings((log.decks as Record<string, unknown> | undefined)?.lower) ||
      !listOfStrings((log.decks as Record<string, unknown> | undefined)?.upper)) {
    no('its decks are not one list of card names per camp');
  }
  if (!Array.isArray(log.cards)) no('it carries no cards');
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

/** What one line of `npm run replay` produces: a cursor to write, files to write, and what to print. */
export type Replayed = {
  /** Absent when the line moved nothing — `show` and `full` move nothing. */
  readonly cursor?: Cursor;
  /** Only `full` writes files, and the entry point is what puts them on the disk. */
  readonly wrote?: { readonly id: string; readonly log: string; readonly data: FullReplay };
  readonly text: string;
};

/** What `npm run replay` knows: the rules, where it stands, and how to read a log. */
export type Replaying = {
  readonly rules: Rules;
  /** Absent before the first `--from`. */
  readonly cursor?: Cursor | undefined;
  /** Hands back the text of that match's file, or throws if there is none. */
  readonly read: (id: string) => string;
};

const FROM = '--from';
const NEXT = 'next';
const BACK = 'back';
const END = 'end';
const FULL = 'full';

/** The two files `full` writes, in the match's own folder — the path names the match. */
export const FULL_LOG = 'full-replay.log';
export const FULL_DATA = 'full-replay.json';

/** How many moves, in words — written here once, said in five places. */
const howMany = (count: number): string => (count === 1 ? '1 move' : `${count} moves`);

/**
 * How many lines a file holds — **what `wc -l` says**, which is how many
 * newlines it carries.
 *
 * `split('\n').length` counts the empty piece after the last newline, so the
 * command announced one line more than the file held (minor 2, review 3.8.3).
 */
const linesIn = (text: string): number => text.split('\n').length - 1;

/** The rule between the header and the body, and the one before each move. */
const HEADER_RULE = '═'.repeat(72);
const MOVE_RULE = '─'.repeat(40);
/** What an empty deck is written as, rather than nothing at all. */
const NO_CARDS = 'none';

/**
 * **One move of a full replay, as a machine reads it.**
 *
 * `at: 0` is the position the match started from: it has no `by` and no
 * `action`, because nobody played it.
 *
 * `events` holds **the engine's own objects**, not the sentences the `.log`
 * shows — that is the whole point of this file. `position` is the writing
 * `start` accepts, so a screen can draw this move without replaying the ones
 * before it.
 */
export type FullMove = {
  readonly at: number;
  readonly by?: Side;
  readonly action?: string;
  readonly events: readonly Event[];
  readonly position: string;
  readonly toPlay: Side;
  readonly phase: Phase;
  readonly sides: Readonly<Record<Side, SideState>>;
};

/**
 * **A whole match, unrolled for a machine** — `matches/<id>/full-replay.json`.
 *
 * It carries the **definitions** of its cards, like the log does, so a screen
 * loads this one file and nothing else.
 *
 * ⚠️ **It is a reading, never a truth.** `match.json` is the only source; this
 * is deduced from it. Should the two ever disagree, this one is wrong, and one
 * command rebuilds it.
 */
export type FullReplay = {
  readonly id: string;
  readonly opening: Side;
  readonly position: string;
  readonly decks: Readonly<Record<Side, readonly CardId[]>>;
  readonly cards: readonly Card[];
  readonly derivedFrom?: { readonly id: string; readonly atMove: number };
  /** Absent while the match is still being played. */
  readonly outcome?: Outcome & { readonly atMove: number };
  readonly moves: readonly FullMove[];
};

/**
 * **The whole match in one pass: the file to read, and the file for a machine.**
 *
 * One walk over the lines feeds both, so the two can never disagree about what
 * was played. Each block of the `.log` holds exactly what `npm run replay --
 * next` prints on that move — the same two functions produce it.
 */
export function fullReplay(saved: SavedMatch, rules: Rules): { log: string; data: FullReplay } {
  const start = matchOf(saved, rules, 0);
  // One block per element, each already whole: pushing a block's pieces one by
  // one and joining on a blank line put three blank lines where one belonged.
  const blocks: string[] = [
    header(saved),
    [`${MOVE_RULE} move 0 — the position it started from`, '', drawMatch(start, saved.cards)].join('\n'),
  ];
  const moves: FullMove[] = [stateOf(start, 0)];

  let last = start;
  for (let at = 0; at < saved.played.length; at += 1) {
    const done = whatLineDid(saved, rules, at);
    blocks.push(
      [
        `${MOVE_RULE} move ${at + 1}/${saved.played.length} — ${done.line.by} ${done.line.action}`,
        '',
        done.said,
        '',
        drawMatch(done.match, saved.cards),
      ].join('\n'),
    );
    moves.push({ ...stateOf(done.match, at + 1), by: done.line.by, action: done.line.action, events: done.events });
    last = done.match;
  }
  blocks.push(footer(saved, last));

  const data: FullReplay = {
    id: saved.id,
    opening: saved.opening,
    position: saved.position,
    decks: saved.decks,
    cards: saved.cards,
    ...(saved.derivedFrom === undefined ? {} : { derivedFrom: saved.derivedFrom }),
    ...(last.over === undefined ? {} : { outcome: { ...last.over, atMove: saved.played.length } }),
    moves,
  };
  return { log: `${blocks.join('\n\n')}\n`, data };
}

/** What the match is at that point — everything but the line that got it there. */
function stateOf(match: Match, at: number): FullMove {
  return {
    at,
    events: [],
    position: renderPosition(match.board),
    toPlay: match.toPlay,
    phase: match.phase,
    sides: match.sides,
  };
}

/** The match named, and what it was set up with. */
function header(saved: SavedMatch): string {
  const many = saved.played.length === 0 ? 'nothing played yet' : howMany(saved.played.length);
  const deck = (side: Side) => {
    const held = saved.decks[side];
    return `  deck ${side}: ${held.length === 0 ? NO_CARDS : held.join(', ')}`;
  };
  return [
    HEADER_RULE,
    `  ${saved.id} — ${many}`,
    `  opening: ${saved.opening}`,
    ...SIDES.map(deck),
    `  cards: ${saved.cards.length}`,
    ...(saved.derivedFrom === undefined
      ? []
      : [`  derived from ${saved.derivedFrom.id} at move ${saved.derivedFrom.atMove}`]),
    HEADER_RULE,
  ].join('\n');
}

/**
 * How it ended — or that it has not.
 *
 * The wording of an outcome comes from the engine (`renderOutcome`), the same
 * one the board below prints: two wordings of one outcome would drift apart.
 */
function footer(saved: SavedMatch, last: Match): string {
  const said =
    last.over === undefined
      ? `  not over — ${last.toPlay} to play, ${howMany(saved.played.length)} played`
      : `  over — ${renderOutcome(last.over)}, at move ${saved.played.length}`;
  return [HEADER_RULE, said, HEADER_RULE].join('\n');
}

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
    throw new Error(`a verb is needed: ${FROM} <match>, ${NEXT}, ${BACK}, ${END}, ${SHOW}, or ${FULL} <match>`);
  }

  // **`full` is a reading, not a step**: it writes the whole match out and
  // leaves the cursor exactly where it was. It therefore takes the match's name
  // rather than guessing it, so one always knows which files were written.
  if (verb === FULL) {
    const [id] = rest;
    if (id === undefined) throw new Error(`${FULL} needs the name of a match, as in ${FULL} 2026-10-04T11-01-51-585Z`);
    const saved = logOf(id, context);
    const whole = fullReplay(saved, context.rules);
    const many = howMany(saved.played.length);
    return {
      wrote: { id, log: whole.log, data: whole.data },
      text: [
        `${MATCHES}/${id}/${FULL_LOG} — ${many}, ${linesIn(whole.log)} lines`,
        `${MATCHES}/${id}/${FULL_DATA} — ${howMany(whole.data.moves.length)}, events as objects`,
      ].join('\n'),
    };
  }

  if (verb === FROM) {
    const [id] = rest;
    if (id === undefined) throw new Error(`${FROM} needs the name of a match, as in ${FROM} 2026-10-04T11-01-51-585Z`);
    const saved = logOf(id, context);
    const many = howMany(saved.played.length);
    return {
      cursor: { id, at: 0 },
      text: [`replaying ${id} — ${many}`, '', drawMatch(matchOf(saved, context.rules, 0), saved.cards)].join('\n'),
    };
  }

  const cursor = context.cursor;
  if (cursor === undefined) throw new Error(`no replay in progress: begin one with ${FROM} <match>`);
  const saved = logOf(cursor.id, context);
  const here = Math.min(cursor.at, saved.played.length);
  const board = (upTo: number) => drawMatch(matchOf(saved, context.rules, upTo), saved.cards);

  switch (verb) {
    case SHOW:
      return { text: shown(saved, context.rules, here, rest) };

    case NEXT: {
      if (here >= saved.played.length) {
        return { text: ['this is the end of the match — nothing more was played', '', board(here)].join('\n') };
      }
      const done = whatLineDid(saved, context.rules, here);
      return { cursor: { ...cursor, at: here + 1 }, text: [done.text, '', drawMatch(done.match, saved.cards)].join('\n') };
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
      throw new Error(`no such verb: ${verb} (expected ${FROM}, ${NEXT}, ${BACK}, ${END}, ${SHOW}, or ${FULL})`);
  }
}

/** That match's log, read through the entry point — and said plainly if there is none. */
function logOf(id: string, context: Replaying): SavedMatch {
  let text: string;
  try {
    text = context.read(id);
  } catch {
    throw new Error(`there is no match called ${id}: look in ${MATCHES}/`);
  }
  // Read once, not twice: `logIn` used to read it again (minor 10, review 3.8.2).
  return logIn(id, () => text);
}
