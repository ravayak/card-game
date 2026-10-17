/**
 * **How an action is written on a command line, and read back** — the one place
 * both commands use.
 *
 * `npm run show-board play` and `npm run match` take the same words, because
 * two readers would mean two syntaxes for one thing: `face:h1:w` has to give
 * the same action in both, and a test says so.
 *
 * An action is its name, then what it needs after colons:
 *
 *     consecrate:white     move:c2:c3     move:e1:e2:d2-d3     attack:c3:c4     attack:d4:d5:e5
 *     face:h1:w            usePower:c2:c1 playCard:bolt:d4     endTurn
 *
 * Everything here **throws** rather than answering: a line that is not an
 * action is a mistake of the person typing, not a refusal of the engine, and
 * the commands turn it into a sentence (`reportOf`).
 */
import {
  type Action,
  ATTACK,
  ACTIONS,
  CONSECRATE,
  type Card,
  DIRECTIONS,
  type Direction,
  FACE,
  type Match,
  MOVE,
  PLAY_CARD,
  SIDES,
  type Side,
  type Square,
  USE_POWER,
  cardCalled,
  crystalsFor,
  squareFromName,
} from '@card/engine';

/** Several actions in one argument: `consecrate:white,move:c2:c3`. */
export const ACTION_SEPARATOR = ',';

/** An Escort brought along is written `<where it stands>-<where it goes>`. */
const FOLLOW_SEPARATOR = '-';

export function actionOf(written: string, by: Side): Action {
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
      // Two squares, and **then one more per piece the same blow touches**
      // (3.13): `attack:d4:d5:e5` is the Warrior's sweep. The engine refuses
      // more pieces than the striker's class touches — the command line only
      // passes them on.
      const [from, to, ...also] = parts;
      if (from === undefined || to === undefined) {
        throw new Error(`${type} needs at least two squares after colons, as in ${type}:c2:c3`);
      }
      const others = also.map(squareNamed);
      return { type, by, from: squareNamed(from), target: squareNamed(to), ...(others.length === 0 ? {} : { also: others }) };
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
        return { from: squareNamed(stands), to: squareNamed(goes) };
      });
      return { type, by, from: squareNamed(from), to: squareNamed(to), ...(bring.length === 0 ? {} : { bring }) };
    }
    case FACE: {
      // `face:c2:n` — the shooter on c2 looks north from now on (3.6).
      const [from, facing] = parts;
      if (from === undefined || facing === undefined || parts.length > 2) {
        throw new Error(`${type} needs a square and a direction after colons, as in ${type}:c2:n`);
      }
      return { type, by, from: squareNamed(from), facing: directionOf(facing) };
    }
    case USE_POWER: {
      // `usePower:c2` — the piece on c2 sets its power off; the squares that
      // follow are what the player clicked, when the power asks for any (3.7).
      const [from, ...squares] = parts;
      if (from === undefined || from.length === 0) {
        throw new Error(`${type} needs the square of a piece, as in ${type}:c2`);
      }
      return { type, by, from: squareNamed(from), choices: squares.map(squareNamed) };
    }
    case PLAY_CARD: {
      const [card, ...squares] = parts;
      if (card === undefined || card.length === 0) {
        throw new Error(`${PLAY_CARD} needs a card after a colon, as in ${PLAY_CARD}:bolt:d4`);
      }
      // The payment is not written: the command pays for the player, with the
      // colours he holds most of — what a screen offers in one click (3.1).
      return { type, by, card, choices: squares.map(squareNamed), pay: [] };
    }
    default:
      if (parts.length > 0) throw new Error(`${type} takes nothing after a colon`);
      return { type, by };
  }
}

export function paid(action: Action, match: Match, cards: readonly Card[]): Action {
  if (action.type !== PLAY_CARD) return action;

  const card = cardCalled(action.card, cards);
  if (card === undefined) return action;
  return { ...action, pay: crystalsFor(card, match.sides[action.by].crystals.available) ?? [] };
}

export function sideOf(name: string): Side {
  const value = name.trim() as Side;
  if (!SIDES.includes(value)) {
    throw new Error(`not a side: ${name} (expected ${SIDES.join(' or ')})`);
  }
  return value;
}

export function squareNamed(name: string): Square {
  return squareFromName(name.trim());
}

export function directionOf(name: string): Direction {
  const value = name as Direction;
  if (!DIRECTIONS.includes(value)) throw new Error(`not a direction: ${name} (expected ${DIRECTIONS.join(', ')})`);
  return value;
}
