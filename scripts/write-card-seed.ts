/**
 * **Writes the cards' seed migration** — story 4.4.
 *
 *     npm run write-card-seed
 *     npm run write-card-seed -- <folder>    # to write elsewhere
 *
 * It reads `packages/cards/`, the **source** *(settled on 2026-12-06: « le
 * dépôt reste la source »)*, and writes the SQL that lays those cards down in
 * both environments. The file is then **read again and committed** like any
 * other code: it is the one that goes to production, not the folder.
 *
 * ⚠️ **Why a script and not a migration typed by hand.** The file carries
 * **every version** of each card, one row per version and per environment —
 * **86** today, for 43 versions and two environments. By hand, that is a typo
 * that would only show up on reading, inside the engine.
 *
 * *(This sentence used to say « 39 cartes × 2 = 76 lignes »: wrong twice — it
 * is not the cards that are counted but their **versions**, and 39 × 2 is not
 * 76. The same mistake lived in `Docs/commandes/README.md`.)*
 *
 * ⚠️ **It REWRITES the same file**, under the fixed name `SEED_FILE`. A
 * timestamped name made one more of them at every run, and `db:reset` broke on
 * the second — review pass 1, findings 1 and 2.
 *
 * ⚠️ **Why not `supabase/seeds/`.** `[db.seed]` is only played at the **local**
 * `db reset`: a migration goes to every environment, and the cards are the
 * game — without them, a remote environment has nothing to play. Same
 * reasoning as the matches' seed *(4.3.1)*.
 *
 * ⚠️ **And only from `main`** — asked for by the user on 2026-12-06: *«
 * uniquement à partir de la branche main »*. A seed generated from a working
 * branch would freeze into the database cards that are not yet the
 * repository's.
 *
 * **This file holds no logic**: it reads `process.argv`, calls `cardSeed()`
 * and writes. What computes is in `scripts/card-seed.ts`, which is measured.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { everyVersionOnDisk } from '@card/simulation';
import { MAIN, SEED_FILE, cardSeed } from './card-seed';

const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
if (branch !== MAIN) {
  console.error(`the card seed is written from ${MAIN}, not from ${branch}`);
  process.exit(1);
}

// **Where to write**: the migrations folder, or the one that is handed in.
//
// ⚠️ **The argument exists so that the TEST does not write into the
// repository** *(review pass 2, major 16)*. Without it, this command's test
// rewrote `supabase/migrations/` for real while passing itself off as `main`:
// `npm test` could therefore change a committed migration, and the branch gate
// the user asked for was bypassed.
const folder = process.argv[2] ?? join(import.meta.dirname, '..', 'supabase', 'migrations');
const file = join(folder, SEED_FILE);
writeFileSync(file, cardSeed(everyVersionOnDisk()));
console.log(`wrote ${file}`);
process.exit(0);
