/**
 * The entry point of `npm run replay`: it reads its arguments, it prints, and
 * it sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run replay -- --scope local --from 01a22806-e06e-7ccb-b84a-e83665923523
 *     npm run replay -- --scope local next
 *     npm run replay -- --scope local back
 *     npm run replay -- --scope local end
 *     npm run replay -- --scope local show board
 *     npm run replay -- --scope local show deck lower
 *     npm run replay -- --scope local full 01a22806-e06e-7ccb-b84a-e83665923523
 *
 * **`--scope` est obligatoire** *(story 4.3)* : la même base porte les deux
 * environnements, donc une valeur devinée ferait lire `local` à qui voulait
 * `prod`.
 *
 * ⚠️ **Le signet du rejeu reste sur le disque**, même pour une partie que la
 * base porte. Où l'on en est de sa lecture est une affaire de cette machine :
 * deux personnes qui revoient la même partie ne se suivent pas à la trace.
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1) —
 * see `scripts/match.ts`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  FROM,
  cardsOfMatch,
  checkedLog,
  driftIn,
  keepCursor,
  replayAnswer,
  replayingOnDisk,
  cardsOpened,
  storeChosen,
  overStore,
  storeOpened,
} from '@card/simulation';

/** Les deux variables de la base — voir `scripts/match.ts`. */
try {
  process.loadEnvFile(join(import.meta.dirname, '../.env.local'));
} catch {
  // Pas de fichier : voir ci-dessus.
}

/** La version du jeu — voir `scripts/match.ts`. Un rejeu n'en écrit aucune. */
const VERSION = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8')) as { version: string }
).version;

try {
  const chosen = storeChosen(process.argv.slice(2));
  const { words } = chosen;
  // **Les cartes viennent de la base** *(4.4)* — plus rien ne lit
  // `packages/cards/` à l'exécution. Chargées avant, comme la partie : une
  // lecture en base est asynchrone, et `replayAnswer()` est synchrone.
  const cards = await cardsOpened(chosen, process.env);
  const disk = replayingOnDisk(cards);

  // **La partie que la ligne revoit** : celle que `--from` nomme, sinon celle
  // où le signet en est. Chargée **avant** `replayAnswer()`, qui est synchrone
  // et doit le rester.
  const named = words[0] === FROM ? words[1] : disk.cursor?.id;
  const store = storeOpened(chosen, process.env, VERSION);
  const loaded = named === undefined ? undefined : await store.read(named);
  const replaying = overStore(chosen, disk, named, loaded);

  const done = replayAnswer(words, replaying);

  if (done.cursor !== undefined) keepCursor(done.cursor.id, done.cursor.at);
  console.log(done.text);

  // **LE REJEU REDONNE-T-IL CE QUI S'EST PASSÉ ?** (4.2) — la question pour
  // laquelle le témoin existe, et le critère de fin n° 3 de la story.
  //
  // ⚠️ **Après la réponse, et seulement sur `--from`.** C'est le moment où l'on
  // ouvre une partie : le poser sur `next` le redirait à chaque coup. Et le
  // silence est la bonne réponse — on ne fait lever les yeux que sur un
  // désaccord.
  if (words[0] === FROM && named !== undefined) {
    const saved = loaded ?? checkedLog(named, JSON.parse(replaying.read(named)));
    for (const said of driftIn(saved, cardsOfMatch(saved, cards), await store.moves(named))) {
      console.error(said);
    }
  }
  
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
