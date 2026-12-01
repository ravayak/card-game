import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import manifest from '../package.json';

const SRC = join(import.meta.dirname, '.');

/**
 * **Ce paquet tournera sur le serveur Colyseus tel quel** — c'est toute la
 * raison de le séparer. Donc il n'importe que le moteur, qui n'importe rien
 * lui-même, et rien d'autre : pas de `node:fs`, pas de client de base de
 * données, pas de DOM.
 *
 * Écrire le fichier est le travail de `packages/simulation` ; écrire la ligne
 * en base est celui de l'application. Ici on ne décrit que **ce qu'une partie
 * enregistrée contient**, et on le compare.
 *
 * ⚠️ **`crypto` et `Date` ne sont pas des dépendances** : ils sont dans la
 * plateforme, comme `Math`. C'est ce qui permet de fabriquer un identifiant au
 * terminal, dans le navigateur et sur le serveur sans rien installer.
 */
const ALLOWED = '@card/engine';

/** Ce qu'on ne doit trouver nulle part dans ce que le paquet livre. */
const BANNED = [
  ['node:', 'un module de Node'],
  ['supabase', 'un client de base de données'],
  ['pg', 'un pilote Postgres'],
  ['document', 'le DOM'],
  ['window', 'le DOM'],
  ['pino', 'le journal technique'],
] as const;

function productionFiles(folder: string): readonly string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const here = join(folder, entry.name);
    if (entry.isDirectory()) return productionFiles(here);
    if (!entry.name.endsWith('.ts') || entry.name.endsWith('.test.ts')) return [];
    return [here];
  });
}

describe('the match-log package', () => {
  it('declares the engine, and nothing else', () => {
    expect(Object.keys(manifest.dependencies)).toEqual([ALLOWED]);
  });

  it('has no dev dependency either', () => {
    expect('devDependencies' in manifest).toBe(false);
  });

  it('imports nothing but its own files and the engine', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const source = readFileSync(file, 'utf8');
      for (const found of source.matchAll(/(?:^|\n)\s*import\s[^'"]*['"]([^'"]+)['"]/g)) {
        const specifier = found[1] as string;
        if (!specifier.startsWith('.') && specifier !== ALLOWED) {
          offenders.push(`${file.slice(SRC.length + 1)} imports "${specifier}"`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('names neither Node, nor a database, nor the DOM in what it ships', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      // Les commentaires nomment `node:fs` et Supabase pour expliquer qu'on ne
      // s'en sert pas : on lit le code, pas ce qui l'explique.
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      for (const [word, what] of BANNED) {
        if (new RegExp(`\\b${word}`).test(code)) offenders.push(`${file.slice(SRC.length + 1)} names ${what} ("${word}")`);
      }
    }

    expect(offenders).toEqual([]);
  });

  it('reads no file and writes none', () => {
    const offenders: string[] = [];

    for (const file of productionFiles(SRC)) {
      const code = readFileSync(file, 'utf8');
      for (const word of ['readFileSync', 'writeFileSync', 'readdirSync', 'existsSync', 'fetch(']) {
        if (code.includes(word)) offenders.push(`${file.slice(SRC.length + 1)} uses ${word}`);
      }
    }

    expect(offenders).toEqual([]);
  });
});
