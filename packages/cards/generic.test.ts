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
import { cardsOnDisk } from '@card/simulation';

/** **The common cards**: those that name no class (4.1.4). */
const generic = cardsOnDisk().everything().filter((card) => card.heroClass === undefined);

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

/**
 * The one of the seventeen that cannot be written: the Queen, whose power was
 * set aside on 2026-09-26 and has not been replaced. The other three of the four
 * that waited — the Chamberlain, the Confessor, the Herald — arrived with 3.7.
 */
const NOT_YET = ['queen'] as const;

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
        deck: ['one', 'two', 'three', 'four'],
        hand: [id],
        crystals: { available: Array.from({ length: owed - 1 }, () => 'white'), spent: [] },
      },
      upper: { deck: ['filler', 'filler', 'filler', 'filler'] },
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

    // Eighteen in the document since the Ram came in (3.16), and the one that
    // cannot be written yet is named here with its reason: the Queen has had no
    // power since 2026-09-26.
    expect(written).toHaveLength(18);
    expect(NOT_YET).toEqual(['queen']);
    expect([...written].sort()).toEqual([...generic.map((card) => card.id), ...NOT_YET].sort());
  });

  it('are these seventeen, in the order the folders give', () => {
    // The order too, because `check-cards` prints its problems in it.
    //
    // ⚠️ **It is alphabetical since 4.1.4**, and it used to be the document's:
    // a card lived in `generic.json`, in the order someone wrote them. One
    // folder per card took that away — a folder listing has one order, its
    // own — and nothing is lost: the tiers are read in the document, and the
    // prices are pinned card by card just below.
    expect(generic.map((card) => card.id)).toEqual([
      'archer',
      'arquebusier',
      'banneret',
      'chamberlain',
      'confessor',
      'escort',
      'halberdier',
      'herald',
      'jester',
      'pavise',
      'pikeman',
      'ram',
      'rider',
      'scout',
      'sentinel',
      'slinger',
      'watchtower',
    ]);
  });

  it('cost what the document prints, and the starting stock buys what it says', () => {
    // The four tiers of the document: terrain 2 · troop 2-3 · specialist 3-4 ·
    // centrepiece 5 and up. Written in clear, card by card.
    // Compared **by id**, not in order: the folders give their own (see above).
    expect(Object.fromEntries(generic.map((card) => [card.id, card.cost.generic]))).toEqual(
      Object.fromEntries([
      ['archer', 3],
      ['slinger', 3],
      ['arquebusier', 3],
      ['sentinel', 3],
      ['scout', 2],
      ['pavise', 2],
      ['pikeman', 2],
      ['escort', 3],
      ['halberdier', 3],
      ['jester', 2],
      ['chamberlain', 2],
      ['confessor', 3],
      ['banneret', 3],
      ['herald', 4],
      ['rider', 4],
      ['watchtower', 2],
      ['ram', 4],
    ]),
    );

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

  it('the sentinel holds its four orthogonals two deep, and never walks', () => {
    const { board, match } = putDown('sentinel', 'd2');
    const unit = board.unitAt(s('d2'));

    expect(unit?.coverage).toEqual({ shape: 'cross', range: 2 });
    // Seven squares from d2: the board edge cuts the southern arm short, and a
    // card may only be put down in its own camp, rows 1-2.
    expect(names(controlOf(unit!, board))).toEqual(['b2', 'c2', 'd1', 'd3', 'd4', 'e2', 'f2']);
    // The document's "Contrôle 8", measured where nothing is cut: the same
    // printed coverage, read from d4 in open field (review 3.6, m9).
    const open = parsePosition(`d4:sentinel@lower/cross:2/kind-shooter ${BARE}`);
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
  it('the watchtower pushes a shooter two squares further out, and takes what is at its feet', () => {
    // An archer on c2 reaching four squares north; the tower is laid under it,
    // and it reaches six. The document: "it exchanges range for freedom."
    const position = `${BARE} c2:archer@lower/ray:4:n/kind-shooter`;
    const { match } = putDown('watchtower', 'c2', undefined, position);
    const board = boardInForce(match);

    // ⚠️ **c3 is gone since story 4.9**, and so is the title's « two more »:
    // a terrain that gives range also lifts, and what lifts takes its
    // occupant's neighbours away — « on ne PEUT PAS taper d'une tour » (the
    // user, 2026-12-10). Six reached, five held, and all of them further out.
    expect(names(controlOf(board.unitAt(s('c2'))!, board))).toEqual(['c4', 'c5', 'c6', 'c7', 'c8']);
  });

  it('is laid in its own camp, and nowhere else', () => {
    const far = playing('watchtower', 'c5');
    expect(far.events.map((event) => event.type)).toEqual(['refused']);
    expect(far.events[0]).toMatchObject({ because: 'badChoice' });
  });
});

describe('the three pieces the player sets off (3.7)', () => {
  /** That power set off on that piece, clicking those squares. */
  const setOff = (match: Match, from: string, ...clicks: string[]) =>
    play(match, { type: 'usePower', by: match.toPlay, from: s(from), choices: clicks.map(s) } as Action);

  describe('the herald', () => {
    it('hands one of his neighbours an action, and the player says which', () => {
      // Two friendly units touch him — the pikeman on c1 and the halberdier on
      // d2. The engine picks neither: the player clicks one.
      const around = `${BARE} c1:pike@lower/cross:1/move-2 d2:guard@lower/star:1/move-1`;
      const { match } = putDown('herald', 'c2', undefined, around);
      const ready = nextTurn(match).match;
      const before = ready.sides.lower.activations;

      const given = setOff(ready, 'c2', 'c1');
      expect(given.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
      expect(given.events[1]).toMatchObject({ side: LOWER, id: 'pike' });
      expect(given.match.sides.lower.activations).toBe(before + 1);
    });

    it('costs no activation of its own', () => {
      const around = `${BARE} c1:pike@lower/cross:1/move-2`;
      const ready = nextTurn(putDown('herald', 'c2', undefined, around).match).match;

      // One activation before, two after: the power spends nothing and gives one.
      expect(ready.sides.lower.activations).toBe(RULES.activationsPerTurn);
      expect(setOff(ready, 'c2', 'c1').match.sides.lower.activations).toBe(RULES.activationsPerTurn + 1);
    });

    it('cannot hand it to himself — a square is never its own neighbour', () => {
      const around = `${BARE} c1:pike@lower/cross:1/move-2`;
      const ready = nextTurn(putDown('herald', 'c2', undefined, around).match).match;

      const itself = setOff(ready, 'c2', 'c2');
      expect(itself.events.map((event) => event.type)).toEqual(['refused']);
      expect(itself.events[0]).toMatchObject({ because: 'badChoice' });
    });

    it('does it once a turn, and again the turn after', () => {
      const around = `${BARE} c1:pike@lower/cross:1/move-2`;
      const ready = nextTurn(putDown('herald', 'c2', undefined, around).match).match;
      const once = setOff(ready, 'c2', 'c1');

      const twice = setOff(once.match, 'c2', 'c1');
      expect(twice.events.map((event) => event.type)).toEqual(['refused']);
      expect(twice.events[0]).toMatchObject({ because: 'powerUsedThisTurn' });

      // The list is emptied when the turn begins, so next turn he gives again.
      const later = nextTurn(once.match).match;
      expect(setOff(later, 'c2', 'c1').events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
    });

    it('is refused on a piece that prints no power, and on the other camp’s', () => {
      const around = `${BARE} c1:pike@lower/cross:1/move-2 f4:orc@upper`;
      const ready = nextTurn(putDown('herald', 'c2', undefined, around).match).match;

      expect(setOff(ready, 'c1', 'c2').events[0]).toMatchObject({ because: 'noPowerToUse' });
      expect(setOff(ready, 'f4').events[0]).toMatchObject({ because: 'notYourUnit' });
      expect(setOff(ready, 'h8').events[0]).toMatchObject({ because: 'notYourUnit' });
    });
  });

  describe('the confessor', () => {
    // The lower hero in the corner on a1. He can only walk to a2, b1 or b2.
    //   the upper pike on c1 holds b1 and b2 — but not a1, so no check yet;
    //   b2 is where his own piece stands, and a body of his own shuts a square
    //   like any other;
    //   the upper bow on a3 looks EAST for now, so a2 is open.
    // The attacker's whole turn will be spent turning that bow south: a2 and a1
    // become held, and **a2 is his last way out**.
    const CORNER = 'a1:king@lower/move-1/hero a3:bow@upper/ray:2:e c1:pike@upper/star:1 h8:queen@upper/move-1/hero';
    const closing = { type: 'face', by: 'upper', from: s('a3'), facing: 's' } as Action;

    it('frees a square next to him, and that is the difference between mate and no mate', () => {
      const { match } = putDown('confessor', 'b2', undefined, CORNER);

      const freed = setOff(match, 'b2', 'a2');
      expect(freed.events.map((event) => event.type)).toEqual(['powerUsed', 'held']);

      // The attacker shuts a2 with his bow — and it stays open all the same.
      const attacker = play(handOver(freed.match).match, closing);
      const during = boardInForce(attacker.match);
      expect(escapesOf(during.heroOf(LOWER)!, during).squares().map(squareName)).toEqual(['a2']);

      // So when he hands over, there is no mate.
      expect(play(attacker.match, { type: 'endTurn', by: 'upper' } as Action).match.over).toBeUndefined();
    });

    it('without him, the same position is mate', () => {
      // The same corner with a Halberdier on b2 instead — the same one square of
      // movement, no power — and the attacker's bow shuts his last way out.
      const { match } = putDown('halberdier', 'b2', undefined, CORNER);
      const attacker = play(handOver(match).match, closing);

      const during = boardInForce(attacker.match);
      expect(escapesOf(during.heroOf(LOWER)!, during).squares()).toEqual([]);
      expect(play(attacker.match, { type: 'endTurn', by: 'upper' } as Action).match.over).toEqual({
        winner: 'upper',
        because: 'checkmate',
      });
    });

    it('frees the square from the ENEMY only — the enemy hero cannot walk in', () => {
      // Holding a square means one thing: the enemy hero may not set foot there
      // (PRD 4.1). A piece of my own never barred my own hero, so freeing can
      // only ever cancel the OTHER camp's control — and my pieces go on shutting
      // the square to their hero (review 3.7, M6).
      //
      // My pikeman on b3 holds c3, and their hero on c4 is one step above it: he
      // cannot walk there. My Confessor on c2 frees **that very square**.
      const facing = 'a1:king@lower/move-1/hero b3:pike@lower/cross:1 c4:queen@upper/move-1/hero';
      const { match } = putDown('confessor', 'c2', undefined, facing);

      const freed = setOff(match, 'c2', 'c3');
      expect(freed.events.map((event) => event.type)).toEqual(['powerUsed', 'held']);

      // c3 is still mine — freeing cancelled THEIR control of it, not mine — so
      // their hero is refused there exactly as before.
      const theirs = handOver(freed.match).match;
      const walked = play(theirs, { type: 'move', by: 'upper', from: s('c4'), to: s('c3') } as Action);
      expect(walked.events.map((event) => event.type)).toEqual(['refused']);
      expect(walked.events[0]).toMatchObject({ because: 'squareIsControlled' });
    });

    it('a hero standing on the square he freed is not in check there', () => {
      // That is the whole of the card: a square to go to. The enemy bow still
      // aims at it, and he is safe there for the two hand-overs it holds — so
      // the sanction does not fall at the end of his own turn.
      // The upper bow on d6 shoots south four squares: it holds d5 d4 d3 **d2**.
      // His hero stands on d1, one step below, and his Confessor on c2.
      const aimed = `${BARE.replace('d1:king@lower/move-1/hero ', '')} d1:king@lower/move-1/hero d6:bow@upper/ray:4:s`;
      const { match } = putDown('confessor', 'c2', undefined, aimed.replace('d8:queen@upper/move-1/hero', 'h8:queen@upper/move-1/hero'));

      // d2 is held by the bow, and it is next to his Confessor: he frees it.
      const freed = setOff(match, 'c2', 'd2').match;
      const after = boardInForce(freed);
      expect(escapesOf(after.heroOf(LOWER)!, after).squares().map(squareName)).toContain('d2');

      // He walks there, and he is not in check: the square is his for two
      // hand-overs, so ending his turn does not kill him.
      const walked = play(freed, { type: 'move', by: LOWER, from: s('d1'), to: s('d2') } as Action);
      expect(walked.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);
      const ended = play(walked.match, { type: 'endTurn', by: LOWER } as Action);
      expect(ended.match.over).toBeUndefined();
    });

    it('is refused a square that is not next to him', () => {
      const { match } = putDown('confessor', 'b2', undefined, CORNER);
      const far = setOff(match, 'b2', 'd5');

      expect(far.events.map((event) => event.type)).toEqual(['refused']);
      expect(far.events[0]).toMatchObject({ because: 'badChoice' });
    });
  });

  describe('the chamberlain', () => {
    const BOARD = `${BARE} c1:pike@lower/cross:1/move-2`;
    /** A match where the lower camp has a Chamberlain down and a deck to draw from. */
    const asked = () => nextTurn(putDown('chamberlain', 'c2', undefined, BOARD).match);

    it('stops the turn at the draw, and nothing else passes', () => {
      const waiting = asked().match;
      expect(waiting.phase).toBe('discarding');

      // Every other action of a turn, turned away by the same reason.
      const turned = [
        { type: 'move', by: LOWER, from: s('c1'), to: s('b1') },
        { type: 'attack', by: LOWER, from: s('c1'), target: s('d1') },
        { type: 'face', by: LOWER, from: s('c1'), facing: 'n' },
        { type: 'playCard', by: LOWER, card: 'pikeman', choices: [s('b2')], pay: [] },
        { type: 'endTurn', by: LOWER },
      ] as Action[];
      for (const action of turned) {
        expect(play(waiting, action).events[0], `${action.type} should be turned away`).toMatchObject({
          because: 'awaitingDiscard',
        });
      }
    });

    it('throws the card just drawn away, and draws another in its place', () => {
      const waiting = asked().match;
      const hand = waiting.sides.lower.hand;
      const drawn = hand[hand.length - 1] as string;
      const deck = waiting.sides.lower.deck;

      const thrown = play(waiting, { type: 'usePower', by: LOWER, from: s('c2'), choices: [] } as Action);
      expect(thrown.events.map((event) => event.type)).toEqual(['powerUsed', 'discarded', 'drew']);
      expect(thrown.events[1]).toMatchObject({ side: LOWER, card: drawn });
      // The hand keeps its size, and the deck is one card shorter.
      expect(thrown.match.sides.lower.hand).toHaveLength(hand.length);
      expect(thrown.match.sides.lower.hand).not.toContain(drawn);
      expect(thrown.match.sides.lower.deck).toHaveLength(deck.length - 1);
      // And the turn starts again.
      expect(thrown.match.phase).toBe('free');
    });

    it('keeps it, and the turn starts again just the same', () => {
      const waiting = asked().match;
      const hand = waiting.sides.lower.hand;

      const kept = play(waiting, { type: 'keep', by: LOWER } as Action);
      expect(kept.events.map((event) => event.type)).toEqual(['kept']);
      expect(kept.match.sides.lower.hand).toEqual(hand);
      expect(kept.match.phase).toBe('free');

      // And the turn is playable: the pikeman walks.
      const walked = play(kept.match, { type: 'move', by: LOWER, from: s('c1'), to: s('b1') } as Action);
      expect(walked.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);
    });

    it('does not stop the turn of a camp that has none', () => {
      const plain = nextTurn(putDown('halberdier', 'c2', undefined, BOARD).match).match;
      expect(plain.phase).toBe('free');
    });

    it('keeping is refused when nobody is asking', () => {
      const free = play(asked().match, { type: 'keep', by: LOWER } as Action).match;
      expect(free.phase).toBe('free');
      expect(play(free, { type: 'keep', by: LOWER } as Action).events[0]).toMatchObject({
        because: 'nothingToKeep',
      });
    });
  });
});

describe('the corners of a power the engine must not trip on (3.7)', () => {
  const BOARD = `${BARE} c1:pike@lower/cross:1/move-2`;

  it('a power is refused when it is not your turn, and so is keeping', () => {
    const waiting = nextTurn(putDown('chamberlain', 'c2', undefined, BOARD).match).match;

    const theirs = { type: 'usePower', by: 'upper', from: s('c2'), choices: [] } as Action;
    expect(play(waiting, theirs).events[0]).toMatchObject({ because: 'notYourTurn' });
    expect(play(waiting, { type: 'keep', by: 'upper' } as Action).events[0]).toMatchObject({ because: 'notYourTurn' });
  });

  it('a power is refused while a crystal still waits for its colour', () => {
    // Before the colour is given, nothing at all passes — the older wait wins.
    const made = newMatch(
      parsePosition(`${BARE} c2:chamberlain@lower/move-1`),
      RULES,
      { lower: { deck: ['one', 'two'] }, upper: { deck: ['one'] } },
      LOWER,
      CARDS,
    );
    expect(made.match.phase).toBe('consecrating');
    const early = play(made.match, { type: 'usePower', by: LOWER, from: s('c2'), choices: [] } as Action);
    expect(early.events[0]).toMatchObject({ because: 'awaitingConsecration' });
  });

  it('a frozen piece sets nothing off', () => {
    const ready = nextTurn(putDown('herald', 'c2', undefined, `${BARE} c1:pike@lower/cross:1/move-2`).match).match;
    const held = {
      ...ready,
      modifiers: [{ change: { does: 'cannotAct' as const }, on: { unit: 'herald-1' }, until: 9 }],
    };

    const frozen = play(held, { type: 'usePower', by: LOWER, from: s('c2'), choices: ['c1'].map(s) } as Action);
    expect(frozen.events[0]).toMatchObject({ because: 'unitCannotAct' });
  });

  it('throwing with an empty deck: the hand shrinks, and the engine says the deck is out', () => {
    // One card in the deck, drawn at the start of the turn: there is something
    // to throw and nothing to draw back. Of no use to a player, but it has to be
    // written down so nobody "fixes" it later (3.7).
    const made = newMatch(
      parsePosition(`${BARE} c2:chamberlain@lower/move-1`),
      RULES,
      { lower: { deck: ['one'] }, upper: { deck: ['one'] } },
      LOWER,
      CARDS,
    );
    const waiting = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    expect(waiting.phase).toBe('discarding');

    const thrown = play(waiting, { type: 'usePower', by: LOWER, from: s('c2'), choices: [] } as Action);
    expect(thrown.events.map((event) => event.type)).toEqual(['powerUsed', 'discarded', 'deckEmpty']);
    expect(thrown.match.sides.lower.hand).toEqual([]);
    expect(thrown.match.phase).toBe('free');
  });

  it('two chamberlains ask twice, and the turn starts again after the second', () => {
    const two = `${BARE} c2:chamberlain@lower/move-1 d2:second@lower/move-1`;
    const made = newMatch(
      parsePosition(two),
      RULES,
      { lower: { deck: ['one', 'two', 'three'] }, upper: { deck: ['one'] } },
      LOWER,
      // `second` is a Chamberlain too: a second piece made from the same card.
      [...CARDS, { ...cardCalled('chamberlain'), id: 'second' }],
    );
    const waiting = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    expect(waiting.phase).toBe('discarding');

    // The first answers — and the turn is still stopped, for the other one.
    const first = play(waiting, { type: 'keep', by: LOWER } as Action);
    expect(first.match.phase).toBe('discarding');

    // The second answers, and the turn starts.
    const second = play(first.match, { type: 'usePower', by: LOWER, from: s('d2'), choices: [] } as Action);
    expect(second.match.phase).toBe('free');
  });

  it('an effect that cannot take the choice it was handed refuses, and nothing moves', () => {
    // A made-up card whose power lends range to a neighbour. Pointed at a Pavise
    // — a body that reaches nothing — the effect cannot take it: that is a
    // refusal, not an impossible card, and the match comes back untouched (3.5).
    const lender = {
      id: 'lender',
      cost: { generic: 2 },
      unit: {
        speed: 1,
        power: {
          choices: [{ what: 'unit', whose: 'friend', from: 'self', range: 1 }],
          effects: [{ does: 'hold', change: { does: 'range', by: 2 }, on: 0, turns: 1 }],
        },
      },
    } as Card;
    const board = `${BARE} c2:lender@lower/move-1 c1:shield@lower`;
    const made = newMatch(
      parsePosition(board),
      RULES,
      { lower: { deck: ['one', 'two'] }, upper: { deck: ['one'] } },
      LOWER,
      [...CARDS, lender],
    );
    const ready = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;

    const lent = play(ready, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c1')] } as Action);
    expect(lent.events.map((event) => event.type)).toEqual(['refused']);
    expect(lent.events[0]).toMatchObject({ because: 'badChoice' });
    expect(lent.match.modifiers).toEqual([]);
    // And his power is NOT spent: a refusal changes nothing at all.
    expect(lent.match.sides.lower.usedPowerThisTurn).toEqual([]);
  });

  it('a power set off on a piece put down by a card keeps working — the id is numbered', () => {
    // A Herald played from the hand is `herald-1`, not `herald`: the power is
    // read off the card the number came from.
    const ready = nextTurn(putDown('herald', 'c2', undefined, `${BARE} c1:pike@lower/cross:1/move-2`).match).match;
    expect(ready.board.unitAt(s('c2'))?.id).toBe('herald-1');

    const given = play(ready, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c1')] } as Action);
    expect(given.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
  });
});

describe('the power and the wait, and what the review found between them (3.7)', () => {
  const BOARD = `${BARE} c1:pike@lower/cross:1/move-2`;

  it('a spell that counts from the piece is refused by the validator, never played', () => {
    // `self` is the piece whose power is being set off. A card played from the
    // hand has none, and `target.ts` would break the match rather than answer.
    // So the validator refuses the card before a match ever starts (review, B1).
    const wrong = {
      id: 'from-nowhere',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'unit', from: 'self', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
    };

    expect(problemsWith([wrong], { colors: RULES.colors, crystalCap: RULES.crystalCap })).toEqual([
      { card: 'from-nowhere', is: 'wrongType', says: 'only a power or a trigger counts from `self`: a spell has no piece to count from' },
    ]);
  });

  it('a spell that throws a card away is refused by the validator too', () => {
    // The cousin of the first: only a power is ever asked at the draw, so a card
    // played from the hand could never throw anything — it would be refused
    // during the wait and answered `nothingToDiscard` outside it (review, N8).
    const wrong = { id: 'tosser', cost: { generic: 1 }, spell: { choices: [], effects: [{ does: 'discard' }] } };

    expect(problemsWith([wrong], { colors: RULES.colors, crystalCap: RULES.crystalCap })).toEqual([
      { card: 'tosser', is: 'wrongType', says: 'only a power throws a card away: a spell is never asked' },
    ]);
  });

  it('a power set off on a free turn does not stop the turn', () => {
    // The turn was never stopped — the deck was empty at the draw, so nobody
    // asked anything — and setting the Herald off must leave it free (review, B2).
    const both = `${BOARD} c3:herald@lower/move-1 d2:chamberlain@lower/move-1`;
    const made = newMatch(parsePosition(both), RULES, { lower: { deck: [] }, upper: { deck: [] } }, LOWER, CARDS);
    const free = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    expect(free.phase).toBe('free');

    const given = play(free, { type: 'usePower', by: LOWER, from: s('c3'), choices: [s('d2')] } as Action);
    expect(given.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
    expect(given.match.phase).toBe('free');
  });

  it('the chamberlain throws nothing while nobody is asking', () => {
    // Two ways into a free turn with a Chamberlain who has not answered: an
    // empty deck, and a Chamberlain put down mid-turn. Neither lets him throw
    // a card of the hand away (review, B3).
    const made = newMatch(
      parsePosition(`${BOARD} d2:chamberlain@lower/move-1`),
      RULES,
      { lower: { deck: [], hand: ['pikeman', 'archer'] }, upper: { deck: [] } },
      LOWER,
      CARDS,
    );
    const free = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    expect(free.phase).toBe('free');

    const thrown = play(free, { type: 'usePower', by: LOWER, from: s('d2'), choices: [] } as Action);
    expect(thrown.events.map((event) => event.type)).toEqual(['refused']);
    expect(thrown.events[0]).toMatchObject({ because: 'nothingToDiscard' });
    expect(thrown.match.sides.lower.hand).toEqual(['pikeman', 'archer']);
  });

  it('during the wait, another piece’s power is turned away like everything else', () => {
    const both = `${BOARD} c3:herald@lower/move-1 d2:chamberlain@lower/move-1`;
    const made = newMatch(
      parsePosition(both),
      RULES,
      { lower: { deck: ['one', 'two'] }, upper: { deck: ['one'] } },
      LOWER,
      CARDS,
    );
    const waiting = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    expect(waiting.phase).toBe('discarding');

    const herald = play(waiting, { type: 'usePower', by: LOWER, from: s('c3'), choices: [s('c2')] } as Action);
    expect(herald.events.map((event) => event.type)).toEqual(['refused']);
    expect(herald.events[0]).toMatchObject({ because: 'awaitingDiscard' });
    expect(herald.match.sides.lower.activations).toBe(waiting.sides.lower.activations);
  });

  it('throwing is refused when the hand holds nothing to throw', () => {
    // Same guard as the one below, on the other answer: the wait cannot open on
    // an empty hand, and the engine says so instead of emitting an event whose
    // `card` is missing.
    const made = newMatch(
      parsePosition(`${BOARD} d2:chamberlain@lower/move-1`),
      RULES,
      { lower: { deck: [] }, upper: { deck: [] } },
      LOWER,
      CARDS,
    );
    const free = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    const forced = { ...free, phase: 'discarding' } as typeof free;

    expect(play(forced, { type: 'usePower', by: LOWER, from: s('d2'), choices: [] } as Action).events[0]).toMatchObject(
      { because: 'nothingToDiscard' },
    );
  });

  it('a piece that takes a dead one’s name does not take its “already served”', () => {
    // The trap of the review 3.2, on the list 3.7 added: a Herald sets his power
    // off, a card kills him, and the Herald summoned after him used to take his
    // name — and with it his "already served this turn" (review 3.7, N7).
    const kill = {
      id: 'bolt',
      cost: { generic: 1 },
      spell: { choices: [{ what: 'unit', whose: 'friend' }], effects: [{ does: 'kill', what: 0 }] },
    } as Card;
    const board = `${BARE} c1:pike@lower/cross:1/move-2`;
    const made = newMatch(
      parsePosition(board),
      RULES,
      { lower: { deck: ['one', 'two'], hand: ['herald', 'bolt', 'herald'], crystals: { available: Array.from({ length: 9 }, () => 'white'), spent: [] } }, upper: { deck: ['one'] } },
      LOWER,
      [...CARDS, kill],
    );
    const ready = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;

    // A Herald is put down, he serves, a bolt kills him, and a second Herald
    // lands — on the name the first one left behind.
    const pay = (n: number) => Array.from({ length: n }, () => 'white');
    const first = play(ready, { type: 'playCard', by: LOWER, card: 'herald', choices: [s('c2')], pay: pay(4) } as Action);
    expect(first.match.board.unitAt(s('c2'))?.id).toBe('herald-1');
    const served = play(nextTurn(first.match).match, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c1')] } as Action);
    expect(served.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);

    const dead = play(served.match, { type: 'playCard', by: LOWER, card: 'bolt', choices: [s('c2')], pay: pay(1) } as Action);
    expect(dead.match.board.unitAt(s('c2'))).toBeUndefined();

    // A square set aside for later counts too: the camp keeps a line naming the
    // piece, and a newcomer must not inherit it either.
    const paying = {
      ...dead.match,
      sides: {
        ...dead.match.sides,
        lower: { ...dead.match.sides.lower, paying: [{ id: 'herald-1', from: s('c2'), to: s('c3'), paid: 1 }] },
      },
    } as typeof dead.match;

    const second = play(paying, { type: 'playCard', by: LOWER, card: 'herald', choices: [s('c2')], pay: pay(4) } as Action);
    // A name of its own, so a power of its own: it may serve this very turn.
    expect(second.match.board.unitAt(s('c2'))?.id).not.toBe('herald-1');
    const again = play(second.match, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c1')] } as Action);
    expect(again.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
  });

  it('two heralds give two actions — the list holds pieces, not card names', () => {
    const two = `${BARE} c1:pike@lower/cross:1/move-2 c2:herald@lower/move-1 b1:second@lower/move-1`;
    const made = newMatch(
      parsePosition(two),
      RULES,
      { lower: { deck: ['one', 'two'] }, upper: { deck: ['one'] } },
      LOWER,
      [...CARDS, { ...cardCalled('herald'), id: 'second' }],
    );
    const ready = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    const start = ready.sides.lower.activations;

    const once = play(ready, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('c1')] } as Action);
    const twice = play(once.match, { type: 'usePower', by: LOWER, from: s('b1'), choices: [s('c1')] } as Action);

    expect(twice.events.map((event) => event.type)).toEqual(['powerUsed', 'activationGiven']);
    expect(twice.match.sides.lower.activations).toBe(start + 2);
  });

  it('the neighbour given an action really walks a second time', () => {
    const around = `${BARE} c1:pike@lower/cross:1/move-2 c2:herald@lower/move-1`;
    const made = newMatch(
      parsePosition(around),
      RULES,
      { lower: { deck: ['one', 'two'] }, upper: { deck: ['one'] } },
      LOWER,
      CARDS,
    );
    const ready = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;

    // One step, then the Herald's gift, then a second step by the same piece —
    // which "a unit walks once a turn" would otherwise refuse.
    const walked = play(ready, { type: 'move', by: LOWER, from: s('c1'), to: s('b1') } as Action);
    expect(walked.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);
    const given = play(walked.match, { type: 'usePower', by: LOWER, from: s('c2'), choices: [s('b1')] } as Action);
    const again = play(given.match, { type: 'move', by: LOWER, from: s('b1'), to: s('a1') } as Action);

    expect(again.events.map((event) => event.type)).toEqual(['moved', 'activationsSpent']);
    expect(again.match.board.unitAt(s('a1'))?.id).toBe('pike');
  });

  it('keeping is refused when the hand holds nothing to keep', () => {
    // The wait cannot open on an empty hand, so this is a guard, not a rule —
    // but it is said instead of cast away, so no event can lie about its type.
    const made = newMatch(
      parsePosition(`${BOARD} d2:chamberlain@lower/move-1`),
      RULES,
      { lower: { deck: [] }, upper: { deck: [] } },
      LOWER,
      CARDS,
    );
    const free = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action).match;
    const forced = { ...free, phase: 'discarding' } as typeof free;

    expect(play(forced, { type: 'keep', by: LOWER } as Action).events[0]).toMatchObject({
      because: 'nothingToKeep',
    });
  });
});

describe('a whole match, from the first turn to the mate, through the wait (3.7)', () => {
  /**
   * What the story asked for twice and the command cannot do — `show-board play`
   * plays one camp at a time (review 3.7, N4). So it lives here, where both camps
   * can play: a match that starts, stops for the Chamberlain, starts again, is
   * handed over turn after turn, and ends on a mate.
   *
   * It proves the one thing the separate tests cannot: that **nothing seizes up
   * over time** — the wait opens and closes turn after turn, and the position is
   * still read correctly at the end.
   */
  it('stops at every draw, starts again, and still reads the mate at the end', () => {
    // The lower hero in the corner on a1, with his Chamberlain on c2 — nowhere
    // near him, he only stops the turn. a2 is held by the upper bow, b2 by the
    // upper pike, and **b1 is his one way out**. He is not in check: ending his
    // own turn in check would kill him, and that is not what is being measured.
    //
    // The upper rook on h1 looks north, holding nothing of his. Turning it west
    // shuts b1 **and** gives the check in one action: that is the mate.
    const corner = [
      'a1:king@lower/move-1/hero',
      'c2:chamberlain@lower/move-1',
      'a3:bow@upper/ray:1:s',
      'c3:pike@upper/star:1',
      'h1:rook@upper/ray:7:n',
      'e8:queen@upper/move-1/hero',
    ].join(' ');
    const made = newMatch(
      parsePosition(corner),
      RULES,
      { lower: { deck: ['one', 'two', 'three', 'four'] }, upper: { deck: ['five', 'six', 'seven'] } },
      LOWER,
      CARDS,
    );

    // Turn 1, lower: the colour, then the draw stops the turn for his Chamberlain.
    const colour = play(made.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action);
    expect(colour.match.phase).toBe('discarding');
    // He keeps, the turn starts, and he hands it over.
    const kept = play(colour.match, { type: 'keep', by: LOWER } as Action);
    expect(kept.match.phase).toBe('free');
    const theirs = play(kept.match, { type: 'endTurn', by: LOWER } as Action);
    expect(theirs.match.toPlay).toBe('upper');

    // Turn 1, upper: his colour, and he hands back — no Chamberlain, no stop.
    const back = play(play(theirs.match, { type: 'consecrate', by: 'upper', color: 'white' } as Action).match, {
      type: 'endTurn',
      by: 'upper',
    } as Action);
    expect(back.match.toPlay).toBe(LOWER);

    // Turn 2, lower: the wait opens AGAIN — it is not a once-a-match thing — and
    // this time he throws the card instead of keeping it.
    const second = play(back.match, { type: 'consecrate', by: LOWER, color: 'white' } as Action);
    expect(second.match.phase).toBe('discarding');
    const thrown = play(second.match, { type: 'usePower', by: LOWER, from: s('c2'), choices: [] } as Action);
    expect(thrown.events.map((event) => event.type)).toEqual(['powerUsed', 'discarded', 'drew']);
    expect(thrown.match.phase).toBe('free');

    // He hands over, and the attacker closes everything with one turn of his
    // rook: b1 shuts, and a1 with it — check and mate in the same gesture.
    const attacker = play(play(thrown.match, { type: 'endTurn', by: LOWER } as Action).match, {
      type: 'consecrate',
      by: 'upper',
      color: 'white',
    } as Action);
    const closed = play(attacker.match, { type: 'face', by: 'upper', from: s('h1'), facing: 'w' } as Action);
    expect(closed.events.map((event) => event.type)).toEqual(['faced', 'activationsSpent']);

    // And the mate is read at the hand-over, after everything that happened.
    const ended = play(closed.match, { type: 'endTurn', by: 'upper' } as Action);
    expect(ended.events.map((event) => event.type)).toContain('checkmate');
    expect(ended.match.over).toEqual({ winner: 'upper', because: 'checkmate' });
  });
});

/**
 * **The Ram, played from `generic.json`** (3.16) — the one common card that
 * names a terrain.
 */
describe('the Ram breaks a fortress, and only a fortress', () => {
  const GROUND = `c4:name-fortress+blocks-sight+protects d4:name-wood+blocks-sight e4:blocks-sight ${BARE}`;
  const refusal = (events: readonly { type: string }[]) =>
    (events.find((event) => event.type === 'refused') as { because: string } | undefined)?.because;

  it('breaks the fortress it names', () => {
    const { match, events } = playing('ram', 'c4', undefined, GROUND);

    expect(events.map((event) => event.type)).toEqual(['cardPlayed', 'crystalsSpent', 'razed']);
    expect(match.board.terrainAt(s('c4'))).toBeUndefined();
  });

  it('CANNOT be played on the wood right beside it, nor on a terrain with no name', () => {
    expect(refusal(playing('ram', 'd4', undefined, GROUND).events)).toBe('badChoice');
    expect(refusal(playing('ram', 'e4', undefined, GROUND).events)).toBe('badChoice');
  });

  it('names the very word the rules give the shelters the engine lays', () => {
    // The title used to promise more than this proves — it said the Ram
    // « answers the shelter the engine lays itself » while only reading a
    // field of JSON (review 3.16, fourth major). What the engine **does** with
    // that word is pinned where it does it: `match/setup.test.ts`. What is
    // read here is the one thing this file can read — that the Ram and the
    // rules of the repository say the same word, so the card has something to
    // break in a real match.
    expect(cardCalled('ram').spell?.choices[0]?.name).toBe(defaultRules.shelterName);
  });
});
