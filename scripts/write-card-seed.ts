/**
 * **Écrit la migration de seed des cartes** — story 4.4.
 *
 *     npm run write-card-seed
 *     npm run write-card-seed -- <dossier>   # pour écrire ailleurs
 *
 * Elle lit `packages/cards/`, la **source** *(tranché le 2026-12-06 : « le
 * dépôt reste la source »)*, et écrit le SQL qui pose ces cartes dans les deux
 * environnements. Le fichier est ensuite **relu et commité** comme n'importe
 * quel code : c'est lui qui part en production, pas le dossier.
 *
 * ⚠️ **Pourquoi un script et pas une migration tapée à la main.** Le fichier
 * porte **toutes les versions** de chaque carte, une ligne par version et par
 * environnement — **84** aujourd'hui, pour 42 versions et deux environnements.
 * À la main, c'est une faute de frappe qui ne se verrait qu'à la lecture, dans
 * le moteur.
 *
 * *(Cette phrase a dit « 39 cartes × 2 = 76 lignes » : faux deux fois — ce ne
 * sont pas les cartes qu'on compte mais leurs **versions**, et 39 × 2 ne fait
 * pas 76. La même faute vivait dans `Docs/commandes/README.md`.)*
 *
 * ⚠️ **Elle RÉÉCRIT le même fichier**, sous le nom fixe `SEED_FILE`. Un nom
 * horodaté en fabriquait un de plus à chaque exécution, et `db:reset` cassait
 * sur le second — relecture passe 1, constats 1 et 2.
 *
 * ⚠️ **Pourquoi pas `supabase/seeds/`.** `[db.seed]` n'est joué qu'au
 * `db reset` **local** : une migration part dans tous les environnements, et
 * les cartes sont le jeu — sans elles, un environnement distant n'a rien à
 * jouer. Même raisonnement que le seed des parties *(4.3.1)*.
 *
 * ⚠️ **Et seulement depuis `main`** — demandé par l'utilisateur le 2026-12-06 :
 * *« uniquement à partir de la branche main »*. Un seed engendré depuis une
 * branche de travail figerait en base des cartes qui ne sont pas encore celles
 * du dépôt.
 *
 * **Ce fichier ne porte aucune logique** : il lit `process.argv`, appelle
 * `cardSeed()` et écrit. Ce qui calcule est dans `scripts/card-seed.ts`, qui
 * est mesuré.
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

// **Où écrire** : le dossier des migrations, ou celui qu'on donne.
//
// ⚠️ **L'argument existe pour que le TEST n'écrive pas dans le dépôt**
// *(relecture passe 2, majeur 16)*. Sans lui, le test de cette commande
// réécrivait `supabase/migrations/` pour de vrai en se faisant passer pour
// `main` : `npm test` pouvait donc changer une migration commitée, et la
// porte de branche que l'utilisateur a demandée était contournée.
const folder = process.argv[2] ?? join(import.meta.dirname, '..', 'supabase', 'migrations');
const file = join(folder, SEED_FILE);
writeFileSync(file, cardSeed(everyVersionOnDisk()));
console.log(`wrote ${file}`);
process.exit(0);
