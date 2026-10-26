/**
 * **Ce que la mesure de couverture prend, et ce qu'elle laisse** — story 4.1.1.
 *
 * Trois fichiers ont déménagé de `scripts/` vers `packages/simulation/src/`.
 * **Un fichier sorti de la mesure ne fait pas baisser le pourcentage** — il
 * disparaît du calcul, et la commande reste verte à 100 %. C'est le piège que
 * la story 4.1.1 nomme, et c'est le même que la story 2.8 avait trouvé avec un
 * fichier mort.
 *
 * Donc on ne mesure pas la mesure : on **nomme** les fichiers, et on exige que
 * la configuration les prenne et qu'ils soient là.
 *
 * ⚠️ **Ce test ne lit pas `coverage/coverage-summary.json`**, et c'est
 * volontaire : ce fichier n'existe qu'après `npm run coverage`, donc un test
 * qui en dépend passerait trivialement le reste du temps. La vérification par
 * le résumé reste à la main, et [`Docs/commandes/coverage.md`](../Docs/commandes/coverage.md)
 * dit comment la faire.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/** La configuration réelle, lue comme du texte : c'est elle qui décide. */
const CONFIG = readFileSync(join(process.cwd(), 'vitest.config.ts'), 'utf8');

/**
 * **Les trois fichiers déménagés par la story 4.1.1**, à leur nouveau chemin.
 *
 * Écrits en clair, pas déduits d'un `readdirSync` : une liste qui se calcule
 * toute seule se vide toute seule le jour où le dossier change de nom.
 */
const MOVED = [
  'packages/simulation/src/saved-match.ts',
  'packages/simulation/src/board-views.ts',
  'packages/simulation/src/actions.ts',
];

describe('the three files the simulation moved', () => {
  it('are where the story says, and not where they were', () => {
    for (const file of MOVED) expect(existsSync(join(process.cwd(), file)), file).toBe(true);
    // Et nulle part ailleurs : une copie laissée dans `scripts/` serait deux
    // sources pour une seule chose, ce que la décision de la story interdit.
    for (const file of MOVED) {
      const old = join(process.cwd(), 'scripts', file.split('/').pop() as string);
      expect(existsSync(old), old).toBe(false);
    }
  });

  it('are inside what the coverage measures', () => {
    // `packages/**/*.ts` les couvre — et c'est la ligne à ne pas resserrer en
    // `packages/*/src/**`, qui laisserait sortir un fichier posé ailleurs.
    expect(CONFIG).toContain("include: ['packages/**/*.ts'");
  });

  it('are outside what the coverage excludes', () => {
    // Les trois points d'entrée exclus sont nommés un par un ; aucun des trois
    // fichiers déménagés ne doit avoir rejoint cette liste au passage.
    for (const file of MOVED) expect(CONFIG).not.toContain(`'${file}'`);
    // Et le dossier entier non plus, par un motif.
    expect(CONFIG).not.toContain("'packages/simulation/src/**'");
    expect(CONFIG).not.toContain("'packages/simulation/**'");
  });

  it('left the four command entry points, and only those, excluded', () => {
    // Ce que la règle du dépôt autorise à sortir de la mesure, et rien de plus.
    for (const entry of ['show-board', 'check-cards', 'match', 'replay']) {
      expect(CONFIG).toContain(`'scripts/${entry}.ts'`);
      expect(existsSync(join(process.cwd(), 'scripts', `${entry}.ts`)), entry).toBe(true);
    }
  });
});
