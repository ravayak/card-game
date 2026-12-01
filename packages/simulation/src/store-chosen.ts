/**
 * **Quel support, et quel environnement** — les deux options que toute commande
 * qui touche la base reçoit, story 4.2.
 *
 * ```bash
 * npm run match -- --store db --scope local start "…"
 * npm run replay -- --store db --scope local --from <uuid>
 * ```
 *
 * ## ⚠️ L'environnement se tape, il ne se devine pas
 *
 * *Demandé par l'utilisateur le 2026-11-29 : « il faudra préciser le scope dans
 * la commande et documenter la commande dans `Docs/commandes/` ».*
 *
 * **Aucune valeur par défaut**, et c'est la seule décision qui compte ici : la
 * même base porte les deux environnements, donc une valeur devinée ferait lire
 * `local` à qui voulait `prod` — ou, dans l'autre sens, **écrire dans les
 * vraies parties**. La commande refuse et dit les deux valeurs possibles.
 *
 * ## Le support, lui, a un défaut : les fichiers
 *
 * Jouer un coup ne doit pas demander Docker. C'est ce qui garde le dépôt
 * jouable par n'importe qui — un agent compris — et ce qui laisse toute la
 * suite de tests tourner sans rien installer.
 *
 * Et **donner un environnement sans la base est une erreur**, pas une option
 * qu'on ignore : celui qui l'a tapé croit lire la base.
 */

/** Les deux supports qu'on peut taper. */
export const FILES = 'file';
export const DATABASE = 'db';
export const STORES = [FILES, DATABASE] as const;
export type StoreChoice = (typeof STORES)[number];

/** Les deux environnements. En ajouter un est une ligne de migration. */
export const LOCAL = 'local';
export const PROD = 'prod';
export const SCOPES = [LOCAL, PROD] as const;
export type Scope = (typeof SCOPES)[number];

export const STORE_OPTION = '--store';
export const SCOPE_OPTION = '--scope';

/** Ce qu'on a tapé, une fois les deux options mises de côté. */
export type Chosen = {
  readonly store: StoreChoice;
  /** Absent avec les fichiers, qui n'ont pas d'environnement. */
  readonly scope?: Scope;
  /** Les mots qui restent : ce que la commande lit ensuite. */
  readonly words: readonly string[];
};

const theOne = (what: string, given: string | undefined, among: readonly string[]): string => {
  if (given === undefined) throw new Error(`${what} takes one of ${among.join(' or ')}`);
  if (!among.includes(given)) throw new Error(`${given} is not ${what.slice(2)}: pick ${among.join(' or ')}`);
  return given;
};

/**
 * **Les deux options, retirées de la ligne** — et ce qui reste rendu tel quel.
 *
 * ⚠️ **Elles sont lues n'importe où dans la ligne**, pas seulement au début :
 * `npm run match -- <partie> lower endTurn --store db --scope local` marche,
 * parce que c'est l'ordre dans lequel on les ajoute quand on dépanne.
 */
export function storeChosen(argv: readonly string[]): Chosen {
  const words: string[] = [];
  let store: StoreChoice | undefined;
  let scope: Scope | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const word = argv[i] as string;
    if (word === STORE_OPTION) {
      store = theOne(STORE_OPTION, argv[i + 1], STORES) as StoreChoice;
      i += 1;
    } else if (word === SCOPE_OPTION) {
      scope = theOne(SCOPE_OPTION, argv[i + 1], SCOPES) as Scope;
      i += 1;
    } else {
      words.push(word);
    }
  }

  const chosen = store ?? FILES;
  if (chosen === DATABASE && scope === undefined) {
    throw new Error(`${STORE_OPTION} ${DATABASE} needs ${SCOPE_OPTION} ${SCOPES.join(' or ')}: it is never guessed`);
  }
  if (chosen === FILES && scope !== undefined) {
    throw new Error(`${SCOPE_OPTION} belongs to ${STORE_OPTION} ${DATABASE}: files hold no environment`);
  }
  return scope === undefined ? { store: chosen, words } : { store: chosen, scope, words };
}
