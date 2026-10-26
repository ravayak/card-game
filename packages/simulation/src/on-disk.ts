/**
 * **Le disque, lu et écrit une seule fois pour tout le monde.**
 *
 * `answer()` et `replayAnswer()` sont des fonctions pures : on leur donne un
 * `Context`, elles rendent du texte. **Ce fichier est le seul qui fabrique ce
 * contexte depuis le disque**, et c'est tout ce qu'il fait.
 *
 * ⚠️ **Pourquoi ici et non dans chaque appelant.** La story 4.1.1 disait que
 * le point d'entrée et la route web liraient le disque chacun de son côté.
 * Écrit comme ça, les mêmes vingt lignes existaient deux fois — et c'est
 * exactement la divergence que la décision de la story interdit : *« Pas de
 * sources discordantes et pas de risques de deltas entre 2 dossiers qui font
 * la même chose. »* Le contexte **reste injecté** : `answer(args, context)`
 * n'a pas changé d'un caractère, et un test lui donne toujours le sien.
 *
 * Ce que les appelants gardent : lire `process.argv` ou le corps d'une requête,
 * imprimer ou rendre une réponse, et le code de sortie.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import defaultRules from '@card/rules/default.json';
import generic from '@card/cards/generic.json';
import hunter from '@card/cards/hunter.json';
import mage from '@card/cards/mage.json';
import priest from '@card/cards/priest.json';
import druid from '@card/cards/druid.json';
import type { Card, Rules } from '@card/engine';
import { cardsInPlayAt, matchesAt, positionAt, positionsAt } from './home';
import {
  CURSOR,
  type Context,
  FULL_DATA,
  FULL_LOG,
  LOG,
  type Replaying,
  type SavedMatch,
  freeName,
  openCursor,
} from './saved-match';

/** Les réglages d'une partie de simulation : ceux du PRD, en données. */
export const RULES = defaultRules as Rules;

/** Toutes les cartes de `packages/cards/`, où chercher les identifiants de la liste. */
export const KITS = [...generic, ...hunter, ...mage, ...priest, ...druid] as readonly Card[];

/** Le nom qu'une partie neuve porte : la date, et un numéro si deux tombent ensemble. */
export const nameForNow = (): string =>
  freeName(new Date().toISOString().replace(/[:.]/g, '-'), (id) => existsSync(matchesAt(id)));

/**
 * **Le contexte que `answer()` attend**, rempli depuis le disque.
 *
 * La graine est **donnée**, jamais tirée ici : le moteur n'importe rien, pas
 * même `crypto` (ADR-18), et c'est celui qui commence la partie qui la fournit.
 */
export const contextOnDisk = (now: string, seed: number): Context => ({
  rules: RULES,
  kits: KITS,
  inPlay: JSON.parse(readFileSync(cardsInPlayAt(), 'utf8')),
  readPosition: (name: string) => readFileSync(positionAt(name), 'utf8'),
  read: (id: string) => readFileSync(matchesAt(id, LOG), 'utf8'),
  now,
  seed,
});

/** Le journal d'une partie, posé sur le disque. */
export function keepMatch(saved: SavedMatch): void {
  mkdirSync(matchesAt(saved.id), { recursive: true });
  writeFileSync(matchesAt(saved.id, LOG), `${JSON.stringify(saved, undefined, 2)}\n`);
}

/**
 * **Les parties sur le disque** : un dossier qui porte un journal, et aucun
 * autre. La plus récente en dernier, puisque leur nom est leur date.
 */
export function matchesOnDisk(): readonly string[] {
  const where = matchesAt();
  if (!existsSync(where)) return [];
  return readdirSync(where, { withFileTypes: true })
    .filter((one) => one.isDirectory())
    .map((one) => one.name)
    .filter((id) => existsSync(matchesAt(id, LOG)))
    .sort();
}

/** Un fichier d'une partie, ou rien s'il n'y en a pas. */
export const fileOfMatch = (id: string, name: string): string | undefined =>
  existsSync(matchesAt(id, name)) ? readFileSync(matchesAt(id, name), 'utf8') : undefined;

/** Le contexte que `replayAnswer()` attend, rempli depuis le disque. */
export const replayingOnDisk = (): Replaying => ({
  rules: RULES,
  cursor: openCursor(matchesOnDisk().map((id) => ({ id, text: fileOfMatch(id, CURSOR) }))),
  read: (id: string) => readFileSync(matchesAt(id, LOG), 'utf8'),
});

/** Les deux fichiers que `full` écrit. */
export function keepFullReplay(id: string, log: string, data: unknown): void {
  mkdirSync(matchesAt(id), { recursive: true });
  writeFileSync(matchesAt(id, FULL_LOG), log);
  writeFileSync(matchesAt(id, FULL_DATA), `${JSON.stringify(data, undefined, 2)}\n`);
}

/**
 * **Le curseur d'un rejeu, et lui seul.**
 *
 * Un rejeu à la fois : écrire un curseur retire les autres, pour que « quelle
 * partie est ouverte » ne soit jamais une question de quel dossier est le plus
 * récent.
 */
export function keepCursor(id: string, at: number): void {
  for (const other of matchesOnDisk()) if (other !== id) rmSync(matchesAt(other, CURSOR), { force: true });
  mkdirSync(matchesAt(id), { recursive: true });
  writeFileSync(matchesAt(id, CURSOR), `${JSON.stringify({ at })}\n`);
}

/** Les situations de départ commitées, par leur nom — ce que la page met dans son menu. */
export function positionsOnDisk(): readonly string[] {
  // ⚠️ **Aucun garde-fou sur l'existence du dossier**, contrairement à
  // `matchesOnDisk()`. `positions/` est **commité dans le paquet**, et
  // `positionsAt()` y retombe quand le détour n'en a pas : il est donc toujours
  // là. Un `if (!existsSync(…)) return []` serait une branche qu'aucun test ne
  // peut atteindre. Les parties, elles, n'existent pas avant la première.
  return readdirSync(positionsAt())
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.replace(/\.json$/, ''))
    .sort();
}
