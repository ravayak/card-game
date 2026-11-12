import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import manifest from '../package.json';

const SRC = join(import.meta.dirname, '.');

/**
 * **Ce paquet tourne partout** — au terminal, dans le navigateur, et demain sur
 * le serveur Colyseus. Donc il n'importe que le moteur, qui n'importe rien
 * lui-même, et rien d'autre : pas de `node:fs`, pas de DOM, aucune
 * bibliothèque d'internationalisation.
 *
 * ⚠️ **`Intl` n'est pas une dépendance** : `Intl.PluralRules` et
 * `Intl.ListFormat` sont dans la plateforme, comme `Math`. C'est précisément ce
 * qui permet d'écrire le sous-ensemble d'ICU dont ces cartes ont besoin sans
 * rien installer.
 */
const ALLOWED = '@card/engine';

describe('the card-text package', () => {
  it('declares the engine, and nothing else', () => {
    expect(Object.keys(manifest.dependencies)).toEqual([ALLOWED]);
  });

  it('imports nothing but its own files and the engine', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = match[1] as string;
        if (!specifier.startsWith('.') && specifier !== ALLOWED) {
          offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('names neither the DOM nor Node anywhere in what it ships', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      // Les commentaires en parlent — ce fichier-ci le fait aussi. On lit donc
      // le code, commentaires retirés.
      const source = readFileSync(file, 'utf8').replaceAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
      for (const forbidden of ['document', 'window', 'process', 'require(']) {
        if (source.includes(forbidden)) offenders.push(`${file.slice(SRC.length + 1)} names "${forbidden}"`);
      }
    }

    expect(offenders).toEqual([]);
  });
});

/** Tout ce que le paquet livre : ses `.ts`, les tests retirés. */
function productionFiles(folder: string): readonly string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return productionFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : [];
  });
}
