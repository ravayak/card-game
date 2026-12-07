// @vitest-environment happy-dom
/**
 * **Les deux portes de la page d'accueil** — story 4.4, *relecture passe 6,
 * constat 34*.
 *
 * ⚠️ **Ce fichier tient UNE chose, et c'est la seule que rien d'autre ne
 * tenait** : le lien vers les cartes porte `?scope=local`. C'est l'une des
 * quatre conséquences de la décision de l'utilisateur du 2026-12-07 — *« Deux
 * liens en haut »* —, et elle était écrite sans témoin : la couverture ne lit
 * pas les `.tsx`, donc ce paramètre pouvait disparaître sans qu'un seul test
 * rougisse.
 *
 * **Pourquoi il compte même si `local` est le défaut** : l'accueil est le
 * chemin par lequel on arrive sur `/cards`, et un lien nu ferait repasser la
 * page par son défaut au lieu de dire ce qu'il ouvre. Le défaut existe pour
 * les adresses tapées et les signets, pas pour les liens du jeu.
 *
 * ⚠️ **Et l'adresse est écrite en clair ici**, jamais fabriquée depuis
 * `cardsScopes()` : un test qui recompose l'adresse avec le code qu'il juge ne
 * prouve rien *(mémoire du projet, « never test code against itself »)*.
 */
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import Home from '../page';

afterEach(cleanup);

describe('the home page', () => {
  it('sends you to the cards of the local environment, parameter and all', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'Voir les cartes' })).toHaveAttribute(
      'href',
      '/cards?scope=local',
    );
  });

  /**
   * **Le cas témoin.** La simulation choisit son environnement dans sa propre
   * liste déroulante, donc son lien n'en porte **pas** : sans cette assertion,
   * le test du dessus passerait encore si quelqu'un collait `?scope=` sur les
   * deux liens, et on ne saurait pas lequel des deux il a lu.
   */
  it('leaves the simulation link bare, because that page picks its own', () => {
    render(<Home />);

    expect(screen.getByRole('link', { name: 'Ouvrir la simulation' })).toHaveAttribute(
      'href',
      '/simulation',
    );
  });
});
