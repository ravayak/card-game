/**
 * « Quand ceci arrive, fais cela » (3.10) — the trigger, and the draw that goes
 * with it.
 *
 * **The cards are data, here and nowhere else.** If they go off, they go off
 * without a line of code of their own — the same bar story 3.2 set for the
 * cards that hold. Their names are the Druid's, from `Docs/classes/druid.md`; their
 * numbers are made up.
 *
 * The snare is tested where it was written, in `spell.test.ts`: its trigger used
 * to be sewn by hand and is now one of these, so those tests are what proves the
 * mechanism took it over without the card being rewritten.
 */
import { describe, expect, it } from 'vitest';
import { LOWER, type Side, UPPER, neighbors, parsePosition, squareFromName, squareName } from '../board';
import { type Card, type Effect, GENERIC, WHENS, problemsWith } from '../cards';
import { MELEE } from '../classes';
import { type Action } from './action';
import { type SideStart } from './match';
import { play } from './play';
import { type Rules } from './rules';
import { triggered } from './triggers';
import { newMatch } from './turn';
import { withRules } from './with-rules';

/** Not the game's numbers, on purpose — see the note at the top of play.test.ts. */
const RULES: Rules = {
  colors: ['red', 'blue'],
  crystalCap: 4,
  activationsPerTurn: 3,
  drawPerTurn: 1,
  maxRange: 5,
  cascadeCap: 3,
  homeZoneDepth: 2,
  genericCrystals: 7,
  handSize: 2,
  heroSpeed: 1,
};

/** What a spore puts on the ground: nothing passes through it, and that is all. */
const MOSS = { blocksSight: true };

const CARDS: readonly Card[] = [
  // Bolt — kills a minion four squares off, through anything. The hand that
  // sets the death rattles off.
  {
    id: 'bolt',
    cost: { [GENERIC]: 1 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'minion', range: 4 }], effects: [{ does: 'kill', what: 0 }] },
  },
  // **Old Stump** — at every death, anywhere, moss grows on a free square
  // **beside the stump**. Choice 0 is the corpse's square, which is the filter;
  // choice 1 counts `from: 'self'`, which never allows the stump's own square,
  // and is **drawn** — asking the player would be a click every turn.
  {
    id: 'stump',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 'self', range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: MOSS }],
          },
        },
      ],
    },
  },
  // The same, but it only hears what happens **on its own square or next to
  // it** — `within: 1`.
  {
    id: 'near-stump',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          within: 1,
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 0, range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: MOSS }],
          },
        },
      ],
    },
  },
  // **Waking** — at the start of its own camp's turn, moss grows beside it. A
  // turn names no square, so choice 0 is the piece's own.
  //
  // ⚠️ It was called `cycle` until the 2026-10-19, and so is a **real card**
  // of `packages/cards/cycle/1.json` that does something else entirely: whoever
  // read both files believed they were the same card (review 3.15, minor 12).
  {
    id: 'waking',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'turnBegan',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 0, range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: MOSS }],
          },
        },
      ],
    },
  },
  // **Grove** — every creature that arrives makes another one grow beside it.
  // Which chains: the one that grew is an arrival too. What stops it is the
  // bound of the rules, and nothing else.
  {
    id: 'grove',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'summoned',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 0, range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'summon', where: 1 }],
          },
        },
      ],
    },
    spell: { choices: [{ what: 'square', must: ['empty', 'homeZone'] }], effects: [{ does: 'summon', where: 0 }] },
  },
  // **Quickening** — at every death, a friend beside it is given a square of
  // range for two hand-overs. Drawn, so it may land on a **body** that reaches
  // nothing — and `hold range` answers `badChoice` to that, which no player
  // asked for. The one card that makes a trigger break the match.
  {
    id: 'quickening',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'unit', whose: 'friend', from: 'self', range: 1 },
            ],
            effects: [{ does: 'hold', change: { does: 'range', by: 1 }, on: 1, turns: 2 }],
          },
        },
      ],
    },
  },
  // **A card the validator refuses**, handed to the match on purpose: a trigger
  // with no choice at all. It proves the engine stays silent rather than handing
  // its effect a square that does not exist.
  {
    id: 'deaf',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [{ when: 'killed', does: { choices: [], effects: [{ does: 'ground', where: 0, ground: MOSS }] } }],
    },
  },
  // **Moisson** — it kills a minion and puts a creature down, in that order. One
  // card, two effects, and therefore **two different watchers** set off by one
  // action: whoever listens for a death, and whatever was waiting on the square
  // the creature lands on.
  {
    id: 'reaping',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE], coverage: { shape: 'cross', range: 1 } },
    spell: {
      choices: [
        { what: 'unit', whose: 'enemy', role: 'minion', range: 4 },
        { what: 'square', must: ['empty', 'homeZone'] },
      ],
      effects: [
        { does: 'kill', what: 0 },
        { does: 'summon', where: 1 },
      ],
    },
  },
  // **Dispel** — the piece it names holds no square any more, for two
  // hand-overs. Here to prove that a trigger aims on the board **in force**: the
  // square a dispelled piece used to hold becomes a square a trigger may pick.
  {
    id: 'dispel',
    cost: { [GENERIC]: 1 },
    spell: {
      choices: [{ what: 'unit', whose: 'enemy', range: 4 }],
      effects: [{ does: 'hold', change: { does: 'controlsNothing' }, on: 0, turns: 2 }],
    },
  },
  // **Ronce** — the same rattle as the stump, but the moss only grows on a
  // square **the enemy does not hold**. The one card that can tell whether a
  // trigger reads what lasts.
  {
    id: 'bramble',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 'self', range: 1, must: ['empty', 'uncontrolled'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: MOSS }],
          },
        },
      ],
    },
  },
  // **Bouleversement** — it kills a minion **and** exchanges two of your own
  // pieces. Here to pin one oddity: a piece carried away by the very action it
  // hears acts from the square it **left**.
  {
    id: 'turmoil',
    cost: { [GENERIC]: 2 },
    spell: {
      choices: [
        { what: 'unit', whose: 'enemy', role: 'minion', range: 4 },
        { what: 'unit', whose: 'friend' },
        { what: 'unit', whose: 'friend' },
      ],
      effects: [
        { does: 'kill', what: 0 },
        { does: 'swapPlaces', a: 1, b: 2 },
      ],
    },
  },
  // **The pair the study of 2026-10-10 asks for** (§10.4) — the loop that only
  // the guard can stop, and which no card of this file built before.
  //
  // `necro` — *« when a piece dies, a spore grows beside the corpse »*.
  {
    id: 'necro',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 0, range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'summon', where: 1 }],
          },
        },
      ],
    },
  },
  // `reaper` — *« when a creature arrives, it dies »*. The other half.
  {
    id: 'reaper',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'summoned',
          does: {
            choices: [{ what: 'unit', from: 'event', range: 0, role: 'minion' }],
            effects: [{ does: 'kill', what: 0 }],
          },
        },
      ],
    },
  },
  // A piece that listens for two things at once, to prove they go off in the
  // order printed.
  {
    id: 'double',
    cost: { [GENERIC]: 2 },
    unit: {
      kinds: [MELEE],
      coverage: { shape: 'cross', range: 1 },
      triggers: [
        {
          when: 'killed',
          does: { choices: [{ what: 'square', from: 'event', range: 0 }], effects: [{ does: 'ground', where: 0, ground: MOSS }] },
        },
        {
          when: 'killed',
          does: {
            choices: [
              { what: 'square', from: 'event', range: 0 },
              { what: 'square', from: 0, range: 1, must: ['empty'] },
            ],
            effects: [{ does: 'ground', where: 1, ground: MOSS }],
          },
        },
      ],
    },
  },
  // **Peste** — a reaction NO PIECE CARRIES (3.15): the camp holds it, until a
  // date. Every **enemy minion** that dies grows a body on its own square.
  //
  // Its first choice names the piece that died, which is only readable because
  // the corpse is put back for that one reading (`whereItHappened`). Its second
  // asks for an **empty** square, and gets the very same one — the corpse is
  // not there on the real board.
  {
    id: 'plague',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE] },
    spell: {
      choices: [],
      effects: [
        {
          does: 'watch',
          turns: 2,
          trigger: {
            when: 'killed',
            does: {
              choices: [
                { what: 'unit', from: 'event', range: 0, whose: 'enemy', role: 'minion' },
                { what: 'square', from: 0, range: 0, must: ['empty'] },
              ],
              effects: [{ does: 'summon', where: 1 }],
            },
          },
        },
      ],
    },
  },
  // **Greffe** — the same kind of reaction, hung from the piece you choose: it
  // acts from that piece, it hears only what happens **within one square of
  // it**, and it goes when the piece does.
  {
    id: 'graft',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE] },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', role: 'minion' }],
      effects: [
        {
          does: 'watch',
          on: 0,
          trigger: {
            when: 'killed',
            within: 1,
            does: {
              choices: [
                { what: 'square', from: 'event', range: 0 },
                { what: 'square', from: 'self', range: 1, must: ['empty'] },
              ],
              effects: [{ does: 'ground', where: 1, ground: MOSS }],
            },
          },
        },
      ],
    },
  },
  // **Rouille** — a reaction the camp carries that grows a body **on the
  // corpse's own square**, at ANY death. With `reaper` facing it, that body's
  // arrival is killed at once, on that same square — so the only thing that
  // can stop the pair is the guard of ADR-19 recognising the laid reaction.
  {
    id: 'blight',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE] },
    spell: {
      choices: [],
      effects: [
        {
          does: 'watch',
          turns: 2,
          trigger: {
            when: 'killed',
            does: {
              choices: [
                { what: 'square', from: 'event', range: 0 },
                { what: 'square', from: 0, range: 0, must: ['empty'] },
              ],
              effects: [{ does: 'summon', where: 1 }],
            },
          },
        },
      ],
    },
  },
  // **Pousse** — *Rouille* hung from a piece instead of carried by the camp.
  // Two of them on two pieces are **two watchers** for the guard of ADR-19,
  // and that is the half of `knownAs` nothing else reaches.
  {
    id: 'growth',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE] },
    spell: {
      choices: [{ what: 'unit', whose: 'friend', role: 'minion' }],
      effects: [
        {
          does: 'watch',
          on: 0,
          trigger: {
            when: 'killed',
            does: {
              choices: [
                { what: 'square', from: 'event', range: 0 },
                { what: 'square', from: 0, range: 0, must: ['empty'] },
              ],
              effects: [{ does: 'summon', where: 1 }],
            },
          },
        },
      ],
    },
  },
  // **Regicide** — it kills the enemy HERO, which no card of the game may do
  // (`Docs/classes/`: a card costs material, never the match). It is here for
  // one reason: a hero killed by a **card** does not end the match on the spot
  // — only a blow and the sanction do — so this is the only way to put a
  // hero's death in front of a reaction and watch its `role` filter work.
  {
    id: 'regicide',
    cost: { [GENERIC]: 2 },
    spell: { choices: [{ what: 'unit', whose: 'enemy', role: 'hero' }], effects: [{ does: 'kill', what: 0 }] },
  },
  // **A second card the validator refuses**, and for the same reason as `deaf`:
  // the engine is handed anything (ADR-02). It kills a piece and puts a
  // creature down **on the very square it has just emptied** — its second
  // choice does not ask for an empty square, which is `mayBeTaken`. No honest
  // card can do this: a choice is read before the card resolves, so a card
  // that asked for an empty square there would be refused the click.
  {
    id: 'grave',
    cost: { [GENERIC]: 2 },
    unit: { kinds: [MELEE], coverage: { shape: 'cross', range: 1 } },
    spell: {
      choices: [
        { what: 'unit', whose: 'enemy', role: 'minion', range: 4 },
        { what: 'square', from: 0, range: 0 },
      ],
      effects: [
        { does: 'kill', what: 0 },
        { does: 'summon', where: 1 },
      ],
    },
  },
];

const s = squareFromName;
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color }) as Action;
const card = (by: string, id: string, squares: string[], pay: string[]): Action =>
  ({ type: 'playCard', by, card: id, choices: squares.map(s), pay }) as Action;
const endTurn = (by: string): Action => ({ type: 'endTurn', by }) as Action;
const move = (by: string, from: string, to: string): Action => ({ type: 'move', by, from: s(from), to: s(to) }) as Action;
const types = (events: readonly { type: string }[]) => events.map((event) => event.type);
const grounds = (board: { terrain(): (readonly [number, unknown])[] }) =>
  board
    .terrain()
    .map(([square]) => squareName(square))
    .sort();

/** Two heroes, far apart, and nothing else. */
const HEROES = 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero';

/**
 * A match where the lower camp holds that card, plus the red crystal every turn
 * begins with, consecrated right away. Turn one, phase free.
 */
const holding = (id: string, position: string, side: Side = LOWER, seed?: number, crystals: string[] = []) => {
  const purse = { available: crystals, spent: [] };
  const start: Record<'lower' | 'upper', SideStart> = {
    lower: { deck: ['l1', 'l2'], hand: side === LOWER ? [id] : [], crystals: purse },
    upper: { deck: ['u1', 'u2'], hand: side === UPPER ? [id] : [], crystals: purse },
  };
  const made = newMatch(parsePosition(position), RULES, start, side, CARDS, seed === undefined ? undefined : { seed, made: 0 });
  return play(made.match, consecrate(side, 'red')).match;
};

describe('what a trigger may listen for', () => {
  it('is exactly these four, and no others', () => {
    // Written in clear: a word lost from the closed list turns this red, and a
    // fifth one has to be decided before it compiles (3.10, decision 1).
    expect([...WHENS]).toEqual(['killed', 'entered', 'summoned', 'turnBegan']);
  });

  it('is written on cards the validator accepts — all but the one written wrong', () => {
    const judged = problemsWith(CARDS, { colors: RULES.colors, crystalCap: RULES.crystalCap });

    expect(judged).toEqual([
      { card: 'deaf', is: 'noSuchChoice', says: 'it names choice 0, and there is none' },
      {
        card: 'deaf',
        is: 'noSuchChoice',
        says: 'a trigger with no choice hears nothing: its first choice is what it listens for',
      },
      { card: 'grave', is: 'mayBeTaken', says: 'its `where` needs a choice that asks for an empty square' },
    ]);
  });

  it('hears nothing when it says no choice at all', () => {
    // The validator refuses that card; the engine is handed it anyway, because a
    // caller in plain JavaScript can hand in anything (ADR-02). **Silence**, and
    // not a square that does not exist handed to an effect.
    const deaf = `b2:deaf@lower/cross:1 b3:orc@upper ${HEROES}`;

    expect(types(play(holding('bolt', deaf), card(LOWER, 'bolt', ['b3'], ['red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
    ]);
  });

  it('is each listened for by a card of this test — none is decoration', () => {
    const heard = new Set(CARDS.flatMap((one) => one.unit?.triggers ?? []).map((one) => one.when));
    // `entered` is the snare's, and it is played in spell.test.ts: the object's
    // trigger is engine data, not a card's.
    expect([...WHENS].filter((when) => when !== 'entered').every((when) => heard.has(when))).toBe(true);
  });
});

describe('a death rattle', () => {
  /** The lower camp bolts the orc on b3, with a stump of its own on b2. */
  const bolted = (position: string, seed?: number) =>
    play(holding('bolt', position, LOWER, seed), card(LOWER, 'bolt', ['b3'], ['red']));

  const WITH_STUMP = `b2:stump@lower/cross:1 b3:orc@upper ${HEROES}`;

  it('goes off on a death, and says what heard it and where', () => {
    const { events } = bolted(WITH_STUMP);

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'triggered', 'grounded']);
    expect(events[3]).toEqual({ type: 'triggered', side: LOWER, card: 'stump', when: 'killed', square: s('b3'), at: s('b2') });
  });

  it('goes off ONCE, not once per way of reading the event', () => {
    expect(types(bolted(WITH_STUMP).events).filter((type) => type === 'triggered')).toHaveLength(1);
  });

  it('puts the moss on a free square beside itself — drawn, not asked for', () => {
    const { match } = bolted(WITH_STUMP);
    const grown = match.board.terrain();

    expect(grown).toHaveLength(1);
    const [[where]] = grown as [[number, unknown]];
    expect(neighbors(s('b2')).has(where)).toBe(true);
    // Never its own square: a choice counted `from: 'self'` does not allow the
    // piece it counts from, and a square is never its own neighbour.
    expect(where).not.toBe(s('b2'));
  });

  it('draws the same square every time, from the same seed', () => {
    expect(grounds(bolted(WITH_STUMP, 2026).match.board)).toEqual(grounds(bolted(WITH_STUMP, 2026).match.board));
  });

  it('draws another square from another seed', () => {
    // Not merely "it draws": a generator that always answered the same square
    // would pass every test above and make the game dull. Two seeds, two squares.
    const once = grounds(bolted(WITH_STUMP, 1).match.board);
    const twice = grounds(bolted(WITH_STUMP, 42).match.board);

    expect(once).not.toEqual(twice);
  });

  it('counts its draw on the match, so the next one is another', () => {
    // Two choices, and only the second is a real draw — the first allows the one
    // square the event happened on. One trigger, two draws counted: `pick` makes
    // one per choice, and the rule is the rule.
    expect(bolted(WITH_STUMP, 42).match.draws).toEqual({ seed: 42, made: 2 });
  });

  it('is heard by its own corpse: a stump that dies rattles', () => {
    // The canonical death rattle is *« quand JE meurs »*. Who is listening is
    // read on the board **the round found**, so the stump is still there to hear
    // it — read afterwards it would already be gone, and the card would be dead
    // data.
    const { events, match } = play(
      holding('bolt', `b2:stump@upper/cross:1 ${HEROES}`),
      card(LOWER, 'bolt', ['b2'], ['red']),
    );

    expect(events[3]).toEqual({ type: 'triggered', side: UPPER, card: 'stump', when: 'killed', square: s('b2'), at: s('b2') });
    // And its own square is free now, so the moss may grow right where it stood.
    expect(match.board.terrain()).toHaveLength(1);
  });

  it('says nothing when there is no square to pick', () => {
    // The corpse walled in on every side: no free square for the moss. Nothing
    // grows, and that is **said** — never a refusal, because nobody has just
    // typed anything (3.10, decision 7).
    const walled = [
      'a1:stump@lower/cross:1',
      'b1:pike-1@upper/cross:1',
      'a2:pike-2@upper/cross:1',
      'b2:pike-3@upper/cross:1',
      'd4:orc@upper',
      'd1:king@lower/move-1/hero',
      'd8:queen@upper/move-1/hero',
    ].join(' ');
    const { events, match } = play(holding('bolt', walled), card(LOWER, 'bolt', ['d4'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'noSquareToPick']);
    expect(events[3]).toEqual({ type: 'noSquareToPick', side: LOWER, card: 'stump', when: 'killed', square: s('d4'), at: s('a1') });
    expect(match.board.terrain()).toHaveLength(0);
  });

  it('counts the draw it could not make: the first choice is still a draw', () => {
    // The first choice allows the corpse's square, so it IS drawn; the second
    // finds nothing. One draw counted, not two — and the sequence has not
    // skipped a step, so the next trigger draws what it would have drawn.
    const walled = [
      'a1:stump@lower/cross:1',
      'b1:pike-1@upper/cross:1',
      'a2:pike-2@upper/cross:1',
      'b2:pike-3@upper/cross:1',
      'd4:orc@upper',
      'd1:king@lower/move-1/hero',
      'd8:queen@upper/move-1/hero',
    ].join(' ');

    expect(play(holding('bolt', walled, LOWER, 42), card(LOWER, 'bolt', ['d4'], ['red'])).match.draws).toEqual({
      seed: 42,
      made: 1,
    });
  });
});

describe('how far a trigger listens', () => {
  it('hears a death next to it when it says `within: 1`', () => {
    const near = `b2:near-stump@lower/cross:1 b3:orc@upper ${HEROES}`;
    expect(types(play(holding('bolt', near), card(LOWER, 'bolt', ['b3'], ['red'])).events)).toContain('triggered');
  });

  it('hears nothing further off, and says nothing at all', () => {
    // Two squares away: not its business. **Silent**, not `noSquareToPick` —
    // that one means it heard and found nowhere to put the moss.
    const far = `b2:near-stump@lower/cross:1 b4:orc@upper ${HEROES}`;
    expect(types(play(holding('bolt', far), card(LOWER, 'bolt', ['b4'], ['red'])).events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
    ]);
  });

  it('hears a death anywhere on the board when it says no `within`', () => {
    const far = `a8:stump@lower/cross:1 d4:orc@upper ${HEROES}`;
    const { events } = play(holding('bolt', far), card(LOWER, 'bolt', ['d4'], ['red']));

    // The stump is at the far corner — seven squares from the death — and it
    // still hears: a trigger with no `within` listens to the whole board.
    expect(types(events)).toContain('triggered');
  });
});

describe('the order two triggers go off in', () => {
  it('is by the listener’s square, lowest first', () => {
    // **Written on the position**, never on the order of a list the engine
    // builds: b2 is square 9 and g7 is 54, so b2 goes first.
    //
    // ⚠️ **g7 is written FIRST on purpose.** A position is read left to right,
    // so the pieces come out of the board in the order they were written: with
    // b2 written first, dropping the sort altogether would change nothing and
    // this test would prove nothing (measured by mutation, 2026-10-09).
    const two = `g7:stump-2@lower/cross:1 b2:stump-1@lower/cross:1 d4:orc@upper ${HEROES}`;
    const heard = play(holding('bolt', two), card(LOWER, 'bolt', ['d4'], ['red'])).events.filter(
      (event) => event.type === 'triggered',
    );

    expect(heard.map((event) => squareName((event as { at: number }).at))).toEqual(['b2', 'g7']);
  });

  it('is by square for an OBJECT and a PIECE too, not objects first', () => {
    // The one case where the sort really decides: a round that carries **two
    // different events**, heard by two different kinds of watcher. The stump on
    // a1 hears the death; the object on b1 hears the creature land on it.
    //
    // ⚠️ Pieces already come off the board sorted by square, and so do objects —
    // but a list of objects **then** pieces is not sorted. Without the sort, the
    // object on b1 would go first merely because objects are put in the list
    // first (measured by mutation, 2026-10-09).
    const mixed = 'a1:stump@lower/cross:1 b1:killer@upper d1:king@lower/move-1/hero c3:orc@upper d8:queen@upper/move-1/hero';
    const { events } = play(
      holding('reaping', mixed, LOWER, undefined, ['red']),
      card(LOWER, 'reaping', ['c3', 'b1'], ['red', 'red']),
    );

    expect(types(events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
      'summoned',
      // a1 is square 0, b1 is square 1: the stump first, then the object.
      'triggered',
      'grounded',
      'sprung',
      'killed',
      // And the object's kill is a death too, so the stump rattles again — the
      // second round of the chain, and nothing printed says it should not.
      'triggered',
      'grounded',
    ]);
  });

  it('is the printed order, for two triggers on one piece', () => {
    // The first lays moss on the corpse's own square; the second on a free
    // neighbour. Both go off, in the order the card prints them.
    const one = `b2:double@lower/cross:1 b3:orc@upper ${HEROES}`;
    const { match, events } = play(holding('bolt', one), card(LOWER, 'bolt', ['b3'], ['red']));

    expect(types(events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed',
      'triggered',
      'grounded',
      'triggered',
      'grounded',
    ]);
    // The corpse's own square carries moss, and so does one of its neighbours.
    expect(grounds(match.board)).toContain('b3');
    expect(match.board.terrain()).toHaveLength(2);
  });
});

describe('a turn that begins', () => {
  const WITH_WAKING = `b2:waking@lower/cross:1 ${HEROES}`;

  it('is heard by its own camp', () => {
    // The lower camp ends its turn, the upper one plays, then the lower camp's
    // own turn begins again — and that is the one its piece hears.
    const first = play(holding('bolt', WITH_WAKING), endTurn(LOWER));
    const second = play(first.match, consecrate(UPPER, 'red'));
    const back = play(second.match, endTurn(UPPER));

    expect(types(back.events)).toContain('triggered');
    expect(back.match.board.terrain()).toHaveLength(1);
  });

  it('is not heard when it is the other camp’s', () => {
    // *« Au début de VOTRE tour »* — every card that has wanted this says so,
    // and a card that wanted both camps' would be a decision nobody has taken.
    const ended = play(holding('bolt', WITH_WAKING), endTurn(LOWER));

    expect(types(ended.events)).not.toContain('triggered');
    expect(ended.match.board.terrain()).toHaveLength(0);
  });

  it('names the listener’s own square, since a turn names none', () => {
    const first = play(holding('bolt', WITH_WAKING), endTurn(LOWER));
    const second = play(first.match, consecrate(UPPER, 'red'));
    const heard = play(second.match, endTurn(UPPER)).events.find((event) => event.type === 'triggered');

    expect(heard).toEqual({ type: 'triggered', side: LOWER, card: 'waking', when: 'turnBegan', square: s('b2'), at: s('b2') });
  });
});

describe('a creature that arrives', () => {
  const WITH_GROVE = `b2:grove@lower/cross:1 ${HEROES}`;

  it('is heard by the pieces that were already there', () => {
    const { events } = play(holding('grove', WITH_GROVE, LOWER, undefined, ['red']), card(LOWER, 'grove', ['c1'], ['red', 'red']));

    expect(types(events).slice(0, 4)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned', 'triggered']);
  });

  it('does not hear its OWN arrival', () => {
    // Who is listening is read on the board the round found, and the newcomer
    // was not on it. Otherwise every grove played would set itself off and the
    // chain would start from nothing.
    const { events } = play(holding('grove', HEROES, LOWER, undefined, ['red']), card(LOWER, 'grove', ['c1'], ['red', 'red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'summoned']);
  });
});

describe('a card that chains with itself', () => {
  it('is stopped by the bound of the rules, and it is said', () => {
    // `grove` puts down a grove, and **the one that grew is another card**, so
    // the guard of `reactsToItsOwn` does not catch it: a card only stands down
    // for what **it itself** caused. One reaction a wave, for ever, until the
    // bound — and reaching it is **said**: a game that quietly stopped halfway
    // through what a player built would be unplayable.
    const { events, match } = play(
      holding('grove', `b2:grove@lower/cross:1 ${HEROES}`, LOWER, undefined, ['red']),
      card(LOWER, 'grove', ['c1'], ['red', 'red']),
    );

    expect(events[events.length - 1]).toEqual({ type: 'cascadeStopped', count: RULES.cascadeCap });
    // **One reaction a wave**, which is the guard working: before it, every
    // grove that had grown reacted again and the waves multiplied.
    expect(types(events).filter((type) => type === 'triggered')).toHaveLength(RULES.cascadeCap);
    // One played from the hand, then one a wave.
    expect(match.board.units().filter((unit) => unit.id.startsWith('grove'))).toHaveLength(RULES.cascadeCap + 2);
  });

  it('does not say so when it ended on its own', () => {
    // A death rattle sets nothing off: nothing listens for moss.
    expect(
      types(play(holding('bolt', `b2:stump@lower/cross:1 b3:orc@upper ${HEROES}`), card(LOWER, 'bolt', ['b3'], ['red'])).events),
    ).not.toContain('cascadeStopped');
  });
});

describe('a match that is over', () => {
  it('sets nothing off — not even a death rattle on the hero that died', () => {
    // **The death that ends the match is still a death.** A hero struck by the
    // other hero is `killed`, which is exactly what a stump listens for — so
    // without the guard, moss would grow after the match was over and be read
    // as part of the final position.
    // The striking hero is a Warrior: he strikes what his class reaches (3.13).
    const ending = 'd4:stump@lower/cross:1 e1:king@lower/move-1/hero:warrior e2:queen@upper/move-1/hero';
    const { events, match } = play(holding('bolt', ending), {
      type: 'attack',
      by: LOWER,
      from: s('e1'),
      target: s('e2'),
    } as Action);

    expect(types(events)).toContain('matchOver');
    expect(types(events)).not.toContain('triggered');
    expect(match.board.terrain()).toHaveLength(0);
  });

  it('sets nothing off after a resignation either', () => {
    const { events } = play(holding('bolt', `b2:waking@lower/cross:1 ${HEROES}`), { type: 'resign', by: UPPER } as Action);

    expect(types(events)).toEqual(['resigned', 'matchOver']);
  });
});

describe('a piece whose card is not in the list', () => {
  it('listens for nothing', () => {
    // The notation names a piece the match was handed no card for — a board put
    // together by hand, which every test here does. Nothing is read off it, and
    // nothing breaks.
    const { events } = play(
      holding('bolt', `b2:unknown-piece@lower/cross:1 b3:orc@upper ${HEROES}`),
      card(LOWER, 'bolt', ['b3'], ['red']),
    );

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
  });
});

describe('replaying a match with triggers in it', () => {
  it('gives the same match and the same events, twice over', () => {
    // What the draw is for: the luck travels in the state, so the server and the
    // replay command read back exactly what was played (ADR-18).
    const script: Action[] = [
      card(LOWER, 'bolt', ['b3'], ['red']),
      endTurn(LOWER),
      consecrate(UPPER, 'red'),
      move(UPPER, 'd8', 'd7'),
      endTurn(UPPER),
    ];
    const run = () => {
      let match = holding('bolt', `b2:stump@lower/cross:1 b3:orc@upper ${HEROES}`, LOWER, 2026);
      const trail: unknown[] = [];
      for (const action of script) {
        const played = play(match, action);
        trail.push(played.events, played.match.draws, played.match.board.terrain());
        match = played.match;
      }
      return JSON.stringify(trail);
    };

    expect(run()).toBe(run());
  });
});

describe('an object and a piece on one square', () => {
  it('spring in a written order: the object first, because it is the one that goes', () => {
    // Both are listening and both stand on b2. The order is written — the object
    // is under the piece, and it is the one that may go away — so it is never
    // left to the order of a list the engine happens to build.
    const both = `b2:killer@upper b2:stump@lower/cross:1 b3:orc@upper ${HEROES}`;
    const { events } = play(holding('bolt', both), card(LOWER, 'bolt', ['b3'], ['red']));

    // The death is not an arrival, so the object hears nothing this time: what
    // is held here is that two listeners on one square do not break the sort.
    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'triggered', 'grounded']);
  });
});

describe('two arrivals on one square in one round', () => {
  it('spring the object once: it serves once and goes', () => {
    // **The events are handed in by hand**, and on purpose: no card of the game
    // lands two pieces on one square in a single action, so there is no way
    // through `play` to reach this. The rule is written all the same — an object
    // is read off the board again before it acts, and the second reading finds
    // nothing.
    const match = holding('bolt', `b2:killer@upper b3:orc@lower/move-1 ${HEROES}`);
    const arrived = { side: LOWER, id: 'orc', from: s('b3'), to: s('b2') } as const;
    const twice = [
      { type: 'moved', ...arrived },
      { type: 'moved', ...arrived },
    ] as never;

    const heard = triggered({ ...match, board: match.board.moveUnit(s('b3'), s('b2')) }, twice, match.board);

    expect(types(heard.events)).toEqual(['sprung', 'killed']);
    expect(heard.match.board.itemAt(s('b2'))).toBeUndefined();
  });
});

describe('a trigger whose effect cannot take what it drew', () => {
  it('breaks the match, and names the card that did it', () => {
    // The one throw of a trigger (3.10), and it is declared uncatchable in
    // `caught-first.test.ts`. A refusal is an **answer** to something somebody
    // typed; nobody typed anything here, three turns after the card was played.
    // To see it coming, the validator would have to know what a draw will land
    // on.
    const body = `b2:quickening@lower/cross:1 b1:pavise@lower b3:orc@upper ${HEROES}`;

    expect(() => play(holding('bolt', body), card(LOWER, 'bolt', ['b3'], ['red']))).toThrow(
      'quickening triggered on b3 and its effect answered badChoice',
    );
  });
});

describe('a piece killed by ANOTHER trigger', () => {
  it('hears its own death all the same', () => {
    // The hardest half of *« qui écoute est lu sur le plateau avant le tour de
    // chaîne »*, and the one the first version of this file left unproven
    // (review 3.10, finding 2): the stump walks onto the snare, the snare kills
    // it — **in the second round** — and its own rattle still goes off.
    //
    // The test that existed only covered a death caused by the **action**.
    const trap = `b1:killer@upper a1:stump@lower/cross:1/move-1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero`;
    const { events, match } = play(holding('bolt', trap), move(LOWER, 'a1', 'b1'));

    expect(types(events)).toEqual([
      'moved',
      'activationsSpent',
      // Round one: the snare hears the arrival and kills the stump.
      'sprung',
      'killed',
      // Round two: the stump — dead — hears its own death, and the moss grows.
      'triggered',
      'grounded',
    ]);
    // It heard from b1, where it had walked to and where it died.
    expect(events[4]).toEqual({ type: 'triggered', side: LOWER, card: 'stump', when: 'killed', square: s('b1'), at: s('b1') });
    expect(match.board.terrain()).toHaveLength(1);
    expect(match.board.unitAt(s('b1'))).toBeUndefined();
  });
});

describe('what a trigger aims on', () => {
  /**
   * A bramble boxed in: the enemy ogre on b2 holds every square around a1, so
   * *« a free square the enemy does not hold »* leaves none.
   */
  const BOXED = 'a1:bramble@lower/cross:1 b2:ogre@upper/star:1 d4:king@lower/move-1/hero d8:queen@upper/move-1/hero';

  it('is the board as it is NOW: killing the holder frees the squares it held', () => {
    // The ogre is the one that boxed the bramble in, and the bolt kills it. The
    // trigger then reads a board where nothing holds a1's neighbours any more —
    // so the moss grows on one of them. A trigger does not aim at the position
    // as the action found it, but at the one it left.
    const { events, match } = play(holding('bolt', BOXED), card(LOWER, 'bolt', ['b2'], ['red']));

    expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'triggered', 'grounded']);
    expect(match.board.terrain()).toHaveLength(1);
  });

  it('reads what LASTS: a dispelled piece holds nothing, so the moss may grow there', () => {
    // **The modification that survived** (review 3.10, finding 3). The comment
    // over the line promises the board in force; nothing proved it. Here the
    // ogre is still standing in both runs — only a `controlsNothing` tells them
    // apart.
    const other = 'c3:orc@upper';
    const position = `${BOXED} ${other}`;

    // Without anything that lasts: the ogre holds all of a1's neighbours, and
    // there is no square to pick.
    const bare = play(holding('bolt', position, LOWER, undefined, ['red']), card(LOWER, 'bolt', ['c3'], ['red']));
    expect(types(bare.events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'noSquareToPick']);

    // Dispel the ogre first — it stands there and holds nothing — then kill the
    // orc. The same death, the same bramble, and now the moss grows.
    const dispelled = play(holding('dispel', position, LOWER, undefined, ['red', 'red']), card(LOWER, 'dispel', ['b2'], ['red']));
    const held = { ...dispelled.match, sides: { ...dispelled.match.sides, lower: { ...dispelled.match.sides.lower, hand: ['bolt'] } } };
    const after = play(held, card(LOWER, 'bolt', ['c3'], ['red']));

    expect(types(after.events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'triggered', 'grounded']);
    expect(after.match.board.terrain()).toHaveLength(1);
  });
});

describe('a piece carried away by the very action it hears', () => {
  it('acts from the square it LEFT, and the event says that square', () => {
    // ⚠️ **A declared oddity, not a wish** (review 3.10, finding 11). Who is
    // listening is read on the board the round found, and a watcher carries the
    // square it stood on then. So a stump that the same card exchanges away
    // grows its moss beside **where it was**, and `at` names that square — not
    // where it ends up.
    //
    // No card of the repository reaches it: it takes one card that kills **and**
    // moves the listener. This pins the behaviour so it cannot change in
    // silence, and `Docs/moteur/reference.md` says the same of `at`.
    const position = [
      'a1:stump@lower/cross:1',
      'h8:pavise@lower',
      'c3:orc@upper',
      'd4:king@lower/move-1/hero',
      'd8:queen@upper/move-1/hero',
    ].join(' ');
    const { events, match } = play(
      holding('turmoil', position, LOWER, undefined, ['red']),
      card(LOWER, 'turmoil', ['c3', 'a1', 'h8'], ['red', 'red']),
    );

    // It really did travel: the pavise is on a1 now, the stump on h8.
    expect(match.board.unitAt(s('h8'))?.id).toBe('stump');
    expect(match.board.unitAt(s('a1'))?.id).toBe('pavise');
    // And it heard from a1 — the square it had left.
    const heard = events.find((event) => event.type === 'triggered');
    expect(heard).toEqual({ type: 'triggered', side: LOWER, card: 'stump', when: 'killed', square: s('c3'), at: s('a1') });
    // So the moss grew beside a1, nowhere near where the stump now stands.
    const [[where]] = match.board.terrain() as [[number, unknown]];
    expect(neighbors(s('a1')).has(where)).toBe(true);
  });
});

describe('two cards that would feed each other for ever', () => {
  /**
   * The loop of the study (§10.4): `necro` grows a spore at every death,
   * `reaper` kills every creature that arrives. Without a guard they take turns
   * for ever and only the bound of the rules stops them — mid-combination, for
   * no reason a player can read.
   *
   * The bound is raised to 64, the game's own value, so that **nothing but the
   * guard** can end this.
   */
  const LOOP = `b2:necro@lower/cross:1 g7:reaper@upper/cross:1 d4:orc@upper ${HEROES}`;
  const looping = () =>
    play(
      withRules(holding('bolt', LOOP, LOWER, 2026), { ...RULES, cascadeCap: 64 }),
      card(LOWER, 'bolt', ['d4'], ['red']),
    );

  it('come to a stop on their own, without the bound ever being reached', () => {
    // **The only proof that the guard is worth anything.** It used to end on
    // `cascadeStopped`; it must not any more.
    const { events } = looping();

    expect(types(events)).not.toContain('cascadeStopped');
    // And it really did run: the pair reacted several times before standing down.
    expect(types(events).filter((type) => type === 'triggered').length).toBeGreaterThan(2);
  });

  it('stand down because each finds ITSELF in what led here, not because of a count', () => {
    // Read wave by wave: a death, a spore, the spore killed, a spore from that
    // death — and there it ends, because `necro` is in the chain of causes of
    // every death after the second one.
    const { events, match } = looping();

    expect(types(events)).toEqual([
      'cardPlayed',
      'crystalsSpent',
      'killed', // the player's bolt kills the orc
      'triggered', // `necro` reacts: a spore grows
      'summoned',
      'triggered', // `reaper` reacts — it caused nothing yet: the spore dies
      'killed',
      'triggered', // the spore is **another card**, so IT reacts to its own death
      'summoned',
      // And there it ends. The second spore's arrival was caused by `reaper`
      // *(it killed the first)*, so `reaper` finds itself in the chain and
      // stands down. Nothing counted anything.
    ]);
    // One spore left standing, the second: nothing killed it.
    expect(match.board.units().filter((unit) => unit.id.startsWith('necro-'))).toHaveLength(1);
  });

  it('would never stop if BOTH reacted to what they caused themselves', () => {
    // The same pair with the guard waived on both — which is what
    // `reactsToItsOwn` is for, and why a card that writes it **owes its own
    // printed bound**. These two have none, so the bound of the rules is all
    // that is left, and it is reached: this is the loop the study described.
    const greedy = CARDS.map((one) =>
      one.unit?.triggers === undefined
        ? one
        : { ...one, unit: { ...one.unit, triggers: one.unit.triggers.map((each) => ({ ...each, reactsToItsOwn: true })) } },
    );
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand: ['bolt'], crystals: { available: [], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition(LOOP), { ...RULES, cascadeCap: 6 }, start, LOWER, greedy, { seed: 2026, made: 0 });
    const ready = play(made.match, consecrate(LOWER, 'red')).match;
    const { events } = play(ready, card(LOWER, 'bolt', ['d4'], ['red']));

    expect(events[events.length - 1]).toEqual({ type: 'cascadeStopped', count: 6 });
  });
});

/**
 * **A reaction no piece on the board carries** — story 3.15. The match holds
 * it, `watchers()` reads it beside the ones printed on pieces, and everything
 * else about it is the machinery above, unchanged.
 */
describe('a reaction a spell laid', () => {
  /** The lower camp holds the card and two reds; the position is given. */
  const laying = (id: string, position: string) => holding(id, position, LOWER, 2026, ['red']);
  /** The lower camp holds two cards and three reds — for the tests that need both. */
  const holdingTwo = (hand: string[], position: string, cards: readonly Card[] = CARDS) => {
    const start: Record<'lower' | 'upper', SideStart> = {
      lower: { deck: ['l1'], hand, crystals: { available: ['red', 'red', 'red', 'red'], spent: [] } },
      upper: { deck: ['u1'] },
    };
    const made = newMatch(parsePosition(position), RULES, start, LOWER, cards, { seed: 2026, made: 0 });
    return play(made.match, consecrate(LOWER, 'red')).match;
  };

  describe('carried by the camp, until a date', () => {
    // An enemy minion for the lower camp to kill, and one of its own to lose.
    const FIGHT = `c4:orc@upper d4:guard@lower/cross:1/move-1 e4:orc-2@upper/cross:1/move-1 ${HEROES}`;

    it('is laid on the match, and says so — nothing is put on the board', () => {
      const { match, events } = play(laying('plague', FIGHT), card(LOWER, 'plague', [], ['red', 'red']));

      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'watchLaid']);
      expect(events[2]).toEqual({ type: 'watchLaid', side: 'lower', card: 'plague', when: 'killed', until: 2 });
      expect(match.watching).toHaveLength(1);
      // Nothing of it is on the board: that is the whole point of the list.
      expect(match.board.units().map((unit) => unit.id).sort()).toEqual(['guard', 'king', 'orc', 'orc-2', 'queen']);
    });

    it('NAMES ITS CARD, because the square it acts from names nobody', () => {
      // The reason the event carries a `card` at all (3.19). A reaction the
      // camp carries acts from its hero's square — and the hero has done
      // nothing. Without the word, the only readable surface of the engine
      // said *« the piece on d1 »* of a piece that was not the one reacting.
      const laid = play(laying('plague', FIGHT), card(LOWER, 'plague', [], ['red', 'red'])).match;
      const { events } = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);

      const reacted = events.find((event) => event.type === 'triggered');
      expect(reacted).toEqual({
        type: 'triggered',
        side: LOWER,
        card: 'plague',
        when: 'killed',
        square: s('c4'),
        at: s('d1'),
      });
      // d1 is the lower hero, and he is NOT what reacted: nothing of the
      // Plague stands anywhere on the board.
      expect(laid.board.unitAt(s('d1'))?.hero).toBe(true);
      expect(laid.board.units().some((unit) => unit.id.startsWith('plague'))).toBe(false);
    });

    it('READS THE CORPSE: an enemy minion dying grows a body on its own square', () => {
      // The one rule of this story the rest of the engine could not express.
      // `whose: 'enemy'` and `role: 'minion'` are read on a piece that has just
      // been taken off the board — so the corpse is put back, for that one
      // reading, and for nothing else.
      const laid = play(laying('plague', FIGHT), card(LOWER, 'plague', [], ['red', 'red'])).match;
      const { match, events } = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);

      expect(types(events)).toEqual(['killed', 'activationsSpent', 'triggered', 'summoned']);
      // **On the corpse's own square**, which proves the second choice read the
      // real board: it asks for an `empty` square, and that one is empty only
      // because the corpse is NOT on the board the picking reads.
      expect(match.board.unitAt(s('c4'))?.id).toBe('plague-1');
      expect(match.board.unitAt(s('c4'))?.side).toBe('lower');
    });

    it('grows nothing when the piece that dies is of its OWN camp', () => {
      const laid = play(laying('plague', FIGHT), card(LOWER, 'plague', [], ['red', 'red'])).match;
      const theirs = play(laid, endTurn(LOWER)).match;
      const ready = play(theirs, consecrate(UPPER, 'red')).match;
      const { match, events } = play(ready, { type: 'attack', by: UPPER, from: s('e4'), target: s('d4') } as Action);

      expect(types(events)).toEqual(['killed', 'activationsSpent']);
      expect(match.board.unitAt(s('d4'))).toBeUndefined();
    });

    it('does not hear a HERO die, because its first choice says `minion`', () => {
      // A hero killed by a **card** does not end the match on the spot, so the
      // reaction does read his death — and its filter is what turns it away.
      // Measured before this test existed: taking `role` off *Necrosis* failed
      // **zero** tests of 1828 (review 3.15, major 2).
      const court = `c4:orc@upper d4:guard@lower/cross:1/move-1 ${HEROES}`;
      const laid = play(holdingTwo(['plague', 'regicide'], court), card(LOWER, 'plague', [], ['red', 'red'])).match;

      const { match, events } = play(laid, card(LOWER, 'regicide', ['d8'], ['red', 'red']));
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed']);
      // Nothing grew on the hero's square — and the reaction is still watching.
      expect(match.board.unitAt(s('d8'))).toBeUndefined();
      expect(match.watching).toHaveLength(1);
    });

    it('acts from its camp’s HERO: that is what `within` is measured from', () => {
      // `plague` says no `within`, so this is read on `graft`, which says one —
      // but carried by the camp instead of hung from a piece. The death is
      // three squares from the lower hero, so the camp hears nothing.
      const printed = (CARDS.find((one) => one.id === 'graft') as Card).spell?.effects[0];
      const { trigger } = printed as Extract<Effect, { does: 'watch' }>;
      const far: readonly Card[] = CARDS.map((one) =>
        one.id !== 'graft' ? one : { ...one, spell: { choices: [], effects: [{ does: 'watch', turns: 2, trigger }] } },
      );
      const fight = `c4:orc@upper d4:guard@lower/cross:1/move-1 ${HEROES}`;
      const laid = play(holdingTwo(['graft'], fight, far), card(LOWER, 'graft', [], ['red', 'red'])).match;

      // d1 is the lower hero; c4 is three squares off, well outside `within: 1`.
      const { events } = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);
      expect(types(events)).toEqual(['killed', 'activationsSpent']);
    });

    it('lets go at its date, and says so — then the same death grows nothing', () => {
      const laid = play(laying('plague', FIGHT), card(LOWER, 'plague', [], ['red', 'red'])).match;
      const theirs = play(laid, endTurn(LOWER)).match;
      // `turns: 2` is this hand-over and the one facing it: swept at the end of
      // the enemy's turn, which is *« jusqu'à ton prochain tour »*.
      const back = play(play(theirs, consecrate(UPPER, 'red')).match, endTurn(UPPER));

      expect(types(back.events)).toContain('watchOver');
      expect(back.events.find((event) => event.type === 'watchOver')).toEqual({
        type: 'watchOver',
        side: 'lower',
        card: 'plague',
      });
      expect(back.match.watching).toEqual([]);

      const mine = play(back.match, consecrate(LOWER, 'red')).match;
      const after = play(mine, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);
      expect(types(after.events)).toEqual(['killed', 'activationsSpent']);
    });

    it('IS RECOGNISED BY THE GUARD — without that, it and the Reaper never stop', () => {
      // The loop of the study (2026-10-10, §10.4), built out of a **laid**
      // reaction instead of a printed one: *Rouille* grows a body on every
      // corpse's square, the Reaper kills every creature that arrives, and
      // each would feed the other on that one square.
      //
      // **The guard of ADR-19 ends it**, and it ends it because a laid
      // reaction has a name — its card and its camp. Give it a name that
      // changes between two readings and the chain runs one wave further
      // (measured: the mutation survived every other test of the story).
      const board = `c4:orc@upper d4:guard@lower/cross:1/move-1 a1:reaper@upper/cross:1 ${HEROES}`;
      const laid = play(laying('blight', board), card(LOWER, 'blight', [], ['red', 'red'])).match;
      const { events, match } = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);

      expect(types(events)).toEqual([
        'killed',
        'activationsSpent',
        // Rouille hears the orc die and grows a body on c4…
        'triggered',
        'summoned',
        // …the Reaper hears it arrive and kills it there…
        'triggered',
        'killed',
        // …and there it ends. That second death was caused by Rouille's own
        // body, so Rouille finds itself in the chain and stands down.
      ]);
      expect(match.board.unitAt(s('c4'))).toBeUndefined();
    });

    it('is ONE watcher for the guard, whatever the camp laid it twice over', () => {
      // Two Rouilles of one camp are the one card, so the second does not
      // react to what the first caused either: the chain is the same length.
      const board = `c4:orc@upper d4:guard@lower/cross:1/move-1 a1:reaper@upper/cross:1 ${HEROES}`;
      const laid = play(laying('blight', board), card(LOWER, 'blight', [], ['red', 'red'])).match;
      const twice = { ...laid, watching: [...laid.watching, ...laid.watching] };
      const { events } = play(twice, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);

      // Both hear the orc die: the first grows a body on c4, the second finds
      // that square taken and says so. Then the Reaper kills the body — and on
      // THAT death neither grows again, because both carry the one name.
      expect(types(events)).toEqual([
        'killed',
        'activationsSpent',
        'triggered',
        'summoned',
        'noSquareToPick',
        'triggered',
        'killed',
      ]);
    });
  });

  describe('hung from the piece you chose', () => {
    const STUMP = `c4:orc@upper d4:guard@lower/cross:1/move-1 b2:pikeman@lower/cross:1 ${HEROES}`;

    it('acts from THAT piece, and hears only what happens around it', () => {
      const laid = play(laying('graft', STUMP), card(LOWER, 'graft', ['b2'], ['red', 'red'])).match;
      expect(laid.watching[0]?.on).toBe('pikeman');
      expect(laid.watching[0]?.until).toBeUndefined();

      // c4 is two squares from b2, and the graft says `within: 1`: nothing.
      const far = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);
      expect(types(far.events)).toEqual(['killed', 'activationsSpent']);
    });

    it('grows beside the piece it hangs from, not beside the corpse', () => {
      const near = `b3:orc@upper c3:guard@lower/cross:1 b2:pikeman@lower/cross:1 ${HEROES}`;
      const laid = play(laying('graft', near), card(LOWER, 'graft', ['b2'], ['red', 'red'])).match;
      const { match, events } = play(laid, { type: 'attack', by: LOWER, from: s('c3'), target: s('b3') } as Action);

      expect(types(events)).toEqual(['killed', 'activationsSpent', 'triggered', 'grounded']);
      const [grown] = match.board.terrain().map(([square]) => square);
      expect(neighbors(s('b2')).has(grown as number)).toBe(true);
    });

    it('IS TOLD APART FROM ANOTHER OF THE SAME CARD — two pieces, two watchers', () => {
      // The other half of `knownAs`, and nothing else reaches it (review 3.15,
      // major 4). Two *Pousses* hung on two different pieces are **two** cards
      // for the guard of ADR-19 — *« deux souches sont deux cartes »* — so what
      // the first one caused does not stop the second.
      //
      // Measured: make `knownAs` answer the card and the camp for every laid
      // reaction, the way it does for one the camp carries, and the second
      // *Pousse* stands down with the first. This test names it.
      const board = `c4:orc@upper d4:guard@lower/cross:1/move-1 a1:pikeman@lower/cross:1 h8:melee@lower/star:1 e1:reaper@upper/cross:1 ${HEROES}`;
      const first = play(holdingTwo(['growth', 'growth'], board), card(LOWER, 'growth', ['a1'], ['red', 'red'])).match;
      const laid = play(first, card(LOWER, 'growth', ['h8'], ['red', 'red'])).match;
      expect(laid.watching.map((watch) => watch.on)).toEqual(['pikeman', 'melee']);

      const { events } = play(laid, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);

      expect(types(events)).toEqual([
        'killed',
        'activationsSpent',
        // The first grows a body on the corpse's square; the second finds it taken.
        'triggered',
        'summoned',
        'noSquareToPick',
        // The Reaper kills what arrived…
        'triggered',
        'killed',
        // …and the SECOND one grows again on the freed square, because that
        // death was caused by the first and the two are not the same card.
        'triggered',
        'summoned',
      ]);
    });

    it('draws the same square from the same seed, and another from another', () => {
      // A laid reaction draws exactly as a printed one does — there is one
      // `pick`, and it reads the match's own two numbers. So a recorded match
      // replays square for square.
      const near = `b3:orc@upper c3:guard@lower/cross:1 b2:pikeman@lower/cross:1 ${HEROES}`;
      const grown = (seed: number) => {
        const laid = play(
          play(holding('graft', near, LOWER, seed, ['red']), card(LOWER, 'graft', ['b2'], ['red', 'red'])).match,
          { type: 'attack', by: LOWER, from: s('c3'), target: s('b3') } as Action,
        );
        return grounds(laid.match.board);
      };

      expect(grown(2026)).toEqual(grown(2026));
      expect(grown(1)).not.toEqual(grown(42));
    });

    it('goes with the piece — and the sweep takes the line away and says so', () => {
      const near = `b3:orc@upper/cross:1 c3:guard@lower/cross:1 b2:pikeman@lower/cross:1 ${HEROES}`;
      const laid = play(laying('graft', near), card(LOWER, 'graft', ['b2'], ['red', 'red'])).match;
      // The orc kills the piece the reaction hangs from. It rattles one last
      // time — who is listening was read on the board the round found, exactly
      // as for a reaction printed on a piece.
      const theirs = play(play(laid, endTurn(LOWER)).match, consecrate(UPPER, 'red')).match;
      const killed = play(theirs, { type: 'attack', by: UPPER, from: s('b3'), target: s('b2') } as Action);
      expect(types(killed.events)).toEqual(['killed', 'activationsSpent', 'triggered', 'grounded']);

      // From here on it acts from nowhere, and the sweep takes it away.
      const swept = play(killed.match, endTurn(UPPER));
      expect(types(swept.events)).toContain('watchOver');
      expect(swept.match.watching).toEqual([]);
    });
  });

  describe('the two silences of a laid reaction', () => {
    it('says nothing at all when its card is not in the list the match was handed', () => {
      // The engine is handed its cards and owns none (ADR-02). A match read
      // back with another list — or a card taken out of one — leaves a line
      // nobody can resolve, and the answer is silence, never a broken match.
      const board = `c4:orc@upper d4:guard@lower/cross:1/move-1 ${HEROES}`;
      const laid = play(laying('plague', board), card(LOWER, 'plague', [], ['red', 'red'])).match;
      const stranger = { ...laid, cards: laid.cards.filter((one) => one.id !== 'plague') };

      const { events } = play(stranger, { type: 'attack', by: LOWER, from: s('d4'), target: s('c4') } as Action);
      expect(types(events)).toEqual(['killed', 'activationsSpent']);
    });

    it('DOES NOT put the corpse back over whoever has taken its square', () => {
      // `grave` kills a minion and puts a creature down on the very square it
      // has just emptied. The corpse must not be read there afterwards: the
      // filter would see a ghost instead of the piece that is standing on the
      // board.
      //
      // The Plague asks for an **enemy minion**, and what stands on b2 is a
      // creature of its own camp — so it says nothing at all. Put the corpse
      // back over it and the Plague reads the orc again, finds its square
      // taken, and answers `noSquareToPick`: two different lines.
      const laid = play(holdingTwo(['plague', 'grave'], `b2:orc@upper ${HEROES}`), card(LOWER, 'plague', [], ['red', 'red'])).match;

      const { match, events } = play(laid, card(LOWER, 'grave', ['b2', 'b2'], ['red', 'red']));
      expect(types(events)).toEqual(['cardPlayed', 'crystalsSpent', 'killed', 'summoned']);
      expect(match.board.unitAt(s('b2'))?.id).toBe('grave-1');
      expect(match.board.unitAt(s('b2'))?.side).toBe('lower');
    });
  });
});
