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
  neighbors,
  newMatch,
  parsePosition,
  renderPosition,
  play,
  problemsWith,
  squareFromName,
  squareName,
} from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { cardsOnDisk } from '@card/simulation';

/**
 * **The cards of each class, read from the folders** (4.1.4). A card used to be
 * in the file named after its class; it now says so itself, with `heroClass`.
 */
const CATALOGUE = cardsOnDisk().everything();
const ofClass = (heroClass: string) => CATALOGUE.filter((card) => card.heroClass === heroClass);
const hunter = ofClass('hunter');
const mage = ofClass('mage');
const priest = ofClass('priest');
const druid = ofClass('druid');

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
const holding = (by: typeof LOWER | typeof UPPER, id: string, position: string, seed?: number) => {
  const { color, count } = priceOf(id);
  const mine: SideStart = {
    deck: ['one', 'two', 'three'],
    hand: [id],
    crystals: { available: Array.from({ length: count - 1 }, () => color), spent: [] },
  };
  const other: SideStart = { deck: ['a', 'b'] };
  const start: Record<'lower' | 'upper', SideStart> =
    by === LOWER ? { lower: mine, upper: other } : { lower: other, upper: mine };
  const made = newMatch(parsePosition(position), RULES, start, by, CARDS, seed === undefined ? undefined : { seed, made: 0 });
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
      // **Sorted, since 4.1.4**: the cards are read from their folders, so the
      // order is the one the disk gives, not the one the document prints.
      expect([...(file as readonly { id: string }[])].map((card) => card.id).sort(), heroClass).toEqual(
        written.map((one) => one.id).sort(),
      );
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

  it('is paid in five colours, and the rules know all five', () => {
    // `red` joined on 2026-10-12 with the Wildfire; **`black` on 2026-10-19**,
    // with the first two cards of the black Druid — Necrosis and Old Stump.
    const used = [...new Set(CARDS.map((card) => Object.keys(card.cost)[0] as string))].sort();
    expect(used).toEqual(['black', 'blue', 'green', 'red', 'white']);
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

  it('grove costs four green and hardwood one — the whole wood package is GREEN', () => {
    // The point of the two numbers: eight woods at once must not be cheaper per
    // wood than planting them one by one would ever be worth (2026-10-11).
    //
    // ⚠️ **And the two are the same colour since 2026-12-09** — which reverses
    // a decision taken on purpose on 2026-10-20, and written right here: *«
    // planting in numbers is a harvest, which belongs to the green Druid; the
    // white one plants a shelter. Whoever wants both plays two colours. »*
    //
    // The user settled it the other way, twice: *« animation devrait être vert
    // en fait, on a dit druide vert croissance, invocation »*, then *« futaie
    // aussi »*. The axis of `piste-classes-couleurs.md` gives the green Druid
    // « croissance, invocation », so planting wood and raising creatures from it
    // both belong there — and the white Druid keeps « symbiose, régénération »,
    // the Bark that armours. STORY-4.6.
    expect(cardCalled('grove').cost).toEqual({ green: 4 });
    expect(cardCalled('hardwood').cost).toEqual({ green: 1 });
    expect(cardCalled('awaken').cost).toEqual({ green: 6 });
    // ⚠️ **Et le Cycle est devenu vert à la story 4.7**, quand la carte a été
    // refaite : elle ne recycle que des créatures **vertes**, donc une carte
    // blanche qui agit sur du vert aurait obligé à consacrer deux couleurs pour
    // en profiter. Son prix est passé de 3 blancs à 4 verts.
    expect(cardCalled('cycle').cost).toEqual({ green: 4 });
    // The control case: what stayed white, so the test says a colour and not a
    // blanket. Without it, « everything is green » would pass just as well.
    expect(cardCalled('bark').cost).toEqual({ white: 2 });
    expect(cardCalled('anointing').cost).toEqual({ white: 1 });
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

  it('awaken stands up what the card prints: inert, THREE tokens of armour, walking, holding its four neighbours', () => {
    // ⚠️ **Trois chiffres, et deux ont changé le 2026-12-08** : les arbres
    // marchent d'une case et encaissent **trois** coups, non plus un. Tranché
    // par l'utilisateur — *« les arbres peuvent marcher d'une case, c'est un
    // minion qui peut se déplacer »* — parce que la phrase de la carte
    // promettait déjà la marche et que la donnée ne la donnait pas. Voir
    // STORY-4.5, **D7 pour la marche, D11 pour l'armure**.
    //
    // ⚠️ **Ce commentaire a dit « cinq coups »** jusqu'au 2026-12-08, pendant
    // que le titre de ce test disait *THREE* et son assertion `toBe(3)` : D7
    // avait posé 5, **D11** l'a ramenée à 3, et j'avais corrigé le titre et
    // l'assertion sans relire le commentaire à côté *(majeur 63, passe 7)*.
    const { match, events } = played('awaken', `${GROUND} ${BARE}`, ['c2']);
    const risen = events.filter((event) => event.type === 'summoned').map((event) => (event as { id: string }).id);

    expect(new Set(risen).size).toBe(4);
    expect(match.sides.lower.inert).toEqual(risen);
    // ⚠️ **Trois jetons, et c'est son plancher** — *« Un arbre doit être solide
    // donc 3 armure minimum »*, le 2026-12-08, après qu'il a refusé le prix que
    // cinq jetons entraînaient. STORY-4.5, décision D11.
    expect(match.board.unitAt(s('c2'))?.armor).toBe(3);
    expect(match.board.unitAt(s('c2'))?.speed).toBe(1);
    expect(match.board.unitAt(s('c2'))?.coverage).toEqual({ shape: 'cross', range: 1 });
    // ⚠️ **Et ses DÉGÂTS, qui sont la promesse centrale de la story 4.6** —
    // majeur 14 de la passe 2 : la ligne qui les pose sur le plateau
    // *(`summoned`, `spell.ts`)* n'était tenue par **rien**. Supprimée, la suite
    // restait verte à 2802 — ce test lisait l'armure, la vitesse et la portée,
    // et pas eux.
    //
    // C'est **tout le chemin** qui est épinglé ici : la carte de l'Arbre
    // imprime `damage: 3`, l'effet de l'Animation la **nomme**, et le plateau
    // le porte.
    expect(match.board.unitAt(s('c2'))?.damage).toBe(3);
    // Et les **quatre** arbres, pas seulement celui de la case visée — les
    // quatre bois de la zone. `d2` est une **montagne** : elle n'est pas un
    // bois, l'Animation ne la lève pas, et c'est ce que le test d'à côté dit.
    for (const square of ['c1', 'c2', 'c3', 'b2']) {
      expect(match.board.unitAt(s(square))?.damage, square).toBe(3);
    }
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

/**
 * **The three cards of story 3.15**, played from `druid.json` — *Nécrose*,
 * *Vieille souche* and *Cycle*, the three the story 3.10 could not deliver.
 *
 * All three lay a **reaction no piece on the board carries**: it lives on the
 * match, and `watchers()` reads it beside the ones printed on pieces. Read out
 * of the file and never recopied, for the reason the first review of 3.11
 * gave: a test playing a copy proves nothing about the data the game ships.
 */
describe('Necrosis, Old Stump and Cycle, from their own file (3.15)', () => {
  const HEROES = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

  /**
   * A turn begins owing a colour, and nothing else goes through until it is
   * given: every move below starts by paying it.
   */
  const ready = (match: Match, by: typeof LOWER | typeof UPPER) =>
    match.phase === 'consecrating' ? play(match, { type: 'consecrate', by, color: 'white' } as Action).match : match;
  const handOver = (match: Match, by: typeof LOWER | typeof UPPER) =>
    play(ready(match, by), { type: 'endTurn', by } as Action);
  const strike = (match: Match, by: typeof LOWER | typeof UPPER, from: string, target: string) =>
    play(ready(match, by), { type: 'attack', by, from: s(from), target: s(target) } as Action);
  const walk = (match: Match, by: typeof LOWER | typeof UPPER, from: string, to: string) =>
    play(ready(match, by), { type: 'move', by, from: s(from), to: s(to) } as Action);

  describe('Necrosis — every enemy minion that dies feeds a spore on its own square', () => {
    const FIGHT = `c3:pikeman@lower/cross:1 c4:orc@upper ${HEROES}`;

    it('grows a spore of YOUR camp on the corpse’s square', () => {
      const { match, events } = played('necrosis', FIGHT, []);
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);
      expect(events[2]).toEqual({ type: 'watchLaid', side: 'lower', card: 'necrosis', when: 'killed', until: 2 });

      const dead = strike(match, LOWER, 'c3', 'c4');
      expect(types(dead.events)).toEqual(['killed', 'activationsSpent', 'triggered', 'summoned']);
      // The orc's own square, and the spore is the lower camp's.
      const spore = dead.match.board.unitAt(s('c4'));
      expect(spore?.side).toBe('lower');
      expect(spore?.id).toBe('necrosis-1');
      // A body and nothing else: it holds no square and it will never walk.
      expect(spore?.coverage).toBeUndefined();
      expect(spore?.speed).toBeUndefined();
    });

    it('grows NOTHING when the piece that dies is your own — the card says enemy minion', () => {
      // The orc strikes the pikeman on its own turn: a friendly death, for the
      // camp that played the card.
      const laid = played('necrosis', `c3:pikeman@lower/cross:1 c4:orc@upper/cross:1 ${HEROES}`, []).match;
      const theirs = handOver(laid, LOWER).match;
      const dead = strike(theirs, UPPER, 'c4', 'c3');

      expect(types(dead.events)).toEqual(['killed', 'activationsSpent']);
      expect(dead.match.board.unitAt(s('c3'))).toBeUndefined();
    });

    it('lets go at its date: the same kill grows nothing once your next turn has come', () => {
      // ⚠️ **This test used to claim it killed a HERO, and killed a minion**
      // (review 3.15, major 2): its assertion was true because the date had
      // come, not because of the victim. What holds *Nécrose*'s `role:
      // "minion"` is an engine test — `triggers.test.ts`, *« does not hear a
      // HERO die »* — because **no card of this repository can put a hero's
      // death in front of a reaction**: a hero struck down ends the match
      // before the reactions are read, and no shipped card may name a hero.
      const laid = played('necrosis', FIGHT, []).match;
      // Lower hands over, upper hands over: the watch is swept at the end of
      // the enemy turn, which is *« jusqu'à ton prochain tour »*.
      const theirs = handOver(laid, LOWER).match;
      const back = handOver(theirs, UPPER);
      expect(types(back.events)).toContain('watchOver');
      expect(back.match.watching).toEqual([]);

      // And now the same kill grows nothing at all.
      const dead = strike(back.match, LOWER, 'c3', 'c4');
      expect(types(dead.events)).toEqual(['killed', 'activationsSpent']);
      expect(dead.match.board.unitAt(s('c4'))).toBeUndefined();
    });
  });

  describe('Old Stump — a spore beside the creature you chose, at every death of either camp', () => {
    // The stump itself is the pikeman on c3; the fight happens far away, at
    // g6/g7, so that what grows is read beside the stump and not beside the
    // corpse.
    const FAR = `c3:pikeman@lower/cross:1 c2:orc@upper/cross:1 g6:guard@lower/cross:1 g7:orc-2@upper/cross:1 ${HEROES}`;

    it('hangs from the chosen creature, and grows a spore beside IT — not beside the corpse', () => {
      const { match, events } = played('old-stump', FAR, ['c3']);
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);
      expect(events[2]).toEqual({ type: 'watchLaid', side: 'lower', card: 'old-stump', when: 'killed', on: 'pikeman' });

      const dead = strike(match, LOWER, 'g6', 'g7');
      expect(types(dead.events)).toEqual(['killed', 'activationsSpent', 'triggered', 'summoned']);
      const grown = dead.match.board.units().find((unit) => unit.id === 'old-stump-1');
      // Beside the pikeman on c3, and nowhere near g7.
      expect(grown?.side).toBe('lower');
      expect(neighbors(s('c3')).has(grown?.square as number)).toBe(true);
    });

    it('hears a death of EITHER camp — a friendly one too', () => {
      const laid = played('old-stump', FAR, ['c3']).match;
      const theirs = handOver(laid, LOWER).match;
      const dead = strike(theirs, UPPER, 'g7', 'g6');

      expect(types(dead.events)).toEqual(['killed', 'activationsSpent', 'triggered', 'summoned']);
      expect(dead.match.board.units().some((unit) => unit.id === 'old-stump-1')).toBe(true);
    });

    it('goes with the creature it hangs from — one last rattle, then the line is swept', () => {
      const laid = played('old-stump', FAR, ['c3']).match;
      const theirs = handOver(laid, LOWER).match;
      // The orc beside it kills the chosen creature itself.
      const killed = strike(theirs, UPPER, 'c2', 'c3');
      expect(killed.match.board.unitAt(s('c3'))).toBeUndefined();

      // **It rattles one last time**, exactly as a reaction printed on a piece
      // does: who is listening is read on the board the round found, where the
      // creature was still standing (3.10). A death rattle is first of all
      // *« quand je meurs »*, and hanging it on the match changes nothing.
      expect(types(killed.events)).toEqual(['killed', 'activationsSpent', 'triggered', 'summoned']);

      // And then it is over: `whereItActs` answers nothing from here on, and
      // the sweep at the end of the turn takes the line away and says so.
      const swept = handOver(killed.match, UPPER);
      expect(types(swept.events)).toContain('watchOver');
      expect(swept.match.watching).toEqual([]);

      // The next death grows nothing at all.
      const after = strike(swept.match, LOWER, 'g6', 'g7');
      expect(types(after.events)).toEqual(['killed', 'activationsSpent']);
    });
  });

  /**
   * **Le Cycle, refait à la story 4.7** — l'ancienne carte ne faisait pas ce
   * qu'elle disait, et elle était incompréhensible pour une raison plus
   * profonde : elle imprimait un corps dont elle ne se servait que comme
   * modèle, donc tout ce qu'un joueur lisait sur elle décrivait ce modèle.
   *
   * La carte neuve, dictée par l'utilisateur le 2026-12-09 : *« le but de
   * cette carte est de recycler les créatures qui meurent (donc comme une
   * résurection) mais on ne cible que les créatures avec du mana vert »*.
   */
  describe('Cycle — your green-mana creatures come back where they died (4.7)', () => {
    /**
     * Un piège ennemi sur c4, et un **arbre** à vous qui marche dessus : c'est
     * ainsi qu'une pièce du camp bas meurt **pendant son propre tour**.
     *
     * ⚠️ **L'arbre porte sa couleur sur le plateau** — `/color-green` —, comme
     * le moteur l'écrit quand il le pose. Sans elle le filtre ne le voit pas,
     * et c'est tout l'objet de la carte.
     */
    const GROVE = `c4:killer@upper c3:tree-1@lower/cross:1/move-1/armor-3/damage-3/color-green b5:orc@upper/move-1 ${HEROES}`;

    /** L'arbre marche sur le piège et meurt là. */
    const dies = (match: Match) => walk(match, LOWER, 'c3', 'c4');

    it('grows the dead creature back AT ONCE, on its own square', () => {
      const { match, events } = played('cycle', GROVE, ['c4']);
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);

      const dead = dies(match);
      // **Dans le même coup** : il meurt et il revient, sans qu'une seconde
      // réaction attende le tour suivant — c'est ce que faisait la version 1.
      expect(types(dead.events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed', 'triggered', 'summoned']);

      const grown = dead.match.board.unitAt(s('c4'));
      expect(grown?.side).toBe('lower');
      // ⚠️ **C'est bien l'ARBRE qui repousse, et pas le Cycle** : les quatre
      // chiffres sont ceux de la carte de l'Arbre. La version 1 posait une
      // copie du Cycle lui-même — croix 1, déplacement 1, sans armure —, et
      // **aucun test ne s'en apercevait**.
      expect(grown?.coverage).toEqual({ shape: 'cross', range: 1 });
      expect(grown?.speed).toBe(1);
      expect(grown?.armor).toBe(3);
      expect(grown?.damage).toBe(3);
      // Et il repousse vert, donc le Cycle le reconnaîtra encore.
      expect(grown?.colors).toEqual(['green']);
    });

    it('leaves it dead when the card was never played — the control case', () => {
      // La même position, le même pas, sans le Cycle : rien ne repousse.
      const bare = holding(LOWER, 'cycle', GROVE);
      const dead = dies(bare);

      expect(types(dead.events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
      expect(dead.match.board.unitAt(s('c4'))).toBeUndefined();
    });

    it('gives it back the armour its CARD prints, not the tokens it had left', () => {
      // L'arbre entre blessé — un seul jeton sur les trois — et repousse
      // entier : une copie est **sa carte posée à nouveau**, pas la pièce
      // recopiée. Rien de ce qu'elle a vécu ne revient avec elle.
      const hurt = `c4:killer@upper c3:tree-1@lower/cross:1/move-1/armor-1/damage-3/color-green ${HEROES}`;
      const dead = dies(played('cycle', hurt, ['c4']).match);

      expect(dead.match.board.unitAt(s('c4'))?.armor).toBe(3);
    });

    it('is inert the turn it comes back, like anything summoned', () => {
      const dead = dies(played('cycle', GROVE, ['c4']).match);
      const grown = dead.match.board.unitAt(s('c4'));

      expect(dead.match.sides.lower.inert).toContain(grown?.id);
    });

    it('does NOT grow a creature that is not green — the whole point of the card', () => {
      // Un piquier gris meurt sur la même case, dans la même zone : rien ne
      // repousse. ⚠️ **Sans ce test, retirer `color: green` de la carte ne
      // ferait rougir personne**, et la carte recyclerait tout le plateau.
      const grey = `c4:killer@upper c3:pikeman@lower/cross:1/move-1 ${HEROES}`;
      const dead = dies(played('cycle', grey, ['c4']).match);

      expect(types(dead.events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
      expect(dead.match.board.unitAt(s('c4'))).toBeUndefined();
    });

    it('does NOT grow a creature of the other camp, green or not', () => {
      // L'arbre d'en face meurt dans la zone : ce n'est pas le vôtre, il reste
      // mort. Le mot est `whose: friend` sur la carte.
      // Sans armure, pour qu'un seul coup le tue : ce qu'on éprouve ici est
      // le camp, pas le nombre de coups.
      const theirs = `c3:pikeman@lower/cross:1 c4:tree-9@upper/cross:1/move-1/color-green ${HEROES}`;
      const laid = played('cycle', theirs, ['c4']).match;
      const dead = strike(laid, LOWER, 'c3', 'c4');

      expect(types(dead.events)).toEqual(['killed', 'activationsSpent']);
      expect(dead.match.board.unitAt(s('c4'))).toBeUndefined();
    });

    /**
     * **La zone fait neuf cases** : celle qu'on vise et ses huit voisines
     * *(décision D du 2026-12-09)*.
     *
     * ⚠️ **Le témoin est la case d'à côté**, et c'est ce qui tient le chiffre :
     * une mort à distance 1 fait repousser, une mort à distance 2 ne fait rien.
     * Un test qui ne regarderait que l'intérieur laisserait passer `within: 8`.
     */
    it('hears a death in the nine squares, and not one square further', () => {
      const far = `c4:killer@upper c3:tree-1@lower/cross:1/move-1/armor-3/color-green ${HEROES}`;

      // La zone posée sur b4 : c4 est à une case d'elle, donc dedans.
      const inside = dies(played('cycle', far, ['b4']).match);
      expect(types(inside.events)).toContain('summoned');

      // La même zone posée une case plus loin, sur a4 : c4 est à deux cases,
      // donc dehors — et rien ne repousse.
      const outside = dies(played('cycle', far, ['a4']).match);
      expect(types(outside.events)).not.toContain('summoned');
      expect(outside.match.board.unitAt(s('c4'))).toBeUndefined();
    });

    it('watches until the start of your next turn, then lets go', () => {
      const laid = played('cycle', GROVE, ['c4']).match;
      expect(laid.watching).toHaveLength(1);

      // Votre tour, puis celui d'en face : elle tient encore.
      const theirs = handOver(laid, LOWER);
      expect(types(theirs.events)).not.toContain('watchOver');

      // Au début du vôtre, elle lâche — et elle le dit.
      const mine = handOver(theirs.match, UPPER);
      expect(types(mine.events)).toContain('watchOver');
      expect(mine.match.watching).toEqual([]);

      // Et de là une mort verte ne fait plus rien pousser : le cas témoin de
      // la durée, sans quoi `turns` pourrait valoir n'importe quoi.
      const dead = dies(mine.match);
      expect(types(dead.events)).toEqual(['moved', 'activationsSpent', 'sprung', 'killed']);
    });

    /**
     * **Une mort, une repousse ; deux morts, deux repousses.** Rien ne borne le
     * nombre de résurrections, et c'est ce qui fixe le prix de la carte.
     *
     * ⚠️ **Les deux morts tiennent dans la fenêtre** : votre tour, puis celui
     * d'en face. La première est de votre fait — un arbre marche sur le piège —,
     * la seconde du leur : `killed` n'est filtré par aucun camp, donc la zone
     * entend aussi les morts du tour adverse.
     */
    /**
     * **La copie porte un nom que personne n'a porté** — et ce n'est pas une
     * question d'étiquette : c'est ce qui empêche une réaction morte de
     * revivre.
     *
     * ⚠️ **Mesuré à la relecture du 2026-12-10, majeur 5.** `freshId` ne lisait
     * ni les réactions qu'un sort a posées ni les bénédictions dépensées, donc
     * la copie reprenait le nom du mort — et une **Vieille souche accrochée à
     * cet arbre repartait**, puisque la pièce dont elle dépendait avait l'air
     * d'être debout. Le dépôt dit le contraire : *« toute réaction posée finit :
     * accrochée à une pièce, ou datée »*.
     *
     * **Le cas témoin est dans le même test** : sans le Cycle, la souche est
     * balayée. Avec lui, elle doit l'être aussi.
     */
    it('comes back under a name nobody wore, so a reaction hung on the dead one ENDS', () => {
      // Un arbre sans armure, pour qu'un seul coup le tue, et un orc voisin.
      const hung = `c3:tree-1@lower/cross:1/move-1/color-green c4:orc@upper/cross:1/move-1 ${HEROES}`;
      // ⚠️ **La partie est montée à la main** : il faut **deux** cartes en main
      // et de quoi payer les deux couleurs, ce que `played()` ne sait pas faire.
      const start: Record<'lower' | 'upper', SideStart> = {
        lower: {
          deck: ['one'],
          hand: ['cycle', 'old-stump'],
          crystals: { available: ['green', 'green', 'green', 'black', 'black', 'black', 'black'], spent: [] },
        },
        upper: { deck: ['a'] },
      };
      const begun = newMatch(parsePosition(hung), RULES, start, LOWER, CARDS).match;
      // ⚠️ **On consacre en VERT, pas en blanc** : le `ready` du dessus donne du
      // blanc, et ce camp n'en a pas besoin — il paie du noir puis du vert.
      const paid = (match: Match, by: typeof LOWER | typeof UPPER) =>
        match.phase === 'consecrating'
          ? play(match, { type: 'consecrate', by, color: 'green' } as Action).match
          : match;
      const card = (match: Match, id: string, where: string, pay: readonly string[]) =>
        play(paid(match, LOWER), { type: 'playCard', by: LOWER, card: id, choices: [s(where)], pay } as Action);
      const pass = (match: Match, by: typeof LOWER | typeof UPPER) =>
        play(paid(match, by), { type: 'endTurn', by } as Action);

      // La Vieille souche s'accroche à l'arbre.
      const stump = card(begun, 'old-stump', 'c3', ['black', 'black', 'black', 'black']);
      expect(stump.match.watching.map((watch) => watch.on)).toEqual(['tree-1']);

      // Deux prises de main plus tard, le Cycle couvre la case de l'arbre.
      const mine = pass(pass(stump.match, LOWER).match, UPPER).match;
      const laid = card(mine, 'cycle', 'c3', ['green', 'green', 'green', 'green']);
      expect(types(laid.events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);

      // L'orc tue l'arbre sur son tour : il repousse, sous un AUTRE nom.
      const dead = strike(pass(laid.match, LOWER).match, UPPER, 'c4', 'c3');
      const grown = dead.match.board.unitAt(s('c3'));
      // ⚠️ **Il repousse pour de vrai** — sans cette ligne, l'assertion du nom
      // serait vraie d'une case vide, et le test ne prouverait rien.
      expect(grown).toBeDefined();
      expect(grown?.id).not.toBe('tree-1');

      // Et la souche lâche, parce que la pièce qu'elle tenait est bien morte.
      const swept = pass(dead.match, UPPER);
      expect(types(swept.events)).toContain('watchOver');
      expect(swept.match.watching.map((watch) => watch.card)).toEqual([]);
    });

    /**
     * **Une créature empoisonnée ne revient pas empoisonnée** — la story le
     * demandait, et le test manquait *(relecture du 2026-12-10, majeur 3)*.
     *
     * **Joué pour de vrai, avec le poison du Voleur** : il frappe l'arbre, le
     * Cycle est posé, et le poison le tue au balayage de la prise de main
     * suivante. Ce qui repousse porte l'armure que **sa carte imprime**, et
     * **aucun modificateur** — une copie est sa carte posée à nouveau, jamais
     * la pièce recopiée.
     *
     * ⚠️ **L'arbre n'écrit aucune portée ici**, et c'est nécessaire : un arbre
     * qui tient ses quatre voisines met le héros Voleur en échec sur sa propre
     * case, et la sanction le tue à la fin de son tour — la partie s'arrêtait
     * avant le poison. Mesuré.
     *
     * ⚠️ **Et l'ordre compte** : le poison tue à la troisième prise de main, le
     * Cycle veille deux prises. Posé avant le poison, il a lâché quand la mort
     * arrive — mesuré aussi. Donc on empoisonne d'abord.
     */
    it('does not come back poisoned — a copy is its CARD put down again', () => {
      const bare = 'c3:tree-1@lower/move-1/armor-3/color-green c4:thief@upper/move-1/hero:thief a1:king@lower/move-1/hero';
      const start: Record<'lower' | 'upper', SideStart> = {
        lower: { deck: ['one'], hand: ['cycle'], crystals: { available: ['green', 'green', 'green'], spent: [] } },
        upper: { deck: ['a'] },
      };
      const green = (match: Match, by: typeof LOWER | typeof UPPER) =>
        match.phase === 'consecrating'
          ? play(match, { type: 'consecrate', by, color: 'green' } as Action).match
          : match;
      const pass = (match: Match, by: typeof LOWER | typeof UPPER) =>
        play(green(match, by), { type: 'endTurn', by } as Action).match;

      const begun = pass(newMatch(parsePosition(bare), RULES, start, LOWER, CARDS).match, LOWER);
      // Le Voleur empoisonne l'arbre : un changement `dies`, à sa date.
      const hit = play(green(begun, UPPER), { type: 'attack', by: UPPER, from: s('c4'), target: s('c3') } as Action);
      expect(hit.match.modifiers).toEqual([{ change: { does: 'dies' }, on: { unit: 'tree-1' }, until: 3 }]);

      // Le Cycle couvre sa case, et le poison le tue au balayage suivant.
      const mine = green(pass(hit.match, UPPER), LOWER);
      const laid = play(mine, {
        type: 'playCard',
        by: LOWER,
        card: 'cycle',
        choices: [s('c3')],
        pay: ['green', 'green', 'green', 'green'],
      } as Action).match;
      const swept = play(laid, { type: 'endTurn', by: LOWER } as Action);

      expect(types(swept.events)).toContain('summoned');
      const grown = swept.match.board.unitAt(s('c3'));
      expect(grown?.armor).toBe(3);
      // ⚠️ **Et plus aucun poison** : ni sur la copie, ni ailleurs.
      expect(swept.match.modifiers).toEqual([]);
    });

    it('grows one creature per death, and hears a death on the enemy turn too', () => {
      const two = `c4:killer@upper c3:tree-1@lower/cross:1/move-1/armor-3/damage-3/color-green b3:tree-2@lower/cross:1/move-1/color-green b4:orc@upper/cross:1/move-1 ${HEROES}`;
      const first = dies(played('cycle', two, ['c4']).match);
      expect(types(first.events)).toContain('summoned');
      expect(first.match.board.unitAt(s('c4'))).toBeDefined();

      // Le camp d'en face tue le second arbre sur son propre tour : il repousse
      // aussi, et pour le camp bas.
      const theirs = handOver(first.match, LOWER).match;
      const second = strike(theirs, UPPER, 'b4', 'b3');
      expect(types(second.events)).toContain('summoned');
      expect(second.match.board.unitAt(s('b3'))?.side).toBe('lower');
    });
  });

  /**
   * **The two things the story asked for and nothing held** — a real card in a
   * chain of causes, and a match with the three of them replayed square for
   * square (review 3.15, major 4 and major 5).
   */
  describe('the three of them, in a chain and in a replay', () => {
    it('NÉCROSE STANDS DOWN in a chain of causes: its own spore springing a snare', () => {
      // The spore grows on the corpse's square — and an enemy snare is lying
      // there. Arriving is arriving, so the snare springs and the spore dies.
      // That second death was caused by *Nécrose*, which therefore does not
      // grow a second spore on it: ADR-19, read on a card of the game and not
      // on a card of a test.
      const trapped = `c4:killer@upper c4:orc@upper c3:pikeman@lower/cross:1 ${HEROES}`;
      const laid = played('necrosis', trapped, []).match;
      const { match, events } = strike(laid, LOWER, 'c3', 'c4');

      expect(types(events)).toEqual([
        'killed',
        'activationsSpent',
        // Nécrose hears the orc die and grows a spore on c4…
        'triggered',
        'summoned',
        // …the snare springs on it and kills it…
        'sprung',
        'killed',
        // …and nothing grows again: Nécrose is in the chain of causes.
      ]);
      expect(match.board.unitAt(s('c4'))).toBeUndefined();
      expect(match.board.itemAt(s('c4'))).toBeUndefined();
    });

    it('replays square for square: the same seed gives the same match, another gives another', () => {
      // The end criterion of the story — *« une partie avec les trois se
      // rejoue à l'identique »* — which no test held (review 3.15, major 5).
      // *Vieille souche* is the one of the three that draws: it grows its
      // spore on an empty square beside the creature, picked among several.
      const crowd = `c3:pikeman@lower/cross:1 g6:guard@lower/cross:1 g7:orc@upper/cross:1 ${HEROES}`;
      const run = (seed: number) => {
        const laid = play(holding(LOWER, 'old-stump', crowd, seed), {
          type: 'playCard',
          by: LOWER,
          card: 'old-stump',
          choices: [s('c3')],
          pay: ['black', 'black', 'black', 'black'],
        } as Action).match;
        const dead = strike(laid, LOWER, 'g6', 'g7');
        return {
          board: renderPosition(dead.match.board),
          said: types(dead.events),
          draws: dead.match.draws,
        };
      };

      expect(run(2026)).toEqual(run(2026));
      expect(run(1).board).not.toEqual(run(7).board);
    });
  });
});
