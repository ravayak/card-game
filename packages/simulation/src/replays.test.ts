/**
 * **Les parties de référence que le dépôt livre** — story 4.1.7.
 *
 * `packages/simulation/matches/` est **ignoré par git**, donc le dépôt ne
 * livrait **aucune partie** : personne ne pouvait essayer `npm run replay` sans
 * d'abord en jouer une. `packages/simulation/replays/` est commité, et ce test
 * est ce qui l'empêche de pourrir.
 *
 * ⚠️ **Ce qu'il attrape, et que rien d'autre n'attrape.** Une partie commitée
 * est figée ; le moteur, non. Le jour où une règle change — un héros qui marche
 * d'une case de plus, un abri qui cesse d'abriter —, cette partie cesse de se
 * terminer par un mat, **en silence**, parce qu'aucun autre test ne la rejoue.
 * C'est le même garde-fou que *« plays every file of positions/, for real »*,
 * étendu aux parties.
 *
 * ⚠️ **Les cartes sont celles que la partie a écrites**, à leur version
 * (4.1.4) : `cardsOfMatch` les lit sur le journal, jamais sur le catalogue du
 * jour. C'est ce qui fait qu'une carte corrigée demain ne change pas cette
 * partie d'hier.
 */
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import { LOWER, UPPER, squareFromName } from '@card/engine';

import { LOG, cardsOfMatch, checkedLog, fullReplay, matchOf } from './saved-match';
import { replayAt } from './home';
import { RULES, replaysOnDisk, theCards } from './on-disk';

/** La partie telle que son fichier l'écrit — et le fichier n'est pas cru sur parole. */
const referenceCalled = (name: string) => {
  const where = replayAt(name, LOG);
  return { ...checkedLog(where, JSON.parse(readFileSync(where, 'utf8'))), id: name };
};

const s = squareFromName;

describe('packages/simulation/replays/', () => {
  const names = replaysOnDisk();

  it('ships at least one match to replay, which is the whole point of the folder', () => {
    expect(names.length).toBeGreaterThan(0);
  });

  /**
   * **Chaque référence se rejoue en entier, sans un refus.**
   *
   * Un refus dans une partie commitée veut dire qu'une ligne qui passait ne
   * passe plus : la règle a bougé sous le fichier.
   */
  for (const name of names) {
    it(`${name} replays from its first line to its last, and the engine refuses none of them`, () => {
      const saved = referenceCalled(name);
      const whole = fullReplay(saved, RULES, cardsOfMatch(saved, theCards()));
      const refused = whole.data.moves.flatMap((move) =>
        move.events.filter((event) => event.type === 'refused').map(() => `${move.by} ${move.action}`),
      );

      expect(refused, `${name} holds lines the engine now refuses`).toEqual([]);
      expect(saved.played.length).toBeGreaterThan(0);
    });
  }

  /**
   * **La partie du §11 du PRD, jouée pour de vrai et gardée** — les coups
   * viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)*,
   * rejoués ligne à ligne par `npm run match`, puis `keep-as mate-in-nine`.
   *
   * ⚠️ **Et c'est l'archer qui mate**, pas la pièce qui donne le dernier
   * échec : il ferme la colonne e depuis le tour 4 sans avoir rebougé. C'est
   * tout le propos du récit, et c'est pour ça que les deux cases sont
   * épinglées ici.
   */
  describe('mate-in-nine — the game PRD §11 tells, from the deployment to the mate', () => {
    const saved = referenceCalled('mate-in-nine');
    const played = matchOf(saved, RULES, cardsOfMatch(saved, theCards()));

    it('ends on a checkmate, won by the lower camp', () => {
      expect(saved.played).toHaveLength(54);
      expect(played.over).toEqual({ winner: LOWER, because: 'checkmate' });
    });

    it('mates with the halberdier on g7 AND the archer that shut the e file on e4', () => {
      expect(played.board.unitAt(s('g7'))?.id).toBe('halberdier-2');
      expect(played.board.unitAt(s('e4'))?.id).toBe('archer-1');
      expect(played.board.heroOf(UPPER)?.square).toBe(s('g8'));
    });

    it('carries a free name, so the list shows something other than a folder name', () => {
      expect(saved.name).toBe('le mat du §11 du PRD');
    });
  });
});
