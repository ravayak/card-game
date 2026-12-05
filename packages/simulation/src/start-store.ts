/**
 * **Où les débuts de partie sont gardés** — story 4.3.
 *
 * Un **début de partie** est le plateau avant le premier coup : les pièces
 * posées, les cartes données, et rien de joué. On n'y joue pas — on en
 * **commence** une partie, qui est une partie neuve.
 *
 * Même raisonnement que `MatchStore` et que `CardStore` avant lui : une
 * porte, et aucun appelant qui construise un chemin de fichier.
 *
 * ## ⚠️ Son nom est sa clé, pas un identifiant
 *
 * C'est ce nom qu'on tape après `start-game-from`, et c'est lui qu'une liste
 * montre. Il n'y a donc rien à traduire entre ce que le joueur lit et ce que
 * la base range.
 */
import type { Rows } from './match-store-db';
import { type PositionSeen, seenPosition } from './saved-match';
import type { Scope } from './store-chosen';

/** La table des débuts de partie. */
export const START_TABLE = 'match_start';

/** Un début de partie : la position, et ce qu'on sait d'elle. */
export type StartWritten = {
  readonly position: string;
  readonly opening?: string | undefined;
  readonly decks?: unknown;
  /**
   * ⚠️ **Facultative**, et un début livré en profite déjà :
   * `checkmate-in-the-corner` n'en porte pas. Absente, la partie qu'on
   * commence de là tire une graine neuve — on veut alors que chaque essai
   * diffère.
   */
  readonly seed?: number;
};

/**
 * Un début de partie, avec le nom sous lequel on le tape.
 *
 * ⚠️ **`shipped` dit que le jeu le livre** *(recette du 2026-12-03)*. Sans
 * lui, `delete-position armies-deployed` passait le verbe et n'était arrêté
 * qu'en base : le joueur lisait la phrase de Postgres au lieu d'une phrase qui
 * parle de son jeu. C'est la même règle que pour une partie livrée, et elle
 * manquait du côté des débuts.
 */
export type StartNamed = {
  readonly name: string;
  readonly written: StartWritten;
  readonly shipped?: boolean | undefined;
};

/**
 * Une ligne de `match_start`, depuis le fichier qui la porte.
 *
 * ⚠️ **Elle ne pose pas `shipped`**, donc la colonne prend son défaut, `false`.
 * C'est voulu : `startsInDatabase.keep()` écrit par là ce que `save-position` garde,
 * et ça n'est **pas** livré avec le jeu — seul le fichier de seed pose ce mot.
 */
export const rowOfStart = (start: StartNamed, scope: Scope): Record<string, unknown> => ({
  name: start.name,
  scope,
  position: start.written.position,
  opening: start.written.opening ?? null,
  decks: start.written.decks ?? null,
  seed: start.written.seed ?? null,
});

/**
 * La porte. **Trois questions**, et pas une de plus : les lire tous, en
 * garder un, en effacer un.
 *
 * ⚠️ **`all()` les rend tous**, et ce n'est pas de la paresse : il y en a une
 * poignée, la page les montre tous, et `answer()` a besoin des noms **et** de
 * leur contenu — qu'il faut de toute façon avoir chargés d'avance, puisqu'il
 * est synchrone et que lire la base ne l'est pas.
 */
export type StartStore = {
  all(): Promise<readonly StartNamed[]>;
  keep(start: StartNamed): Promise<void>;
  forget(name: string): Promise<void>;
};

/** Ce que la page montre : chaque début résumé, et un illisible ne la fait pas tomber. */
export const seenOf = (all: readonly StartNamed[]): readonly PositionSeen[] =>
  all.map((one) => seenPosition(one.name, JSON.stringify(one.written)));

/**
 * **Les débuts chargés d'avance, prêts pour `answer()`** — qui est synchrone
 * et doit le rester.
 */
export type StartsInHand = {
  /** Leurs noms, pour que `save-position` refuse celui qui est pris. */
  readonly names: readonly string[];
  /**
   * **Ceux que le jeu livre**, pour que `delete-position` les refuse lui-même
   * *(recette du 2026-12-03)*.
   */
  readonly shipped: readonly string[];
  /** Le texte d'un début, ou une erreur s'il n'y en a pas. */
  readonly read: (name: string) => string;
};

/** Les mêmes, sous la forme que `Context` attend. */
export function inHandOf(all: readonly StartNamed[]): StartsInHand {
  const held = new Map(all.map((one) => [one.name, JSON.stringify(one.written)]));
  return {
    names: [...held.keys()],
    shipped: all.filter((one) => one.shipped === true).map((one) => one.name),
    read: (name: string) => {
      const text = held.get(name);
      if (text === undefined) throw new Error(`there is no start of a match called ${name}`);
      return text;
    },
  };
}

/** Ce qu'une ligne de la base dit d'un début de partie. */
export const startWritten = (row: Readonly<Record<string, unknown>>): StartWritten => ({
  position: row.position as string,
  ...(row.opening === null || row.opening === undefined ? {} : { opening: row.opening as string }),
  ...(row.decks === null || row.decks === undefined ? {} : { decks: row.decks }),
  ...(row.seed === null || row.seed === undefined ? {} : { seed: Number(row.seed) }),
});

/** La porte, tenue par la base. */
export function startsInDatabase(rows: Rows, scope: Scope): StartStore {
  return {
    async all() {
      const found = await rows.select(START_TABLE, { scope }, { by: 'name', ascending: true });
      return found.map((row) => ({
        name: row.name as string,
        written: startWritten(row),
        shipped: row.shipped === true,
      }));
    },
    async keep(start) {
      // **Écrit par-dessus** : un nom déjà pris est refusé plus haut, par le
      // verbe, qui lit la liste des noms.
      await rows.remove(START_TABLE, { name: start.name, scope });
      await rows.insert(START_TABLE, [rowOfStart(start, scope)]);
    },
    async forget(name) {
      await rows.remove(START_TABLE, { name, scope });
    },
  };
}

/**
 * **La porte, tenue en mémoire** — sans base.
 *
 * Elle répond exactement ce que la base répond, et c'est ce qui la rend
 * utile : un test de l'écran n'a pas à poser des lignes en base pour montrer
 * trois débuts de partie.
 */
export function startsHeld(given: readonly StartNamed[] = []): StartStore {
  const kept = new Map(given.map((one) => [one.name, one]));
  return {
    async all() {
      return [...kept.keys()].sort().map((name) => kept.get(name) as StartNamed);
    },
    async keep(start) {
      kept.set(start.name, start);
    },
    async forget(name) {
      kept.delete(name);
    },
  };
}

