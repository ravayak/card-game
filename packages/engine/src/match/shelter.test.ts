/**
 * **Acting from a shelter costs the shelter** — story 4.9.
 *
 * Three rules meet here, and they were settled one after the other by the user
 * on 2026-12-10:
 *
 * 1. shooting or casting from a sheltering terrain leaves the piece `exposed`
 *    for its own turn and the one that answers;
 * 2. what is exposed can be reached **from afar**, and never from a
 *    neighbouring square — *« Une créature au corps à corps ne touche pas une
 *    créature dans une forteresse »*;
 * 3. a terrain that lifts — one that shelters, or one that gives range — takes
 *    its occupant's neighbours away, so stepping out is how one fights at
 *    arm's length.
 *
 * Every square below was measured against the engine, never reasoned out.
 */
import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, controlOf, controlOfSide, isInCheck, parsePosition, squareFromName, squareName } from '../board';
import { type Card } from '../cards';
import { type Action } from './action';
import { type Event } from './event';
import { boardInForce } from './in-force';
import { type Match, type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { newMatch } from './turn';

const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 4,
  activationsPerTurn: 3,
  drawPerTurn: 1,
  cascadeCap: 4,
  homeZoneDepth: 3,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
};
const DECKS: Record<'lower' | 'upper', SideStart> = { lower: { deck: ['l1'] }, upper: { deck: ['u1'] } };

/** One card, and it is all this file needs: a spell that kills a minion from afar. */
const CARDS: readonly Card[] = [
  {
    id: 'bolt',
    cost: { generic: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 6 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // **A card that names nothing but its caster's own square** — it posts a
  // watch where the hero stands, and leaves the ground alone.
  //
  // ⚠️ **No card of the repository makes this rule observable**, which is why
  // one is written here (review pass 1, major 3). Two doors are shut: a spell
  // may not NAME a piece that stands in a shelter, even a friendly one, so a
  // card aimed at the hero himself is refused outright; and the Ram, the one
  // card whose hero may name his own square, **razes the ground** — the
  // shelter is gone before anything is read. A watch names the square and
  // changes nothing on it.
  {
    id: 'watchful',
    cost: { generic: 1 },
    spell: {
      choices: [{ what: 'square', from: 'hero', range: 0 }],
      effects: [
        {
          does: 'watch',
          where: 0,
          turns: 1,
          trigger: {
            when: 'killed',
            does: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', from: 'event', range: 1 }], effects: [{ does: 'kill', what: 0 }] },
          },
        },
      ],
    },
  },
  // **A piece with a power that names a square beside it** — the shape of the
  // Confessor's. Nothing in the repository has a power and can be put in a
  // shelter here, so one is written for the occasion.
  {
    id: 'warden',
    cost: { generic: 1 },
    unit: {
      speed: 1,
      power: {
        choices: [{ what: 'square', from: 'self', range: 1, must: ['empty'] }],
        effects: [{ does: 'ground', where: 0, ground: { rangeBonus: 1 } }],
      },
    },
  },
];

const sq = squareFromName;
const attack = (by: string, from: string, target: string): Action =>
  ({ type: 'attack', by, from: sq(from), target: sq(target) }) as Action;
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: sq(from), to: sq(to) }) as Action;
const endTurn = (by: string): Action => ({ type: 'endTurn', by }) as Action;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color }) as Action;

const types = (events: readonly Event[]) => events.map((event) => event.type);
const refusal = (events: readonly Event[]) => {
  const [only] = events;
  return events.length === 1 && only?.type === 'refused' ? only.because : undefined;
};
const names = (set: { squares(): number[] }) => set.squares().map(squareName).sort();

const ready = (position: string, opens = LOWER): Match => {
  const made = newMatch(parsePosition(position), RULES, DECKS, opens as 'lower' | 'upper', []);
  return play(made.match, consecrate(opens, 'red')).match;
};
/** The same, with the upper camp holding `bolt` and a crystal to pay it. */
const readyWithBolt = (position: string): Match => {
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['l1'] },
    upper: { deck: ['u1'], hand: ['bolt'], crystals: { available: ['red'], spent: [] } },
  };
  const made = newMatch(parsePosition(position), RULES, start, LOWER, CARDS);
  return play(made.match, consecrate(LOWER, 'red')).match;
};
const cast = (by: string, id: string, squares: string[], pay: string[]): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(sq), pay }) as Action;
const handOver = (match: Match): Match => {
  const ended = play(match, endTurn(match.toPlay)).match;
  return ended.phase === 'consecrating' ? play(ended, consecrate(ended.toPlay, 'red')).match : ended;
};

/**
 * **The sheltering terrain the engine lays**, written out — it shelters **and**
 * it stops arrows, which is what `sheltering()` puts down (3.9).
 */
const FORTRESS = 'blocks-sight+protects';

/**
 * **A shelter that does not stop arrows**, which no card and no setup lays:
 * the notation can write the two apart, and that tells the protection from the
 * hiding — the blocks below try each on its own.
 */
const OPEN_SHELTER = 'protects';

/**
 * An archer of the lower camp sheltered on `d4`, shooting north; an upper
 * pikeman on `d7`, three squares up his ray, and an upper archer on `h4` able
 * to answer from afar. The two heroes stand out of everyone's way.
 */
const POSITION =
  `d4:${FORTRESS} d4:archer@lower/ray:4:n/move-1 d7:pike@upper/cross:1/move-1 ` +
  'h4:bow@upper/ray:4:w/move-1 a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';

describe('shooting from a shelter — story 4.9', () => {
  it('lands the blow, and leaves the shooter exposed until the answering turn is over', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7'));

    expect(types(shot.events)).toEqual(['killed', 'held', 'activationsSpent']);
    expect(shot.match.modifiers).toEqual([{ change: { does: 'exposed' }, on: { unit: 'archer' }, until: 2 }]);
  });

  it('and the fold writes it on the piece, where the blow and the spells read it', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7')).match;
    expect(boardInForce(shot).unitAt(sq('d4'))?.exposed).toBe(true);
  });

  /**
   * ⚠️ **And a step out is the only step there is.** The story asked for a
   * step **inside** the shelter as a second case, « s'il y en a deux cases,
   * sinon le cas n'existe pas et il faut le dire ». It does not exist: the
   * engine lays **one** square per half of the board (`sheltering()`), so a
   * piece in a shelter always leaves it when it walks.
   */
  it('while walking out of it exposes nobody', () => {
    const walked = play(ready(POSITION), move(LOWER, 'd4', 'd3'));

    expect(types(walked.events)).toEqual(['moved', 'activationsSpent']);
    expect(walked.match.modifiers).toEqual([]);
  });
});

/**
 * **What an exposed piece can be answered with** — and the answer is narrower
 * than it looks, which is the finding of this story.
 *
 * The position below writes the shelter **without** `blocks-sight`, which
 * nothing in the game lays: it isolates the **protection**, so that what is
 * tried here is the exposure and nothing else. The fortress a real match lays
 * also **hides**, and the block after this one tries that half — since the
 * user settled « Un tir OU un sort » on 2026-12-12, the exposure lifts both.
 */
describe('answering an exposed piece, on a shelter that does not stop arrows — story 4.9', () => {
  const OPEN =
    `d4:${OPEN_SHELTER} d4:archer@lower/ray:4:n/move-1 d7:pike@upper/cross:1/move-1 ` +
    // ⚠️ The halberdier stands on **d3**, beside the shelter but **off the
    // archer's ray**: on `d5` it blocked the shot, and on `e4` the answer this block is about,
    // and the exposure never happened.
    'h4:bow@upper/ray:4:w/move-1 d3:halberd@upper/star:1/move-1 a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';

  it('lets a blow from afar through once it has fired', () => {
    const shot = play(ready(OPEN), attack(LOWER, 'd4', 'd7')).match;
    expect(types(play(handOver(shot), attack(UPPER, 'h4', 'd4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  /**
   * **The control case, and without it the line above proves nothing**: the
   * same position, the same answering archer, no shot fired.
   */
  it('while a shooter that holds its fire is reached by nothing', () => {
    expect(refusal(play(handOver(ready(OPEN)), attack(UPPER, 'h4', 'd4')).events)).toBe('targetIsProtected');
  });

  it('and stops letting it through on the turn after the answering one', () => {
    const shot = play(ready(OPEN), attack(LOWER, 'd4', 'd7')).match;
    const later = handOver(handOver(handOver(shot)));

    expect(refusal(play(later, attack(UPPER, 'h4', 'd4')).events)).toBe('targetIsProtected');
  });

  /**
   * *« Mais non ça n'a aucun sens !!! Une créature au corps à corps ne touche
   * pas une créature dans une forteresse. »* — the user, 2026-12-10.
   */
  it('and never lets a blow from a neighbouring square through, exposed or not', () => {
    const shot = play(ready(OPEN), attack(LOWER, 'd4', 'd7')).match;
    expect(boardInForce(shot).unitAt(sq('d4'))?.exposed).toBe(true);

    expect(refusal(play(handOver(shot), attack(UPPER, 'd3', 'd4')).events)).toBe('targetIsProtected');
  });
});

/**
 * **On the fortress a real match lays, an arrow answers too** — settled by the
 * user on 2026-12-12, *« Un tir OU un sort »*.
 *
 * A sheltering terrain also stops arrows (3.9): a ray stops **before** it, so
 * until this story nothing could punish a piece that had fired from one — the
 * cover kept the arrow out, and the user's own rule kept the neighbour out.
 * *« L'adversaire peut donc répondre »* was true of spells and of nothing else.
 *
 * **So the exposure lifts the cover as well.** As long as it holds its fire
 * the fortress hides it from any shot; the turn it fires, an archer finds it.
 */
describe('on the fortress the engine lays, a shot answers once it has fired — story 4.9', () => {
  it('lets the arrow in, where the cover used to stop it', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7')).match;
    expect(boardInForce(shot).unitAt(sq('d4'))?.exposed).toBe(true);

    expect(types(play(handOver(shot), attack(UPPER, 'h4', 'd4')).events)).toEqual(['killed', 'activationsSpent']);
  });

  /**
   * **The control case, and it is the whole of the trade**: the same archer,
   * the same answering bow, no shot fired. The cover holds, and the refusal is
   * `outOfReach` — the ray never reaches the square at all.
   */
  it('while a shooter that holds its fire is not even reached', () => {
    expect(refusal(play(handOver(ready(POSITION)), attack(UPPER, 'h4', 'd4')).events)).toBe('outOfReach');
  });

  it('and shuts again on the turn after the answering one', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7')).match;
    const later = handOver(handOver(handOver(shot)));

    expect(refusal(play(later, attack(UPPER, 'h4', 'd4')).events)).toBe('outOfReach');
  });

  it('and never lets a blow from beside in, exposed or not', () => {
    const beside =
      `d4:${FORTRESS} d4:archer@lower/ray:4:n/move-1 d7:pike@upper/cross:1/move-1 ` +
      'd3:halberd@upper/star:1/move-1 a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';
    const shot = play(ready(beside), attack(LOWER, 'd4', 'd7')).match;

    expect(refusal(play(handOver(shot), attack(UPPER, 'd3', 'd4')).events)).toBe('targetIsProtected');
  });
});

describe('a terrain that lifts takes the neighbours of whoever stands there — story 4.9', () => {
  it('leaves a pikeman in a fortress holding nothing, so he must step out', () => {
    const board = parsePosition(`d4:${FORTRESS} d4:pike@lower/cross:1/move-1`);
    expect(controlOf(board.unitAt(sq('d4'))!, board).isEmpty()).toBe(true);
  });

  it('while the same pikeman one square out holds his four', () => {
    const board = parsePosition(`d4:${FORTRESS} e4:pike@lower/cross:1/move-1`);
    expect(names(controlOf(board.unitAt(sq('e4'))!, board))).toEqual(['d4', 'e3', 'e5', 'f4']);
  });
});

/**
 * **The one answer the real fortress leaves open — a spell.**
 *
 * This is one half of *« l'adversaire peut donc répondre »* — the other is an
 * arrow, which the block above measures on the fortress a real match lays.
 * A spell answers whatever the ground does: it never reads the cover.
 */
describe('a spell reaches what is exposed, and only what is exposed — story 4.9', () => {
  it('kills the archer that fired from its fortress', () => {
    const shot = play(readyWithBolt(POSITION), attack(LOWER, 'd4', 'd7')).match;
    const answered = play(handOver(shot), cast(UPPER, 'bolt', ['d4'], ['red']));

    expect(types(answered.events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
  });

  /**
   * **The control case, and the story stands on it**: the same spell, the same
   * square, the archer having held its fire. The shelter refuses to be named.
   */
  it('and is refused on the same archer when it has not fired', () => {
    const quiet = handOver(readyWithBolt(POSITION));
    expect(refusal(play(quiet, cast(UPPER, 'bolt', ['d4'], ['red'])).events)).toBe('badChoice');
  });
});

/**
 * **A hero is judged on his class, never on his range** — story 4.9, and the
 * story named these two tests itself: *« le Prêtre, portée 1, qui gagne quand
 * même, et le Voleur, portée 1, qui ne gagne pas. Ces deux-là sont le cœur de
 * la règle : sans eux, une lecture par la portée passerait tous les tests. »*
 *
 * Both reach **one** square, so a rule reading the printed range would treat
 * them alike. One casts and one strikes, so the class tells them apart.
 */
describe('the ground gives its range to a hero by his class — story 4.9', () => {
  // A tower, not a fortress: what matters here is the range it gives.
  const ON_A_TOWER = (heroClass: string) =>
    `d4:range-up-1 d4:king@lower/move-1/hero:${heroClass} h8:queen@upper/move-1/hero`;

  it('so the Priest, who casts at one square, holds the ring two squares out', () => {
    const board = parsePosition(ON_A_TOWER('priest'));
    // Star 1 **+1** from the tower, less the neighbours it costs him: the
    // outer ring, and nobody at his feet. Measured square by square.
    expect(names(controlOfSide(LOWER, board))).toEqual(['b2', 'b4', 'b6', 'd2', 'd6', 'f2', 'f4', 'f6']);
  });

  it('while the Thief, who reaches the same one square, holds nothing at all', () => {
    const board = parsePosition(ON_A_TOWER('thief'));
    expect(names(controlOfSide(LOWER, board))).toEqual([]);
  });

  it('and on bare ground the two hold exactly the same eight', () => {
    // Without this, the two above could pass on a pair of heroes who differ
    // for some other reason entirely.
    const bare = (heroClass: string) => `d4:king@lower/move-1/hero:${heroClass} h8:queen@upper/move-1/hero`;
    const eight = ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'];

    expect(names(controlOfSide(LOWER, parsePosition(bare('priest'))))).toEqual(eight);
    expect(names(controlOfSide(LOWER, parsePosition(bare('thief'))))).toEqual(eight);
  });
});

/**
 * **A card that names only its caster does not expose him** — story 4.9,
 * settled on 2026-12-10 *(« une carte qui ne vise que soi-même — s'armurer, se
 * tourner — n'expose pas », answered « ça me paraît cohérent »)*.
 *
 * ⚠️ **No card of the repository makes this observable** — the two reasons are
 * written above `watchful`, and both were measured at the review's first pass.
 */
describe('casting on nothing but oneself does not expose — story 4.9', () => {
  const SHELTERED = 'd4:protects d4:king@lower/move-1/hero d6:orc@upper d8:queen@upper/move-1/hero';
  const holding = (id: string): Match => {
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: [id], crystals: { available: ['red'], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition(SHELTERED), RULES, start, LOWER, CARDS);
    return play(made.match, consecrate(LOWER, 'red')).match;
  };

  it('posting a watch on his own square leaves the hero sheltered', () => {
    const watched = play(holding('watchful'), cast(LOWER, 'watchful', ['d4'], ['red']));

    expect(types(watched.events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);
    expect(watched.match.modifiers).toEqual([]);
  });

  /**
   * **The control case**, and it is the whole of the decision: the same hero,
   * the same shelter, a card that names a square other than his own.
   */
  it('while naming any other square costs him the shelter', () => {
    const struck = play(holding('bolt'), cast(LOWER, 'bolt', ['d6'], ['red']));

    expect(struck.match.modifiers).toEqual([{ change: { does: 'exposed' }, on: { unit: 'king' }, until: 2 }]);
  });
});

/**
 * **Setting a power off from a shelter exposes too** — settled by the user on
 * 2026-12-12.
 *
 * His decision of 2026-12-10 said *« une carte jouée par une pièce en
 * forteresse »*, and a **power** is not a card: it costs neither crystal nor
 * activation. Carrying the rule over to it was my own reading, and the review
 * was right to refuse it as such (pass 1, major 4). Put to him with the
 * Confessor as the example, he answered: *« ok ton explication est assez
 * convaincante »*.
 *
 * **The argument that settled it is not « a power is a spell »**: it is that a
 * power acts on what happens **outside** the shelter. The Confessor frees a
 * square out there, from a place nothing reaches, and that is a mating tool.
 */
describe('setting a power off from a shelter exposes as well — story 4.9', () => {
  const power = (by: string, from: string, squares: string[]): Action =>
    ({ type: 'usePower', by, from: sq(from), choices: squares.map(sq) }) as Action;
  const posted = (position: string): Match => {
    const made = newMatch(parsePosition(position), RULES, DECKS, LOWER, CARDS);
    return play(made.match, consecrate(LOWER, 'red')).match;
  };
  const HERO = 'a1:king@lower/move-1/hero h8:queen@upper/move-1/hero';

  it('when the power names a square beside it', () => {
    const used = play(posted(`d4:protects d4:warden@lower/move-1 ${HERO}`), power(LOWER, 'd4', ['e4']));

    expect(used.events.map((event) => event.type)).toContain('held');
    expect(used.match.modifiers).toEqual([{ change: { does: 'exposed' }, on: { unit: 'warden' }, until: 2 }]);
  });

  /** The control case: the same piece, the same power, off the shelter. */
  it('and not when the same piece stands on bare ground', () => {
    const used = play(posted(`d4:warden@lower/move-1 ${HERO}`), power(LOWER, 'd4', ['e4']));
    expect(used.match.modifiers).toEqual([]);
  });
});

/**
 * **What a shelter gives, read on an archer who stands in it** — the criterion
 * the story writes, and which nothing said in so many words until the review's
 * second pass (minor 17).
 */
describe('the fortress gives a square of range to whoever shoots from it — story 4.9', () => {
  // ⚠️ **On `d2`, not `d4`.** From `d4` a ray of 4 already ends on `d8`, the
  // edge of the board, so the extra square has nowhere to go and the two
  // shelters answer alike — the witness would prove nothing.
  const FROM = (ground: string) => `d2:${ground} d2:archer@lower/ray:4:n/move-1/kind-shooter`;

  it('so an archer in one reaches a square further than in a shelter that gives nothing', () => {
    const giving = parsePosition(FROM('blocks-sight+protects+range-up-1'));
    const bare = parsePosition(FROM('blocks-sight+protects'));

    // Both lose `d3`, the square at their feet: a shelter lifts.
    expect(names(controlOf(giving.unitAt(sq('d2'))!, giving))).toEqual(['d4', 'd5', 'd6', 'd7']);
    expect(names(controlOf(bare.unitAt(sq('d2'))!, bare))).toEqual(['d4', 'd5', 'd6']);
  });

  it('and gives it to nobody who only strikes at arm\u2019s length', () => {
    const board = parsePosition('d4:blocks-sight+protects+range-up-1 d4:pike@lower/cross:1/move-1');
    expect(controlOf(board.unitAt(sq('d4'))!, board).isEmpty()).toBe(true);
  });
});

/**
 * **The check sees the exposure too** — settled by the user on 2026-12-12, in
 * answer to *« Un héros exposé dans une forteresse doit-il pouvoir être mis en
 * échec et maté ? »* :
 *
 * > *« oui et rappel il peut donc être tué par un sort du héros adverse ou un
 * > coup du héros adverse »*
 *
 * Until then the exposure opened the blow and the spell but **not** the check:
 * a hero could cast from a fortress all game and never be mated, because
 * `controlOfSide` takes every sheltering square off a camp's control. Nothing
 * held that, either — the line was changed and **no test turned red**.
 */
describe('a hero who acts from his fortress can be checked — story 4.9', () => {
  // The lower hero, a Hunter, in a fortress on `d4`; a pikeman of the upper
  // camp four squares up his ray, and an enemy bow far to the east that holds
  // `d4` the moment the cover lifts.
  const COVERED =
    `d4:${FORTRESS} d4:king@lower/move-1/hero:hunter d8:pike@upper/cross:1/move-1 ` +
    'h4:bow@upper/ray:4:w/move-1 h8:queen@upper/move-1/hero';

  const inCheck = (match: Match): boolean => {
    const board = boardInForce(match);
    return isInCheck(board.unitAt(sq('d4'))!, board);
  };

  /** The control case first: sheltered and silent, nothing reaches him. */
  it('while a hero who holds his fire is in check from nobody', () => {
    expect(inCheck(ready(COVERED))).toBe(false);
  });

  it('but the turn he shoots, the bow across the board holds his square', () => {
    const shot = play(ready(COVERED), attack(LOWER, 'd4', 'd8')).match;

    expect(boardInForce(shot).unitAt(sq('d4'))?.exposed).toBe(true);
    expect(inCheck(shot)).toBe(true);
  });

  /**
   * **But a piece right beside the wall threatens nothing** — settled by the
   * user on 2026-12-12: *« un guerrier ne pourra pas tuer un héros adverse
   * dans une forteresse au corps à corps »*.
   *
   * Without this the halberdier below put the exposed hero in check and killed
   * him by the sanction, **with a blow it is not allowed to land**. Measured
   * the 2026-12-12, and it is the one thing the user's two decisions could not
   * both be true without.
   */
  it('while a halberdier against the wall threatens him with nothing, exposed or not', () => {
    const beside =
      `d4:${FORTRESS} d4:king@lower/move-1/hero:hunter d8:pike@upper/cross:1/move-1 ` +
      'd3:halberd@upper/star:1/move-1 h8:queen@upper/move-1/hero';
    const shot = play(ready(beside), attack(LOWER, 'd4', 'd8')).match;

    const board = boardInForce(shot);
    expect(board.unitAt(sq('d4'))?.exposed).toBe(true);
    expect(isInCheck(board.unitAt(sq('d4'))!, board)).toBe(false);
  });

  /**
   * **And the same wall, with a bow added far off: check.** Without this pair
   * the test above would pass on a position nobody threatens at all.
   */
  it('while the same position with a bow across the board is a check', () => {
    const both =
      `d4:${FORTRESS} d4:king@lower/move-1/hero:hunter d8:pike@upper/cross:1/move-1 ` +
      'd3:halberd@upper/star:1/move-1 h4:bow@upper/ray:4:w/move-1 h8:queen@upper/move-1/hero';
    const shot = play(ready(both), attack(LOWER, 'd4', 'd8')).match;

    const board = boardInForce(shot);
    expect(isInCheck(board.unitAt(sq('d4'))!, board)).toBe(true);
  });

  /**
   * ⚠️ **And the sanction follows** — PRD 4.3, and nothing this story adds: a
   * check is read at the end of the hero's **own** turn, and he has that turn
   * to answer it. Having spent his activation on the shot, he must answer with
   * a card or die.
   *
   * **The precedent is the Warrior's charge** (PRD 5.1): *« il entre
   * volontairement en échec […] sinon il meurt sans même avoir vu rejouer
   * l'adversaire »*. Shooting from a covered shelter **is** a charge.
   *
   * ⚠️ **And it is the hero's rule alone**: a creature that uncovers itself
   * risks nothing at the end of its turn — the enemy has to come and kill it.
   */
  it('so ending that same turn kills him where he stands', () => {
    const shot = play(ready(COVERED), attack(LOWER, 'd4', 'd8')).match;
    const ended = play(shot, { type: 'endTurn', by: LOWER } as Action);

    expect(types(ended.events)).toContain('heroDied');
    expect(ended.match.over?.because).toBe('heroDied');
  });
});

/**
 * **The sanction is the hero's rule, and his alone** — measured on 2026-12-12,
 * when the user asked whether a creature that uncovers itself dies at the end
 * of its turn too.
 *
 * It does not. A check, and the death that follows it (PRD 4.3), are written
 * about the hero: a creature is never *in check*, only reachable or not. So
 * for a creature the user's own sentence holds as he wrote it — *« l'adversaire
 * peut donc répondre »*: the enemy has to come, spend an activation and aim.
 */
describe('a creature that uncovers itself is not killed by any sanction — story 4.9', () => {
  it('stands through the end of its own turn, covered or not', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7')).match;
    const ended = play(shot, { type: 'endTurn', by: LOWER } as Action);

    expect(types(ended.events)).not.toContain('heroDied');
    expect(ended.match.board.unitAt(sq('d4'))).toBeDefined();
  });

  /** And the enemy must play a blow of its own to be rid of it. */
  it('and dies only when the enemy spends a turn on it', () => {
    const shot = play(ready(POSITION), attack(LOWER, 'd4', 'd7')).match;
    expect(types(play(handOver(shot), attack(UPPER, 'h4', 'd4')).events)).toEqual(['killed', 'activationsSpent']);
  });
});
