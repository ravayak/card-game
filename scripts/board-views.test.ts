import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

import { UPPER, LOWER, squareFromName } from '@card/engine';

import { DEFAULT_VIEW, DEMO, DEMO_LEGEND, VIEWS, draw, reportOf } from './board-views';

/** The squares a rendered grid marks with ×, read back off the text. */
function marked(grid: string, symbol = '×'): string[] {
  const found: string[] = [];
  const rows = grid.split('\n').filter((line) => /^\s*[1-8]\s/.test(line));
  for (const row of rows) {
    const rank = row.trim()[0] as string;
    const drawn = row.trim().slice(1).trim().split(/\s+/);
    drawn.forEach((square, file) => {
      if (square === symbol) found.push(`${'abcdefgh'[file] as string}${rank}`);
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
      movement: [LOWER],
    };

    for (const [name, view] of Object.entries(VIEWS)) {
      const args = sample[name] ?? [];
      expect(args, `${name} is called with what it declares`).toHaveLength(view.takes);
      expect(draw(name, args), name).toContain('a  b  c  d');
    }
  });

  it('has a default that draws', () => {
    expect(draw(DEFAULT_VIEW, [])).toContain('63');
  });

  it('draws the example it advertises in its error message', () => {
    for (const view of Object.values(VIEWS)) {
      const [name, ...args] = view.example.split(' ');
      expect(() => draw(name as string, args), view.example).not.toThrow();
    }
  });
});

describe('the three masks of the demo position', () => {
  it('shows the units, and only them', () => {
    expect(marked(draw('occupied', []))).toEqual(['d4', 'e6']);
  });

  it('bars a different set of squares for each side', () => {
    expect(marked(draw('movement', [LOWER]))).toEqual(['d4', 'e4', 'e6']);
    expect(marked(draw('movement', [UPPER]))).toEqual(['d4', 'e4', 'e6', 'f4']);
  });

  it('stops rays on the wood and the barricade, but not on the portcullis', () => {
    expect(marked(draw('sight', []))).toEqual(['c5', 'd4', 'e4', 'e6']);
  });

  it('gives three different grids from one position', () => {
    const grids = new Set([draw('occupied', []), draw('movement', [LOWER]), draw('sight', [])]);
    expect(grids.size).toBe(3);
  });

  it('says what is on the board above every one of them', () => {
    for (const view of ['occupied', 'sight'] as const) {
      expect(draw(view, [])).toContain(DEMO_LEGEND);
    }
    expect(draw('movement', [LOWER])).toContain(DEMO_LEGEND);
  });

  it('is the position the legend describes', () => {
    expect(DEMO.unitAt(squareFromName('d4'))?.side).toBe(LOWER);
    expect(DEMO.unitAt(squareFromName('e6'))?.side).toBe(UPPER);
    expect(DEMO.terrainAt(squareFromName('e4'))?.blocksSight).toBe(true);
    expect(DEMO.terrainAt(squareFromName('f4'))?.blocksSight).toBe(false);
    expect(DEMO.moveCost(squareFromName('c5'))).toBe(2);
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
    expect(() => draw('movement', [])).toThrow(/takes 1 argument, got 0/);
    expect(() => draw('sight', ['extra'])).toThrow(/takes 0 arguments, got 1/);
  });

  it('refuses a side that is not one', () => {
    expect(() => draw('movement', ['red'])).toThrow(/not a side: red \(expected lower or upper\)/);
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
 * `Docs/commandes.md` documents both exit codes as behaviour.
 */
describe('the command itself', () => {
  const run = (...args: string[]) =>
    spawnSync('npx', ['tsx', 'scripts/show-board.ts', ...args], { encoding: 'utf8' });

  it('draws on standard output and exits 0', () => {
    const { status, stdout, stderr } = run('occupied');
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
    const { status, stdout, stderr } = run('movement', 'red');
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
