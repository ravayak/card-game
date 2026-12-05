/**
 * **La porte des débuts de partie, contre la vraie base** — story 4.3.1.
 *
 * ⚠️ **Ce fichier n'existait pas.** La porte était construite par des tests de
 * la commande et de la page, qui ne lui demandaient que `all()` ; `keep()` et
 * `forget()` n'étaient joués qu'**en sous-processus**, donc hors de toute
 * mesure. Retirer l'une des deux ne faisait rougir que des tests lents, et
 * seulement ceux-là.
 *
 * Chaque test travaille sous **un nom à lui**, tiré au hasard, et n'efface que
 * ce qui le porte : la base locale porte les débuts de partie de l'utilisateur.
 */
import { afterAll, describe, expect, it } from 'vitest';

import { aNameOfItsOwn, forgetWhatWasWritten, theBase } from './db.testing';
import { startsInDatabase, startsHeld } from './start-store';
import { LOCAL } from './store-chosen';

const written: string[] = [];

afterAll(async () => {
  await forgetWhatWasWritten(theBase(), { starts: written });
});

const aStart = (name: string) => ({
  name,
  written: { position: 'd1:king@lower/move-1/hero d8:queen@upper/move-1/hero', opening: 'upper', seed: 1789 },
});

describe('the door of the starts of a match, on the real base', () => {
  it('keeps one, hands it back among the others, and forgets it', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);
    const mine = aNameOfItsOwn();
    written.push(mine);

    await starts.keep(aStart(mine));

    const kept = (await starts.all()).find((one) => one.name === mine);
    expect(kept?.written.position).toContain('d1:king@lower');
    expect(kept?.written.opening).toBe('upper');
    expect(kept?.written.seed).toBe(1789);

    await starts.forget(mine);

    expect((await starts.all()).map((one) => one.name)).not.toContain(mine);
  });

  /**
   * **Écrire par-dessus** : un nom déjà pris est refusé plus haut, par le
   * verbe. La porte, elle, remplace — et c'est ce qui la rend sûre à relancer.
   */
  it('writes over a start of the same name rather than making a second row', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);
    const mine = aNameOfItsOwn();
    written.push(mine);

    await starts.keep(aStart(mine));
    await starts.keep({ name: mine, written: { position: 'a1:king@lower/hero a8:queen@upper/hero' } });

    const found = (await starts.all()).filter((one) => one.name === mine);
    expect(found).toHaveLength(1);
    expect(found[0]?.written.position).toContain('a1:king@lower');
    // Ce que la seconde écriture ne dit pas s'en va : une situation est ce
    // qu'on vient d'écrire, pas la fusion des deux.
    expect(found[0]?.written.seed).toBeUndefined();
    expect(found[0]?.written.opening).toBeUndefined();
  });

  /**
   * ⚠️ **ON N'EFFACE PAS UN DÉBUT QUE LE JEU LIVRE** — 4.3.1. Il est écrit
   * dans le fichier de seed, et l'effacer ferait diverger la base du dépôt en
   * silence, jusqu'au prochain `npm run db:reset`. Le refus est **dans la
   * base**, par un déclencheur, donc aucun chemin ne le contourne.
   */
  it('refuses to forget a start of a match the game ships', async () => {
    const starts = startsInDatabase(theBase(), LOCAL);

    await expect(starts.forget('armies-deployed')).rejects.toThrow('shipped with the game');

    expect((await starts.all()).map((one) => one.name)).toContain('armies-deployed');
  });

  /** La même porte, tenue en mémoire : elle répond ce que la base répond. */
  it('answers the same held in memory, with no base at all', async () => {
    const starts = startsHeld([aStart('one'), aStart('two')]);

    expect((await starts.all()).map((one) => one.name)).toEqual(['one', 'two']);

    await starts.forget('one');

    expect((await starts.all()).map((one) => one.name)).toEqual(['two']);
  });
});
