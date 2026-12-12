// @vitest-environment happy-dom
/**
 * **A card written for a player, on screen** — story 4.1.6.1.
 *
 * `packages/card-text` is proven word by word on its side; this file does not
 * redo that work. It holds the two things **the screen** adds, and that
 * nothing held *(review of 2026-11-12, findings 2 and 3 — blockers)*:
 *
 * - the **indent** of a nested reaction, which is data (`Line.depth`) and not
 *   a made-up margin;
 * - that `/cards` and the simulation window go through **the same** component
 *   — the story's end criterion, which says *« et un test l'exige »*.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FRENCH, cardText } from '@card/card-text';
import { HERO_CLASSES } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { cardsByClass, shownCards } from '@/lib/cards';
import { CardsIndex } from '../index';
import { SimulationInHand } from '@/components/simulation/in-hand';
import { CardSentences } from '../card-text';

const SHOWN = shownCards(cardsOnDisk());
const SECTIONS = cardsByClass(SHOWN, HERO_CLASSES);

/** The card of the repository whose identifier is this one. */
const shownCard = (id: string) => SHOWN.find((one) => one.card.id === id) as (typeof SHOWN)[number];

afterEach(cleanup);

/** The drawn sentence lines, with the indent of each. */
const lines = (): readonly { says: string | null; pad: string }[] =>
  Array.from(document.querySelectorAll('[data-slot="card-sentences"] > span')).map((one) => ({
    says: one.textContent,
    pad: (one as HTMLElement).style.paddingInlineStart,
  }));

/**
 * **The indent of a nested reaction comes from the data** — trap 4 of the
 * story.
 *
 * What a reaction does is read **indented** under the sentence that announces
 * it: flattened, one no longer knows what happens when.
 *
 * ⚠️ **This test was about Cycle until 2026-12-07**, because it was the only
 * card of the repository carrying three levels. That was true, and it is
 * precisely why it was unreadable: the user refused it on reading it back —
 * his words are in STORY-4.5, decision **D4** *(and not D2, which is « les
 * cartes sans portée n'en disent rien » — corrected on 2026-12-08, major
 * 65)*. It has written its sentence by hand since, on a single line
 * *(`CardName.spellSays`)*, so it no longer measures any indent. The **Old
 * stump** does it, and for real: a minion is chosen, then what grows is said
 * indented.
 */
describe('a reaction inside a reaction, drawn', () => {
  it('rents each line in by its OWN depth', () => {
    render(<CardSentences text={cardText(shownCard('old-stump').card, FRENCH)} />);

    expect(lines()).toEqual([
      { says: 'Choisissez un minion ami, à 4 cases ou moins de votre héros.', pad: 'calc(0 * 1.25rem)' },
      { says: 'Tant que ce minion est en vie, et chaque fois qu’une pièce meurt :', pad: 'calc(0 * 1.25rem)' },
      {
        says:
          'Une souche pousse sur une case libre, à 1 case ou moins de cette pièce : elle bloque le passage et ne bougera jamais.',
        pad: 'calc(1 * 1.25rem)',
      },
      // ⚠️ **At the surface, this one** *(4.6, decision H)*: the damage line
      // talks about the card, not about the reaction before it. An indent
      // would file it under the stump that grows, and it does not depend on
      // it.
      { says: 'Chaque souche a 1 dégât et aucune armure.', pad: 'calc(0 * 1.25rem)' },
    ]);
  });

  /**
   * ⚠️ **The control case.** Without it, an indent set to zero everywhere
   * would let people believe the assertion above talks about something other
   * than depth.
   */
  it('rents nothing in on a card whose sentences are all at the surface', () => {
    render(<CardSentences text={cardText(shownCard('bolt').card, FRENCH)} />);

    expect(lines().map((one) => one.pad)).toEqual(['calc(0 * 1.25rem)']);
  });
});

/**
 * **The two screens, the same component** — the story's end criterion, which
 * says by name *« et un test l'exige »*. It did not exist.
 *
 * ⚠️ **We do not compare two calls to `cardText`** — that would only prove the
 * function. We **draw both screens** and confront what comes out of the DOM:
 * if one of the two started writing its sentences differently, the two texts
 * would diverge here.
 */
describe('the same card, on both screens', () => {
  const IN_HAND = {
    id: '2026-11-12T10-00-00-000Z',
    sides: { lower: { hand: ['cycle'], deck: [] }, upper: { hand: [], deck: [] } },
  };

  /** What the simulation window writes, once a pill is clicked. */
  const fromTheSimulation = async (): Promise<readonly { says: string | null; pad: string }[]> => {
    const user = userEvent.setup();
    render(<SimulationInHand inHand={IN_HAND} cards={SHOWN} />);
    // **The panel starts folded** *(2026-12-01)*: we open it before clicking
    // a pill.
    await user.click(screen.getByRole('button', { name: /Les cartes en jeu/ }));
    await user.click(screen.getByRole('button', { name: 'cycle' }));
    await screen.findByText(/repousse aussitôt/);
    return lines();
  };

  /** What `/cards` writes, with the disclosure open. */
  const fromTheIndex = async (): Promise<readonly { says: string | null; pad: string }[]> => {
    const user = userEvent.setup();
    render(<CardsIndex sections={SECTIONS} scopes={[]} />);
    await user.click(screen.getByRole('button', { name: /^Cycle/ }));
    await screen.findByText(/repousse aussitôt/);
    return lines();
  };

  it('writes the very same sentences, with the very same indents', async () => {
    const onTheIndex = await fromTheIndex();
    cleanup();
    const inTheSimulation = await fromTheSimulation();

    expect(inTheSimulation).toEqual(onTheIndex);
    // And these are not two empty lists that look alike. **Two lines since
    // story 4.7**: the card was redone, and its hand-written sentence says
    // first what is chosen, then what happens. It still writes **no number** —
    // it puts down a copy, whose numbers are those of the creature that
    // died.
    expect(onTheIndex).toHaveLength(2);
  });
});
