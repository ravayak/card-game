import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import {
  type Action,
  type Card,
  LOWER,
  type Match,
  type Rules,
  type SideStart,
  UPPER,
  boardInForce,
  controlOf,
  frozen,
  newMatch,
  parsePosition,
  play,
  problemsWith,
  squareFromName,
  squareName,
} from '@card/engine';
import defaultRules from '@card/rules/default.json';
import hunter from './hunter.json';
import mage from './mage.json';
import priest from './priest.json';
import druid from './druid.json';

/**
 * Every class card the repository holds, judged and then **played**.
 *
 * Twelve of the Hunter and the Mage, complete kits; and **four of the Priest and
 * the white Druid** — only the ones that can be written today, which is why
 * those two are confronted to the document card by card rather than as whole
 * lists (3.11).
 *
 * The second half is the one that matters. The validator saying yes proves
 * nothing: eleven of these twelve passed it for two whole stories while Second
 * Wind turned every shooter east, because the direction was printed on the card
 * instead of being asked of the player (3.8). So each of the twelve is played
 * for real here, and what `Docs/classes/` promises of it is read on the board.
 *
 * The data lives here and the engine is handed it (ADR-02), so this is also the
 * one place where the document and the data are confronted.
 */
const RULES = defaultRules as Rules;
const CARDS = [...hunter, ...mage, ...priest, ...druid] as readonly Card[];
const s = squareFromName;
const names = (squares: ReturnType<typeof controlOf>): string[] => squares.squares().map(squareName).sort();
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);

const cardCalled = (id: string): Card => CARDS.find((card) => card.id === id) as Card;

/** The one colour a card of these two kits is paid in, and how many crystals. */
const priceOf = (id: string): { readonly color: string; readonly count: number } => {
  const cost = cardCalled(id).cost as Record<string, number>;
  const color = Object.keys(cost)[0] as string;
  return { color, count: cost[color] as number };
};

/**
 * A match where that camp holds the card and just enough crystals of its colour
 * — one of them being the crystal the turn begins with, consecrated right away.
 */
const holding = (by: typeof LOWER | typeof UPPER, id: string, position: string) => {
  const { color, count } = priceOf(id);
  const mine: SideStart = {
    deck: ['one', 'two', 'three'],
    hand: [id],
    crystals: { available: Array.from({ length: count - 1 }, () => color), spent: [] },
  };
  const other: SideStart = { deck: ['a', 'b'] };
  const start: Record<'lower' | 'upper', SideStart> =
    by === LOWER ? { lower: mine, upper: other } : { lower: other, upper: mine };
  const made = newMatch(parsePosition(position), RULES, start, by, CARDS);
  return play(made.match, { type: 'consecrate', by, color } as Action).match;
};

const played = (id: string, position: string, choices: string[], extra: Record<string, unknown> = {}) => {
  const { color, count } = priceOf(id);
  const before = holding(LOWER, id, position);
  const action = {
    type: 'playCard',
    by: LOWER,
    card: id,
    choices: choices.map(s),
    pay: Array.from({ length: count }, () => color),
    ...extra,
  } as Action;
  return { before, ...play(before, action), action };
};

const refusal = (events: readonly { type: string }[]) =>
  (events.find((event) => event.type === 'refused') as { because: string } | undefined)?.because;

/** A hero each side, far apart: what each card is added to. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/**
 * Every card of a class as `Docs/classes/<class>.md` prints it — the id and the
 * price, read out of the document rather than copied here.
 *
 * Its rows give one card a line: `| **Repousser** \`push-back\` | 2 blanc | … |`.
 * The backticked word and the two that follow are the data; the French name is a
 * translation (`language.md`).
 *
 * **One file per class since the 2026-10-15**, so there is nothing to scope by:
 * every card row of the file belongs to that class. Before, a single 520-line
 * `Docs/classes/` held the six, and the reader had to find the right `##`
 * heading and stop at the next one.
 */
const inTheDocument = (heroClass: string): { id: string; count: number; color: string }[] => {
  const text = readFileSync(`Docs/classes/${heroClass}.md`, 'utf8');
  const COLORS: Record<string, string> = { blanc: 'white', bleu: 'blue', noir: 'black', vert: 'green', rouge: 'red' };
  const found: { id: string; count: number; color: string }[] = [];
  for (const line of text.split('\n')) {
    const row = /^\| \*\*[^*]+\*\* `([a-z-]+)` \| (\d+) (\w+) \|/.exec(line);
    if (row?.[1] !== undefined) {
      found.push({ id: row[1], count: Number(row[2]), color: COLORS[row[3] as string] as string });
    }
  }
  return found;
};

describe('the twelve, against the document', () => {
  it('holds exactly the cards `Docs/classes/` prints, with their prices', () => {
    for (const [heroClass, file] of [
      ['hunter', hunter],
      ['mage', mage],
    ] as const) {
      const written = inTheDocument(heroClass);
      // The document is the source: if it grows a card, this turns red until the
      // data grows one too.
      expect(written.length, heroClass).toBeGreaterThan(0);
      expect((file as readonly { id: string }[]).map((card) => card.id), heroClass).toEqual(written.map((one) => one.id));
      for (const one of written) {
        expect(cardCalled(one.id).cost, one.id).toEqual({ [one.color]: one.count });
      }
    }
  });

  it('is judged clean by the validator, with the rules of the repository', () => {
    expect(problemsWith(hunter, RULES)).toEqual([]);
    expect(problemsWith(mage, RULES)).toEqual([]);
    // And the two kits together: no id is in both files.
    expect(problemsWith(CARDS, RULES)).toEqual([]);
  });

  it('is paid in four colours, and the rules know all four', () => {
    // `red` joined on 2026-10-12 with the Wildfire, the first card to use it.
    const used = [...new Set(CARDS.map((card) => Object.keys(card.cost)[0] as string))].sort();
    expect(used).toEqual(['blue', 'green', 'red', 'white']);
    for (const color of used) expect(RULES.colors).toContain(color);
  });
});

/**
 * **The four cards of story 3.11, judged and played from their own files.**
 *
 * The first review of 3.11 found that nothing imported `priest.json` nor
 * `druid.json`: the tests played **copies**, with other prices and other ids,
 * and removing both files from `check-cards` would have turned nothing red. The
 * end criterion of the story — *« les trois cartes se jouent pour de vrai, en
 * données, dans `packages/cards/` »* — was held by nothing.
 *
 * ⚠️ These two kits are **partial** on purpose: only the cards that can be
 * written today are in them. So they are confronted to `Docs/classes/` card by
 * card, not as whole lists — the other way would demand every card of both
 * classes, and most of them need mechanisms nobody has built.
 */
describe('the Priest and the white Druid, from their own files (3.11)', () => {
  const PARTIAL = [
    ['priest', priest],
    ['druid', druid],
  ] as const;

  it('are judged clean by the validator, with the rules of the repository', () => {
    expect(problemsWith(priest, RULES)).toEqual([]);
    expect(problemsWith(druid, RULES)).toEqual([]);
  });

  it('each carry the price `Docs/classes/` prints for them', () => {
    for (const [heroClass, file] of PARTIAL) {
      const written = inTheDocument(heroClass);
      for (const one of file as readonly { id: string }[]) {
        const row = written.find((each) => each.id === one.id);
        expect(row, `${one.id} is in Docs/classes/${heroClass}.md`).toBeDefined();
        expect(cardCalled(one.id).cost, one.id).toEqual({ [(row as { color: string }).color]: (row as { count: number }).count });
      }
    }
  });

  it('anointing gives a token to a friendly unit, the hero included', () => {
    const position = `c1:pikeman@lower/cross:1 ${BARE}`;
    const onMinion = played('anointing', position, ['c1']);
    expect(types(onMinion.events)).toEqual(['cardPlayed', 'crystalsSpent', 'armorGiven']);
    expect(onMinion.match.board.unitAt(s('c1'))?.armor).toBe(1);

    // And on the hero, because no card of this game protects him alone.
    const onHero = played('anointing', position, ['d1']);
    expect(onHero.match.board.unitAt(s('d1'))?.armor).toBe(1);
  });

  it('anointing refuses an enemy unit', () => {
    expect(refusal(played('anointing', `d2:orc@upper ${BARE}`, ['d2']).events)).toBe('badChoice');
  });

  it('bark gives a token to every friendly unit of a three-by-three, and none to the enemy', () => {
    const crowd = ['c1:pikeman@lower/cross:1', 'd2:archer@lower/ray:4:n', 'c2:orc@upper', BARE].join(' ');
    const { match, events } = played('bark', crowd, ['d1']);

    // Round d1: c1, d2 and d1 itself are the lower camp's; c2 is the enemy's.
    expect(types(events).filter((type) => type === 'armorGiven')).toHaveLength(3);
    for (const where of ['c1', 'd1', 'd2']) expect(match.board.unitAt(s(where))?.armor, where).toBe(1);
    expect(match.board.unitAt(s('c2'))?.armor).toBeUndefined();
  });

  it('hardwood lays ONE wood on a free square beside a chosen minion', () => {
    const position = `c1:pikeman@lower/cross:1 ${BARE}`;
    const { match, events } = played('hardwood', position, ['c1', 'b2']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'grounded']);
    // What `Docs/classes/` promises of it: arrows do not cross it, units do,
    // and it stays. **And it says it is a wood** (3.16), which is what lets the
    // Awaken lift it and a fire burn it.
    expect(match.board.terrainAt(s('b2'))).toEqual({
      blocksMovement: 'nobody',
      blocksSight: true,
      moveCost: 1,
      name: 'wood',
    });
    expect(match.board.terrain()).toHaveLength(1);
  });

  it('hardwood refuses a square that is not next to the minion, and one that is taken', () => {
    const position = `c1:pikeman@lower/cross:1 b2:orc@upper ${BARE}`;
    expect(refusal(played('hardwood', position, ['c1', 'g7']).events)).toBe('badChoice');
    expect(refusal(played('hardwood', position, ['c1', 'b2']).events)).toBe('badChoice');
  });

  it('grove lays a wood on EVERY free square beside the minion, and none under a unit', () => {
    const position = `c3:pikeman@lower/cross:1 c4:orc@upper ${BARE}`;
    const { match, events } = played('grove', position, ['c3']);

    // c3's neighbours are b2 b3 b4 c2 c4 d2 d3 d4 — c4 holds the orc, so seven.
    expect(types(events).filter((type) => type === 'grounded')).toHaveLength(7);
    expect(match.board.terrainAt(s('c4'))).toBeUndefined();
    expect(match.board.terrainAt(s('c3'))).toBeUndefined();
  });

  it('grove costs four, and hardwood one — the two prices settled on 2026-10-11', () => {
    // The point of the two numbers: eight woods at once must not be cheaper per
    // wood than planting them one by one would ever be worth.
    expect(cardCalled('grove').cost).toEqual({ white: 4 });
    expect(cardCalled('hardwood').cost).toEqual({ white: 1 });
  });
});

describe('the Hunter, played', () => {
  it('push-back pushes an enemy minion one square straight away from the hero', () => {
    const { match, events } = played('push-back', `${BARE} d3:orc@upper`, ['d3']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'pushed']);
    // Straight away from the hero: from d1 through d3 the line runs north, so
    // the orc lands on d4 — one square, never two.
    expect(events[2]).toEqual({ type: 'pushed', side: 'upper', id: 'orc', from: s('d3'), to: s('d4') });
    expect(match.board.unitAt(s('d4'))?.id).toBe('orc');
  });

  it('push-back pushes a HERO too — the card says so in as many words', () => {
    const { match, events } = played('push-back', 'd1:king@lower/move-1/hero f3:queen@upper/move-1/hero', ['f3']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'pushed']);
    expect(match.board.unitAt(s('g4'))?.hero).toBe(true);
  });

  it('snare lays an object in its own camp, and the first enemy minion to come in dies', () => {
    const laid = played('snare', BARE, ['b2']);
    expect(types(laid.events)).toEqual(['cardPlayed', 'crystalsSpent', 'laid']);
    expect(laid.match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });

    // Outside its own camp: refused. The lower camp is rows one and two.
    expect(refusal(played('snare', BARE, ['b5']).events)).toBe('badChoice');

    // And a square that already hides one is refused too: replacing it in
    // silence would spend a crystal for nothing (review 3.8).
    expect(refusal(played('snare', `b2:killer@lower ${BARE}`, ['b2']).events)).toBe('badChoice');
    // Its own camp's object, or the enemy's: either way the square is taken.
    expect(refusal(played('snare', `b2:killer@upper ${BARE}`, ['b2']).events)).toBe('badChoice');

    // And now an enemy minion walks in. A fresh match, the object already laid.
    const position = 'b2:killer@lower d1:king@lower/move-1/hero b3:orc@upper/move-1 d8:queen@upper/move-1/hero';
    const sprung = play(holding(UPPER, 'bolt', position), { type: 'move', by: UPPER, from: s('b3'), to: s('b2') } as Action);
    expect(types(sprung.events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
    expect(sprung.match.board.unitAt(s('b2'))).toBeUndefined();
    expect(sprung.match.board.itemAt(s('b2'))).toBeUndefined();
  });

  it('snare never touches a hero: he walks over it, and it waits on', () => {
    const position = 'b2:killer@lower d1:king@lower/move-1/hero b3:queen@upper/move-1/hero';
    const over = play(holding(UPPER, 'bolt', position), { type: 'move', by: UPPER, from: s('b3'), to: s('b2') } as Action);

    expect(types(over.events)).toEqual(['moved', 'activationsSpent']);
    expect(over.match.board.unitAt(s('b2'))?.hero).toBe(true);
    expect(over.match.board.itemAt(s('b2'))).toEqual({ does: 'killer', side: 'lower' });
    expect(over.match.over).toBeUndefined();
  });

  it('retreat moves the hero two squares, and only away from every enemy', () => {
    // The enemy HERO counts as an enemy too: *farther from every one of them*.
    // Put at h8 so that stepping west is farther from both.
    const position = 'd4:king@lower/move-1/hero f4:orc@upper h8:queen@upper/move-1/hero';
    const away = played('retreat', position, ['b4']);

    expect(types(away.events)).toEqual(['cardPlayed', 'crystalsSpent', 'teleported']);
    expect(away.match.board.unitAt(s('b4'))?.hero).toBe(true);

    // Towards the orc, at the same distance: refused, because it is not away.
    expect(refusal(played('retreat', position, ['f2']).events)).toBe('badChoice');
  });

  it('second-wind turns a shooter WHERE THE PLAYER SAYS, and hands an activation back', () => {
    const position = 'd1:king@lower/move-1/hero c4:archer@lower/ray:3:n d8:queen@upper/move-1/hero';
    const { before, match, events } = played('second-wind', position, ['c4'], { facing: 'w' });

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'faced', 'activationGiven']);
    expect(match.board.unitAt(s('c4'))?.coverage).toEqual({ shape: 'ray', range: 3, facing: 'w' });
    expect(match.sides.lower.activations).toBe(before.sides.lower.activations + 1);
    // **One**, and the number is on the card: the event says what is left.
    expect(events[3]).toEqual({ type: 'activationGiven', side: 'lower', id: 'archer', left: 2 });

    // Without a direction the card is refused: the card prints none (3.8).
    expect(refusal(played('second-wind', position, ['c4']).events)).toBe('noFacingGiven');
  });

  it("hunters-eye gives a shooter TWO squares more of range, until the turn ends", () => {
    // The archer stands on c2, not c4: from c4 a ray of three already reaches
    // c7, and the eighth row stops it — so +1 and +2 would read the same, and
    // the number on the card would be held by nothing (review 3.8).
    const position = 'd1:king@lower/move-1/hero c2:archer@lower/ray:3:n d8:queen@upper/move-1/hero';
    const { before, match } = played('hunters-eye', position, ['c2']);

    const reach = (one: Match) => names(controlOf(boardInForce(one).unitAt(s('c2')) as never, boardInForce(one)));
    expect(reach(before)).toEqual(['c3', 'c4', 'c5']);
    // Two more, counted: c6 AND c7.
    expect(reach(match)).toEqual(['c3', 'c4', 'c5', 'c6', 'c7']);

    // It lets go at the end of the turn, and the archer sees three again.
    const next = play(match, { type: 'endTurn', by: LOWER } as Action).match;
    expect(reach(next)).toEqual(['c3', 'c4', 'c5']);
  });

  it('precision-shot kills a minion six squares off, through everything in the way', () => {
    // A wall of bodies between the hero and the target: the shot ignores them.
    const position = 'd1:king@lower/move-1/hero d2:orc@upper d3:orc-2@upper d7:orc-3@upper d8:queen@upper/move-1/hero';
    const { match, events } = played('precision-shot', position, ['d7']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
    expect(events[2]).toEqual({ type: 'killed', side: 'upper', id: 'orc-3', square: s('d7'), by: 'precision-shot' });
    expect(match.board.unitAt(s('d7'))).toBeUndefined();
    // The bodies it shot through are all still there.
    expect(match.board.unitAt(s('d2'))?.id).toBe('orc');
    expect(match.board.unitAt(s('d3'))?.id).toBe('orc-2');
  });

  it('precision-shot never kills a hero — a card from the hand costs material, never the match', () => {
    const position = 'd1:king@lower/move-1/hero d6:queen@upper/move-1/hero';
    expect(refusal(played('precision-shot', position, ['d6']).events)).toBe('badChoice');
  });
});

describe('the Mage, played', () => {
  it('force-wall lays walled, opaque ground next to one of your units', () => {
    const position = 'd1:king@lower/move-1/hero c4:guard@lower/cross:1 d8:queen@upper/move-1/hero';
    const { match, events } = played('force-wall', position, ['c4', 'c5']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'grounded', 'held']);
    expect(match.board.blocksMovement(LOWER).has(s('c5'))).toBe(true);
    expect(match.board.blocksMovement(UPPER).has(s('c5'))).toBe(true);
    expect(match.board.cover().has(s('c5'))).toBe(true);

    // A square next to nothing of yours is refused.
    expect(refusal(played('force-wall', position, ['c4', 'h8']).events)).toBe('badChoice');
  });

  it('force-wall covers the terrain it is laid on, and gives it back two hand-overs later', () => {
    // A hill under the wall: when the wall goes, the hill is there again — a
    // card that does not last must not erase something permanent (3.2).
    const position = 'd1:king@lower/move-1/hero c4:guard@lower/cross:1 c5:range-up-1 d8:queen@upper/move-1/hero';
    let match = played('force-wall', position, ['c4', 'c5']).match;
    expect(match.board.terrainAt(s('c5'))?.rangeBonus).toBeUndefined();

    match = play(match, { type: 'endTurn', by: LOWER } as Action).match;
    match = play(match, { type: 'consecrate', by: UPPER, color: 'white' } as Action).match;
    match = play(match, { type: 'endTurn', by: UPPER } as Action).match;

    expect(match.board.terrainAt(s('c5'))?.rangeBonus).toBe(1);
    expect(match.board.blocksMovement(UPPER).has(s('c5'))).toBe(false);
  });

  it('frost-chains puts an enemy to sleep: it cannot act, AND it holds nothing', () => {
    const position = 'd1:king@lower/move-1/hero f4:orc@upper/cross:1/move-1 d8:queen@upper/move-1/hero';
    const { before, match, events } = played('frost-chains', position, ['f4']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'held', 'held']);
    expect(frozen(before, 'orc')).toBe(false);
    expect(frozen(match, 'orc')).toBe(true);
    // Asleep is not merely still: the four squares it held are open (2026-10-03).
    const held = (one: Match) => names(controlOf(boardInForce(one).unitAt(s('f4')) as never, boardInForce(one)));
    expect(held(before)).toEqual(['e4', 'f3', 'f5', 'g4']);
    expect(held(match)).toEqual([]);

    // **Two** hand-overs — this turn and the one facing it. It is still asleep
    // for the whole of the enemy turn, and wakes at the end of it.
    const theirs = play(match, { type: 'endTurn', by: LOWER } as Action).match;
    expect(frozen(theirs, 'orc')).toBe(true);
    expect(held(theirs)).toEqual([]);

    const back = play(
      play(theirs, { type: 'consecrate', by: UPPER, color: 'white' } as Action).match,
      { type: 'endTurn', by: UPPER } as Action,
    ).match;
    expect(frozen(back, 'orc')).toBe(false);
    expect(held(back)).toEqual(['e4', 'f3', 'f5', 'g4']);
  });

  it('dispel takes an enemy unit quiet until the end of your turn — and nothing more', () => {
    const position = 'd1:king@lower/move-1/hero f4:orc@upper/cross:1/move-1 d8:queen@upper/move-1/hero';
    const { before, match, events } = played('dispel', position, ['f4']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'held']);
    const held = (one: Match) => names(controlOf(boardInForce(one).unitAt(s('f4')) as never, boardInForce(one)));
    expect(held(before)).toEqual(['e4', 'f3', 'f5', 'g4']);
    expect(held(match)).toEqual([]);
    // It is NOT asleep: Dispel costs one and does half the work of the Chains.
    expect(frozen(match, 'orc')).toBe(false);

    // **One** hand-over, and the number is held here: the orc holds its four
    // squares again the moment the lower camp ends its turn (review 3.8).
    const next = play(match, { type: 'endTurn', by: LOWER } as Action).match;
    expect(held(next)).toEqual(['e4', 'f3', 'f5', 'g4']);
  });

  it('swap exchanges two of your units, anywhere on the board', () => {
    const position = 'd1:king@lower/move-1/hero a1:guard@lower/cross:1 h8:melee@lower/star:1 d8:queen@upper/move-1/hero';
    const { match, events } = played('swap', position, ['a1', 'h8']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'swappedPlaces']);
    expect(match.board.unitAt(s('h8'))?.id).toBe('guard');
    expect(match.board.unitAt(s('a1'))?.id).toBe('melee');
  });

  it('bolt kills a minion four squares off, with nothing in sight of it', () => {
    const position = 'd1:king@lower/move-1/hero d2:orc@upper d5:orc-2@upper d8:queen@upper/move-1/hero';
    const { match, events } = played('bolt', position, ['d5']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
    expect(match.board.unitAt(s('d5'))).toBeUndefined();
    expect(match.board.unitAt(s('d2'))?.id).toBe('orc');
    // Five squares off is out of reach.
    expect(refusal(played('bolt', `${position} d6:orc-3@upper`, ['d6']).events)).toBe('badChoice');
  });

  it('blink teleports the hero three squares, onto a free and unheld square', () => {
    const position = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';
    const { match, events } = played('blink', position, ['d4']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'teleported']);
    expect(match.board.unitAt(s('d4'))?.hero).toBe(true);

    // A square an enemy holds is refused — the hero never walks into one.
    const watched = 'd1:king@lower/move-1/hero e5:orc@upper/cross:1 d8:queen@upper/move-1/hero';
    expect(refusal(played('blink', watched, ['e4']).events)).toBe('badChoice');
  });
});

/**
 * **The two cards of story 3.16 that belong to a class**, played from their own
 * files — the Mage's Wildfire and the white Druid's Awaken.
 *
 * Read out of `mage.json` and `druid.json`, never recopied: that is the blocker
 * the first review of 3.11 found, and the end criterion of this story is the
 * same one — *« trois cartes se jouent pour de vrai, en données »*.
 */
describe('the Wildfire and the Awaken, from their own files (3.16)', () => {
  /** Four woods round c2, a mountain beside them, and a fortress: three names, one card each. */
  const GROUND = [
    'c1:name-wood+blocks-sight',
    'c2:name-wood+blocks-sight',
    'c3:name-wood+blocks-sight',
    'b2:name-wood+blocks-sight',
    'd2:name-mountain+blocks-sight+range-up-1',
    'a4:name-fortress+blocks-sight+protects',
    'g6:name-wood+blocks-sight',
  ].join(' ');
  const named = (match: { board: { terrain(): readonly (readonly [number, { name?: string }])[] } }, name: string) =>
    match.board
      .terrain()
      .filter(([, ground]) => ground.name === name)
      .map(([square]) => squareName(square));

  it('wildfire burns the wood it names, and ONE of them', () => {
    const { match, events } = played('wildfire', `${GROUND} ${BARE}`, ['c2']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'razed']);
    expect(named(match, 'wood')).toEqual(['c1', 'b2', 'c3', 'g6']);
  });

  it('wildfire touches NEITHER the mountain NOR the fortress — the test the whole story is for', () => {
    expect(refusal(played('wildfire', `${GROUND} ${BARE}`, ['d2']).events)).toBe('badChoice');
    expect(refusal(played('wildfire', `${GROUND} ${BARE}`, ['a4']).events)).toBe('badChoice');
  });

  it('wildfire touches no terrain written with NO name at all', () => {
    // Every terrain of the game before 3.16 is anonymous, and stays out of reach.
    const anonymous = `e4:blocks-sight ${BARE}`;
    expect(refusal(played('wildfire', anonymous, ['e4']).events)).toBe('badChoice');
  });

  it('wildfire finds nothing on a bare square', () => {
    expect(refusal(played('wildfire', BARE, ['e4']).events)).toBe('badChoice');
  });

  it('awaken lifts every free wood of its zone, and leaves the rest standing', () => {
    const { match, events } = played('awaken', `${GROUND} ${BARE}`, ['c2']);

    // Round c2: c1, c2, c3 and b2 are woods; d2 is a mountain; g6 is far off.
    const risen = events.filter((event) => event.type === 'summoned');
    expect(risen).toHaveLength(4);
    expect(named(match, 'wood')).toEqual(['g6']);
    expect(named(match, 'mountain')).toEqual(['d2']);
    // Each square says both things, in that order.
    expect(types(events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'razed',
      'summoned',
      'razed',
      'summoned',
      'razed',
      'summoned',
      'razed',
      'summoned',
    ]);
  });

  it('awaken stands up what the card prints: inert, one token of armour, holding its four neighbours', () => {
    const { match, events } = played('awaken', `${GROUND} ${BARE}`, ['c2']);
    const risen = events.filter((event) => event.type === 'summoned').map((event) => (event as { id: string }).id);

    expect(new Set(risen).size).toBe(4);
    expect(match.sides.lower.inert).toEqual(risen);
    expect(match.board.unitAt(s('c2'))?.armor).toBe(1);
    expect(match.board.unitAt(s('c2'))?.coverage).toEqual({ shape: 'cross', range: 1 });
  });

  it('AWAKEN LEAVES A WOOD SOMEBODY STANDS IN, and raises nothing there', () => {
    // **The decision of the 2026-10-12.** The zone asks for a free square, so an
    // occupied wood is never in it: the terrain stays, the shelter with it. The
    // other reading would have stripped the shelter off whoever hid there.
    const { match, events } = played('awaken', `${GROUND} c3:orc@upper ${BARE}`, ['c2']);

    expect(events.filter((event) => event.type === 'summoned')).toHaveLength(3);
    expect(named(match, 'wood')).toEqual(['c3', 'g6']);
    expect(match.board.unitAt(s('c3'))?.id).toBe('orc');
  });

  it('AWAKEN FINDS NOTHING, AND SAYS SO — six crystals do not vanish in silence', () => {
    // **The test the story promised and the first pass did not write** (line
    // 198), and the decision that came with it on the 2026-10-12: an effect
    // whose zone comes back empty **says so**. A lone wood with an enemy
    // standing in it — the choice allows the square (it carries a wood), the
    // zone refuses it (it is taken), and nothing is left to raise.
    //
    // Before `noSquareToTouch`, this played the most expensive card of the
    // repository for six white crystals and answered with silence.
    const { match, events } = played('awaken', `d4:name-wood+blocks-sight d4:orc@upper ${BARE}`, ['d4']);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'noSquareToTouch']);
    expect(events[2]).toMatchObject({ does: 'raise', square: s('d4') });
    // Nothing moved: the wood is still there, and so is whoever stood in it.
    expect(match.board.terrainAt(s('d4'))?.name).toBe('wood');
    expect(match.board.unitAt(s('d4'))?.id).toBe('orc');
  });

  it('what the Druid plants is a wood, and the Awaken lifts it — the two cards meet', () => {
    // Hardwood lays the terrain, and the terrain says it is a wood. Without
    // that word the Awaken would never find what its own kit planted.
    const planted = played('hardwood', `c1:pikeman@lower/cross:1 ${BARE}`, ['c1', 'b2']);
    expect(planted.match.board.terrainAt(s('b2'))?.name).toBe('wood');
  });
});
