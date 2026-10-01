/**
 * The views `show-board` can draw.
 *
 * Every function here **returns a string** — nothing prints, nothing reads
 * `process.argv`, nothing exits. That is what makes this file testable, and it
 * is the reason it exists apart from `show-board.ts`, which holds nothing but
 * the few lines that read the arguments and print the result.
 */
import {
  ACTIONS,
  ATTACK,
  FACE,
  USE_POWER,
  MOVE,
  type Action,
  Board,
  type Card,
  CONSECRATE,
  type Deployment,
  DIRECTIONS,
  GENERIC,
  type HeroClassId,
  type Direction,
  LOWER,
  UPPER,
  allSquares,
  between,
  controlOf,
  homeZone,
  escapesOf,
  isCornered,
  isInCheck,
  coveredFrom,
  neighbors,
  MOTIONLESS,
  newMatch,
  parseCoverage,
  parsePosition,
  play,
  PLAY_CARD,
  cardCalled,
  crystalsFor,
  type Match,
  reachableFrom,
  ray,
  renderBoard,
  renderEvents,
  renderMatch,
  renderPosition,
  renderSquareNumbers,
  renderSquareSet,
  setup,
  type Side,
  SIDES,
  type Square,
  squareFromName,
  squareName,
  SquareSet,
  totalCost,
} from '@card/engine';
import defaultRules from '@card/rules/default.json';

/** The square a view was asked about, told apart from the squares it answers. */
const ASKED = '⊙';

/**
 * A symbol says **two** things at once: what stands on the square, and whether
 * the square answers the question. Upper case means yes, lower case means no.
 *
 * Hiding one behind the other is how a reader loses the thread: a covered
 * square that holds a unit is *why* a ray stopped there, and a plain `×` would
 * swallow that.
 */
const BARE_YES = '×';
const BARE_NO = '.';
const UNIT_YES = 'U';
const UNIT_NO = 'u';
const TERRAIN_YES = 'T';
const TERRAIN_NO = 't';

/**
 * What sits on the square, for each symbol. The answer — yes or no — is added
 * in front, so the words of the question always appear on a "yes" line.
 *
 * `occupied`, `movement` and `sight` never produce a bare yes: their answers
 * are always a unit or a piece of terrain. Only the two views that ask about
 * **reach** — `coverage` and `control` — can mark an empty square. That is why
 * the phrase cannot live on `BARE_YES` alone.
 */
const ON_THE_SQUARE: Readonly<Record<string, string>> = Object.freeze({
  [BARE_YES]: '',
  [UNIT_YES]: ', and a unit is here',
  [TERRAIN_YES]: ', and terrain is here',
  [UNIT_NO]: ' — a unit is here',
  [TERRAIN_NO]: ' — terrain is here',
  [BARE_NO]: ' — the square is empty',
});

/** The order the legend lists them in: the yeses first, then the noes. */
const LEGEND_ORDER = [BARE_YES, UNIT_YES, TERRAIN_YES, UNIT_NO, TERRAIN_NO, BARE_NO, ASKED];

/**
 * The position the examples are shown on: one thing of each kind, on five
 * squares. Exported so the tests pin **this** text — `Docs/commandes.md`
 * reproduces it character for character, and a copy in the test file would let
 * the two drift apart without anything going red.
 */
export const SAMPLE_POSITION =
  'd4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2';

/** Each view says how many arguments it takes, an example, and what it draws. */
export const VIEWS = {
  numbers: { takes: 0, example: ['numbers'], draw: () => renderSquareNumbers() },
  names: { takes: 0, example: ['names'], draw: () => renderBoard(squareName) },
  set: { takes: 1, example: ['set', 'h4,h5,h6'], draw: (list: string) => renderSquareSet(parseSquares(list)) },
  neighbors: { takes: 1, example: ['neighbors', 'd4'], draw: (n: string) => mark(neighbors(square(n)), square(n)) },
  between: { takes: 2, example: ['between', 'h1', 'h5'], draw: (a: string, b: string) => mark(between(square(a), square(b)), square(a), square(b)) },
  ray: { takes: 2, example: ['ray', 'h1', 'h5'], draw: (a: string, b: string) => mark(ray(square(a), square(b)), square(a), square(b)) },
  occupied: {
    takes: 1,
    example: ['occupied', SAMPLE_POSITION],
    draw: (text: string) => {
      const board = parsePosition(text);
      return drawn('occupied — which squares hold a unit?', 'a unit is here', board, board.occupied());
    },
  },
  movement: {
    takes: 2,
    example: ['movement', 'upper', SAMPLE_POSITION],
    draw: (camp: string, text: string) => {
      const board = parsePosition(text);
      const asked = side(camp);
      return drawn(
        `movement ${asked} — which squares can the ${asked} camp NOT walk onto?`,
        `the ${asked} camp cannot walk onto this square`,
        board,
        board.blocksMovement(asked),
      );
    },
  },
  homeZone: {
    takes: 1,
    example: ['homeZone', 'upper'],
    draw: (camp: string) => {
      const asked = side(camp);
      return drawn(
        `homeZone ${asked} — where does the ${asked} camp deploy?`,
        `the ${asked} camp deploys here`,
        Board.empty(),
        homeZone(asked, defaultRules.homeZoneDepth),
      );
    },
  },
  sight: {
    takes: 1,
    example: ['sight', SAMPLE_POSITION],
    draw: (text: string) => {
      const board = parsePosition(text);
      return drawn('sight — which squares stop a ray?', 'a ray stops here', board, board.blocksSight());
    },
  },
  control: {
    takes: 2,
    example: ['control', 'd2', 'd2:range-up-1 d2:archer@lower/ray:4:n'],
    draw: (from: string, text: string) => {
      const board = parsePosition(text);
      const unit = board.unitAt(square(from));
      if (unit === undefined) {
        throw new Error(`no unit on ${from}: control is what a unit holds, so there has to be one`);
      }
      return drawn(
        `control — which squares does the unit on ${from} hold, from where it stands?`,
        `held by the unit on ${from}`,
        board,
        controlOf(unit, board),
        square(from),
      );
    },
  },
  reach: {
    takes: 2,
    example: ['reach', 'd4', 'd4:pike@lower/move-2 d5:cost-2 c4:friend@lower'],
    draw: (from: string, text: string) => {
      const board = parsePosition(text);
      const unit = board.unitAt(square(from));
      if (unit === undefined) {
        throw new Error(`no unit on ${from}: reach is where a unit can walk, so there has to be one`);
      }
      const points = unit.speed ?? MOTIONLESS;
      return drawn(
        `reach — where can the unit on ${from} walk, with ${points} point${points === 1 ? '' : 's'}?`,
        `the unit on ${from} can walk here`,
        board,
        reachableFrom(unit, board),
        square(from),
      );
    },
  },
  escapes: {
    takes: 2,
    example: ['escapes', 'h5', 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n'],
    draw: (from: string, text: string) => {
      const board = parsePosition(text);
      const hero = board.unitAt(square(from));
      if (hero === undefined) {
        throw new Error(`no unit on ${from}: escapes are the squares a hero can flee to, so there has to be one`);
      }

      // Out of check, an Escort's square is shut like any other body's — so a
      // hero may have nowhere to go and yet not be cornered, because the blow
      // that would mate him is exactly what opens her square (3.4). Said out
      // loud, or the two lines read as a contradiction (review 3.4, finding 10).
      const shut = escapesOf(hero, board).isEmpty();
      const state = isInCheck(hero, board)
        ? 'he is in CHECK'
        : isCornered(hero, board)
          ? 'he is CORNERED — nowhere to go, and not in check'
          : shut
            ? 'he is neither in check nor cornered — nothing is open to him until he is attacked'
            : 'he is neither in check nor cornered';

      return drawn(
        `escapes — where can the hero on ${from} flee to? (${state})`,
        `the hero on ${from} may flee here`,
        board,
        escapesOf(hero, board),
        square(from),
      );
    },
  },
  play: {
    takes: 3,
    example: [
      'play',
      'lower',
      'consecrate:white,move:c2:c3,attack:c3:c4',
      'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c2:pike@lower/cross:1/move-2 c4:orc@upper',
    ],
    draw: (by: string, written: string, text: string) => {
      // A fresh match on that position — turn one, the opening camp's turn
      // already begun, so it owes a colour — then the actions one after the
      // other, all by the same camp, and everything each one produced. An
      // action is written as the engine names it, what it needs after colons:
      // `consecrate:white`, `move:c2:c3`, `attack:c3:c4`.
      const camp = side(by);
      const ones = written.split(ACTION_SEPARATOR);
      const actions = ones.map((one) => actionOf(one, camp));
      const started = newMatch(parsePosition(text), defaultRules, DEMO_START, undefined, DEMO_CARDS);

      const lines = [`play — what happens when ${camp} plays ${written}, on a match about to start`, ''];
      lines.push(`before: ${renderMatch(started.match)}`);
      let match = started.match;
      actions.forEach((action, i) => {
        const played = play(match, paid(action, match));
        lines.push('', `> ${ones[i]}`, renderEvents(played.events));
        match = played.match;
      });
      lines.push('', `after: ${renderMatch(match)}`);

      return lines.join('\n');
    },
  },
  setup: {
    takes: 2,
    example: ['setup', 'hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2', 'hero:e8 pikeman:d7 ogre:f7'],
    draw: (lower: string, upper: string) => {
      // Before turn one: each camp on one line, a card per word — `hero:d1`
      // or `hero:d1:thief`, `<card>:<square>[:<facing>]` for what is placed, `+<card>` for what is
      // bought and kept in hand, `-<card>` for what is put back at the mulligan.
      // The cards, their costs and the decks are the script's own, like the rules.
      const choices = { [LOWER]: deploymentOf(lower, LOWER), [UPPER]: deploymentOf(upper, UPPER) };
      const { match, events } = setup(defaultRules, DEMO_CARDS, choices);

      return [
        'setup — before turn one: what each camp bought, placed and kept',
        '',
        ...SIDES.map((camp) => `${camp}: ${describeDeployment(choices[camp])}`),
        '',
        renderEvents(events),
        '',
        renderMatch(match),
        // The match counts the cards; a development tool may name them — the
        // mulligan cannot be checked otherwise.
        ...SIDES.map(
          (camp) =>
            `${camp} holds ${match.sides[camp].hand.join(', ')} — deck ${match.sides[camp].deck.join(', ')}`,
        ),
      ].join('\n');
    },
  },
  coverage: {
    takes: 3,
    example: ['coverage', 'h2', 'ray:4:n', 'h5:hero@upper f5:melee@lower h2:archer@lower'],
    draw: (from: string, written: string, text: string) => {
      const board = parsePosition(text);
      const covered = coveredFrom(board, square(from), parseCoverage(written));
      return drawn(
        `coverage — which squares does the unit on ${from} cover, with ${written}?`,
        `covered by the unit on ${from}`,
        board,
        covered,
        square(from),
      );
    },
  },
} as const;

export type ViewName = keyof typeof VIEWS;

/** The default view, the one drawn when nothing is asked for. */
export const DEFAULT_VIEW: ViewName = 'numbers';

/** Draws one view, or throws with a message that names a working example. */
export function draw(name: string, args: readonly string[]): string {
  if (!(name in VIEWS)) {
    throw new Error(`unknown view: ${name} (expected ${Object.keys(VIEWS).join(', ')})`);
  }
  const view = VIEWS[name as ViewName];
  if (args.length !== view.takes) {
    throw new Error(
      `the "${name}" view takes ${view.takes} argument${view.takes === 1 ? '' : 's'}, got ${args.length}` +
        ` — for example: ${commandFor(view.example)}`,
    );
  }
  return (view.draw as (...rest: string[]) => string)(...args);
}

/** How an example is typed at a shell: an argument holding spaces needs quotes. */
export function commandFor(example: readonly string[]): string {
  const typed = example.map((argument) => (argument.includes(' ') ? `"${argument}"` : argument));
  return `npm run show-board ${typed.join(' ')}`;
}

/**
 * What `show-board` prints when a view throws. It lives here rather than in the
 * entry point so that both of its branches are measured and tested: the entry
 * is excluded from the coverage measurement, and a branch hiding there would be
 * a branch nothing proves.
 */
export function reportOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * The board, with the answer marked and everything else still visible.
 *
 * The question comes first, in words. Without it the grid means nothing: a `t`
 * would say "terrain is here" and leave the reader guessing what it is being
 * compared against.
 */
function drawn(question: string, yes: string, board: Board, answer: SquareSet, ...asked: Square[]): string {
  const symbolOf = (square: Square): string => {
    if (asked.includes(square)) return ASKED;
    const isYes = answer.has(square);
    if (board.unitAt(square) !== undefined) return isYes ? UNIT_YES : UNIT_NO;
    if (board.terrainAt(square) !== undefined) return isYes ? TERRAIN_YES : TERRAIN_NO;
    return isYes ? BARE_YES : BARE_NO;
  };

  const grid = renderBoard(symbolOf);
  const used = new Set(allSquares().map(symbolOf));

  const legend = LEGEND_ORDER.filter((symbol) => used.has(symbol))
    .map((symbol) => {
      if (symbol === ASKED) return `  ${symbol}  the square you asked about`;
      const answer = [BARE_YES, UNIT_YES, TERRAIN_YES].includes(symbol) ? `yes — ${yes}` : 'no';
      return `  ${symbol}  ${answer}${ON_THE_SQUARE[symbol] as string}`;
    })
    .join('\n');

  // A display that was given no position — `homeZone` — has none to repeat.
  const position = renderPosition(board);
  const heading = position.length === 0 ? question : `${question}\n\nposition: ${position}`;

  return `${heading}\n\n${grid}\n\n${legend}`;
}

/** The set, with the squares it was asked about shown as ⊙ rather than ×. */
function mark(set: SquareSet, ...asked: Square[]): string {
  return renderBoard((s) => (asked.includes(s) ? ASKED : set.has(s) ? '×' : '.'));
}

/**
 * What a match is played with here: the PRD's numbers, read from
 * `packages/rules/default.json` — the one file that holds them (ADR-04). The
 * engine is handed them, it does not know them. The decks are placeholders: a
 * card is an id the engine moves without reading.
 */
const DEMO_DECKS: Readonly<Record<Side, readonly string[]>> = {
  // `bolt` on top, so that the first draw of the lower camp puts a real card in
  // its hand and `play` can show one being played.
  [LOWER]: ['bolt', 'card-2', 'card-3', 'card-4', 'card-5', 'card-6'],
  [UPPER]: ['card-7', 'card-8', 'card-9', 'card-10', 'card-11', 'card-12'],
};
const DEMO_START = {
  // The lower camp holds `hunters-eye` from the start: a card that lasts can
  // only be shown holding AND letting go, which takes a whole hand-over, and a
  // card drawn on the second turn could never be played in one command (3.2).
  [LOWER]: { deck: DEMO_DECKS[LOWER], hand: ['hunters-eye'] },
  [UPPER]: { deck: DEMO_DECKS[UPPER] },
};
/** Cards to deploy with, priced by colour on the one scale (ADR-17) — made up, like everything above. */
const DEMO_CARDS: readonly Card[] = [
  { id: 'pikeman', cost: { [GENERIC]: 2 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 1 } },
  { id: 'archer', cost: { [GENERIC]: 3 }, unit: { coverage: { shape: 'ray', range: 4 }, speed: 1 } },
  { id: 'scout', cost: { [GENERIC]: 2 }, unit: { coverage: { shape: 'cross', range: 1 }, speed: 3 } },
  { id: 'pavise', cost: { [GENERIC]: 2 }, unit: {} },
  { id: 'ogre', cost: { [GENERIC]: 5 }, unit: { coverage: { shape: 'star', range: 1 }, armor: 1 } },
  // One spell, to show a card being played: it kills an enemy minion four
  // squares off, through anything — made up, like everything above.
  {
    id: 'bolt',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }],
      effects: [{ does: 'kill', what: 0 }],
    },
  },
  // One piece that carries a power, to show `usePower`: once a turn and for
  // free, it hands a friendly neighbour an action of its own (3.7).
  {
    id: 'herald',
    cost: { [GENERIC]: 4 },
    unit: {
      speed: 1,
      power: {
        choices: [{ what: 'unit', whose: 'friend', from: 'self', range: 1 }],
        effects: [{ does: 'giveActivation', to: 0, count: 1 }],
      },
    },
  },
  // One piece the engine ASKS, to show the second stop of a turn start: at the
  // draw it stops and waits for him — throw the card that just arrived, or keep
  // it (3.7). `usePower:<his square>` throws, `keep` keeps.
  {
    id: 'chamberlain',
    cost: { [GENERIC]: 2 },
    unit: { speed: 1, power: { choices: [], effects: [{ does: 'discard' }] } },
  },
  // One card that lasts, to show what holds and what lets go: until the end of
  // the turn, a friendly unit reaches two squares further (3.2). One crystal,
  // like `bolt` and for the same reason: a first turn brings exactly one.
  {
    id: 'hunters-eye',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'friend' }],
      effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
    },
  },
];

/** What separates the two squares of an Escort brought along: `move:e1:e2:d2-d3`. */
const FOLLOW_SEPARATOR = '-';

const HERO_WORD = 'hero';
const KEPT_MARK = '+';
const PUT_BACK_MARK = '-';

/** One camp's line of the setup display, read word by word. */
function deploymentOf(line: string, camp: Side): Deployment {
  let hero: Deployment['hero'] | undefined;
  const bought: string[] = [];
  const placed: Deployment['placed'][number][] = [];
  const putBack: string[] = [];

  for (const word of line.trim().split(/\s+/).filter((w) => w.length > 0)) {
    if (word.startsWith(KEPT_MARK)) {
      bought.push(word.slice(KEPT_MARK.length));
    } else if (word.startsWith(PUT_BACK_MARK)) {
      putBack.push(word.slice(PUT_BACK_MARK.length));
    } else {
      const [card, at, facing, ...extra] = word.split(':');
      if (card === undefined || at === undefined || extra.length > 0) {
        throw new Error(
          `cannot read "${word}": expected ${HERO_WORD}:<square>[:<class>], <card>:<square>[:<facing>], ${KEPT_MARK}<card> or ${PUT_BACK_MARK}<card>`,
        );
      }
      if (card === HERO_WORD) {
        // `hero:d1`, or `hero:d1:thief` — the third word is his class, which
        // the engine checks against the list.
        if (hero !== undefined) throw new Error(`${camp} writes ${HERO_WORD} twice`);
        hero = { id: `${HERO_WORD}-${camp}`, square: square(at), ...(facing === undefined ? {} : { heroClass: facing as HeroClassId }) };
      } else {
        bought.push(card);
        placed.push({ card, square: square(at), ...(facing === undefined ? {} : { facing: direction(facing) }) });
      }
    }
  }
  if (hero === undefined) throw new Error(`${camp} has no ${HERO_WORD}: write ${HERO_WORD}:<square>, as in ${HERO_WORD}:d1`);

  return { hero, bought, placed, deck: DEMO_DECKS[camp], putBack };
}

/**
 * What a camp spent and kept, from its own choices — the engine says the rest.
 * Called after `setup` accepted them, so every card is known: the cost of a
 * card is the sum of the costs of the cards with its id, which is one card.
 */
function describeDeployment(camp: Deployment): string {
  const costOf = (id: string): number => DEMO_CARDS.filter((card) => card.id === id).reduce((sum, card) => sum + totalCost(card), 0);
  const spent = camp.bought.reduce((sum, id) => sum + costOf(id), 0);
  const inHand = [...camp.bought];
  for (const { card } of camp.placed) inHand.splice(inHand.indexOf(card), 1);
  const kept = inHand.length === 0 ? 'nothing' : inHand.join(', ');
  const back = camp.putBack.length === 0 ? 'nothing' : camp.putBack.join(', ');

  return `spends ${spent} of ${defaultRules.genericCrystals} generic crystals · keeps in hand ${kept} · puts back ${back}`;
}

function direction(name: string): Direction {
  const value = name as Direction;
  if (!DIRECTIONS.includes(value)) throw new Error(`not a direction: ${name} (expected ${DIRECTIONS.join(', ')})`);
  return value;
}

/** Several actions in one argument: `consecrate:white,move:c2:c3`. */
const ACTION_SEPARATOR = ',';

/**
 * One action as the command writes it: the engine's name, then what it needs
 * after colons — `endTurn`, `resign`, `timeout`, `consecrate:<colour>`,
 * `move:<from>:<to>`, `attack:<from>:<target>`, `playCard:<card>[:<square>…]`.
 */
function actionOf(written: string, by: Side): Action {
  const [name, ...parts] = written.split(':');
  const type = ACTIONS.find((known) => known === name);
  if (type === undefined) {
    throw new Error(`unknown action: ${name} (expected ${ACTIONS.join(', ')})`);
  }
  switch (type) {
    case CONSECRATE: {
      const [color] = parts;
      if (color === undefined || color.length === 0 || parts.length > 1) {
        throw new Error(`${CONSECRATE} needs one colour after a colon, as in ${CONSECRATE}:white`);
      }
      return { type, by, color };
    }
    case ATTACK: {
      const [from, to] = parts;
      if (from === undefined || to === undefined || parts.length > 2) {
        throw new Error(`${type} needs two squares after colons, as in ${type}:c2:c3`);
      }
      return { type, by, from: square(from), target: square(to) };
    }
    case MOVE: {
      // Two squares, and then one pair per Escort brought along (3.3):
      // `move:e1:e2:d2-d3` — the Escort standing on d2 goes to d3.
      const [from, to, ...escorts] = parts;
      if (from === undefined || to === undefined) {
        throw new Error(`${type} needs two squares after colons, as in ${type}:c2:c3`);
      }
      const bring = escorts.map((pair) => {
        const [stands, goes] = pair.split(FOLLOW_SEPARATOR);
        if (stands === undefined || goes === undefined || pair.split(FOLLOW_SEPARATOR).length > 2) {
          throw new Error(`an escort is written <where it stands>${FOLLOW_SEPARATOR}<where it goes>, as in d2${FOLLOW_SEPARATOR}d3`);
        }
        return { from: square(stands), to: square(goes) };
      });
      return { type, by, from: square(from), to: square(to), ...(bring.length === 0 ? {} : { bring }) };
    }
    case FACE: {
      // `face:c2:n` — the shooter on c2 looks north from now on (3.6).
      const [from, facing] = parts;
      if (from === undefined || facing === undefined || parts.length > 2) {
        throw new Error(`${type} needs a square and a direction after colons, as in ${type}:c2:n`);
      }
      return { type, by, from: square(from), facing: direction(facing) };
    }
    case USE_POWER: {
      // `usePower:c2` — the piece on c2 sets its power off; the squares that
      // follow are what the player clicked, when the power asks for any (3.7).
      const [from, ...squares] = parts;
      if (from === undefined || from.length === 0) {
        throw new Error(`${type} needs the square of a piece, as in ${type}:c2`);
      }
      return { type, by, from: square(from), choices: squares.map(square) };
    }
    case PLAY_CARD: {
      const [card, ...squares] = parts;
      if (card === undefined || card.length === 0) {
        throw new Error(`${PLAY_CARD} needs a card after a colon, as in ${PLAY_CARD}:bolt:d4`);
      }
      // The payment is not written: the command pays for the player, with the
      // colours he holds most of — what a screen offers in one click (3.1).
      return { type, by, card, choices: squares.map(square), pay: [] };
    }
    default:
      if (parts.length > 0) throw new Error(`${type} takes nothing after a colon`);
      return { type, by };
  }
}

/**
 * The command pays for the player: a card written without its crystals is
 * played with the ones its camp holds most of, which is what a screen offers
 * in one click (3.1). A card the list does not know keeps an empty payment and
 * is refused by the engine, as it should be.
 */
function paid(action: Action, match: Match): Action {
  if (action.type !== PLAY_CARD) return action;

  const card = cardCalled(action.card, DEMO_CARDS);
  if (card === undefined) return action;
  return { ...action, pay: crystalsFor(card, match.sides[action.by].crystals.available) ?? [] };
}

function side(name: string): Side {
  const value = name.trim() as Side;
  if (!SIDES.includes(value)) {
    throw new Error(`not a side: ${name} (expected ${SIDES.join(' or ')})`);
  }
  return value;
}

function square(name: string): Square {
  return squareFromName(name.trim());
}

/** `"h4,h5,h6"` becomes the set of those three squares. */
function parseSquares(list: string): SquareSet {
  const names = list.split(',').map((n) => n.trim()).filter((n) => n.length > 0);
  if (names.length === 0) {
    throw new Error('the "set" view needs squares, for example: npm run show-board set h4,h5,h6');
  }
  return SquareSet.of(...names.map(squareFromName));
}
