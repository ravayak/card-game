/**
 * **Les parties que le jeu livre** — story 4.1.7, récrit à la 4.3.1.
 *
 * Le dépôt livre une partie finie, et c'est ce qui permet d'essayer
 * `npm run replay` sans en avoir d'abord joué une. Elle vivait dans
 * `packages/simulation/replays/mate-in-nine/match.json` ; **elle vit
 * maintenant dans le fichier de seed**,
 * `supabase/migrations/20261129120100_seed_data_matches.sql`, et ce test la lit
 * **dans la base** — là où la commande et la page la lisent.
 *
 * ⚠️ **Ce qu'il attrape, et que rien d'autre n'attrape.** Une partie livrée est
 * figée ; le moteur, non. Le jour où une règle change — un héros qui marche
 * d'une case de plus, un abri qui cesse d'abriter —, cette partie cesse de se
 * terminer par un mat, **en silence**, parce qu'aucun autre test ne la rejoue.
 *
 * ⚠️ **Et il attrape une seconde chose depuis la 4.3.1** : que le fichier de
 * seed soit juste. Une valeur mal recopiée dans ce SQL ne se verrait nulle part
 * ailleurs — personne ne relit 11 Ko de `insert`.
 *
 * ⚠️ **Les cartes sont celles que la partie a écrites**, à leur version
 * (4.1.4) : `cardsOfMatch` les lit sur la partie, jamais sur le catalogue du
 * jour. C'est ce qui fait qu'une carte corrigée demain ne change pas cette
 * partie d'hier.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { LOWER, UPPER, squareFromName } from '@card/engine';

import { type SavedMatch, cardsOfMatch, matchOf, whatLineDid } from './saved-match';
import { idOfShipped, matchesInDatabase } from './match-store-db';
import { theBase } from './db.testing';
import { LOCAL } from './store-chosen';
import { type CardStore } from './card-store';
import { cardsInDatabase } from './card-store-db';

const s = squareFromName;

/** La version n'est lue qu'à l'écriture, et ce test n'écrit rien. */
const READING_ONLY = 'reading-only';

describe('the matches the game ships', () => {
  const store = matchesInDatabase(theBase(), LOCAL, READING_ONLY);
  let names: readonly string[] = [];
  const held = new Map<string, SavedMatch>();
  /**
   * ⚠️ **Les cartes viennent de LA BASE** *(4.4)*, comme la partie. C'est le
   * critère de fin n° 1 de la story, éprouvé là où il compte le plus : la
   * partie du §11 du PRD se rejoue jusqu'au mat avec les cartes de la table.
   * Si le seed posait une carte autrement que le dossier ne l'écrit, ce test
   * est le premier à le dire.
   */
  let theCards: CardStore;

  beforeAll(async () => {
    theCards = await cardsInDatabase(theBase(), LOCAL);
    names = (await store.shipped()).map((one) => one.id);
    for (const name of names) {
      const found = await store.read(name);
      if (found === undefined) throw new Error(`the base holds no shipped match called ${name}`);
      held.set(name, found);
    }
  });

  it('ships at least one match to replay, which is the whole point of the seed file', () => {
    expect(names.length).toBeGreaterThan(0);
  });

  /**
   * **Chaque partie livrée se rejoue en entier, sans un refus.**
   *
   * Un refus dans une partie livrée veut dire qu'une ligne qui passait ne passe
   * plus : la règle a bougé sous elle.
   */
  it('replays each of them from its first line to its last, and the engine refuses none', () => {
    for (const name of names) {
      const saved = held.get(name) as SavedMatch;
      const cards = cardsOfMatch(saved, theCards);
      // **Ligne par ligne**, comme la commande les rejoue : chaque coup est
      // rejoué depuis le début, et on regarde ce que le moteur en a dit.
      const refused = saved.played.flatMap((_line, at) => {
        const done = whatLineDid(saved, cards, at);
        return done.events.filter((event) => event.type === 'refused').map(() => done.said);
      });

      expect(refused, `${name} holds lines the engine now refuses`).toEqual([]);
      expect(saved.played.length).toBeGreaterThan(0);
    }
  });

  /**
   * **La partie du §11 du PRD, jouée pour de vrai et gardée** — les coups
   * viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)*,
   * rejoués ligne à ligne par `npm run match`.
   *
   * ⚠️ **Et c'est l'archer qui mate**, pas la pièce qui donne le dernier
   * échec : il ferme la colonne e depuis le tour 4 sans avoir rebougé. C'est
   * tout le propos du récit, et c'est pour ça que les deux cases sont
   * épinglées ici.
   */
  describe('mate-in-nine — the game PRD §11 tells, from the deployment to the mate', () => {
    // ⚠️ **La base la range sous l'empreinte de son nom**, pas sous son nom :
    // c'est `idOfShipped`, et c'est ce que le fichier de seed écrit.
    const named = () => held.get(idOfShipped('mate-in-nine')) as SavedMatch;

    it('ends on a checkmate, won by the lower camp', () => {
      const saved = named();
      expect(saved.played).toHaveLength(54);
      expect(matchOf(saved, cardsOfMatch(saved, theCards)).over).toEqual({ winner: LOWER, because: 'checkmate' });
    });

    it('mates with the halberdier on g7 AND the archer that shut the e file on e4', () => {
      const saved = named();
      const played = matchOf(saved, cardsOfMatch(saved, theCards));
      expect(played.board.unitAt(s('g7'))?.id).toBe('halberdier-2');
      expect(played.board.unitAt(s('e4'))?.id).toBe('archer-1');
      expect(played.board.heroOf(UPPER)?.square).toBe(s('g8'));
    });

    it('carries a free name, so the list shows something other than its id', () => {
      expect(named().name).toBe('le mat du §11 du PRD');
    });
  });
});
