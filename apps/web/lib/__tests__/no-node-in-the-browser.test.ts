/**
 * **Aucun composant du navigateur n'importe une VALEUR du paquet** — posé le
 * 2026-12-01, après une panne qui a cassé la page en entier.
 *
 * ## Ce qui s'est passé
 *
 * `screen.tsx` porte `'use client'` : il tourne dans le navigateur. En y
 * écrivant `import { DATABASE } from '@card/simulation'`, on entraîne **tout
 * le paquet** dans ce qui part au navigateur — or son index réexporte
 * `on-disk.ts`, qui importe `node:fs`. Turbopack casse net :
 *
 * > *« the chunking context does not support external modules (request:
 * > node:fs) »*
 *
 * La page rendait **500**, et rien dans la suite de tests ne l'a vu : les
 * tests des composants tournent sous `happy-dom`, où `node:fs` se résout
 * normalement. **Seul un vrai `next dev` le montrait.**
 *
 * ## La règle, et pourquoi un type ne compte pas
 *
 * `import type { … }` disparaît à la compilation : il ne reste rien dans ce
 * qui part au navigateur. Une **valeur**, elle, oblige à embarquer le module.
 * Donc les types viennent du paquet, et les valeurs arrivent **en props**,
 * posées par la page, qui tourne sur le serveur — comme `startFrom`,
 * `deletePosition` et `scopes` le font depuis la story 4.1.3.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/** Les composants qui tournent dans le navigateur, trouvés par leur première ligne. */
function inTheBrowser(): readonly { name: string; source: string }[] {
  const root = join(import.meta.dirname, '../../components');
  const found: { name: string; source: string }[] = [];

  const walk = (where: string): void => {
    for (const entry of readdirSync(where, { withFileTypes: true })) {
      const path = join(where, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== '__tests__') walk(path);
        continue;
      }
      if (!entry.name.endsWith('.tsx')) continue;
      const source = readFileSync(path, 'utf8');
      if (source.startsWith("'use client'")) found.push({ name: entry.name, source });
    }
  };

  walk(root);
  return found;
}

/** Ce que le fichier importe du paquet, sans les commentaires qui en parlent. */
const importsOfThePackage = (source: string): readonly string[] =>
  [...source.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/import\s+([^;]*?)\s+from\s+'@card\/simulation';/g)].map(
    // ⚠️ **`[^;]`, pour qu'un import ne déborde pas sur le précédent** : un
    // `[\s\S]*?` remontait jusqu'au début du fichier et rendait `import
    // { useEffect } from 'react'` comme un import du paquet.
    (one) => one[1] as string,
  );

describe('what a component of the browser is allowed to import', () => {
  it('finds the components of the browser at all — otherwise this test guards nothing', () => {
    // ⚠️ **Le cas témoin du test lui-même** : s'il ne trouve aucun fichier, il
    // passe en ne vérifiant rien.
    expect(inTheBrowser().map((one) => one.name)).toContain('screen.tsx');
  });

  it('never takes a VALUE from @card/simulation, because that drags node:fs along', () => {
    const wrong = inTheBrowser().flatMap(({ name, source }) =>
      importsOfThePackage(source)
        // `import type { … }` et `import { type A, type B }` sont effacés à la
        // compilation : il n'en reste rien dans le navigateur.
        .filter((what) => !what.startsWith('type ') && what.split(',').some((one) => !one.includes('type ')))
        .map((what) => `${name} — import ${what}`),
    );

    expect(wrong, 'une valeur du paquet entraîne node:fs dans le navigateur ; passez-la en prop').toEqual([]);
  });
});
