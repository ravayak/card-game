import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import {
  type Action,
  type Card,
  LOWER,
  type Rules,
  boardInForce,
  controlOf,
  escapesOf,
  type Match,
  newMatch,
  parsePosition,
  play,
  problemsWith,
  squareFromName,
  squareName,
} from '@card/engine';
import defaultRules from '@card/rules/default.json';
import generic from './generic.json';

/**
 * The common cards, judged and then **played**.
 *
 * Two halves, and the second is the one that matters. The validator saying yes
 * proves nothing about whether a card can be played: an archer passed the
 * validator for a whole story while being unplayable from the hand, because
 * nobody said which way it looked (3.6). So every card here is bought, put down
 * or played for real, and what `Docs/cartes-communes.md` promises of it is
 * measured on the board.
 *
 * The data lives here and the engine is handed it (ADR-02), so this is also the
 * one place where the document and the data are confronted.
 */
const RULES = defaultRules as Rules;
const CARDS = generic as readonly Card[];
const s = squareFromName;
const names = (squares: ReturnType<typeof controlOf>): string[] => squares.squares().map(squareName).sort();

/** A hero each side, far apart, and nothing else: what each card is added to. */
const BARE = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

const cardCalled = (id: string): Card => CARDS.find((card) => card.id === id) as Card;

/** The four of the seventeen that cannot be written yet, and story 3.7 is for three of them. */
const NOT_YET = ['chamberlain', 'confessor', 'herald', 'queen'] as const;

/**
 * Every card id `Docs/cartes-communes.md` prints, read out of the document
 * itself. Its tables give one card a line, `| **Nom** \`id\` | …`, and that
 * backticked word is the data — the French name is a translation (`language.md`).
 */
const idsInTheDocument = (): string[] => {
  const text = readFileSync('Docs/cartes-communes.md', 'utf8');
  const found: string[] = [];
  for (const line of text.split('\n')) {
    const row = /^\| \*\*[^*]+\*\* `([a-z-]+)` \|/.exec(line);
    if (row?.[1] !== undefined) found.push(row[1]);
  }
  return found;
};

/**
 * A match where the lower camp holds that one card and just enough white
 * crystals to pay for it — one of them being the crystal every turn begins
 * with, consecrated right away.
 */
const holding = (id: string, position = BARE) => {
  const owed = cardCalled(id).cost['generic'] as number;
  const made = newMatch(
    parsePosition(position),
    RULES,
    {
      lower: {
        deck: ['filler'],
        hand: [id],
        crystals: { available: Array.from({ length: owed - 1 }, () => 'white'), spent: [] },
      },
      upper: { deck: ['filler'] },
    },
    LOWER,
    CARDS,
  );
  return play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
};

/** One hand-over: this camp ends its turn, and the other answers the colour it owes. */
const handOver = (match: Match): { match: Match; events: readonly { type: string }[] } => {
  const ended = play(match, { type: 'endTurn', by: match.toPlay } as Action);
  if (ended.match.phase !== 'consecrating') return ended;
  const chosen = play(ended.match, { type: 'consecrate', by: ended.match.toPlay, color: 'white' } as Action);
  return { match: chosen.match, events: [...ended.events, ...chosen.events] };
};

/**
 * The move handed over and handed back: the same camp to play, one turn later,
 * with the colour of its crystals chosen. Each camp owes a colour when its turn
 * begins (PRD 8.1), so each is answered.
 */
const nextTurn = (match: Match): { match: Match; events: readonly { type: string }[] } => {
  const first = handOver(match);
  const second = handOver(first.match);
  expect(second.match.toPlay, 'two hand-overs should give the move back').toBe(match.toPlay);
  return { match: second.match, events: [...first.events, ...second.events] };
};

/** That card played on that square, looking that way if its shape reads one. */
const playing = (id: string, where: string, facing?: string, position = BARE) => {
  const owed = cardCalled(id).cost['generic'] as number;
  const action = {
    type: 'playCard',
    by: LOWER,
    card: id,
    choices: [s(where)],
    pay: Array.from({ length: owed }, () => 'white'),
    ...(facing === undefined ? {} : { facing }),
  } as Action;
  return play(holding(id, position), action);
};

/** The unit that card put down, read off the board in force — ground, auras and all. */
const putDown = (id: string, where: string, facing?: string, position = BARE) => {
  const played = playing(id, where, facing, position);
  expect(played.events.map((event) => event.type), `${id} was refused`).not.toContain('refused');
  return { board: boardInForce(played.match), match: played.match };
};

describe('the common cards, as data', () => {
  it('can all be played — no problem the validator can find', () => {
    expect(problemsWith(generic, defaultRules)).toEqual([]);
  });

  it('are read out of Docs/cartes-communes.md, id by id', () => {
    // The document IS the list, so it is read — not recopied. Until 3.6 this test
    // compared the data to a list typed here by hand, and a card taken out of the
    // document made nothing turn red (review 3.6, m4).
    const written = idsInTheDocument();

    // Seventeen in the document, and the four that cannot be written yet are
    // named here with their reason: the Queen has no power since 2026-09-26, and
    // the Chamberlain, the Confessor and the Herald need a power the player sets
    // off himself, which the engine cannot do yet — story 3.7.
    expect(written).toHaveLength(17);
    expect(NOT_YET).toEqual(['chamberlain', 'confessor', 'herald', 'queen']);
    expect([...written].sort()).toEqual([...generic.map((card) => card.id), ...NOT_YET].sort());
  });

  it('are these thirteen, in this order', () => {
    // The order too, because `check-cards` prints its problems in it.
    expect(generic.map((card) => card.id)).toEqual([
      'archer',
      'slinger',
      'arquebusier',
      'bastion',
      'scout',
      'pavise',
      'pikeman',
      'escort',
      'halberdier',
      'jester',
      'banneret',
      'rider',
      'watchtower',
    ]);
  });

  it('cost what the document prints, and the starting stock buys what it says', () => {
    // The four tiers of the document: terrain 2 · troop 2-3 · specialist 3-4 ·
    // centrepiece 5 and up. Written in clear, card by card.
    expect(generic.map((card) => [card.id, card.cost.generic])).toEqual([
      ['archer', 3],
      ['slinger', 3],
      ['arquebusier', 3],
      ['bastion', 3],
      ['scout', 2],
      ['pavise', 2],
      ['pikeman', 2],
      ['escort', 3],
      ['halberdier', 3],
      ['jester', 2],
      ['banneret', 3],
      ['rider', 4],
      ['watchtower', 2],
    ]);

    // "In practice one takes two shooters" (the document): two archers and FIVE
    // bodies come to 18, the whole stock, and nothing is left for initiative.
    const two = 3 + 3 + 2 + 2 + 2 + 3 + 3; // archer, archer, then five bodies
    expect(two).toBe(RULES.genericCrystals);
    // Four shooters cost 12 of the 18: six crystals for the whole troop, which
    // is three pikemen and no more — "an army of shooters gets flanked".
    expect(4 * 3 + 3 * 2).toBe(RULES.genericCrystals);
  });
});

describe('the shooters — four cases on one line, and the line is the player’s choice', () => {
  it('the archer holds four squares straight ahead', () => {
    const { board } = putDown('archer', 'c2', 'n');
    const unit = board.unitAt(s('c2'));

    expect(unit?.coverage).toEqual({ shape: 'ray', range: 4, facing: 'n' });
    expect(names(controlOf(unit!, board))).toEqual(['c3', 'c4', 'c5', 'c6']);
  });

  it('the slinger holds six squares on its two forward diagonals, and NOT ONE straight ahead', () => {
    // The document's point about it: "no orthogonal square at all — it cannot
    // lock a column". d2 is chosen because neither diagonal runs off the board.
    const { board } = putDown('slinger', 'd2', 'n');
    const unit = board.unitAt(s('d2'));

    expect(unit?.coverage).toEqual({ shape: 'forwardDiagonals', range: 3, facing: 'n' });
    expect(names(controlOf(unit!, board))).toEqual(['a5', 'b4', 'c3', 'e3', 'f4', 'g5']);
    expect(names(controlOf(unit!, board))).not.toContain('d3');
  });

  it('the arquebusier holds six squares in a fan two deep', () => {
    const { board } = putDown('arquebusier', 'd2', 'n');
    const unit = board.unitAt(s('d2'));

    expect(unit?.coverage).toEqual({ shape: 'cone', range: 2, facing: 'n' });
    expect(names(controlOf(unit!, board))).toEqual(['b4', 'c3', 'd3', 'd4', 'e3', 'f4']);
  });

  it('the bastion holds its four orthogonals two deep, and never walks', () => {
    const { board, match } = putDown('bastion', 'd2');
    const unit = board.unitAt(s('d2'));

    expect(unit?.coverage).toEqual({ shape: 'cross', range: 2 });
    // Seven squares from d2: the board edge cuts the southern arm short, and a
    // card may only be put down in its own camp, rows 1-2.
    expect(names(controlOf(unit!, board))).toEqual(['b2', 'c2', 'd1', 'd3', 'd4', 'e2', 'f2']);
    // The document's "Contrôle 8", measured where nothing is cut: the same
    // printed coverage, read from d4 in open field (review 3.6, m9).
    const open = parsePosition(`d4:bastion@lower/cross:2 ${BARE}`);
    expect(names(controlOf(open.unitAt(s('d4'))!, open))).toEqual(['b4', 'c4', 'd2', 'd3', 'd5', 'd6', 'e4', 'f4']);
    expect(unit?.speed).toBeUndefined();

    // It is immobile for good: no speed, so no square is within its reach —
    // asked next turn, when it is no longer inert.
    const walk = play(nextTurn(match).match, { type: 'move', by: LOWER, from: s('d2'), to: s('d3') } as Action);
    expect(walk.events).toEqual([
      { type: 'refused', action: { type: 'move', by: LOWER, from: s('d2'), to: s('d3') }, because: 'outOfReach' },
    ]);
  });

  it('a shooter played from the hand is refused until the player says which way it looks', () => {
    const silent = playing('archer', 'c2');
    expect(silent.events).toEqual([
      {
        type: 'refused',
        action: { type: 'playCard', by: LOWER, card: 'archer', choices: [s('c2')], pay: ['white', 'white', 'white'] },
        because: 'noFacingGiven',
      },
    ]);
  });

  it('a direction that is not one of the eight is refused', () => {
    const nonsense = playing('archer', 'c2', 'north');
    expect(nonsense.events.map((event) => event.type)).toEqual(['refused']);
    expect(nonsense.events[0]).toMatchObject({ because: 'unknownFacing' });
  });

  it('a body that reads no direction is refused one', () => {
    const pointed = playing('pikeman', 'c2', 'n');
    expect(pointed.events.map((event) => event.type)).toEqual(['refused']);
    expect(pointed.events[0]).toMatchObject({ because: 'nothingToTurn' });
  });
});

describe('the bodies', () => {
  it('the pikeman holds its four neighbours', () => {
    const { board } = putDown('pikeman', 'c2');
    const unit = board.unitAt(s('c2'));

    expect(unit?.coverage).toEqual({ shape: 'cross', range: 1 });
    expect(unit?.speed).toBe(2);
    expect(names(controlOf(unit!, board))).toEqual(['b2', 'c1', 'c3', 'd2']);
  });

  it('the halberdier holds all eight', () => {
    const { board } = putDown('halberdier', 'c2');
    const unit = board.unitAt(s('c2'));

    expect(names(controlOf(unit!, board))).toEqual(['b1', 'b2', 'b3', 'c1', 'c3', 'd1', 'd2', 'd3']);
  });

  it('the pavise holds nothing, and costs the enemy four attacks', () => {
    // The document, word for word: "three armour, and it never strikes back.
    // Clearing the line it blocks costs the opponent **four attacks** — four
    // turns, if he has only ordinary troops, since a turn buys one action."
    // Three blows come off the armour, the fourth kills.
    const { board, match } = putDown('pavise', 'c2', undefined, `${BARE} c3:orc@upper/star:1`);
    const unit = board.unitAt(s('c2'));

    expect(unit?.coverage).toBeUndefined();
    expect(unit?.armor).toBe(3);
    expect(names(controlOf(unit!, board))).toEqual([]);

    const blow = { type: 'attack', by: 'upper', from: s('c3'), target: s('c2') } as Action;
    const told: string[] = [];
    let at = handOver(match).match; // the orc's camp to play
    for (let struck = 0; struck < 4; struck += 1) {
      const hit = play(at, blow);
      const first = hit.events[0] as { type: string; left?: number };
      told.push(first.type === 'armorLost' ? `armorLost ${String(first.left)}` : first.type);
      at = struck === 3 ? hit.match : nextTurn(hit.match).match;
    }

    // Three blows come off the armour — 2 left, 1 left, none left — and the
    // fourth kills. Four attacks, four turns of the enemy.
    expect(told).toEqual(['armorLost 2', 'armorLost 1', 'armorLost 0', 'killed']);
    expect(at.board.unitAt(s('c2'))).toBeUndefined();
  });

  it('the scout walks four, and holds nothing on a turn it walked', () => {
    const { board, match } = putDown('scout', 'c2');
    const unit = board.unitAt(s('c2'));

    expect(unit?.speed).toBe(4);
    // Standing still, it holds its four neighbours — it must post itself to exist.
    expect(names(controlOf(unit!, board))).toEqual(['b2', 'c1', 'c3', 'd2']);

    // Now it **walks**, four squares up the c file, and holds nothing at all.
    const ready = nextTurn(match).match;
    const walked = play(ready, { type: 'move', by: LOWER, from: s('c2'), to: s('c6') } as Action);
    expect(walked.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);

    const posted = boardInForce(walked.match);
    expect(names(controlOf(posted.unitAt(s('c6'))!, posted))).toEqual([]);
    // The word is not rubbed off its card, only what it holds this turn changes.
    expect(walked.match.board.unitAt(s('c6'))?.coverage).toEqual({ shape: 'cross', range: 1 });

    // And at the start of its next turn it holds again: it had to post itself.
    const again = boardInForce(nextTurn(walked.match).match);
    expect(names(controlOf(again.unitAt(s('c6'))!, again))).toEqual(['b6', 'c5', 'c7', 'd6']);
  });

  it('the escort holds all eight, and walks with her hero for free', () => {
    const { board, match } = putDown('escort', 'c1');
    const unit = board.unitAt(s('c1'));

    expect(names(controlOf(unit!, board))).toEqual(['b1', 'b2', 'c2', 'd1', 'd2']);

    // The hero walks d1 → d2 and **the player takes her along**, on to the square
    // he left. It costs no activation of its own: one `moved`, one `followed`.
    const ready = nextTurn(match).match;
    const walked = play(ready, {
      type: 'move',
      by: LOWER,
      from: s('d1'),
      to: s('d2'),
      bring: [{ from: s('c1'), to: s('d1') }],
    } as Action);

    expect(walked.events.map((event) => event.type)).toEqual(['moved', 'followed', 'activationsSpent']);
    expect(walked.match.board.unitAt(s('d1'))?.id).toBe('escort-1');
    expect(walked.events[2]).toMatchObject({ count: 1 });

    // And it is the **word on her card** that allows it: the Halberdier holds the
    // same eight squares and walks the same one square, and taking him along is
    // refused.
    const other = nextTurn(putDown('halberdier', 'c1').match).match;
    const dragged = play(other, {
      type: 'move',
      by: LOWER,
      from: s('d1'),
      to: s('d2'),
      bring: [{ from: s('c1'), to: s('d1') }],
    } as Action);
    expect(dragged.events.map((event) => event.type)).toEqual(['refused']);
    expect(dragged.events[0]).toMatchObject({ because: 'cannotFollow' });
  });

  it('the escort steps aside when her hero is in check — and that is mate or no mate', () => {
    // The lower hero cornered on a1. The upper pike on c3 holds b2. The upper bow
    // on a3 looks EAST for now, so it holds nothing of his: a2 is open, and he is
    // not in check — otherwise ending his own turn would kill him (PRD 4.3).
    //
    // The attacker's whole turn is spent **turning that bow south**: a2 and a1
    // become held, so he is in check and his only way out is b1 — where his
    // Escort stands.
    const corner = 'a1:king@lower/move-1/hero a3:bow@upper/ray:2:e c3:pike@upper/star:1 h8:queen@upper/move-1/hero';
    const turn = { type: 'face', by: 'upper', from: s('a3'), facing: 's' } as Action;

    const { match } = putDown('escort', 'b1', undefined, corner);
    const closing = play(handOver(match).match, turn);
    expect(closing.events.map((event) => event.type)).toEqual(['faced', 'activationsSpent']);

    const cornered = closing.match.board.heroOf(LOWER)!;
    expect(escapesOf(cornered, closing.match.board).squares().map(squareName)).toEqual(['b1']);
    // No mate: she will step aside, and take the shot meant for him.
    expect(play(closing.match, { type: 'endTurn', by: 'upper' } as Action).match.over).toBeUndefined();

    // The same position with the Halberdier's card instead — the same eight
    // squares held, the same one square of movement, **one word of difference on
    // the card** — and it is mate: his body shuts b1 like any other body.
    const plain = play(handOver(putDown('halberdier', 'b1', undefined, corner).match).match, turn).match;
    expect(escapesOf(plain.board.heroOf(LOWER)!, plain.board).squares()).toEqual([]);
    expect(play(plain, { type: 'endTurn', by: 'upper' } as Action).match.over).toEqual({
      winner: 'upper',
      because: 'checkmate',
    });
  });
});

describe('the court', () => {
  it('the jester hands his camp a crystal on every turn the hero stayed put', () => {
    const { match } = putDown('jester', 'c2');
    const unit = boardInForce(match).unitAt(s('c2'));

    expect(unit?.gives).toEqual({ crystalsIfHeroStayed: 1 });
    expect(unit?.speed).toBe(1);

    // The hero never walks, so at the start of the camp's next turn it gains two
    // crystals instead of one — and the two take the SAME colour, because a camp
    // consecrates once a turn and never twice (PRD 8.1).
    const back = nextTurn(match);
    const gained = back.events.filter((event) => event.type === 'crystalGained');
    expect(gained).toContainEqual({ type: 'crystalGained', side: LOWER, count: 2 });
    expect(back.events).toContainEqual({ type: 'consecrated', side: LOWER, color: 'white', count: 2 });
  });

  it('the banneret gives its friendly neighbours a square of movement', () => {
    const near = `${BARE} c3:pike@lower/cross:1/move-2 c5:halberdier@lower/star:1/move-1`;
    const { match } = putDown('banneret', 'c2', undefined, near);
    const board = boardInForce(match);

    expect(board.unitAt(s('c2'))?.gives).toEqual({ speed: 1 });
    // The board in force already carries the gift, so it is read off the unit and
    // never added a second time: the pikeman prints two, and standing next to the
    // banneret it walks three.
    expect(match.board.unitAt(s('c3'))?.speed).toBe(2);
    expect(board.unitAt(s('c3'))?.speed).toBe(3);
    // The hero is a neighbour too, diagonally — d1 touches c2 — so he gets it.
    expect(board.unitAt(s('d1'))?.speed).toBe(2);
    // The halberdier on c5 is three squares off: nothing.
    expect(board.unitAt(s('c5'))?.speed).toBe(1);
  });

  it('the rider goes three squares in a straight line and jumps what stands in the way', () => {
    const { match } = putDown('rider', 'c1', undefined, `${BARE} c2:orc@upper`);
    const board = boardInForce(match);

    expect(board.unitAt(s('c1'))?.moves).toBe('line');
    expect(board.unitAt(s('c1'))?.speed).toBe(3);

    // Next turn, with the orc on c2 in the way: c3 and c4 are still reachable —
    // only the square it lands on has to be free.
    const jumped = play(nextTurn(match).match, { type: 'move', by: LOWER, from: s('c1'), to: s('c4') } as Action);

    expect(jumped.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);
    // `rider-1`, not `rider`: a summoned unit is numbered, so two of the same
    // card are two pieces on the board (3.1).
    expect(jumped.match.board.unitAt(s('c4'))?.id).toBe('rider-1');
    // The orc it jumped over is untouched.
    expect(jumped.match.board.unitAt(s('c2'))?.id).toBe('orc');
  });
});

describe('the terrain card', () => {
  it('the watchtower gives whoever stands on it two more squares of range', () => {
    // An archer on c2 reaching four squares north; the tower is laid under it,
    // and it reaches six. The document: "it exchanges range for freedom."
    const position = `${BARE} c2:archer@lower/ray:4:n`;
    const { match } = putDown('watchtower', 'c2', undefined, position);
    const board = boardInForce(match);

    expect(names(controlOf(board.unitAt(s('c2'))!, board))).toEqual(['c3', 'c4', 'c5', 'c6', 'c7', 'c8']);
  });

  it('is laid in its own camp, and nowhere else', () => {
    const far = playing('watchtower', 'c5');
    expect(far.events.map((event) => event.type)).toEqual(['refused']);
    expect(far.events[0]).toMatchObject({ because: 'badChoice' });
  });
});
