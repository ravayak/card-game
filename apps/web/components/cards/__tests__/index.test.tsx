// @vitest-environment happy-dom
/**
 * **What the cards page shows** — story 4.1.5.
 *
 * `lib/cards.ts` is measured and proven function by function; this file does
 * not redo that work. It holds the story's **end criterion**, which nothing
 * else holds:
 *
 * > `/cards` lists the six classes and the 39 cards, each in a disclosure that
 * > shows its JSON.
 *
 * ⚠️ **With the real cards of the repository**, not an invented list: what the
 * page must show is the catalogue. A body built here would only prove that the
 * component can draw what it is given.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HERO_CLASSES } from '@card/engine';
import { cardsOnDisk } from '@card/simulation';
import { COMMON, cardsByClass, shownCards } from '@/lib/cards';
import { CardsIndex } from '../index';

const SHOWN = shownCards(cardsOnDisk());
const SECTIONS = cardsByClass(SHOWN, HERO_CLASSES);

afterEach(cleanup);

const SCOPES = [
  { scope: 'local', href: '/cards?scope=local', active: true },
  { scope: 'prod', href: '/cards?scope=prod', active: false },
] as const;

const draw = () => render(<CardsIndex sections={SECTIONS} scopes={SCOPES} />);

/**
 * **The two links, on screen** — story 4.4, settled on 2026-12-07.
 *
 * ⚠️ **What is judged here is the DRAWING**, not the decision:
 * `cardsScopes()` decides which one is active, and it is measured in
 * `apps/web/lib/`. This test says that the page shows them, that they lead
 * where they should, and that the active one can be recognised — without
 * which « elle dit sur quel environnement elle est » would be held by
 * nothing.
 */
describe('the environment the cards page says it is on', () => {
  it('shows one link per environment, pointing at it', () => {
    draw();

    const links = within(screen.getByRole('navigation', { name: 'the environment' })).getAllByRole('link');

    expect(links.map((one) => one.textContent)).toEqual(['local', 'prod']);
    expect(links.map((one) => one.getAttribute('href'))).toEqual(['/cards?scope=local', '/cards?scope=prod']);
  });

  /** The active one is recognisable — and the control is in the same test: the other is not. */
  it('marks the one being read, and leaves the other plain', () => {
    draw();

    const links = within(screen.getByRole('navigation', { name: 'the environment' })).getAllByRole('link');

    expect(links[0]?.getAttribute('aria-current')).toBe('page');
    expect(links[1]?.getAttribute('aria-current')).toBeNull();
  });
});

describe('the index of the cards', () => {
  it('names the common cards and every class, the ones with no card included', () => {
    draw();

    expect(screen.getByText(COMMON)).toBeInTheDocument();
    for (const title of ['Guerrier', 'Mage', 'Chasseur', 'Voleur', 'Prêtre', 'Druide']) {
      expect(screen.getByText(title), `${title} has no section`).toBeInTheDocument();
    }
    // A class with no card says so, instead of leaving an empty card silent.
    expect(screen.getAllByText('aucune carte pour l’instant').length).toBeGreaterThan(0);
  });

  it('shows one foldable line per card of the repository, and counts them', () => {
    draw();

    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(SHOWN.length);
    expect(screen.getByText(`${SHOWN.length} cartes · 6 classes`)).toBeInTheDocument();
    expect(screen.getByText('17 cartes')).toBeInTheDocument();
  });

  /**
   * **The disclosure shows the file** — *« de manière brute ce que présente la
   * carte dans le json »*, on 2026-10-28.
   *
   * ⚠️ **And it only shows it when open.** One block of JSON per card, all
   * built at once, is heavy for nothing: that is the control case of the first
   * assertion.
   */
  it('shows a card’s json once it is unfolded, and not before', async () => {
    const user = userEvent.setup();
    draw();

    expect(screen.queryByText(/"killer"/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Piège/ }));
    // ⚠️ **Two folds since 4.1.6.1**: the disclosure shows the sentences, and
    // the file is folded underneath. It does not disappear — that is trap 3 of
    // that story.
    await user.click(screen.getByRole('button', { name: 'le fichier' }));

    const json = await screen.findByText(/"killer"/);
    expect(json).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'copy snare' })).toBeInTheDocument();
  });

  /**
   * ⚠️ **Two cards of THE SAME section stay open together** — that is trap 2 of
   * the story, and it is `type="multiple"` that holds it.
   *
   * **The previous version opened `archer` and `snare`** — the common cards
   * and the Hunter, therefore **two different `Accordion`s**: both stayed open
   * whatever the setting, and the `type="single"` mutation made **no** test go
   * red out of 2330. It is the *« une assertion qui regarde à côté »* shape
   * from `build-test-dev-commands.md`, and it was the review of 2026-10-31
   * that found it *(finding 5)*.
   *
   * `archer` and `sentinel` are **both common cards**, therefore in the same
   * disclosure: under `type="single"`, opening the second closes the first.
   */
  it('keeps two cards of the SAME section open at once', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    await user.click(screen.getByRole('button', { name: /^Sentinelle/ }));

    expect(screen.getByRole('button', { name: /^Archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^Sentinelle/ })).toHaveAttribute('aria-expanded', 'true');
    // And both their texts are on screen at the same time, which is the whole
    // point: two cards are compared side by side.
    expect(screen.getByText('Portée rayon 4')).toBeInTheDocument();
    expect(screen.getByText('Portée croix 2')).toBeInTheDocument();
  });

  /**
   * **And one card from each section too** — two classes are compared side by
   * side.
   *
   * ⚠️ **This test does NOT hold the split into one `Accordion` per section**,
   * and it must not be made to say so: under `type="multiple"`, nothing ever
   * closes, so a single `Accordion` for the page would behave exactly the
   * same. The split stays a **readability** choice — one shadcn card per
   * section —, not a rule a test can catch.
   */
  it('keeps a card of one section open while another section is opened', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    await user.click(screen.getByRole('button', { name: /^Piège/ }));

    expect(screen.getByRole('button', { name: /^Archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^Piège/ })).toHaveAttribute('aria-expanded', 'true');
  });

  /**
   * ⚠️ **What the folded line carries changed in 4.1.6.1.** It carried the
   * price and what the card is, as raw data — `3 generic`, `unité`. It now
   * carries **the name of the card in the chosen language**, and the
   * translated price has moved down into the disclosure, with the sentences.
   */
  it('writes the card’s NAME on its folded line, in the chosen language', () => {
    draw();

    // `snare` → « Piège »: a name that is not its identifier, otherwise the
    // test would also pass without translation.
    const line = screen.getByRole('button', { name: /^Piège/ });

    expect(within(line).getByText('Piège')).toBeInTheDocument();
    expect(within(line).getByText('snare v1')).toBeInTheDocument();
  });

  /**
   * **A card that summons another says its damage and its armour** — story
   * 4.6, decisions G and H.
   *
   * ⚠️ **Nothing held this.** The list of cards this page passes to the reader
   * lives in a `.tsx` file, therefore **outside coverage**, and the third
   * parameter of `cardText` is optional: removing it left the compiler and the
   * linter silent, at **0 red** *(review of 2026-12-09, finding 21)*.
   *
   * Animation names the Tree, which is **a card of its own**: without the
   * whole list, the disclosure opens and this line is missing.
   */
  it('reads the stats of the creature a card summons, which lives on another card', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Animation/ }));

    expect(await screen.findByText('Chaque Arbre a 3 dégâts et 3 jetons d’armure.')).toBeInTheDocument();
  });

  it('writes the price and what the card is once unfolded, translated', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));

    expect(await screen.findByText('3 cristaux gris')).toBeInTheDocument();
    expect(screen.getByText('Créature')).toBeInTheDocument();
    expect(screen.getByText('Portée rayon 4')).toBeInTheDocument();
  });

  /**
   * ⚠️ **The selector is built on `LANGUAGES`**, and that is what the story
   * calls « modulable » *(the user, on 2026-11-12)*. That the buttons are
   * exactly the languages of the game is held by
   * `__tests__/language.test.tsx`, which draws the selector; here we check
   * that changing one **changes what we read**.
   *
   * ⚠️ **We read a SENTENCE, not only the name** *(review of 2026-11-12,
   * finding 5)*. The previous version only asserted the name of the folded
   * line: translating the name and leaving the sentences in French passed at
   * **0 red** — its title said « les cartes », its assertion said « le nom ».
   * It is the *« une assertion qui regarde à côté »* shape.
   */
  it('reads the cards in the language one picks — the sentences, not just the name', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    // In French first: the control case of the switch.
    expect(await screen.findByText('Portée rayon 4')).toBeInTheDocument();
    expect(screen.getByText('3 cristaux gris')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'English' }));

    // The name of the folded line follows…
    expect(screen.getByRole('button', { name: /^Snare/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Piège/ })).not.toBeInTheDocument();
    // …**and the sentences of the disclosure too**, which is the whole point.
    expect(await screen.findByText('Reach ray 4')).toBeInTheDocument();
    expect(screen.getByText('3 grey crystals')).toBeInTheDocument();
    expect(screen.queryByText('Portée rayon 4')).not.toBeInTheDocument();
  });
});
