// @vitest-environment happy-dom
/**
 * **Ce que la page des cartes montre** — story 4.1.5.
 *
 * `lib/cards.ts` est mesuré et éprouvé fonction par fonction ; ce fichier-ci ne
 * refait pas ce travail. Il tient le **critère de fin** de la story, que rien
 * d'autre ne tient :
 *
 * > `/cards` liste les six classes et les 38 cartes, chacune dans un dépliant
 * > qui montre son JSON.
 *
 * ⚠️ **Avec les vraies cartes du dépôt**, pas une liste inventée : ce que la
 * page doit montrer, c'est le catalogue. Un corps fabriqué ici prouverait
 * seulement que le composant sait dessiner ce qu'on lui donne.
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

const draw = () => render(<CardsIndex sections={SECTIONS} />);

describe('the index of the cards', () => {
  it('names the common cards and every class, the ones with no card included', () => {
    draw();

    expect(screen.getByText(COMMON)).toBeInTheDocument();
    for (const title of ['Guerrier', 'Mage', 'Chasseur', 'Voleur', 'Prêtre', 'Druide']) {
      expect(screen.getByText(title), `${title} has no section`).toBeInTheDocument();
    }
    // Une classe sans carte le dit, au lieu de laisser une carte vide muette.
    expect(screen.getAllByText('aucune carte pour l’instant').length).toBeGreaterThan(0);
  });

  it('shows one foldable line per card of the repository, and counts them', () => {
    draw();

    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(SHOWN.length);
    expect(screen.getByText(`${SHOWN.length} cartes · 6 classes`)).toBeInTheDocument();
    expect(screen.getByText('17 cartes')).toBeInTheDocument();
  });

  /**
   * **Le dépliant montre le fichier** — *« de manière brute ce que présente la
   * carte dans le json »*, le 2026-10-28.
   *
   * ⚠️ **Et il ne le montre qu'ouvert.** 38 blocs de JSON fabriqués d'un coup,
   * c'est lourd pour rien : c'est le cas témoin de la première assertion.
   */
  it('shows a card’s json once it is unfolded, and not before', async () => {
    const user = userEvent.setup();
    draw();

    expect(screen.queryByText(/"killer"/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^snare/ }));

    const json = await screen.findByText(/"killer"/);
    expect(json).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'copy snare' })).toBeInTheDocument();
  });

  /**
   * ⚠️ **Deux cartes de LA MÊME section restent ouvertes ensemble** — c'est le
   * piège 2 de la story, et c'est `type="multiple"` qui le tient.
   *
   * **La version d'avant ouvrait `archer` et `snare`** — les cartes communes et
   * le Chasseur, donc **deux `Accordion` différents** : les deux restaient
   * ouverts quel que soit le réglage, et la mutation `type="single"` ne faisait
   * rougir **aucun** test sur 2330. C'est la forme *« une assertion qui regarde
   * à côté »* de `build-test-dev-commands.md`, et c'est la relecture du
   * 2026-10-31 qui l'a trouvée *(constat 5)*.
   *
   * `archer` et `bastion` sont **tous deux des cartes communes**, donc dans le
   * même dépliant : sous `type="single"`, ouvrir le second referme le premier.
   */
  it('keeps two cards of the SAME section open at once', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^archer/ }));
    await user.click(screen.getByRole('button', { name: /^bastion/ }));

    expect(screen.getByRole('button', { name: /^archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^bastion/ })).toHaveAttribute('aria-expanded', 'true');
    // Et leurs deux JSON sont à l'écran en même temps, ce qui est tout
    // l'intérêt : on compare deux cartes côte à côte.
    expect(screen.getByText(/"bastion"/)).toBeInTheDocument();
    expect(screen.getByText(/"archer"/)).toBeInTheDocument();
  });

  /**
   * **Et une carte de chaque section aussi** — deux classes se comparent côte à
   * côte.
   *
   * ⚠️ **Ce test ne tient PAS le découpage en un `Accordion` par section**, et
   * il ne faut pas le lui faire dire : sous `type="multiple"`, rien ne se
   * referme jamais, donc un `Accordion` unique pour la page se comporterait
   * exactement pareil. Le découpage reste un choix de **lisibilité** — une
   * carte shadcn par section —, pas une règle qu'un test peut attraper.
   */
  it('keeps a card of one section open while another section is opened', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^archer/ }));
    await user.click(screen.getByRole('button', { name: /^snare/ }));

    expect(screen.getByRole('button', { name: /^archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^snare/ })).toHaveAttribute('aria-expanded', 'true');
  });

  it('writes a card’s price and what it is on its folded line', () => {
    draw();

    const line = screen.getByRole('button', { name: /^archer/ });

    expect(within(line).getByText('3 generic')).toBeInTheDocument();
    expect(within(line).getByText('unité')).toBeInTheDocument();
    expect(within(line).getByText('v1')).toBeInTheDocument();
  });
});
