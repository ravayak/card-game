import { describe, expect, it } from 'vitest';

import { renderBoard, renderSquareNumbers, renderSquareSet } from './text';
import { SquareSet } from './square-set';
import { SQUARE_COUNT, type Square, allSquares, fileOf, squareFromName, squareName } from './square';

describe('renderSquareNumbers', () => {
  const lines = renderSquareNumbers().split('\n');

  it('draws a header and eight ranks', () => {
    expect(lines).toHaveLength(9);
  });

  it('names the files in order', () => {
    expect(lines[0]).toBe('     a  b  c  d  e  f  g  h');
  });

  it('puts rank 8 on top and rank 1 at the bottom', () => {
    expect(lines[1]).toBe(' 8  56 57 58 59 60 61 62 63');
    expect(lines[8]).toBe(' 1   0  1  2  3  4  5  6  7');
  });

  it('shows h5 on 39', () => {
    expect(lines[4]).toBe(' 5  32 33 34 35 36 37 38 39');
  });
});

describe('renderBoard', () => {
  it('renders any square however the caller wants', () => {
    const lines = renderBoard(squareName).split('\n');
    expect(lines[1]).toBe(' 8  a8 b8 c8 d8 e8 f8 g8 h8');
    expect(lines[8]).toBe(' 1  a1 b1 c1 d1 e1 f1 g1 h1');
  });

  it('asks every square exactly once, and no other', () => {
    const asked: Square[] = [];
    renderBoard((square) => {
      asked.push(square);
      return '.';
    });
    expect([...asked].sort((a, b) => a - b)).toEqual(allSquares());
    expect(asked).toHaveLength(SQUARE_COUNT);
  });

  it('stays correct when the render function is not pure', () => {
    let calls = 0;
    const lines = renderBoard(() => String(calls++)).split('\n');
    // 64 distinct values, so the widest is "63": every column is 2 wide.
    expect(lines[1]).toBe(' 8  56 57 58 59 60 61 62 63');
    expect(lines[8]).toBe(' 1   0  1  2  3  4  5  6  7');
  });

  describe('column width', () => {
    it('widens every column to the widest square, wherever it sits', () => {
      const lines = renderBoard((square) => (squareName(square) === 'd4' ? 'WIDEST' : '.')).split('\n');
      expect(lines[0]).toBe('         a      b      c      d      e      f      g      h');
      expect(lines[5]).toBe(' 4       .      .      . WIDEST      .      .      .      .');
      expect(lines[1]).toBe(' 8       .      .      .      .      .      .      .      .');
    });

    it('never falls below two characters, even with single-character squares', () => {
      const lines = renderBoard(() => 'x').split('\n');
      expect(lines[0]).toBe('     a  b  c  d  e  f  g  h');
      expect(lines[1]).toBe(' 8   x  x  x  x  x  x  x  x');
    });

    it('keeps every line the same length, whatever the widths', () => {
      for (const render of [
        () => 'x',
        () => 'xxxx',
        (square: Square) => '.'.repeat(fileOf(square) + 1),
        squareName,
      ]) {
        const lines = renderBoard(render).split('\n');
        expect(new Set(lines.map((line) => line.length)).size).toBe(1);
      }
    });
  });
});

describe('renderSquareSet', () => {
  it('marks the squares of the set and leaves the others', () => {
    const lines = renderSquareSet(SquareSet.of(...['h4', 'h5', 'h6'].map(squareFromName))).split('\n');
    expect(lines[0]).toBe('     a  b  c  d  e  f  g  h');
    expect(lines[3]).toBe(' 6   .  .  .  .  .  .  .  ×');
    expect(lines[4]).toBe(' 5   .  .  .  .  .  .  .  ×');
    expect(lines[5]).toBe(' 4   .  .  .  .  .  .  .  ×');
    expect(lines[6]).toBe(' 3   .  .  .  .  .  .  .  .');
  });

  it('draws an empty set and a full one', () => {
    expect(renderSquareSet(SquareSet.empty())).not.toContain('×');
    expect(renderSquareSet(SquareSet.full())).not.toContain('.');
  });

  it('lets the caller choose the marks', () => {
    const lines = renderSquareSet(SquareSet.of(squareFromName('a1')), 'X', '_').split('\n');
    expect(lines[8]).toBe(' 1   X  _  _  _  _  _  _  _');
  });
});
