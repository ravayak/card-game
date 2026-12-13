/**
 * **The sample game of the PRD, played for real** — story 3.20.
 *
 * `Docs/PRD.md` §11 tells a game from the deployment to the mate. It had been
 * checked in pieces — the deployment in `setup.test.ts` with made-up cards, the
 * mating position in `end-of-turn.test.ts` with a made-up melee — and **never
 * in one go, never with the cards the game ships**.
 *
 * This file plays it: the real cards of `packages/cards/`, the real settings of
 * `packages/rules/default.json`, from the first crystal to the mate. And it
 * reads what the seed migration writes for `armies-deployed`, so what the
 * repository ships and the game played here cannot drift apart.
 *
 * ⚠️ **The narrative was rewritten so that this file could exist**, and the
 * narrative is the one that was wrong: the game changed under it. Three things
 * had made it stale — two cards it named do not exist, one activation a turn
 * instead of two, and above all **the Mage walks two squares since story
 * 3.17**, which makes its mating position no longer a mate. The whole of it is
 * in `artifacts/stories/STORY-3.20-la-partie-type-jouee.md`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import {
  type Action,
  type Card,
  type Deployment,
  LOWER,
  type Match,
  type Rules,
  UPPER,
  boardInForce,
  escapesOf,
  newMatch,
  parsePosition,
  play,
  renderPosition,
  setup,
  squareFromName,
  squareName,
} from '@card/engine';
import defaultRules from '@card/rules/default.json';
import { cardsOnDisk } from '@card/simulation';

/** The cards, read from their folders, grouped the way the five files used to (4.1.4). */
const CATALOGUE = cardsOnDisk().everything();
const generic = CATALOGUE.filter((card) => card.heroClass === undefined);
const mage = CATALOGUE.filter((card) => card.heroClass === 'mage');
const hunter = CATALOGUE.filter((card) => card.heroClass === 'hunter');

const RULES = defaultRules as Rules;
const CARDS = [...generic, ...mage, ...hunter] as readonly Card[];
const s = squareFromName;

/** Where this game's luck starts: it is what draws the two sheltering squares. */
const SEED = 2026;

/**
 * A deck of thirty, which is what the PRD settles on (§7.3, 2026-09-20). The
 * first four are the opening hand, so what a camp holds on turn one is read off
 * the head of its own list.
 *
 * ⚠️ **Thirty, and not eight.** The first version of this file dealt eight,
 * and both camps ran dry on turn five — `deckEmpty` in the middle of the game
 * the PRD describes. Rewriting the narrative on what the engine does must not
 * quietly drop what the PRD has settled (review 3.20, major 5).
 */
const DECK_SIZE = 30;
const deckOf = (opening: readonly string[], rest: readonly string[]): readonly string[] => [
  ...opening,
  ...Array.from({ length: DECK_SIZE - opening.length }, (_, at) => rest[at % rest.length] as string),
];

/** A's deck: the four of his opening hand first, then the rest of his kit over and over. */
const LOWER_DECK = deckOf(
  ['retreat', 'second-wind', 'hunters-eye', 'precision-shot'],
  ['push-back', 'snare', 'retreat', 'hunters-eye', 'second-wind', 'precision-shot'],
);
/** B's deck, and **Blink is in his opening hand** — he plays it on turn five. */
const UPPER_DECK = deckOf(
  ['bolt', 'frost-chains', 'dispel', 'blink'],
  ['swap', 'force-wall', 'wildfire', 'bolt', 'dispel', 'frost-chains'],
);

/**
 * **A — the Hunter, lower camp.** He plays solid and spends everything: two
 * Halberdiers in front, an Archer on the wing, a Scout — and three more cards
 * bought without being placed, which empty his purse.
 */
const A: Deployment = {
  hero: { id: 'hunter', square: s('d1'), heroClass: 'hunter' },
  bought: ['halberdier', 'halberdier', 'archer', 'scout', 'archer', 'pikeman', 'pavise'],
  placed: [
    { card: 'halberdier', square: s('c2') },
    { card: 'halberdier', square: s('e2') },
    { card: 'archer', square: s('b1'), facing: 'n' },
    { card: 'scout', square: s('b2') },
  ],
  deck: LOWER_DECK,
  putBack: [],
};

/** **B — the Mage, upper camp.** He plays light and keeps: two pieces, twelve crystals. */
const B: Deployment = {
  hero: { id: 'mage', square: s('e8'), heroClass: 'mage' },
  bought: ['halberdier', 'slinger'],
  placed: [
    { card: 'halberdier', square: s('d7') },
    { card: 'slinger', square: s('f7'), facing: 's' },
  ],
  deck: UPPER_DECK,
  putBack: [],
};

const deployed = () => setup(RULES, CARDS, { lower: A, upper: B }, undefined, SEED);

const types = (events: readonly { type: string }[]) => events.map((event) => event.type);
/** B consecrates blue — Blink asks four blues; A consecrates white. */
const consecrate = (by: typeof LOWER | typeof UPPER): Action =>
  ({ type: 'consecrate', by, color: by === UPPER ? 'blue' : 'white' }) as Action;
const move = (by: typeof LOWER | typeof UPPER, from: string, to: string): Action =>
  ({ type: 'move', by, from: s(from), to: s(to) }) as Action;
const endTurn = (by: typeof LOWER | typeof UPPER): Action => ({ type: 'endTurn', by }) as Action;

/** One action after another on one match, and everything that was said. */
const playing = (from: Match, actions: readonly Action[]) => {
  let match = from;
  const events: { type: string }[] = [];
  for (const action of actions) {
    const done = play(match, action);
    match = done.match;
    events.push(...done.events);
  }
  return { match, events };
};

/** A whole turn: B consecrates and plays, then A consecrates and plays. */
const turn = (upperDoes: Action, lowerDoes: Action): readonly Action[] => [
  consecrate(UPPER),
  upperDoes,
  endTurn(UPPER),
  consecrate(LOWER),
  lowerDoes,
  endTurn(LOWER),
];

/**
 * The position after the deployment, written out — the one the seed migration
 * holds. *(« The committed file » until 2026-12-04, finding 52: that file was
 * `packages/simulation/positions/armies-deployed.json`, deleted by story
 * 4.3.1. The migration is named further down, at the end of this file.)*
 */
const AFTER_DEPLOYMENT =
  'f3:name-fortress+blocks-sight+protects+range-up-1 d6:name-fortress+blocks-sight+protects+range-up-1 ' +
  'b1:archer-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-1/hero:hunter ' +
  'b2:scout-1@lower/cross:1/move-4/kind-melee ' +
  'c2:halberdier-1@lower/star:1/move-1/kind-melee e2:halberdier-2@lower/star:1/move-1/kind-melee ' +
  'd7:halberdier-3@upper/star:1/move-1/kind-melee ' +
  'f7:slinger-1@upper/forwardDiagonals:3:s/move-1/kind-shooter e8:mage@upper/move-1/hero:mage';

describe('the deployment of PRD 11, with the cards the game ships', () => {
  it('puts both armies down, and B opens because he kept more crystals', () => {
    const { match, events } = deployed();

    // **"Budget épuisé"** is true at last: A spends his eighteen grey crystals
    // and B only six — and that is what hands the move to B.
    expect(events[0]).toEqual({ type: 'initiative', side: 'upper', kept: { lower: 0, upper: 12 } });
    expect(match.toPlay).toBe(UPPER);
    expect(match.turn).toBe(1);
    expect(renderPosition(match.board)).toBe(AFTER_DEPLOYMENT);
  });

  it('deals a hand of four, and A also holds the three cards he bought without placing', () => {
    // The hand of four is settled in the PRD (§7.3); the three others are what
    // "bought and kept" means at setup, and they are why A's hand is seven.
    const { match } = deployed();
    expect(match.sides.lower.hand).toEqual([
      'archer',
      'pikeman',
      'pavise',
      'retreat',
      'second-wind',
      'hunters-eye',
      'precision-shot',
    ]);
    expect(match.sides.upper.hand).toEqual(['bolt', 'frost-chains', 'dispel', 'blink']);
    expect(match.sides.lower.deck).toHaveLength(DECK_SIZE - RULES.handSize);
  });

  it('draws two fortresses, which the first narrative knew nothing about', () => {
    // They date from story 3.9, the PRD's narrative from well before. They get
    // in nobody's way in this game — but they are there, and a sample game that
    // ignored them would not be a game of this game.
    const terrain = deployed()
      .match.board.terrain()
      .map(([square]) => squareName(square));
    expect(terrain).toEqual(['f3', 'd6']);
  });
});

/**
 * **The seed file and this game are the same game.**
 *
 * Without this, nothing tied them together: moving a piece in the data turned
 * no test red, and the end criterion of the story — *« une partie qui se
 * rejoue depuis un début de partie que le dépôt livre »* — was only half held
 * (review 3.20, major 3).
 *
 * ⚠️ **Read in the seed file** since 4.3.1: this starting position used to be
 * `packages/simulation/positions/armies-deployed.json`, and it is now written
 * in `supabase/migrations/20261129120100_seed_data_matches.sql`. The values are
 * looked for **in the text**, because `@card/cards` carries nothing but data:
 * giving it what it takes to speak to the database or to read the simulation
 * would make a cycle of dependencies (story 4.1.1).
 */
describe('the seed file, against this very deployment', () => {
  const WHERE = join(
    import.meta.dirname,
    '..',
    '..',
    'supabase',
    'migrations',
    '20261129120100_seed_data_matches.sql',
  );
  const seeded = readFileSync(WHERE, 'utf8');

  /**
   * ⚠️ **BOTH lines, one per environment** *(review pass 1, finding 13)*. The
   * test only read the first one — so a copying mistake in the `prod` line was
   * seen by nothing. And it looked for the seed **anywhere** in a 1.5 kB line:
   * `2026` can turn up there by chance. It is now looked for **in its place**,
   * between the commas that surround it.
   */
  it('writes the very position this deployment produces, in both environments', () => {
    const lines = seeded.split('\n').filter((one) => one.includes("'armies-deployed'"));

    expect(lines, "le fichier de seed doit porter armies-deployed une fois par environnement").toHaveLength(2);
    for (const scope of ['local', 'prod']) {
      const line = lines.find((one) => one.includes(`'armies-deployed', '${scope}'`));

      expect(line, `aucune ligne pour ${scope}`).toBeDefined();
      expect(line, scope).toContain(AFTER_DEPLOYMENT);
      expect(line, scope).toContain(`'${UPPER}'`);
      // **Framed by its commas**: a bare substring would pass on a `2026` that
      // turned up there by chance — there are some in the position.
      expect(line, scope).toContain(`, ${SEED},`);
    }
  });

  it('writes the same two decks, in the same order, on both lines', () => {
    // The two decks in a single `jsonb`, keys in that order.
    const decks = `{"lower":${JSON.stringify(LOWER_DECK)},"upper":${JSON.stringify(UPPER_DECK)}}`;
    const lines = seeded.split('\n').filter((one) => one.includes("'armies-deployed'"));

    expect(lines).toHaveLength(2);
    for (const line of lines) expect(line).toContain(decks);

    // ⚠️ **And the shipped match carries them too**, because it was begun from
    // this starting position: four lines of the file carry these decks, two
    // starting positions and two matches. It is one more proof that the two
    // pieces of data the repository ships tell the same game.
    expect(seeded.split('\n').filter((one) => one.includes(decks))).toHaveLength(4);
  });
});

/** The nine turns, in order, as the PRD's narrative now tells them. */
const GAME: readonly (readonly Action[])[] = [
  turn(move(UPPER, 'd7', 'd6'), move(LOWER, 'b1', 'c1')),
  turn(move(UPPER, 'f7', 'f6'), move(LOWER, 'c1', 'd2')),
  turn(move(UPPER, 'd6', 'd5'), move(LOWER, 'd2', 'e3')),
  // turn 4 — the archer reaches the e file: check
  turn(move(UPPER, 'd5', 'd4'), move(LOWER, 'e3', 'e4')),
  // turn 5 — Blink takes the hero out of the e file
  turn(
    { type: 'playCard', by: UPPER, card: 'blink', choices: [s('g8')], pay: ['blue', 'blue', 'blue', 'blue'] } as Action,
    move(LOWER, 'e2', 'e3'),
  ),
  turn(move(UPPER, 'd4', 'd3'), move(LOWER, 'e3', 'f4')),
  // turn 7 — B strikes back and kills a Halberdier
  turn({ type: 'attack', by: UPPER, from: s('d3'), target: s('c2') } as Action, move(LOWER, 'f4', 'g5')),
  turn(move(UPPER, 'f6', 'f5'), move(LOWER, 'g5', 'g6')),
  // turn 9 — the Halberdier reaches g7: mate
  turn(move(UPPER, 'f5', 'f4'), move(LOWER, 'g6', 'g7')),
];

describe('the sample game, played end to end', () => {
  it('refuses none of the moves — all eighteen are played', () => {
    const { events } = playing(deployed().match, GAME.flat());
    expect(events.filter((event) => event.type === 'refused')).toEqual([]);
  });

  it('never runs a deck dry: thirty cards hold for nine turns', () => {
    const { events } = playing(deployed().match, GAME.flat());
    expect(events.filter((event) => event.type === 'deckEmpty')).toEqual([]);
  });

  it('TURN 4 — the archer on the e file puts B’s hero in check', () => {
    // The check is announced at the start of B's turn, and he has the whole of
    // it to answer (PRD 4.3) — which is what the narrative says in so many words.
    const upTo4 = playing(deployed().match, GAME.slice(0, 4).flat());
    expect(upTo4.match.board.unitAt(s('e4'))?.id).toBe('archer-1');

    const opens5 = play(upTo4.match, consecrate(UPPER));
    expect(types(opens5.events)).toContain('inCheck');
  });

  it('TURN 5 — Blink teleports the hero out of the e file, and the check is gone', () => {
    const upTo5 = playing(deployed().match, GAME.slice(0, 5).flat());
    expect(upTo5.match.board.unitAt(s('g8'))?.hero).toBe(true);
    expect(upTo5.match.board.unitAt(s('e8'))).toBeUndefined();

    const opens6 = play(upTo5.match, consecrate(UPPER));
    expect(types(opens6.events)).not.toContain('inCheck');
  });

  it('TURN 7 — B strikes back and kills one of A’s Halberdiers', () => {
    const upTo7 = playing(deployed().match, GAME.slice(0, 7).flat());
    expect(upTo7.match.board.unitAt(s('c2'))).toBeUndefined();
    expect(types(upTo7.events).filter((kind) => kind === 'killed')).toHaveLength(1);
  });

  it('TURN 9 — THE MATE, and the defender does not play', () => {
    const { match, events } = playing(deployed().match, GAME.flat());

    expect(match.over).toEqual({ winner: 'lower', because: 'checkmate' });
    expect(events.slice(-3).map((event) => event.type)).toEqual(['turnEnded', 'checkmate', 'matchOver']);
    // The two pieces that mate — and the archer has not moved since turn 4.
    expect(match.board.unitAt(s('g7'))?.id).toBe('halberdier-2');
    expect(match.board.unitAt(s('e4'))?.id).toBe('archer-1');
    expect(match.board.unitAt(s('g8'))?.hero).toBe(true);
  });

  it('AND THE ARCHER IS WHAT MATES: take it off e4 and three squares open', () => {
    // The point of the whole narrative, read on the game actually played and
    // not on a position written by hand: the piece that gives the final check
    // is not the piece that wins.
    const { match } = playing(deployed().match, GAME.flat());
    const without = match.board.withoutUnit(s('e4'));
    const live = boardInForce({ ...match, board: without });
    expect(
      escapesOf(live.heroOf(UPPER) as never, live)
        .squares()
        .map(squareName),
    ).toEqual(['e6', 'e7', 'e8']);
  });

  it('replays the same, square for square: the same seed gives the same game', () => {
    const once = playing(deployed().match, GAME.flat());
    const twice = playing(deployed().match, GAME.flat());
    expect(renderPosition(once.match.board)).toBe(renderPosition(twice.match.board));
    expect(types(once.events)).toEqual(types(twice.events));
  });
});

/**
 * **The control case, and it is what says why the narrative had to be rewritten.**
 *
 * The PRD mated the Mage on h5, with a melee on f5 and an archer on h2. That
 * mated a hero who walks **one** square. The Mage has walked **two** since
 * story 3.17 — the 2026-10-18, three days before this story — and he jumps over
 * everything: the same position leaves him five squares.
 */
describe('why the first narrative’s mating position no longer mates', () => {
  const escapes = (position: string) => {
    const match = newMatch(parsePosition(position), RULES, { lower: { deck: ['x'] }, upper: { deck: ['y'] } }).match;
    const live = boardInForce(match);
    return escapesOf(live.heroOf(UPPER) as never, live)
      .squares()
      .map(squareName);
  };
  // ⚠️ Both positions are written out in full, and the second is not built from
  // the first: a `replace` on `/move-1/hero ` hit A's hero, which is written
  // first, and the test passed for nothing.
  const A_HERO = 'd1:king@lower/move-1/hero';
  const OLD = `${A_HERO} h5:x@upper/move-1/hero f5:m@lower/star:1 h2:a@lower/ray:4:n`;
  const OLD_WITH_A_MAGE = `${A_HERO} h5:x@upper/move-1/hero:mage f5:m@lower/star:1 h2:a@lower/ray:4:n`;

  it('still mates a hero with NO CLASS — which is what the old test pins', () => {
    expect(escapes(OLD)).toEqual([]);
  });

  it('DOES NOT mate a Mage: five squares are left to him, all two steps away', () => {
    expect(escapes(OLD_WITH_A_MAGE)).toEqual(['f3', 'g3', 'f7', 'g7', 'h7']);
  });

  it('and the mate of the game played holds BECAUSE the archer shuts the e file', () => {
    const mating = `${A_HERO} g8:x@upper/move-1/hero:mage g7:m@lower/star:1 e4:a@lower/ray:4:n`;
    expect(escapes(mating)).toEqual([]);
    expect(escapes(`${A_HERO} g8:x@upper/move-1/hero:mage g7:m@lower/star:1`)).toEqual(['e6', 'e7', 'e8']);
  });
});
