/**
 * **La commande `npm run write-card-seed`, lancée POUR DE VRAI.**
 *
 * C'est la condition à laquelle un point d'entrée échappe à la mesure de
 * couverture *(`.claude/rules/build-test-dev-commands.md`)* : lire
 * `process.argv`, imprimer, rendre un code de sortie — et être lancé par un
 * test, en sous-processus.
 *
 * ⚠️ **Les DEUX chemins sont joués** *(relecture passe 1, constat 7)* : le
 * refus de branche, et **l'écriture**. La première version ne jouait que le
 * refus, donc le chemin qui écrit n'était ni mesuré ni éprouvé — et c'est par
 * là que le doublon de migration du constat 1 est passé.
 *
 * ⚠️ **Et l'écriture se fait AILLEURS QUE DANS LE DÉPÔT** *(passe 2, majeur
 * 16)*. Elle écrivait dans `supabase/migrations/` pour de vrai, en se faisant
 * passer pour `main` : `npm test` pouvait donc réécrire une migration
 * commitée, et contourner la porte de branche que l'utilisateur a demandée.
 * La commande prend maintenant **où écrire** en argument, et le test lui donne
 * un dossier temporaire — puis compare au fichier que le dépôt livre, ce qui
 * est la même garantie sans le danger.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEED_FILE } from './card-seed';

const ROOT = join(import.meta.dirname, '..');

/**
 * **Un `git` d'essai qui répond ce qu'on veut**, posé devant le vrai dans le
 * `PATH`. C'est la seule façon de jouer « on n'est pas sur `main` » sans
 * changer la branche du dépôt sous les pieds de qui travaille.
 */
const gitSaying = (branch: string): string => {
  const folder = mkdtempSync(join(tmpdir(), 'card-git-'));
  writeFileSync(join(folder, 'git'), `#!/bin/sh\necho ${branch}\n`);
  chmodSync(join(folder, 'git'), 0o755);
  return folder;
};

const SEED = join(ROOT, 'supabase', 'migrations', SEED_FILE);

describe('npm run write-card-seed', () => {
  it('writes the seed, under the one name, and exactly what the repository ships', () => {
    // ⚠️ **DANS UN DOSSIER TEMPORAIRE** *(relecture passe 2, majeur 16)*. Il
    // écrivait dans `supabase/migrations/` pour de vrai : `npm test` pouvait
    // donc réécrire une migration commitée en se faisant passer pour `main`,
    // et la porte de branche que l'utilisateur a demandée était contournée.
    const elsewhere = mkdtempSync(join(tmpdir(), 'card-seed-'));
    const shipped = readFileSync(SEED, 'utf8');

    const ran = spawnSync('npx', ['tsx', join(ROOT, 'scripts/write-card-seed.ts'), elsewhere], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, PATH: `${gitSaying('main')}:${process.env.PATH ?? ''}` },
    });

    expect(ran.status, ran.stderr).toBe(0);
    expect(ran.stdout).toContain(SEED_FILE);
    // **Sous le nom fixe**, et au caractère près ce que le dépôt livre : une
    // carte corrigée sans que le seed soit réécrit fait rougir ce test.
    expect(readdirSync(elsewhere)).toEqual([SEED_FILE]);
    expect(readFileSync(join(elsewhere, SEED_FILE), 'utf8')).toBe(shipped);
    // Et la migration du dépôt n'a pas bougé d'un octet.
    expect(readFileSync(SEED, 'utf8')).toBe(shipped);
  });

  it('refuses to write from any branch but main, and says which one it was on', () => {
    const ran = spawnSync('npx', ['tsx', join(ROOT, 'scripts/write-card-seed.ts')], {
      encoding: 'utf8',
      cwd: ROOT,
      env: { ...process.env, PATH: `${gitSaying('a-branch-of-mine')}:${process.env.PATH ?? ''}` },
    });

    expect(ran.status).toBe(1);
    expect(ran.stderr).toContain('the card seed is written from main, not from a-branch-of-mine');
    // Et il n'a rien imprimé sur la sortie normale : rien n'a été écrit.
    expect(ran.stdout).toBe('');
  });
});
