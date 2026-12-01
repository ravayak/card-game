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

import { createClient } from '@supabase/supabase-js';
import {
  DATABASE,
  FROM,
  FULL,
  type Chosen,
  type MatchStore,
  type SupabaseLike,
  cardsOfMatch,
  checkedLog,
  connectionIn,
  driftIn,
  keepCursor,
  keepFullReplay,
  matchesInDatabase,
  matchesInFiles,
  replayAnswer,
  replayingOnDisk,
  theCards,
  rowsInSupabase,
  storeChosen,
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

const storeFor = (chosen: Chosen): MatchStore => {
  if (chosen.store !== DATABASE) return matchesInFiles();
  const { url, key } = connectionIn(process.env);
  const client = createClient(url, key) as unknown as SupabaseLike;
  return matchesInDatabase(rowsInSupabase(client), chosen.scope as 'local' | 'prod', VERSION);
};

try {
  const chosen = storeChosen(process.argv.slice(2));
  const { words } = chosen;
  const disk = replayingOnDisk();

  // **La partie que la ligne revoit** : celle que `--from` ou `full` nomme,
  // sinon celle où le signet en est. Chargée **avant** `replayAnswer()`, qui
  // est synchrone et doit le rester.
  const named = words[0] === FROM || words[0] === FULL ? words[1] : disk.cursor?.id;
  const store = storeFor(chosen);
  const loaded = chosen.store === DATABASE && named !== undefined ? await store.read(named) : undefined;

  const replaying =
    chosen.store === DATABASE
      ? {
          ...disk,
          read: (id: string) => {
            if (loaded === undefined || id !== named) throw new Error(`no match is called ${id} in ${chosen.scope}`);
            return JSON.stringify(loaded);
          },
        }
      : disk;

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
