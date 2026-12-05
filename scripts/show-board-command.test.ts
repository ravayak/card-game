/**
 * **`npm run show-board`, lancé pour de vrai** — le point d'entrée, et lui seul.
 *
 * Ce que la commande dessine est éprouvé dans `packages/simulation`, sur des
 * fonctions. Ici on prouve l'autre moitié : la lecture de `process.argv`, ce
 * qui part sur la sortie standard, ce qui part sur la sortie d'erreur, et le
 * code de sortie. *(Sorti de `board-views.test.ts` par la story 4.1.1, quand
 * ce que la commande calcule a déménagé dans le paquet.)*
 *
 * ⚠️ **Il ne touche à aucun fichier et ne lit pas la base.** `show-board` ne
 * lit ni début de partie ni partie gardée : la position lui est donnée sur la
 * ligne de commande. Donc rien à détourner par `CARD_SIMULATION`.
 */
import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

describe('the command itself', () => {
  const run = (...args: string[]) =>
    spawnSync('npx', ['tsx', 'scripts/show-board.ts', ...args], { encoding: 'utf8' });

  it('draws on standard output and exits 0', () => {
    const { status, stdout, stderr } = run('occupied', 'h5:hero@upper');
    expect(status).toBe(0);
    expect(stdout).toContain('a  b  c  d');
    expect(stderr).toBe('');
  });

  it('draws the default view when asked for nothing', () => {
    const { status, stdout } = run();
    expect(status).toBe(0);
    expect(stdout).toContain('63');
  });

  it('prints the message on standard error and exits 1', () => {
    const { status, stdout, stderr } = run('movement', 'red', 'h5:hero@upper');
    expect(status).toBe(1);
    expect(stderr.trim()).toBe('not a side: red (expected lower or upper)');
    expect(stdout).toBe('');
  });

  it('exits 1 on an unknown view too', () => {
    const { status, stderr } = run('zzz');
    expect(status).toBe(1);
    expect(stderr).toContain('unknown view: zzz');
  });
}, 30_000);
