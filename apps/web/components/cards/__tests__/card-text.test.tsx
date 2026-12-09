// @vitest-environment happy-dom
/**
 * **Une carte écrite pour un joueur, à l'écran** — story 4.1.6.1.
 *
 * `packages/card-text` est éprouvé mot par mot de son côté ; ce fichier-ci ne
 * refait pas ce travail. Il tient les deux choses que **l'écran** ajoute, et
 * que rien ne tenait *(relecture du 2026-11-12, constats 2 et 3 — bloquants)* :
 *
 * - le **retrait** d'une réaction imbriquée, qui est une donnée (`Line.depth`)
 *   et non une marge inventée ;
 * - que `/cards` et la fenêtre de la simulation passent par **le même**
 *   composant — le critère de fin de la story, qui dit *« et un test l'exige »*.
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

/** La carte du dépôt dont l'identifiant est celui-ci. */
const shownCard = (id: string) => SHOWN.find((one) => one.card.id === id) as (typeof SHOWN)[number];

afterEach(cleanup);

/** Les lignes de phrases dessinées, avec le retrait de chacune. */
const lines = (): readonly { says: string | null; pad: string }[] =>
  Array.from(document.querySelectorAll('[data-slot="card-sentences"] > span')).map((one) => ({
    says: one.textContent,
    pad: (one as HTMLElement).style.paddingInlineStart,
  }));

/**
 * **Le retrait d'une réaction imbriquée vient de la donnée** — piège 4 de la
 * story.
 *
 * Ce que fait une réaction se lit **en retrait** de la phrase qui l'annonce :
 * aplatie, on ne sait plus quoi se produit quand.
 *
 * ⚠️ **Ce test portait sur le Cycle jusqu'au 2026-12-07**, parce qu'il était la
 * seule carte du dépôt à porter trois niveaux. C'était vrai, et c'est
 * précisément pour ça qu'il était illisible : l'utilisateur l'a refusé en le
 * relisant — ses mots sont dans STORY-4.5, décision **D4** *(et non D2, qui
 * est « les cartes sans portée n'en disent rien » — corrigé le 2026-12-08,
 * majeur 65)*. Il écrit sa phrase à la
 * main depuis, d'une seule
 * ligne *(`CardName.spellSays`)*, donc elle ne mesure plus aucun retrait. La
 * **Vieille souche** le fait, elle, et pour de vrai : on choisit un minion,
 * puis ce qui pousse est dit en retrait.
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
      // ⚠️ **À la surface, celle-là** *(4.6, décision H)* : la ligne des
      // dégâts parle de la carte, pas de la réaction qui précède. Un retrait
      // la rangerait sous la souche qui pousse, et elle n'en dépend pas.
      { says: 'Chaque souche a 1 dégât et aucune armure.', pad: 'calc(0 * 1.25rem)' },
    ]);
  });

  /**
   * ⚠️ **Le cas témoin.** Sans lui, un retrait mis à zéro partout laisserait
   * croire que l'assertion du dessus parle d'autre chose que de la profondeur.
   */
  it('rents nothing in on a card whose sentences are all at the surface', () => {
    render(<CardSentences text={cardText(shownCard('bolt').card, FRENCH)} />);

    expect(lines().map((one) => one.pad)).toEqual(['calc(0 * 1.25rem)']);
  });
});

/**
 * **Les deux écrans, le même composant** — critère de fin de la story, qui dit
 * nommément *« et un test l'exige »*. Il n'existait pas.
 *
 * ⚠️ **On ne compare pas deux appels à `cardText`** — ça ne prouverait que la
 * fonction. On **dessine les deux écrans** et on confronte ce qui sort du DOM :
 * si l'un des deux se mettait à écrire ses phrases autrement, les deux textes
 * divergeraient ici.
 */
describe('the same card, on both screens', () => {
  const IN_HAND = {
    id: '2026-11-12T10-00-00-000Z',
    sides: { lower: { hand: ['cycle'], deck: [] }, upper: { hand: [], deck: [] } },
  };

  /** Ce que la fenêtre de la simulation écrit, pastille cliquée. */
  const fromTheSimulation = async (): Promise<readonly { says: string | null; pad: string }[]> => {
    const user = userEvent.setup();
    render(<SimulationInHand inHand={IN_HAND} cards={SHOWN} />);
    // **Le panneau est replié au départ** *(2026-12-01)* : on l'ouvre avant de
    // cliquer une pastille.
    await user.click(screen.getByRole('button', { name: /Les cartes en jeu/ }));
    await user.click(screen.getByRole('button', { name: 'cycle' }));
    await screen.findByText(/créature identique/);
    return lines();
  };

  /** Ce que `/cards` écrit, dépliant ouvert. */
  const fromTheIndex = async (): Promise<readonly { says: string | null; pad: string }[]> => {
    const user = userEvent.setup();
    render(<CardsIndex sections={SECTIONS} scopes={[]} />);
    await user.click(screen.getByRole('button', { name: /^Cycle/ }));
    await screen.findByText(/créature identique/);
    return lines();
  };

  it('writes the very same sentences, with the very same indents', async () => {
    const onTheIndex = await fromTheIndex();
    cleanup();
    const inTheSimulation = await fromTheSimulation();

    expect(inTheSimulation).toEqual(onTheIndex);
    // Et ce ne sont pas deux listes vides qui se ressemblent. **Une seule
    // ligne**, la phrase écrite à la main : le Cycle pose une **copie** d'une
    // autre créature, donc il n'écrit aucun chiffre — l'exception à la décision
    // H, tranchée le 2026-12-09. Cette ligne a compté 2 pendant une passe,
    // quand la règle était sans exception.
    expect(onTheIndex).toHaveLength(1);
  });
});
