/**
 * **The boundary between the engine and the screen** — story 4.1.
 *
 * Four things are proved here, and they are the whole of the story: the engine
 * is reachable from the app, an action goes through it and nothing else, a
 * refusal changes nothing, and the version on screen is the one in the
 * repository root.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  type Action,
  type Rules,
  BLOCKS_ENEMIES,
  BLOCKS_NOBODY,
  drawsFrom,
  newMatch,
  parsePosition,
  squareFromName,
  squareName,
} from '@card/engine';
import defaultRules from '@card/rules/default.json' with { type: 'json' };
import { FIRST, OPENING, asText, current, freshMatch, game$, piecesOf, reset, seedNow, send, shownBoard } from '../game';

/**
 * A fresh match before each test: the observable is a module-level singleton.
 *
 * ⚠️ **Through `reset()`, never `game$.set()` by hand.** Setting it here
 * directly would skip the opaque hint, and every test below would then measure
 * a state the application never has — which is how the first version of this
 * file passed with the hint removed (review 4.1, M1).
 */
beforeEach(() => reset(2026));

const endTurn = (by: string): Action => ({ type: 'endTurn', by } as Action);
const consecrate = (by: string, color: string): Action => ({ type: 'consecrate', by, color } as Action);

describe('the engine, reached from the application', () => {
  it('builds a match from the written position, and draws it', () => {
    const drawn = asText(current());

    // Eight ranks of eight, and the two heroes where the position puts them.
    expect(drawn.split('\n').filter((line) => line.trim().length > 0).length).toBeGreaterThanOrEqual(8);
    expect(current().board.heroOf('lower')).toBeDefined();
    expect(squareName(current().board.heroOf('upper')!.square)).toBe('e8');
    expect(current().toPlay).toBe(FIRST);
  });

  it('lists every piece of the position', () => {
    // Five pieces are written in OPENING; the count is read off the text, not
    // off a number typed twice.
    const written = OPENING.trim().split(/\s+/).length;
    expect(piecesOf(current())).toHaveLength(written);
    expect(piecesOf(current())).toContain('e1 warrior@lower · hero');
  });

  it('hands the seed in from outside, because the engine makes none', () => {
    expect(freshMatch(7).draws).toEqual({ seed: 7, made: 0 });
    // And the screen's own seed is a number the engine could accept.
    expect(Number.isInteger(seedNow())).toBe(true);
  });
});

describe('an action goes through the engine, never around it', () => {
  it('passes the hand, and stores what the engine returned', () => {
    expect(current().toPlay).toBe('lower');
    // A turn opens owing a colour, and nothing else goes through until it is
    // given — that is the `consecrating` phase, and the page must offer it too.
    expect(current().phase).toBe('consecrating');
    send(consecrate('lower', 'white'));

    send(endTurn('lower'));

    expect(game$.events.peek().map((event) => event.type)).toContain('turnEnded');
    expect(current().toPlay).toBe('upper');
    // And the camp that now plays owes a colour in its turn, like the first.
    expect(current().phase).toBe('consecrating');
  });

  it('leaves everything untouched when the engine refuses', () => {
    const before = asText(current());

    // Not that camp's turn: the engine refuses, and says so.
    send(consecrate('upper', 'white'));

    expect(game$.events.peek().map((event) => event.type)).toEqual(['refused']);
    expect(current().toPlay).toBe('lower');
    expect(asText(current())).toBe(before);
  });

  /**
   * ⚠️ **The screen cannot patch the match, and this is what holds it.**
   *
   * `state-management.md`: *« On ne modifie jamais l'état du jeu en écrivant
   * directement dans un observable : on envoie une action, le moteur renvoie un
   * nouvel état. »* Legend State offers a `.set()` on every field of what it
   * holds, so without `ObservableHint.opaque` that rule is a wish. With it, the
   * field has no `.set` at all and the only way in is `send()`.
   *
   * **Remove the hint in `lib/game.ts` and this test goes red** — measured.
   *
   * ⚠️ It is NOT about the `Board` class surviving: it survives either way
   * (measured at the review; the first version of this test claimed otherwise
   * and proved nothing).
   */
  it('refuses to be patched field by field — only `send` may change it', () => {
    const patch = () =>
      (game$.match as unknown as { toPlay: { set: (side: string) => void } }).toPlay.set('upper');

    expect(patch).toThrow(/is not a function/);
    expect(current().toPlay).toBe('lower');

    // The way in that IS allowed, for contrast.
    send(consecrate('lower', 'white'));
    send(endTurn('lower'));
    expect(current().toPlay).toBe('upper');
  });
});

describe('the version the screen shows', () => {
  it('is the one in the repository root, read from the file', () => {
    // Read here from the file, and compared with what the app is configured to
    // expose. Comparing two uses of the same constant would prove nothing.
    const root = JSON.parse(readFileSync(join(import.meta.dirname, '../../../../package.json'), 'utf8')) as {
      version: string;
    };
    const config = readFileSync(join(import.meta.dirname, '../../next.config.ts'), 'utf8');

    expect(root.version).toMatch(/^\d+\.\d+\.\d+$/);
    // The config must read it from that file, never carry a copy of the number.
    expect(config).toContain("'../../package.json'");
    expect(config).not.toContain(root.version);
  });
});

// ----------------------------------------------------------- story 4.1.2

/**
 * **The screen draws the board as it STANDS, never as the cards print it** —
 * ADR-15, and nothing held it: swapping both calls for `match.board` broke no
 * test at all, measured at the review of story 4.1.
 *
 * ⚠️ **Not through `asText`, and this is the whole difficulty.** The drawing
 * shows one letter per piece — the name and the side —, and `in-force.ts`
 * touches neither. Both boards therefore draw the very same letters in the
 * very same places, so a test on the text would be green either way: « an
 * assertion that looks beside the point », exactly the shape
 * `build-test-dev-commands.md` warns about. These tests read a value that
 * really does differ.
 *
 * ⚠️ **And the Epic 4 offered a hill for this, which cannot work**: a
 * terrain's range bonus is NOT folded in — it is read where it is used, by
 * `effectiveCoverage`. An archer on a hill reads `range: 4` on both boards.
 * Measured on 2026-10-25, and again on 2026-11-28.
 */
describe('the board the screen draws', () => {
  /** A match on a written position — never `freshMatch`, which is glued to OPENING. */
  const matchOn = (position: string) =>
    newMatch(
      parsePosition(position),
      defaultRules as Rules,
      { lower: { deck: [] }, upper: { deck: [] } },
      FIRST,
      [],
      drawsFrom(1),
    ).match;

  it('folds a Priest’s blessing onto the piece beside him, which his card does not print', () => {
    // The Pikeman on d2 is a neighbour of the Priest on d1: he carries an
    // armor token that his own card does not print.
    const match = matchOn('d1:priest@lower/hero:priest d2:pikeman@lower e8:mage@upper/hero:mage');
    const d2 = squareFromName('d2')!;

    // ⚠️ **The control case first.** Without it, this test would also pass if
    // the armor were printed on the Pikeman's card, and it would no longer say
    // anything about the board the screen picks.
    expect(match.board.unitAt(d2)?.armor).toBeUndefined();
    expect(shownBoard(match).unitAt(d2)?.armor).toBe(1);
  });

  it('closes an occupied fortress on the screen’s board, and not on the printed one', () => {
    // An empty fortress is open to both sides; whoever puts a piece in it
    // takes it, and it blocks the other. That is read on the occupant.
    const match = matchOn('c4:protects c4:pikeman@lower e1:warrior@lower/hero:warrior e8:mage@upper/hero:mage');
    const c4 = squareFromName('c4')!;

    // The control case: on the printed board, the fortress is open to both
    // sides — one has to be able to enter it in order to take it.
    expect(match.board.terrainAt(c4)?.blocksMovement).toBe(BLOCKS_NOBODY);

    // ⚠️ **And « whose it is » is read too**, once the union is narrowed:
    // `Terrain` DECLARES `owner`, on the `blocksMovement: BLOCKS_ENEMIES`
    // branch of its discriminated union. The `TS2339` of my first version came
    // from the union not being narrowed, not from a missing field — I had
    // written the opposite here, without having checked it *(review of
    // 2026-11-28, major finding)*.
    // The `if` narrows the union, as `notation.ts` does; it cannot hide
    // anything, since the assertion on the discriminant is right above and
    // would fail the test before it.
    const taken = shownBoard(match).terrainAt(c4);
    expect(taken?.blocksMovement).toBe(BLOCKS_ENEMIES);
    if (taken?.blocksMovement === BLOCKS_ENEMIES) expect(taken.owner).toBe('lower');
  });

  /**
   * **The net, not the proof.** The two tests above hold `shownBoard`; they do
   * not hold the drawing, so someone could write `match.board` straight into
   * `asText` and walk past them. This reads the file instead — the same parade
   * the version test above uses on `next.config.ts`.
   *
   * ⚠️ **Comments stripped first**: the file explains at length WHY it never
   * reads `match.board`, and those sentences name it.
   */
  it('never reaches for the printed board anywhere in game.ts', () => {
    const code = readFileSync(join(import.meta.dirname, '../game.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');

    expect(code).not.toContain('.board');
    // The control case: the function that carries the choice really is there,
    // and it is the one both drawings go through.
    expect(code).toContain('boardInForce(match)');
    // Declared once, called twice: both drawings go through it.
    expect(code).toContain('export const shownBoard');
    expect(code.match(/shownBoard\(match\)/g)).toHaveLength(2);
  });
});
