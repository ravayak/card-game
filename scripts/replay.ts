/**
 * The entry point of `npm run replay`: it reads its arguments, it prints, and
 * it sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run replay -- --from 2026-10-04T12-01-16-806Z
 *     npm run replay -- next
 *     npm run replay -- back
 *     npm run replay -- end
 *     npm run replay -- show board
 *     npm run replay -- show deck lower
 *     npm run replay -- full 2026-10-04T12-01-16-806Z
 *
 * **Et une partie que la base porte** (story 4.2) :
 *
 *     npm run replay -- --store db --scope local --from 01a22806-e06e-7ccb-b84a-e83665923523
 *     npm run replay -- --store db --scope local next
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
  DATABASE,
  FROM,
  FULL,
  cardsOfMatch,
  checkedLog,
  driftIn,
  keepCursor,
  keepFullReplay,
  replayAnswer,
  replayingOnDisk,
  replaysOnDisk,
  theCards,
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
  const disk = replayingOnDisk();

  // **La partie que la ligne revoit** : celle que `--from` ou `full` nomme,
  // sinon celle où le signet en est. Chargée **avant** `replayAnswer()`, qui
  // est synchrone et doit le rester.
  const named = words[0] === FROM || words[0] === FULL ? words[1] : disk.cursor?.id;
  const store = storeOpened(chosen, process.env, VERSION);
  const shipped = replaysOnDisk();
  const inBase = chosen.store === DATABASE && named !== undefined && !shipped.includes(named);
  const loaded = inBase ? await store.read(named as string) : undefined;
  const replaying = overStore(chosen, disk, inBase ? named : undefined, loaded, shipped);

  const done = replayAnswer(words, replaying);

  if (done.wrote !== undefined) keepFullReplay(done.wrote.id, done.wrote.log, done.wrote.data);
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
    for (const said of driftIn(saved, cardsOfMatch(saved, theCards()), await store.moves(named))) {
      console.error(said);
    }
  }
  
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
