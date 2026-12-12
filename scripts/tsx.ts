import { join } from 'node:path';

/**
 * **The repository's own `tsx`, by its absolute path.**
 *
 * ⚠️ **Why not `npx tsx`.** The tests that launch a command for real spawn it
 * with a `cwd` of their own — a temporary folder, so that nothing they write
 * lands in the repository. `npx` looks for `tsx` starting from that folder,
 * finds no `node_modules` there, and tries to **download** it. On 2026-12-12 it
 * no longer could: 29 tests turned red at once, every one of them a command
 * test, all with the same line — *« npm warn exec The following package was not
 * found and will be installed: tsx@4.23.16 »* — while `tsx@4.23.13` sat
 * installed at the root of the repository all along.
 *
 * Spawning this path instead depends on nothing but the `npm install` the
 * repository already needs: no `npx` resolution, no network, and no download on
 * a first run.
 */
export const TSX = join(import.meta.dirname, '..', 'node_modules', '.bin', 'tsx');
