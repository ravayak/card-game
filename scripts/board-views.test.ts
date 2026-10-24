import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

import { LOWER, UPPER, parsePosition, squareFromName } from '@card/engine';

import { DEFAULT_VIEW, SAMPLE_POSITION, VIEWS, commandFor, draw, reportOf } from './board-views';

/**
 * The very constant the script advertises — imported, never copied. A copy here
 * would let the script and this file drift apart silently, which is what the
 * story 1.5 review found: changing `d4` to `d5` left every test green.
 */
const POSITION = SAMPLE_POSITION;

/** Every symbol that means "yes" — upper case, plus × for a bare covered square. */
const YES = ['×', 'U', 'T'];

/** The squares a rendered grid answers "yes" on, or that carry a given symbol. */
function marked(grid: string, symbol?: string): string[] {
  const found: string[] = [];
  const rows = grid.split('\n').filter((line) => /^\s*[1-8]\s/.test(line));
  for (const row of rows) {
    const rank = row.trim()[0] as string;
    const drawn = row.trim().slice(1).trim().split(/\s+/);
    drawn.forEach((square, file) => {
      const matches = symbol === undefined ? YES.includes(square) : square === symbol;
      if (matches) found.push(`${'abcdefgh'[file] as string}${rank}`);
    });
  }
  return found.sort();
}

describe('the views', () => {
  it('all draw a board, each called with the arguments it declares', () => {
    const sample: Record<string, string[]> = {
      set: ['h4,h5,h6'],
      neighbors: ['d4'],
      between: ['h1', 'h5'],
      ray: ['h1', 'h5'],
      occupied: [POSITION],
      movement: [LOWER, POSITION],
      sight: [POSITION],
      coverage: ['d4', 'star:1', POSITION],
      control: ['d4', 'd4:pikeman@lower/cross:1'],
      reach: ['d4', 'd4:pikeman@lower/move-2'],
      play: ['upper', 'resign', 'e1:king@lower/hero e8:queen@upper/hero'],
      escapes: ['d4', 'd4:hero@upper'],
      homeZone: [UPPER],
      setup: ['hero:d1', 'hero:e8'],
    };

    // Every display draws the grid, except the two that tell what happened
    // to a match — those show the position as a line. Named here so that a
    // new display has to say which kind it is.
    const TELLS_A_STORY: Record<string, string> = { play: 'before: ', setup: 'position: ' };

    for (const [name, view] of Object.entries(VIEWS)) {
      const args = sample[name] ?? [];
      expect(args, `${name} is called with what it declares`).toHaveLength(view.takes);
      expect(draw(name, args), name).toContain(TELLS_A_STORY[name] ?? 'a  b  c  d');
    }
  });

  it('has a default that draws', () => {
    expect(draw(DEFAULT_VIEW, [])).toContain('63');
  });

  it('draws the example it advertises in its error message', () => {
    for (const view of Object.values(VIEWS)) {
      const [name, ...args] = view.example;
      expect(args, `${name as string} advertises what it takes`).toHaveLength(view.takes);
      expect(() => draw(name as string, args), commandFor(view.example)).not.toThrow();
    }
  });

  it('quotes an example argument that holds spaces, so it can be typed as shown', () => {
    expect(commandFor(['sight', 'a1:x@lower b2:y@upper'])).toBe(
      'npm run show-board sight "a1:x@lower b2:y@upper"',
    );
    expect(commandFor(['neighbors', 'd4'])).toBe('npm run show-board neighbors d4');
  });
});

describe('the three masks of a position given on the command line', () => {
  it('shows the units, and only them', () => {
    expect(marked(draw('occupied', [POSITION]))).toEqual(['d4', 'e6']);
  });

  it('bars a different set of squares for each camp', () => {
    expect(marked(draw('movement', [LOWER, POSITION]))).toEqual(['d4', 'e4', 'e6']);
    expect(marked(draw('movement', [UPPER, POSITION]))).toEqual(['d4', 'e4', 'e6', 'f4']);
  });

  it('stops rays on what blocks sight, and not on f4, which only bars a camp', () => {
    // ⚠️ **`f4:blocks-upper` is NOT a fortress** (3.9): one stops arrows and
    // shelters its holder. This ground bars the upper camp and nothing else —
    // which is why it is absent from the sight grid.
    expect(marked(draw('sight', [POSITION]))).toEqual(['c5', 'd4', 'e4', 'e6']);
  });

  it('gives three different grids from one position', () => {
    const grids = new Set([draw('occupied', [POSITION]), draw('movement', [LOWER, POSITION]), draw('sight', [POSITION])]);
    expect(grids.size).toBe(3);
  });

  it('prints the position it understood, in its canonical form, above every grid', () => {
    const canonical =
      'position: e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2 d4:pikeman@lower e6:hero@upper';

    expect(draw('occupied', [POSITION])).toContain(canonical);
    expect(draw('sight', [POSITION])).toContain(canonical);
    expect(draw('movement', [LOWER, POSITION])).toContain(canonical);
  });

  it('is the position the examples advertise, square by square', () => {
    // Pinned on the literal text, then on what it holds. `Docs/commandes/show-board.md`
    // reproduces this line, and the three views offer it in their examples.
    expect(SAMPLE_POSITION).toBe(
      'd4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2',
    );

    const board = parsePosition(SAMPLE_POSITION);
    expect(board.unitAt(squareFromName('d4'))?.side).toBe(LOWER);
    expect(board.unitAt(squareFromName('e6'))?.side).toBe(UPPER);
    expect(board.terrainAt(squareFromName('e4'))?.blocksSight).toBe(true);
    expect(board.terrainAt(squareFromName('f4'))?.blocksSight).toBe(false);
    expect(board.moveCost(squareFromName('c5'))).toBe(2);

    for (const view of ['occupied', 'sight'] as const) {
      expect(VIEWS[view].example).toEqual([view, SAMPLE_POSITION]);
    }
    expect(VIEWS.movement.example).toEqual(['movement', UPPER, SAMPLE_POSITION]);
  });

  it('still shows what is on the board when nothing matches the question', () => {
    // The defect this fixes: a position full of things used to render as an
    // empty grid, which looks broken. Terrain is not a unit, and now you see it.
    const grid = draw('occupied', ['e4:blocks-all']);

    expect(marked(grid)).toEqual([]); // nothing answers the question
    expect(marked(grid, 't')).toEqual(['e4']); // and yet e4 is visibly taken
  });

  it('states the question it is answering, above the grid', () => {
    // Without it, a `t` says "terrain is here" and leaves the reader guessing
    // what it is being compared against.
    expect(draw('occupied', [POSITION])).toContain('occupied — which squares hold a unit?');
    expect(draw('sight', [POSITION])).toContain('sight — which squares stop a ray?');
    expect(draw('movement', [LOWER, POSITION])).toContain(
      'movement lower — which squares can the lower camp NOT walk onto?',
    );
    expect(draw('coverage', ['h2', 'ray:4:n', POSITION])).toContain(
      'coverage — which squares does the unit on h2 cover, with ray:4:n?',
    );
  });

  it('answers each symbol yes or no against that question', () => {
    // Whole lines, so that nothing can be appended without a test noticing.
    const lines = draw('occupied', ['e4:blocks-all d4:pikeman@lower']).split('\n');

    expect(lines).toContain('  U  yes — a unit is here, and a unit is here');
    expect(lines).toContain('  t  no — terrain is here');
    expect(lines).toContain('  .  no — the square is empty');
  });

  it('says nothing more than "yes" on a bare covered square', () => {
    // The only view that can mark an empty square is one that asks about reach.
    const lines = draw('coverage', ['d1', 'ray:2:n', 'd1:archer@lower']).split('\n');
    expect(lines).toContain('  ×  yes — covered by the unit on d1');
  });

  it('puts the words of the question on every yes line, whichever symbol carries it', () => {
    // occupied, movement and sight never mark an empty square: their answers
    // are always a unit or terrain. Their phrase must therefore ride on U and T,
    // not on × alone — otherwise it could never be read at all.
    expect(draw('sight', ['d4:pikeman@lower'])).toContain('U  yes — a ray stops here, and a unit is here');
    expect(draw('sight', ['e4:blocks-sight'])).toContain('T  yes — a ray stops here, and terrain is here');
    expect(draw('movement', [LOWER, 'e4:blocks-all'])).toContain(
      'T  yes — the lower camp cannot walk onto this square, and terrain is here',
    );
  });

  it('never hides what is on a square behind the answer', () => {
    // The defect this fixes: a covered square holding a unit used to show a
    // plain ×, and that unit is exactly why the ray stopped there.
    const grid = draw('coverage', ['d1', 'ray:5:n', 'd4:pikeman@lower']);

    expect(marked(grid, 'U')).toEqual(['d4']); // covered AND a unit stands there
    expect(marked(grid, '×')).toEqual(['d2', 'd3']); // covered, and empty
    expect(marked(grid)).toEqual(['d2', 'd3', 'd4']); // three squares, not five
    expect(grid).toContain('U  yes — covered by the unit on d1, and a unit is here');
  });

  it('explains only the symbols that are actually on the grid', () => {
    const nothingMatches = draw('occupied', ['e4:blocks-all']);
    expect(nothingMatches).not.toContain('yes'); // nothing answers yes, so no yes line
    expect(nothingMatches).not.toContain('u  no'); // no unit either

    const withUnits = draw('occupied', ['d4:pikeman@lower']);
    expect(withUnits).toContain('U  yes');
    expect(withUnits).not.toContain('t  no'); // no terrain in this one
  });

  it('tells a unit from terrain when neither is in the answer', () => {
    const grid = draw('sight', ['d4:pikeman@lower c5:cost-2']);

    expect(marked(grid, 'U')).toEqual(['d4']); // the unit stops rays: yes, and a unit
    expect(marked(grid, 't')).toEqual(['c5']); // the marsh does not, and is still drawn
    expect(marked(grid, 'u')).toEqual([]); // nothing here is a unit outside the answer
  });

  it('draws the unit, not the ground under it, when a square carries both', () => {
    const grid = draw('sight', ['c3:cost-2 c3:wader@lower']);

    expect(marked(grid, 'U')).toEqual(['c3']); // the unit, not the marsh
    expect(marked(grid, 'T')).toEqual([]);
    expect(marked(grid, 't')).toEqual([]);
  });

  it('draws whatever position it is handed, not one written into the script', () => {
    expect(marked(draw('occupied', ['a1:one@lower h8:two@upper']))).toEqual(['a1', 'h8']);
    expect(marked(draw('sight', ['']))).toEqual([]);
  });

  it('passes the notation errors straight through', () => {
    expect(() => draw('occupied', ['z9:hero@upper'])).toThrow(/not a square name/);
    expect(() => draw('sight', ['e4:blocks-everything'])).toThrow(/unknown terrain word/);
  });
});

describe('the square views', () => {
  it('marks the square it was asked about apart from its answer', () => {
    expect(marked(draw('neighbors', ['d4']), '⊙')).toEqual(['d4']);
    expect(marked(draw('neighbors', ['d4']))).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
  });

  it('draws three neighbors in a corner', () => {
    expect(marked(draw('neighbors', ['a1']))).toEqual(['a2', 'b1', 'b2']);
  });

  it('draws the gap between two aligned squares', () => {
    expect(marked(draw('between', ['h1', 'h5']))).toEqual(['h2', 'h3', 'h4']);
    expect(marked(draw('between', ['h1', 'h5']), '⊙')).toEqual(['h1', 'h5']);
  });

  it('draws an empty grid, without failing, when nothing lines up', () => {
    expect(marked(draw('between', ['a1', 'c2']))).toEqual([]);
  });

  it('draws the whole line for a ray', () => {
    expect(marked(draw('ray', ['h1', 'h5']))).toEqual(['h2', 'h3', 'h4', 'h6', 'h7', 'h8']);
  });

  it('marks a list of squares', () => {
    expect(marked(draw('set', ['h4,h5,h6']))).toEqual(['h4', 'h5', 'h6']);
    expect(marked(draw('set', [' h4 , h5 ']))).toEqual(['h4', 'h5']);
  });

  it('names every square', () => {
    expect(draw('names', [])).toContain('h8');
  });
});

describe('what it refuses', () => {
  it('refuses a view it does not have', () => {
    expect(() => draw('zzz', [])).toThrow(/unknown view: zzz/);
  });

  it('names every view it does have', () => {
    for (const name of Object.keys(VIEWS)) {
      expect(() => draw('zzz', [])).toThrow(new RegExp(name));
    }
  });

  it('refuses too few or too many arguments, and shows a working example', () => {
    expect(() => draw('set', [])).toThrow(/takes 1 argument, got 0 — for example: npm run show-board set h4,h5,h6/);
    expect(() => draw('names', ['extra'])).toThrow(/takes 0 arguments, got 1/);
    expect(() => draw('between', ['h1'])).toThrow(/takes 2 arguments, got 1/);
    expect(() => draw('movement', [LOWER])).toThrow(/takes 2 arguments, got 1/);
    expect(() => draw('sight', [])).toThrow(/takes 1 argument, got 0/);
  });

  it('refuses a side that is not one', () => {
    expect(() => draw('movement', ['red', POSITION])).toThrow(/not a side: red \(expected lower or upper\)/);
  });

  it('refuses a square that is not one', () => {
    expect(() => draw('set', ['z9'])).toThrow(/not a square name/);
    expect(() => draw('neighbors', ['z9'])).toThrow(/not a square name/);
  });

  it('refuses a list with no square in it', () => {
    expect(() => draw('set', [',,'])).toThrow(/needs squares/);
  });
});

describe('what show-board prints when a view throws', () => {
  it('gives back the message of an Error, without its class name', () => {
    expect(reportOf(new Error('not a side: red'))).toBe('not a side: red');
    expect(reportOf(new RangeError('not a square: 64'))).toBe('not a square: 64');
  });

  it('gives back whatever it is handed, when it is not an Error', () => {
    expect(reportOf('plain string')).toBe('plain string');
    expect(reportOf(undefined)).toBe('undefined');
  });
});

/**
 * The entry point is out of the coverage measurement — a subprocess is not
 * measured — so its behaviour is proven here instead: running it for real.
 * `Docs/commandes/show-board.md` documents both exit codes as behaviour.
 */
describe('the command itself', () => {
  const run = (...args: string[]) =>
    spawnSync('npx', ['tsx', 'scripts/show-board.ts', ...args], { encoding: 'utf8' });

  it('draws on standard output and exits 0', () => {
    const { status, stdout, stderr } = run('occupied', 'h5:hero@upper');
    expect(status).toBe(0);
    expect(stdout).toContain('a  b  c  d');
    expect(stderr).toBe('');
  });

  it('draws the default view when asked for nothing', () => {
    const { status, stdout } = run();
    expect(status).toBe(0);
    expect(stdout).toContain('63');
  });

  it('prints the message on standard error and exits 1', () => {
    const { status, stdout, stderr } = run('movement', 'red', 'h5:hero@upper');
    expect(status).toBe(1);
    expect(stderr.trim()).toBe('not a side: red (expected lower or upper)');
    expect(stdout).toBe('');
  });

  it('exits 1 on an unknown view too', () => {
    const { status, stderr } = run('zzz');
    expect(status).toBe(1);
    expect(stderr).toContain('unknown view: zzz');
  });
}, 30_000);

describe('the coverage view', () => {
  const ARCHER = 'h5:hero@upper f5:melee@lower h2:archer@lower';

  it('stops short of cover — the documented example, line by line', () => {
    // Docs/commandes/show-board.md, "Sauf le couvert : le rayon s'arrête avant".
    const lines = draw('coverage', ['d1', 'ray:5:n', 'd4:blocks-sight+cost-2']).split('\n');

    expect(lines).toContain(' 4   .  .  .  t  .  .  .  .');
    expect(lines).toContain(' 3   .  .  .  ×  .  .  .  .');
    expect(lines).toContain(' 2   .  .  .  ×  .  .  .  .');
    expect(lines).toContain(' 1   .  .  .  ⊙  .  .  .  .');
    expect(lines).toContain('  ×  yes — covered by the unit on d1');
    expect(lines).toContain('  t  no — terrain is here');

    // Right beside it, the cover is covered — one sees what is next to oneself.
    const beside = draw('coverage', ['d1', 'ray:5:n', 'd2:blocks-sight+cost-2']);
    expect(marked(beside)).toEqual(['d2']);
    expect(beside.split('\n')).toContain(' 2   .  .  .  T  .  .  .  .');
  });

  it('draws what the unit covers, and marks the square it stands on', () => {
    const grid = draw('coverage', ['h2', 'ray:4:n', ARCHER]);

    expect(marked(grid)).toEqual(['h3', 'h4', 'h5']); // the hero stops the ray
    expect(marked(grid, '⊙')).toEqual(['h2']);
  });

  it('takes a shape that needs no facing', () => {
    expect(marked(draw('coverage', ['d4', 'cross:2', '']))).toEqual(
      ['b4', 'c4', 'd2', 'd3', 'd5', 'd6', 'e4', 'f4'].sort(),
    );
  });

  it('prints the position it understood, like the mask views', () => {
    expect(draw('coverage', ['h2', 'ray:4:n', ARCHER])).toContain('position: h2:archer@lower');
  });

  it('refuses a coverage it cannot read, and says where', () => {
    // These all come from reading the text — parseCoverage — and each names the
    // text it was reading. That `in "…"` is what tells them apart from the
    // engine's own refusals, which look at a value and not at a string.
    const refusals: Array<[string, RegExp]> = [
      ['ray', /malformed coverage "ray" in "ray"/],
      ['ray:4:n:extra', /malformed coverage/],
      ['disk:4:n', /unknown shape: disk/],
      ['ray:x:n', /bad range "x" in "ray:x:n"/],
      ['ray:-1:n', /bad range/],
      ['ray:4:up', /not a direction: up in "ray:4:up"/],
      ['ray:4', /missing facing in "ray:4"/],
      ['cross:2:n', /unexpected facing "n" in "cross:2:n"/],
    ];

    for (const [written, message] of refusals) {
      expect(() => draw('coverage', ['h2', written, ARCHER]), written).toThrow(message);
    }
  });

  it('lets the engine refuse what only the engine can see', () => {
    expect(() => draw('coverage', ['z9', 'ray:4:n', ARCHER])).toThrow(/not a square name/);
    expect(() => draw('coverage', ['h2', 'ray:4:n', 'z9:x@lower'])).toThrow(/not a square name/);
  });
});

describe('the control view', () => {
  const HILL = 'd2:range-up-1 d2:archer@lower/ray:4:n f6:other@upper/star:1';

  it('draws what the unit on the square it was given holds — not the first one it finds', () => {
    // Two units on the board: asking about d2 must answer about d2.
    const grid = draw('control', ['d2', HILL]);

    expect(marked(grid, '⊙')).toEqual(['d2']);
    expect(marked(grid, '×')).toEqual(['d3', 'd4', 'd5', 'd6', 'd7']); // five, because of the hill
    expect(marked(grid, '×').length).toBe(5);
  });

  it('answers about the other unit when asked about the other square', () => {
    expect(marked(draw('control', ['f6', HILL]), '⊙')).toEqual(['f6']);
    expect(marked(draw('control', ['f6', HILL]))).toEqual(['e5', 'e6', 'e7', 'f5', 'f7', 'g5', 'g6', 'g7']);
  });

  it('states the question, naming the square asked about', () => {
    expect(draw('control', ['d2', HILL])).toContain(
      'control — which squares does the unit on d2 hold, from where it stands?',
    );
  });

  it('stops short of cover — the ground that hides is not held', () => {
    const grid = draw('control', ['d1', 'd1:archer@lower/ray:5:n d4:blocks-sight+cost-2']).split('\n');

    expect(marked(grid.join('\n'), '×')).toEqual(['d2', 'd3']); // d4 is cover: not held
    expect(grid).toContain(' 4   .  .  .  t  .  .  .  .'); // lower case: terrain, and no
    expect(grid).toContain('  t  no — terrain is here');

    // The same wood right beside the archer: he holds it, and nothing beyond.
    const beside = draw('control', ['d1', 'd1:archer@lower/ray:5:n d2:blocks-sight+cost-2']);
    expect(marked(beside, '×')).toEqual([]);
    expect(beside.split('\n')).toContain(' 2   .  .  .  T  .  .  .  .'); // upper case: held
  });

  it('says, on the legend line, what a × means for this view', () => {
    // Whole line, not a prefix: anything appended would slip past a toContain.
    expect(draw('control', ['d2', HILL]).split('\n')).toContain('  ×  yes — held by the unit on d2');
  });

  it('refuses a square with no unit on it — control is what a unit holds', () => {
    // The whole message, not just its first half: the half that tells the
    // reader what to do instead is the half worth keeping.
    expect(() => draw('control', ['a1', HILL])).toThrow(
      'no unit on a1: control is what a unit holds, so there has to be one',
    );
  });

  it('hides the hill under the unit — the square asked about shows ⊙ and nothing else', () => {
    // d2 carries both the archer and the hill; the ⊙ wins over both. The hill
    // is only readable on the `position:` line.
    expect(marked(draw('control', ['d2', HILL]), 't')).toEqual([]);
    expect(marked(draw('control', ['d2', HILL]), 'T')).toEqual([]);
    expect(draw('control', ['d2', HILL])).toContain('position: d2:range-up-1');
  });
});

/**
 * The sentence each display puts in its legend, written down here.
 *
 * Three reviews in a row — 1.6, 1.7 and now 1.10 — found the same defect: the
 * legend sentence could be replaced by anything at all and nothing turned red,
 * while `Docs/commandes/show-board.md` publishes it word for word. One more test per
 * display would only have covered the display of the day. This table covers
 * every display there is, and refuses to leave one out.
 */
const LEGEND: Record<string, [string[], string]> = {
  occupied: [['d4:pikeman@lower'], 'a unit is here'],
  movement: [[LOWER, 'd4:pikeman@lower'], 'the lower camp cannot walk onto this square'],
  sight: [['d4:pikeman@lower'], 'a ray stops here'],
  coverage: [['d4', 'star:1', 'd4:pikeman@lower'], 'covered by the unit on d4'],
  control: [['d4', 'd4:pikeman@lower/cross:1'], 'held by the unit on d4'],
  reach: [['d4', 'd4:pikeman@lower/move-2'], 'the unit on d4 can walk here'],
  escapes: [['d4', 'd4:hero@upper'], 'the hero on d4 may flee here'],
  homeZone: [[UPPER], 'the upper camp deploys here'],
};

describe('the sentence a display puts in its legend', () => {
  it('leaves out no display that draws one', () => {
    // A display that answers yes or no about squares has a legend. Those that
    // do not — the grids of squares, and `play`, which tells a story instead —
    // say so by being absent, and this list is what makes that deliberate.
    const withoutOne = ['numbers', 'names', 'set', 'neighbors', 'between', 'ray', 'play', 'setup'];

    expect([...Object.keys(LEGEND), ...withoutOne].sort()).toEqual(Object.keys(VIEWS).sort());
  });

  it.each(Object.entries(LEGEND))('is the same word for word — %s', (name, [args, sentence]) => {
    const lines = draw(name, args).split('\n');

    expect(lines.some((line) => line.endsWith(`yes — ${sentence}`) || line.includes(`yes — ${sentence},`)), sentence).toBe(true);
  });
});

describe('the reach view', () => {
  it('says how many points it is counting, in the question', () => {
    expect(draw('reach', ['d4', 'd4:pike@lower/move-2']).split('\n')[0]).toBe(
      'reach — where can the unit on d4 walk, with 2 points?',
    );
  });

  it('counts one point in the singular — a detail, and it is read every time', () => {
    expect(draw('reach', ['d4', 'd4:pike@lower/move-1']).split('\n')[0]).toBe(
      'reach — where can the unit on d4 walk, with 1 point?',
    );
  });

  it('says nought for a unit with no speed written at all', () => {
    expect(draw('reach', ['d4', 'd4:tower@lower/cross:1']).split('\n')[0]).toBe(
      'reach — where can the unit on d4 walk, with 0 points?',
    );
    // And it draws an empty grid rather than refusing: a motionless unit is a
    // real answer, not a mistake.
    expect(marked(draw('reach', ['d4', 'd4:tower@lower/cross:1']), '×')).toEqual([]);
  });

  it('draws the cheapest way round a marsh, not through it', () => {
    // c2 is behind the marsh on c3, and reachable all the same: by d3, for 2.
    const drawn = draw('reach', ['d4', 'd4:pike@lower/move-2 c3:cost-2']);

    expect(marked(drawn, '×')).toContain('c2');
    expect(marked(drawn, '×')).not.toContain('b2');
  });

  it('refuses a square with no unit on it', () => {
    expect(() => draw('reach', ['a1', 'd4:pike@lower/move-2'])).toThrow(
      'no unit on a1: reach is where a unit can walk, so there has to be one',
    );
  });
});

describe('the play view', () => {
  const FRESH = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';

  it('sets a power off: `usePower:<square>[:<square>…]` (3.7)', () => {
    // The Herald of `packages/cards` is not one of the command's own cards, so a
    // made-up one stands in: what matters is that the command reads the action
    // and the engine answers it.
    const position = `${FRESH} c2:herald@lower/move-1 c1:pike@lower/cross:1/move-2`;
    const told = draw('play', ['lower', 'consecrate:white,usePower:c2:c1', position]);

    expect(told).toContain('lower sets off the power of herald');
  });

  it('shows a case object, and springs one (3.8)', () => {
    // The third thing a square may carry. Every display repeats the position,
    // and the position writes the object — read here on `occupied`, which is
    // about units and gives an object no symbol on its grid.
    const shown = draw('occupied', ['b2:killer@lower d1:king@lower/move-1/hero']);
    expect(shown).toContain('position: b2:killer@lower');

    // And it springs for real: the pike walks onto the upper camp's object.
    const position = `${FRESH} c3:killer@upper c2:pike@lower/cross:1/move-2`;
    const told = draw('play', ['lower', 'consecrate:white,move:c2:c3', position]);

    expect(told).toContain('lower moves pike from c2 to c3');
    expect(told).toContain("upper's object on c3 springs, and is gone");
    expect(told).toContain('killer kills pike on c3');

    // Gone from the position printed afterwards — the unit and the object both.
    const after = told.slice(told.lastIndexOf('after:'));
    expect(after).not.toContain('killer');
    expect(after).not.toContain('pike');
  });

  it('turns a shooter: `face:<square>:<direction>` (3.6)', () => {
    const position = `${FRESH} h2:archer@lower/ray:4:e`;
    const told = draw('play', ['lower', 'consecrate:white,face:h2:n', position]);

    expect(told).toContain('lower turns archer to face n');
    expect(told).toContain('h2:archer@lower/ray:4:n');
  });

  it('tells the whole story: before, each action and what it did, after', () => {
    // One activation a turn since 2026-09-26: the pike strikes, and that is the
    // camp's whole turn. A second action would be refused.
    const position = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper';

    expect(draw('play', ['lower', 'consecrate:white,attack:c3:c4', position])).toBe(
      [
        'play — what happens when lower plays consecrate:white,attack:c3:c4, on a match about to start',
        '',
        'before: turn 1 — lower to play, consecrating',
        'position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper e8:queen@upper/move-1/hero',
        'lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0',
        'upper: crystals none · hand 0 · deck 6 · activations 0',
        '',
        '> consecrate:white',
        'lower consecrates it white',
        'lower draws bolt',
        '',
        '> attack:c3:c4',
        'pike kills orc on c4',
        'lower spends 1 activation — 0 left',
        '',
        'after: turn 1 — lower to play',
        'position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero',
        'lower: crystals white · hand 2 · deck 5 · activations 0',
        'upper: crystals none · hand 0 · deck 6 · activations 0',
      ].join('\n'),
    );
  });

  it('shows a card that lasts: held when it is played, over when the turn ends', () => {
    // The lower camp holds `hunters-eye` from the start (a card drawn on the
    // second turn could never be played in one command). The archer reaches four
    // squares; while the card holds it reaches six, and `holds:` says until when.
    const position = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n';
    const holding = draw('play', ['lower', 'consecrate:white,playCard:hunters-eye:h2', position]).split('\n');

    expect(holding).toContain('lower holds +2 range until the end of hand-over 1');
    expect(holding).toContain('holds: +2 range on archer until 1');

    // The turn ends and it is over — after the mate has been read, never before.
    const gone = draw('play', ['lower', 'consecrate:white,playCard:hunters-eye:h2,endTurn', position]).split('\n');
    expect(gone).toContain('+2 range is over on archer');
    expect(gone.filter((line) => line.startsWith('holds:'))).toEqual([]);
  });

  it('says that nothing is open to a hero until he is attacked', () => {
    // Out of check, his Escort's square is shut — so he has nowhere to go and is
    // not cornered either. Both are true, and the heading says so rather than
    // leaving the two lines to contradict each other (3.4).
    const boxed = 'h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through f7:pike@upper/star:1 a1:queen@upper/move-1/hero';

    expect(draw('escapes', ['h8', boxed]).split('\n')[0]).toBe(
      'escapes — where can the hero on h8 flee to? (he is neither in check nor cornered — nothing is open to him until he is attacked)',
    );
  });

  it('draws the square an Escort opens for her hero, and the mate without her', () => {
    // The `U` says it: "he may flee here, and a unit is here" — his Escort's
    // square. Take the word off her card and the same position has no escape
    // at all (3.4). The drawing in Docs/commandes/show-board.md is this one.
    const escorted = 'h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through a8:archer@upper/ray:7:e f6:pike@upper/star:1 a1:queen@upper/move-1/hero';
    const opened = draw('escapes', ['h8', escorted]).split('\n');

    expect(opened[0]).toBe('escapes — where can the hero on h8 flee to? (he is in CHECK)');
    expect(opened).toContain('  U  yes — the hero on h8 may flee here, and a unit is here');

    const shut = draw('escapes', ['h8', escorted.replace('/follows/lets-hero-through', '/follows')]).split('\n');
    expect(shut).not.toContain('  U  yes — the hero on h8 may flee here, and a unit is here');
  });

  it('draws where a Rider can go, jumping over what is on the way', () => {
    // The whole output, word for word: the drawing printed in Docs/commandes/show-board.md
    // is this one, and a Rider that stopped at the pike would turn this red (3.3).
    expect(draw('reach', ['d4', RIDER_POSITION])).toBe(RIDER_REACH);
  });

  it('brings an Escort along with the hero, for free', () => {
    // The pair after the two squares is the Escort: where it stands, where the
    // player puts it. One activation for the pair (3.3).
    const position = 'e1:king@lower/move-1/hero d2:escort@lower/star:1/follows e8:queen@upper/move-1/hero';
    const lines = draw('play', ['lower', 'consecrate:white,move:e1:e2:d2-d3', position]).split('\n');

    expect(lines).toContain('lower moves king from e1 to e2');
    expect(lines).toContain("escort follows lower's hero from d2 to d3 — free");
    expect(lines).toContain('lower spends 1 activation — 0 left');
  });

  it('refuses a second action in the same turn — one activation is the whole turn', () => {
    const position = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c2:pike@lower/cross:1/move-2 c4:orc@upper';
    const lines = draw('play', ['lower', 'consecrate:white,move:c2:c3,attack:c3:c4', position]).split('\n');

    expect(lines).toContain('lower spends 1 activation — 0 left');
    expect(lines).toContain('refused attack c3 c4 by lower: not enough activations left');
  });

  it('pronounces a mate at the end of the attacker’s turn — and nobody plays on', () => {
    const turn12 = 'e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n';

    expect(draw('play', ['lower', 'consecrate:white,endTurn', turn12])).toBe(
      [
        'play — what happens when lower plays consecrate:white,endTurn, on a match about to start',
        '',
        'before: turn 1 — lower to play, consecrating',
        'position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero',
        'lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0',
        'upper: crystals none · hand 0 · deck 6 · activations 0',
        '',
        '> consecrate:white',
        'lower consecrates it white',
        'lower draws bolt',
        '',
        '> endTurn',
        'lower ended their turn',
        'upper is checkmated — in check, nowhere to go',
        'over — lower wins by checkmate',
        '',
        'after: over — lower wins by checkmate',
        'position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero',
        'lower: crystals white · hand 2 · deck 5 · activations 1',
        'upper: crystals none · hand 0 · deck 6 · activations 0',
      ].join('\n'),
    );
  });

  it('goes on after a refusal in the middle of the list, with the same match', () => {
    const lines = draw('play', ['lower', 'consecrate:white,move:e1:e3,move:e1:e2', FRESH]).split('\n');

    expect(lines).toContain('refused move e1 e3 by lower: out of reach');
    expect(lines).toContain('lower moves king from e1 to e2');
    expect(lines).toContain('position: e2:king@lower/move-1/hero e8:queen@upper/move-1/hero');
  });

  it('shows a refusal of the engine as what it is — an event, not an error', () => {
    // A fresh match owes a colour, so ending the turn is refused for that.
    const lines = draw('play', ['lower', 'endTurn', FRESH]).split('\n');

    expect(lines).toContain('refused endTurn by lower: lower still has a crystal to consecrate');
    expect(lines).toContain('after: turn 1 — lower to play, consecrating');
  });

  it('records the clock’s verdict — timeout — from either camp, at any moment', () => {
    const lines = draw('play', ['upper', 'timeout', FRESH]).split('\n');

    expect(lines).toContain('upper ran out of time');
    expect(lines).toContain('after: over — lower wins by timeout');
  });

  it('lets the other camp give up at any moment', () => {
    const lines = draw('play', ['upper', 'resign', FRESH]).split('\n');

    expect(lines).toContain('upper resigned');
    expect(lines).toContain('after: over — lower wins by resignation');
  });

  it('plays a card, and pays for it with what the camp holds', () => {
    const lines = draw('play', ['lower', 'consecrate:white,playCard:bolt:d2', 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper']).split('\n');

    expect(lines).toContain('lower plays bolt');
    expect(lines).toContain('lower pays white'); // the command paid: nothing was written
    expect(lines).toContain('bolt kills orc on d2');
  });

  it('refuses a card the list does not know, with an empty payment', () => {
    const lines = draw('play', ['lower', 'consecrate:white,playCard:ghost', 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero']).split('\n');

    expect(lines).toContain('refused playCard ghost by lower: that card is not in hand');
  });

  it('hands over nothing when the camp cannot pay — and the engine refuses', () => {
    // Played before the colour is chosen: the camp holds no crystal yet, so
    // there is nothing to suggest, and the phase refuses it anyway.
    const lines = draw('play', ['lower', 'playCard:bolt:d2', 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper']).split('\n');

    expect(lines).toContain('refused playCard bolt d2 by lower: lower still has a crystal to consecrate');
  });

  it('refuses a card written without one', () => {
    expect(() => draw('play', ['lower', 'playCard', 'e1:king@lower/hero e8:queen@upper/hero'])).toThrow(
      'playCard needs a card after a colon, as in playCard:bolt:d4',
    );
  });

  it('refuses an action the command does not know — before the engine sees it', () => {
    expect(() => draw('play', ['lower', 'dance', FRESH])).toThrow(
      'unknown action: dance (expected endTurn, resign, consecrate, move, attack, playCard, face, usePower, keep, timeout)',
    );
    // and in the middle of a list too, before anything is played
    expect(() => draw('play', ['lower', 'consecrate:white,dance', FRESH])).toThrow('unknown action: dance');
  });

  it('refuses consecrate without its colour, and a colour on an action that takes none', () => {
    expect(() => draw('play', ['lower', 'consecrate', FRESH])).toThrow(
      'consecrate needs one colour after a colon, as in consecrate:white',
    );
    expect(() => draw('play', ['lower', 'consecrate:', FRESH])).toThrow('needs one colour');
    expect(() => draw('play', ['lower', 'consecrate:white:more', FRESH])).toThrow('needs one colour');
    expect(() => draw('play', ['lower', 'endTurn:white', FRESH])).toThrow('endTurn takes nothing after a colon');
  });

  it('refuses move and attack without their two squares', () => {
    expect(() => draw('play', ['lower', 'move:e1', FRESH])).toThrow(
      'move needs two squares after colons, as in move:c2:c3',
    );
    // Two squares, and two only — the Warrior sweeps two pieces, but the
    // player names one and the engine draws the other (3.17). So both a
    // missing square and an extra one are refused, and each is asked for:
    // the two go through different terms of the same condition.
    expect(() => draw('play', ['lower', 'attack:e1', FRESH])).toThrow(
      'attack needs two squares after colons, as in attack:c2:c3',
    );
    expect(() => draw('play', ['lower', 'attack:e1:e2:e3', FRESH])).toThrow(
      'attack needs two squares after colons, as in attack:c2:c3',
    );
    expect(() => draw('play', ['lower', 'move:e1:z9', FRESH])).toThrow(/not a square name/);
    // An Escort brought along is two squares and a dash — three is not a pair.
    expect(() => draw('play', ['lower', 'move:e1:e2:d2-d3-d4', FRESH])).toThrow(
      'an escort is written <where it stands>-<where it goes>, as in d2-d3',
    );
    expect(() => draw('play', ['lower', 'move:e1:e2:d2', FRESH])).toThrow('an escort is written');
  });

  it('refuses a camp that is not one', () => {
    expect(() => draw('play', ['red', 'resign', FRESH])).toThrow('not a side: red (expected lower or upper)');
  });
});

describe('the homeZone view', () => {
  it('draws the two ranks at the camp’s own end — and only those', () => {
    const lines = draw('homeZone', [LOWER]).split('\n');

    expect(lines[0]).toBe('homeZone lower — where does the lower camp deploy?');
    expect(lines.filter((line) => line.includes('×') && !line.includes('yes'))).toHaveLength(2); // the two ranks; the legend line is left out
    expect(lines.some((line) => line.startsWith('position:'))).toBe(false); // no position was given, none is repeated
    expect(lines.find((line) => line.startsWith(' 2'))).toBe(' 2   ×  ×  ×  ×  ×  ×  ×  ×');
    expect(lines.find((line) => line.startsWith(' 7'))).toBe(' 7   .  .  .  .  .  .  .  .');
  });
});

describe('the setup view', () => {
  const LOWER_LINE = 'hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2';
  const UPPER_LINE = 'hero:e8 pikeman:d7 ogre:f7';

  it('tells what each camp did, who opens, and the match that begins — hands named', () => {
    expect(draw('setup', [LOWER_LINE, UPPER_LINE])).toBe(
      [
        'setup — before turn one: what each camp bought, placed and kept',
        '',
        'lower: spends 11 of 18 generic crystals · keeps in hand pavise · puts back card-2',
        'upper: spends 7 of 18 generic crystals · keeps in hand nothing · puts back nothing',
        '',
        'upper opens — kept 11 generic crystals against 7',
        'upper gains 1 crystal — waiting for a colour',
        '',
        'turn 1 — upper to play, consecrating',
        // The two **sheltering** squares come first: one per half, drawn when
        // the match is set up. The rank is drawn too, among those the rules
        // allow — `[3, 4]` — so this run drew rank 3 and rank 6 (3.10). No seed
        // is handed in, so every run of this command draws the same two.
        'position: a3:name-fortress+blocks-sight+protects e6:name-fortress+blocks-sight+protects b1:archer-1@lower/ray:4:n/move-1 d1:hero-lower@lower/move-1/hero b2:scout-1@lower/cross:1/move-3 c2:pikeman-1@lower/cross:1/move-1 e2:pikeman-2@lower/cross:1/move-1 d7:pikeman-3@upper/cross:1/move-1 f7:ogre-1@upper/star:1/armor-1 e8:hero-upper@upper/move-1/hero',
        'lower: crystals none · hand 5 · deck 2 · activations 0',
        'upper: crystals none + one to consecrate · hand 4 · deck 2 · activations 0',
        'lower holds pavise, bolt, card-3, card-4, card-5 — deck card-6, card-2',
        'upper holds card-7, card-8, card-9, card-10 — deck card-11, card-12',
      ].join('\n'),
    );
  });

  it('refuses a line it cannot read — before the engine sees it', () => {
    expect(() => draw('setup', ['pikeman:c2', 'hero:e8'])).toThrow('lower has no hero: write hero:<square>, as in hero:d1');
    expect(() => draw('setup', ['hero:d1 hero:d2', 'hero:e8'])).toThrow('lower writes hero twice');
    expect(() => draw('setup', ['hero:d1:elf', 'hero:e8'])).toThrow(
      "lower's hero is of class elf, which is not one: expected warrior, mage, hunter, thief, priest, druid",
    );
    expect(() => draw('setup', ['hero:d1 foo', 'hero:e8'])).toThrow(
      'cannot read "foo": expected hero:<square>[:<class>], <card>:<square>[:<facing>], +<card> or -<card>',
    );
    expect(() => draw('setup', ['hero:d1 archer:b1:x', 'hero:e8'])).toThrow(
      'not a direction: x (expected n, ne, e, se, s, sw, w, nw)',
    );
  });

  it('hands the engine’s refusals on, word for word', () => {
    expect(() => draw('setup', ['hero:d1 archer:b1', 'hero:e8'])).toThrow('archer on b1 needs a facing');
    expect(() => draw('setup', ['hero:d1 +ghost', 'hero:e8'])).toThrow('lower buys ghost, a card the list does not know');
    expect(() => draw('setup', ['hero:d1 -card-9', 'hero:e8'])).toThrow('lower puts back card-9, which is not in its opening hand');
    expect(() => draw('setup', ['hero:d3', 'hero:e8'])).toThrow('lower places its hero on d3, outside its home zone');
    expect(() => draw('setup', ['hero:d1 ogre:a1 ogre:b1 ogre:c1 ogre:d2', 'hero:e8'])).toThrow(
      'lower spends 20 generic crystals of 18',
    );
  });
});

describe('the class of the hero, through the displays', () => {
  const NET = 'h5:hero@upper/hero:thief g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1';

  it('escapes: the thief has h6, his guard’s square, where anyone else has nothing', () => {
    // The heading says check either way — pronouncing the mate is story 2.6.
    // The grid tells them apart: h6 is a yes with a unit on it (U) for the
    // thief, a no with a unit on it (u) for anyone else.
    const thief = draw('escapes', ['h5', NET]).split('\n');
    expect(thief[0]).toBe('escapes — where can the hero on h5 flee to? (he is in CHECK)');
    expect(thief.find((line) => line.startsWith(' 6'))).toBe(' 6   .  .  .  .  .  u  .  U');

    const anyone = draw('escapes', ['h5', NET.replace('/hero:thief', '/hero')]).split('\n');
    expect(anyone[0]).toBe('escapes — where can the hero on h5 flee to? (he is in CHECK)');
    expect(anyone.find((line) => line.startsWith(' 6'))).toBe(' 6   .  .  .  .  .  u  .  u');
  });

  it('setup: writes the class with the hero', () => {
    const lines = draw('setup', ['hero:d1:thief', 'hero:e8:warrior']).split('\n');
    expect(lines.find((line) => line.startsWith('position:'))).toBe(
      'position: a3:name-fortress+blocks-sight+protects e6:name-fortress+blocks-sight+protects d1:hero-lower@lower/move-1/hero:thief e8:hero-upper@upper/move-1/hero:warrior',
    );
  });

  it('play: the thief swaps places with his guard', () => {
    const position = 'e1:king@lower/move-1/hero:thief e2:guard@lower/move-1 e8:queen@upper/move-1/hero';
    const lines = draw('play', ['lower', 'consecrate:white,move:e1:e2', position]).split('\n');
    expect(lines).toContain('lower swaps king on e1 with guard on e2');
    expect(lines).toContain('position: e1:guard@lower/move-1 e2:king@lower/move-1/hero:thief e8:queen@upper/move-1/hero');
  });
});

describe('the escapes view', () => {
  const MATE = 'h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n';
  const CORNERED = 'h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1';

  it('draws the squares the hero can still reach', () => {
    const grid = draw('escapes', ['d4', 'd4:hero@upper']);

    expect(marked(grid)).toEqual(['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5']);
    expect(marked(grid, '⊙')).toEqual(['d4']);
  });

  it('says he is in check when he is', () => {
    expect(draw('escapes', ['h5', MATE])).toContain(
      'escapes — where can the hero on h5 flee to? (he is in CHECK)',
    );
    expect(marked(draw('escapes', ['h5', MATE]))).toEqual([]); // nowhere left
  });

  it('says he is cornered when he has nowhere to go and is not threatened', () => {
    expect(draw('escapes', ['h5', CORNERED])).toContain('(he is CORNERED — nowhere to go, and not in check)');
    expect(marked(draw('escapes', ['h5', CORNERED]))).toEqual([]);
  });

  it('says he is neither when there is room', () => {
    expect(draw('escapes', ['d4', 'd4:hero@upper'])).toContain('(he is neither in check nor cornered)');
  });

  it('answers about the hero on the square it was given, not the first unit it finds', () => {
    const two = 'a1:first@lower h5:hero@upper f5:melee@lower/star:1';

    expect(marked(draw('escapes', ['h5', two]))).toEqual(['h4', 'h6']);
    expect(marked(draw('escapes', ['a1', two]))).toEqual(['a2', 'b1', 'b2']);
  });

  it('says, on the legend line, what a × means here', () => {
    expect(draw('escapes', ['d4', 'd4:hero@upper']).split('\n')).toContain(
      '  ×  yes — the hero on d4 may flee here',
    );
  });

  it('refuses a square with no unit on it', () => {
    expect(() => draw('escapes', ['a8', MATE])).toThrow(
      'no unit on a8: escapes are the squares a hero can flee to, so there has to be one',
    );
  });
});

/** A Rider of three points on d4, a friendly pike on d5, an enemy orc on d6. */
const RIDER_POSITION = 'd4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper d1:king@lower/move-1/hero e8:queen@upper/move-1/hero';
const RIDER_REACH = [
  'reach — where can the unit on d4 walk, with 3 points?',
  '',
  'position: d1:king@lower/move-1/hero d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper e8:queen@upper/move-1/hero',
  '',
  '     a  b  c  d  e  f  g  h',
  ' 8   .  .  .  .  u  .  .  .',
  ' 7   ×  .  .  ×  .  .  ×  .',
  ' 6   .  ×  .  u  .  ×  .  .',
  ' 5   .  .  ×  u  ×  .  .  .',
  ' 4   ×  ×  ×  ⊙  ×  ×  ×  .',
  ' 3   .  .  ×  ×  ×  .  .  .',
  ' 2   .  ×  .  ×  .  ×  .  .',
  ' 1   ×  .  .  u  .  .  ×  .',
  '',
  '  ×  yes — the unit on d4 can walk here',
  '  u  no — a unit is here',
  '  .  no — the square is empty',
  '  ⊙  the square you asked about',
].join('\n');

describe('a whole turn through the Chamberlain’s wait (3.7)', () => {
  /**
   * The test the story asked for twice and the first pass did not write — and it
   * is the one that would have found the two blockers of the review: a power set
   * off on a free turn stopping the turn, and the Chamberlain throwing a card
   * nobody had drawn (review 3.7, M4).
   */
  const HEROES = 'e1:king@lower/move-1/hero e8:queen@upper/move-1/hero';

  const POSITION = `${HEROES} c2:chamberlain@lower/move-1 c1:pike@lower/cross:1/move-2`;

  it('stops at the draw, and the output says why', () => {
    // The colour is given, the card is drawn — and there the turn stops. The
    // state printed after shows it: a reader must not think the match died.
    const told = draw('play', ['lower', 'consecrate:white', POSITION]);

    expect(told).toContain('lower draws bolt');
    expect(told).toContain('the Chamberlain is waiting');
  });

  it('goes on once he has answered, all the way to the hand-over', () => {
    const told = draw('play', ['lower', 'consecrate:white,usePower:c2,move:c1:b1,endTurn', POSITION]);

    expect(told).toContain('lower sets off the power of chamberlain');
    expect(told).toContain('lower throws bolt away');
    // A card is drawn to replace it, the turn is a turn again, and it is handed
    // over: nothing is stuck anywhere along the way.
    expect(told).toContain('lower draws card-2');
    expect(told).toContain('lower moves pike from c1 to b1');
    expect(told).toContain('upper to play');
  });

  it('keeping answers it too, and the turn goes on just the same', () => {
    const told = draw('play', ['lower', 'consecrate:white,keep,move:c1:b1', POSITION]);

    expect(told).toContain('lower keeps bolt');
    expect(told).toContain('lower moves pike from c1 to b1');
  });

  it('refuses every other action while it waits — all five, one by one', () => {
    // The command plays one list of actions at a time, so each is tried on its
    // own: the title said five and the test played one (review 3.7, N3).
    const others = ['move:c1:b1', 'attack:c1:d1', 'face:c1:n', 'playCard:pikeman:b2', 'endTurn'];

    for (const action of others) {
      const told = draw('play', ['lower', `consecrate:white,${action}`, POSITION]);
      expect(told, `${action} should be turned away`).toContain('still has to answer the Chamberlain');
    }
  });

  it('a camp without one is never stopped, and a power there does not stop it either', () => {
    // The blocker of the review, played through the command: setting a power off
    // on a free turn must leave the turn free.
    const position = `${HEROES} c2:herald@lower/move-1 c1:pike@lower/cross:1/move-2`;
    const told = draw('play', ['lower', 'consecrate:white,usePower:c2:c1,move:c1:b1', position]);

    expect(told).not.toContain('the Chamberlain is waiting');
    expect(told).toContain('lower sets off the power of herald');
    expect(told).toContain('lower moves pike from c1 to b1');
  });
});
