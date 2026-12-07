import { describe, expect, it } from 'vitest';
import type { Card } from '@card/engine';
import { everyVersionOnDisk } from '@card/simulation';
import { MAIN, SEED_FILE, cardSeed } from './card-seed';

const ONE = { id: 'archer', v: 1, card: { id: 'archer', cost: { generic: 3 } } as unknown as Card };

describe('the name of the card seed file', () => {
  /**
   * ⚠️ **Il ne se calcule pas, et c'est le remède du bloquant 1.** Un nom
   * horodaté fabriquait un fichier de plus à chaque exécution, et `db:reset`
   * cassait sur le second : `duplicate key … card_pkey`.
   */
  it('never changes, so the migration is rewritten and never piled up', () => {
    expect(SEED_FILE).toBe('20261206120100_seed_data_cards.sql');
  });

  /** Et il passe **après** la table, sinon la migration insérerait dans le vide. */
  it('sorts after the migration that creates the table', () => {
    expect(SEED_FILE > '20261206120000_card.sql').toBe(true);
  });
});

describe('the SQL the card seed holds', () => {
  it('writes one line per card, per version and per environment', () => {
    const said = cardSeed([ONE]);

    expect(said).toContain("('local', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said).toContain("('prod', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said.trimEnd().endsWith(';')).toBe(true);
  });

  /**
   * ⚠️ **TOUTES les versions** *(constat 6)*. Un seed qui ne poserait que la
   * courante écrirait le corps de la v2 **sous `v = 1`**, et une partie
   * rejouée épinglée sur la v1 lirait une autre carte, en silence.
   */
  it('writes every version of a card, each with its own body', () => {
    const said = cardSeed([
      { id: 'archer', v: 1, card: { id: 'archer', cost: { generic: 3 } } as unknown as Card },
      { id: 'archer', v: 2, card: { id: 'archer', cost: { generic: 4 } } as unknown as Card },
    ]);

    expect(said).toContain("('local', 'archer', 1, '{\"id\":\"archer\",\"cost\":{\"generic\":3}}'::jsonb)");
    expect(said).toContain("('local', 'archer', 2, '{\"id\":\"archer\",\"cost\":{\"generic\":4}}'::jsonb)");
    // Et l'en-tête compte les cartes, pas les lignes : une carte, deux versions.
    expect(said).toContain('1 cartes, 2 versions × 2 environnements');
  });

  /**
   * ⚠️ **Une apostrophe casserait le fichier.** Aucune carte n'en porte
   * aujourd'hui ; une traduction en portera — « l'Archer » —, et la faute ne
   * se verrait qu'au `db:reset` suivant.
   */
  it('doubles an apostrophe, the only way to write a string in SQL', () => {
    const said = cardSeed([{ id: "l'archer", v: 1, card: { id: "l'archer" } as unknown as Card }]);

    expect(said).toContain("'{\"id\":\"l''archer\"}'::jsonb");
  });

  /** Trié par identifiant puis par version : le diff d'une carte ajoutée est une ligne. */
  it('sorts the cards by their id and then by their version', () => {
    const said = cardSeed([
      { id: 'zzz', v: 1, card: { id: 'zzz' } as unknown as Card },
      { id: 'aaa', v: 2, card: { id: 'aaa' } as unknown as Card },
      { id: 'aaa', v: 1, card: { id: 'aaa' } as unknown as Card },
    ]);

    expect(said.indexOf("'aaa', 1")).toBeLessThan(said.indexOf("'aaa', 2"));
    expect(said.indexOf("'aaa', 2")).toBeLessThan(said.indexOf("'zzz'"));
  });

  it('says it is generated, from which branch, and that it is rewritten in place', () => {
    const said = cardSeed([ONE]);

    expect(said).toContain('CE FICHIER EST ENGENDRÉ');
    expect(said).toContain(MAIN);
    expect(said).toContain('RÉÉCRIT EN PLACE');
  });

  /**
   * **Le fichier commité dit ce que le dossier dit** — le critère de fin n° 2.
   *
   * ⚠️ **Il refuse qu'il y en ait DEUX** *(constat 1)*. La première version
   * prenait le premier fichier trouvé, donc le doublon qui cassait `db:reset`
   * passait au vert ici.
   */
  it('is the one file the repository ships, and matches it line for line', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const { join } = await import('node:path');
    const folder = join(import.meta.dirname, '..', 'supabase', 'migrations');
    const named = readdirSync(folder).filter((one) => one.endsWith('_seed_data_cards.sql'));

    expect(named, 'il en faut un, et un seul').toEqual([SEED_FILE]);

    const shipped = readFileSync(join(folder, SEED_FILE), 'utf8');
    expect(shipped).toBe(cardSeed(everyVersionOnDisk()));
  });
});

/**
 * **Plus rien ne lit `packages/cards/` à l'exécution** — critère de fin n° 2
 * de la story 4.4.
 *
 * ⚠️ **Lu sur le disque, pas écrit à la main.** Une liste tapée ici se
 * périmerait au premier fichier ajouté.
 *
 * Les deux qui ont le droit, et pourquoi : `check-cards` **juge le dossier**,
 * et `write-card-seed` **le recopie en base**. Ni l'un ni l'autre n'est joué
 * pendant une partie.
 *
 * ⚠️ **Les TROIS portes sont cherchées** — `cardsOnDisk()`,
 * `everyVersionOnDisk()` et `cardRoots()`, qui donne le chemin. N'en chercher
 * qu'une laisserait les autres passer, et c'est la forme de garde-fou
 * incomplet que la story 4.3.1 a vue tomber deux fois.
 *
 * ⚠️ **Et ce qu'il NE PEUT PAS voir**, parce qu'il faut le dire : un
 * `readFileSync` qui reconstruirait le chemin à la main, sans appeler aucune
 * des trois. Personne ne le fait ; le jour où quelqu'un le fera, ce test ne
 * le dira pas. Il tient **la porte**, pas toutes les fenêtres.
 *
 * *(Cette explication avait été annoncée au compte rendu de la passe 1 et
 * n'était pas dans le fichier : le script qui devait l'écrire avait échoué,
 * et je ne l'avais pas relu — relecture passe 2, mineur 19.)*
 */
describe('who still reads the cards from the disk', () => {
  const ALLOWED = ['scripts/check-cards.ts', 'scripts/write-card-seed.ts'];

  it('is those two commands, and nothing the game runs', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const { join, relative } = await import('node:path');
    const root = join(import.meta.dirname, '..');

    const filesIn = (folder: string): readonly string[] =>
      readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        const here = join(folder, entry.name);
        if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : filesIn(here);
        return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [here] : [];
      });

    const reading = ['apps', 'scripts', 'packages']
      .flatMap((folder) => filesIn(join(root, folder)))
      .filter((file) => /\b(cardsOnDisk|everyVersionOnDisk|cardRoots)\(/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(root, file))
      // Le fichier qui la DÉFINIT, et celui qui la nomme dans un commentaire.
      // Les deux fichiers du paquet qui **définissent** ces trois fonctions :
      // `card-store.ts` les écrit, `home.ts` donne le chemin.
      .filter((file) => !/^packages\/simulation\/src\/(card-store|home)\.ts$/.test(file));

    expect(reading.sort()).toEqual(ALLOWED);
  });
});
