import { describe, expect, it } from 'vitest';
import { problemsWith } from '@card/engine';
import defaultRules from '@card/rules/default.json';
import generic from './generic.json';

/**
 * The common cards, judged by the engine's own validator — the same shape as
 * `packages/rules/default.test.ts`: the data lives here, the engine says whether
 * it can be played, and this test is the net that catches a card written wrong
 * before anybody sits down to play.
 *
 * The seventeen cards of `Docs/cartes-communes.md` arrive at the story 3.6. This
 * file holds the first of them, so that the net is strung before the load.
 */
describe('the common cards', () => {
  it('can all be played — no problem the validator can find', () => {
    expect(problemsWith(generic, defaultRules)).toEqual([]);
  });

  it('are the cards of Docs/cartes-communes.md, by id', () => {
    // Written in clear: a card added here without its line in the document, or
    // renamed, turns this red.
    expect(generic.map((card) => card.id)).toEqual(['pikeman']);
  });
});
