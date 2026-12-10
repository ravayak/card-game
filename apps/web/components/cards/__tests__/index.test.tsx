// @vitest-environment happy-dom
/**
 * **Ce que la page des cartes montre** — story 4.1.5.
 *
 * `lib/cards.ts` est mesuré et éprouvé fonction par fonction ; ce fichier-ci ne
 * refait pas ce travail. Il tient le **critère de fin** de la story, que rien
 * d'autre ne tient :
 *
 * > `/cards` liste les six classes et les 39 cartes, chacune dans un dépliant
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

const SCOPES = [
  { scope: 'local', href: '/cards?scope=local', active: true },
  { scope: 'prod', href: '/cards?scope=prod', active: false },
] as const;

const draw = () => render(<CardsIndex sections={SECTIONS} scopes={SCOPES} />);

/**
 * **Les deux liens, à l'écran** — story 4.4, tranché le 2026-12-07.
 *
 * ⚠️ **Ce qui est jugé ici est le DESSIN**, pas la décision : `cardsScopes()`
 * décide lequel est actif, et il est mesuré dans `apps/web/lib/`. Ce test dit
 * que la page les montre, qu'ils mènent où il faut, et que l'actif se
 * reconnaît — sans quoi « elle dit sur quel environnement elle est » ne
 * serait tenu par rien.
 */
describe('the environment the cards page says it is on', () => {
  it('shows one link per environment, pointing at it', () => {
    draw();

    const links = within(screen.getByRole('navigation', { name: 'the environment' })).getAllByRole('link');

    expect(links.map((one) => one.textContent)).toEqual(['local', 'prod']);
    expect(links.map((one) => one.getAttribute('href'))).toEqual(['/cards?scope=local', '/cards?scope=prod']);
  });

  /** L'actif se reconnaît — et le témoin est dans le même test : l'autre, non. */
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
   * ⚠️ **Et il ne le montre qu'ouvert.** Un bloc de JSON par carte, fabriqués d'un coup,
   * c'est lourd pour rien : c'est le cas témoin de la première assertion.
   */
  it('shows a card’s json once it is unfolded, and not before', async () => {
    const user = userEvent.setup();
    draw();

    expect(screen.queryByText(/"killer"/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Piège/ }));
    // ⚠️ **Deux plis depuis la 4.1.6.1** : le dépliant montre les phrases, et
    // le fichier est replié dessous. Il ne disparaît pas — c'est le piège 3 de
    // cette story-là.
    await user.click(screen.getByRole('button', { name: 'le fichier' }));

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
   * `archer` et `sentinel` sont **tous deux des cartes communes**, donc dans le
   * même dépliant : sous `type="single"`, ouvrir le second referme le premier.
   */
  it('keeps two cards of the SAME section open at once', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    await user.click(screen.getByRole('button', { name: /^Sentinelle/ }));

    expect(screen.getByRole('button', { name: /^Archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^Sentinelle/ })).toHaveAttribute('aria-expanded', 'true');
    // Et leurs deux textes sont à l'écran en même temps, ce qui est tout
    // l'intérêt : on compare deux cartes côte à côte.
    expect(screen.getByText('Portée rayon 4')).toBeInTheDocument();
    expect(screen.getByText('Portée croix 2')).toBeInTheDocument();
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

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    await user.click(screen.getByRole('button', { name: /^Piège/ }));

    expect(screen.getByRole('button', { name: /^Archer/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: /^Piège/ })).toHaveAttribute('aria-expanded', 'true');
  });

  /**
   * ⚠️ **Ce que la ligne repliée porte a changé à la 4.1.6.1.** Elle portait le
   * prix et ce que la carte est, en données brutes — `3 generic`, `unité`.
   * Elle porte maintenant **le nom de la carte dans la langue choisie**, et le
   * prix traduit est descendu dans le dépliant, avec les phrases.
   */
  it('writes the card’s NAME on its folded line, in the chosen language', () => {
    draw();

    // `snare` → « Piège » : un nom qui n'est pas son identifiant, sinon le
    // test passerait aussi sans traduction.
    const line = screen.getByRole('button', { name: /^Piège/ });

    expect(within(line).getByText('Piège')).toBeInTheDocument();
    expect(within(line).getByText('snare v1')).toBeInTheDocument();
  });

  /**
   * **Une carte qui en invoque une autre dit ses dégâts et son armure** —
   * story 4.6, décisions G et H.
   *
   * ⚠️ **Rien ne tenait ça.** La liste des cartes que cette page passe au
   * lecteur vit dans un `.tsx`, donc **hors de la couverture**, et le
   * troisième paramètre de `cardText` est facultatif : le retirer laissait le
   * compilateur et le lint muets, à **0 rouge** *(relecture du 2026-12-09,
   * constat 21)*.
   *
   * L'Animation nomme l'Arbre, qui est **une carte à part** : sans la liste
   * entière, le dépliant s'ouvre et cette ligne manque.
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
   * ⚠️ **Le sélecteur est construit sur `LANGUAGES`**, et c'est ce que la
   * story appelle « modulable » *(l'utilisateur, le 2026-11-12)*. Que les
   * boutons soient exactement les langues du jeu est tenu par
   * `__tests__/language.test.tsx`, qui dessine le sélecteur ; ici on vérifie
   * qu'en changer un **change ce qu'on lit**.
   *
   * ⚠️ **On lit une PHRASE, pas seulement le nom** *(relecture du 2026-11-12,
   * constat 5)*. La version d'avant n'assurait que le nom de la ligne
   * repliée : traduire le nom et laisser les phrases en français passait à
   * **0 rouge** — son titre disait « les cartes », son assertion disait « le
   * nom ». C'est la forme *« une assertion qui regarde à côté »*.
   */
  it('reads the cards in the language one picks — the sentences, not just the name', async () => {
    const user = userEvent.setup();
    draw();

    await user.click(screen.getByRole('button', { name: /^Archer/ }));
    // En français d'abord : le cas témoin de la bascule.
    expect(await screen.findByText('Portée rayon 4')).toBeInTheDocument();
    expect(screen.getByText('3 cristaux gris')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'English' }));

    // Le nom de la ligne repliée suit…
    expect(screen.getByRole('button', { name: /^Snare/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Piège/ })).not.toBeInTheDocument();
    // …**et les phrases du dépliant aussi**, ce qui est tout le propos.
    expect(await screen.findByText('Reach ray 4')).toBeInTheDocument();
    expect(screen.getByText('3 grey crystals')).toBeInTheDocument();
    expect(screen.queryByText('Portée rayon 4')).not.toBeInTheDocument();
  });
});
