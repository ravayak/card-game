/**
 * The entry point of `npm run match`: it reads its arguments, it prints, and it
 * sets the exit code. **Nothing else** — everything that thinks is in
 * `@card/simulation`, which is measured.
 *
 *     npm run match -- start-game "<position>" [opening camp]
 *     npm run match -- start-game-from checkmate-in-the-corner
 *     npm run match -- delete-position an-old-start
 *     npm run match -- <match> lower deck snare,bolt,archer
 *     npm run match -- <match> show board
 *     npm run match -- <match> show deck lower
 *     npm run match -- <match> lower where snare
 *     npm run match -- <match> lower consecrate:white
 *     npm run match -- <match> at 3 lower move:c2:c3
 *     npm run match -- <match> rename-game "the mate of the PRD"
 *     npm run match -- <match> save-position a-start-of-mine
 *     npm run match -- <match> demo-game "the mate of the PRD"
 *     npm run match -- <match> undemo-game
 *     npm run match -- <match> delete-game
 *
 * **L'environnement se tape, il ne se devine pas** (story 4.2) :
 *
 *     npm run match -- --scope local start-game "<position>"
 *     npm run match -- --scope local <match> lower consecrate:white
 *
 * ⚠️ **Where the files are is NOT a question for this file** (story 4.1.1).
 * The package answers it, and `CARD_SIMULATION` moves the whole simulation
 * elsewhere — which is how a test, or an agent, plays without writing into the
 * repository.
 */
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import pino from 'pino';
import { newMatchId } from '@card/match-log';
import {
  answer,
  appendAll,
  DEMO_GAME,
  RENAME_GAME,
  checkedToKeepAsDemo,
  checkedToRename,
  checkedToWrite,
  contextOnDisk,
  everyNameTaken,
  namedInLine,
  notKept,
  startNotKept,
  notesFor,
  overStore,
  shippedAsTyped,
  simulationOpened,
  storeChosen,
} from '@card/simulation';

/**
 * **Le journal technique, sur la SORTIE D'ERREUR** — story 4.2.
 *
 * ⚠️ **Le descripteur 2, et c'est toute la raison de cette ligne.** Cette
 * commande imprime déjà sa réponse sur la sortie standard, et une quinzaine de
 * tests la lisent mot pour mot. Un journal qui s'y mêlerait les casserait tous
 * — et, pire, il mêlerait du JSON technique à ce qu'un joueur lit.
 *
 * ⚠️ **Et pino est appelé ici, dans le même travail qui l'installe.** C'est la
 * condition que l'étude pose : Duelyst avait installé winston et ne l'a jamais
 * appelé, deux dépendances pour rien pendant quatre ans.
 */
const log = pino({ base: null }, pino.destination(2));

/**
 * **Les deux variables de la base, lues dans `.env.local`** — story 4.2.
 *
 * Sans ça il fallait les écrire à la main dans le terminal à chaque session,
 * et l'utilisateur l'a dit le 2026-12-01 : *« ben oui il faut créer un
 * .env.local j'ai pas envie de me taper ces 2 lignes »*.
 *
 * ⚠️ **Le fichier est facultatif, et ne pas l'avoir n'est pas une erreur** :
 * jouer en fichiers n'a besoin de rien. C'est `connectionIn` qui refuse, en
 * nommant ce qui manque, et seulement quand on demande la base.
 *
 * ⚠️ **Ce qui est déjà dans l'environnement gagne** : `process.loadEnvFile` ne
 * remplace pas une variable posée à la main, donc `SUPABASE_... = … npm run
 * match` reste possible pour parler à une autre base.
 *
 * Node sait le faire seul depuis la 20.12 — aucune dépendance, et le chemin
 * part du dépôt, pas du dossier où l'on tape.
 */
try {
  process.loadEnvFile(join(import.meta.dirname, '../.env.local'));
} catch {
  // Pas de fichier : voir ci-dessus.
}

/** La version du jeu à la naissance d'une partie — lue, jamais recopiée. */
const VERSION = (
  JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8')) as { version: string }
).version;

try {
  // **Les deux options d'abord** : elles disent où la partie est gardée, donc
  // rien ne peut être lu avant de les avoir lues.
  const chosen = storeChosen(process.argv.slice(2));
  const { words } = chosen;
  const { store, starts, held, cards } = await simulationOpened(chosen, process.env, VERSION);

  // **Where a new match's luck starts** (3.10, ADR-18). Made here, from a
  // cryptographic source: the engine imports nothing, not even `crypto`, so the
  // seed is handed in exactly as the clock is. It goes into the match, which is
  // what makes a replay draw the same squares.
  const seed = randomInt(0, 2 ** 32);

  // ⚠️ **L'identifiant d'une partie neuve est un `uuid`**, fabriqué de ce
  // côté-ci — en version 7, donc trié dans l'ordre des naissances, ce qui
  // garde les écritures groupées dans l'index.
  const now = newMatchId();

  // ⚠️ **La partie est chargée AVANT `answer()`**, parce que lire la base est
  // asynchrone et que `answer()` est synchrone — et doit le rester : c'est ce
  // qui garde la ligne de commande, la route web et tous leurs tests simples.
  //
  // **Les débuts de partie viennent de la base eux aussi** (4.3), chargés
  // d'avance pour la même raison.
  const named = namedInLine(words);
  const loaded = named === undefined ? undefined : await store.read(named);
  const context = {
    ...overStore(chosen, contextOnDisk(now, seed, cards), named, loaded),
    readPosition: held.read,
    positions: held.names,
    shippedPositions: held.shipped,
  };

  const done = answer(words, context);

  // **Rien n'écrit jamais une partie livrée avec le jeu** (4.1.7) — la porte
  // est passée AVANT la première écriture, et c'est le paquet qui la tient.
  checkedToWrite(words, done, shippedAsTyped(words, (await store.shipped()).map((one) => one.id)));

  // **Et on ne donne pas à une partie le nom d'une autre** (4.3.4). La liste
  // n'est demandée que pour `rename-game` : la charger à chaque ligne ferait
  // une requête de plus pour `show board`, qui n'en a que faire.
  // ⚠️ **Et les deux verbes qui posent un nom** *(4.3.3)* : `demo-game` en
  // pose un lui aussi, et deux démonstrations du même nom rendent leur liste
  // illisible — l'utilisateur l'a tranché le 2026-12-06. La liste n'est
  // demandée que pour ces deux lignes-là.
  const naming = words[1] === RENAME_GAME || words[1] === DEMO_GAME ? await everyNameTaken(store) : [];
  checkedToRename(words, done, naming);
  checkedToKeepAsDemo(words, done, naming);

  // **Everything that touches the disk is here**, never in `answer()`, which
  // only says what should be done there (4.1.3).
  //
  // ⚠️ **Une écriture qui échoue est DITE, puis relancée.** Le journal explique
  // laquelle et pourquoi ; le code de sortie dit quand même que ça a raté. Dire
  // seulement « warn » et sortir à 0 mentirait : ici, contrairement au serveur,
  // personne n'a encore sa réponse — un coup non écrit est un coup perdu, et la
  // commande suivante ne le verrait pas.
  // ⚠️ **Et ce qu'on nomme peut être un début de partie** *(4.3.1, relecture
  // passe 1, constat 7)*. Avant, ce mot ne regardait que la partie : une
  // écriture ratée sur un début — `delete-position` sur un début livré, que la
  // base refuse — ne laissait **aucune** ligne de journal.
  const whichMatch = done.match?.id ?? done.removed;
  const whichStart = done.wrote?.name ?? done.erased;
  try {
    if (done.match !== undefined) {
      await store.keep(done.match);
      // **Le témoin**, à côté de la source : ce que le moteur a répondu, coup
      // par coup, avec l'heure que cet hôte pose. Le moteur ne la connaît pas.
      if (done.lines !== undefined) await appendAll(store, done.match.id, done.lines, new Date().toISOString());
    }
    if (done.removed !== undefined) await store.forget(done.removed);
    if (done.wrote !== undefined) await starts.keep({ name: done.wrote.name, written: done.wrote.written });
    if (done.erased !== undefined) await starts.forget(done.erased);
  } catch (failed) {
    const said =
      whichMatch !== undefined
        ? notKept(whichMatch, failed)
        : whichStart === undefined
          ? undefined
          : startNotKept(whichStart, failed);
    if (said !== undefined) {
      const { level, ...facts } = said;
      log[level](facts);
    }
    throw failed;
  }

  // **Ce qui est décidé vit dans le paquet, mesuré ; imprimer vit ici.**
  //
  // ⚠️ **La gravité est retirée de l'objet avant de le passer à pino**, parce
  // que pino écrit la sienne : la garder donnait deux clés `level` dans la
  // même ligne de JSON, `30` puis `"info"`. Épinglé par le test « writes one
  // JSON line per fact on the error output ».
  for (const { level, ...facts } of notesFor(words, done)) log[level](facts);

  console.log(done.text);
  process.exit(0);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
