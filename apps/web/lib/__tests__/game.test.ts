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
import { type Action, squareName } from '@card/engine';
import { FIRST, OPENING, asText, current, freshMatch, game$, piecesOf, reset, seedNow, send } from '../game';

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
