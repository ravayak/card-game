/**
 * **Quel environnement** — la seule option que toute commande qui touche la
 * base reçoit, story 4.2, réduite à la 4.3.
 *
 * ```bash
 * npm run match -- --scope local start "…"
 * npm run replay -- --scope local --from <uuid>
 * ```
 *
 * ## ⚠️ Il n'y a plus de choix de support
 *
 * `--store file` et `--store db` ont existé entre la 4.2 et la 4.3.
 * L'utilisateur a tranché le 2026-12-01 : *« on va transférer les parties
 * dans la base je ne veux plus de fichier en local »*. **Les parties vivent
 * en base, et seulement là.**
 *
 * ## ⚠️ L'environnement se tape, il ne se devine pas
 *
 * *Demandé par l'utilisateur le 2026-11-29 : « il faudra préciser le scope
 * dans la commande et documenter la commande dans `Docs/commandes/` ».*
 *
 * **Aucune valeur par défaut**, et c'est la seule décision qui compte ici : la
 * même base porte les deux environnements, donc une valeur devinée ferait lire
 * `local` à qui voulait `prod` — ou, dans l'autre sens, **écrire dans les
 * vraies parties**. La commande refuse et dit les deux valeurs possibles.
 */

/** Les deux environnements. En ajouter un est une ligne de migration. */
export const LOCAL = 'local';
export const PROD = 'prod';
export const SCOPES = [LOCAL, PROD] as const;
export type Scope = (typeof SCOPES)[number];

export const SCOPE_OPTION = '--scope';

/** Ce qu'on a tapé, une fois l'option mise de côté. */
export type Chosen = {
  readonly scope: Scope;
  /** Les mots qui restent : ce que la commande lit ensuite. */
  readonly words: readonly string[];
};

const theOne = (what: string, given: string | undefined, among: readonly string[]): string => {
  if (given === undefined) throw new Error(`${what} takes one of ${among.join(' or ')}`);
  if (!among.includes(given)) throw new Error(`${given} is not ${what.slice(2)}: pick ${among.join(' or ')}`);
  return given;
};

/**
 * **L'option, retirée de la ligne** — et ce qui reste rendu tel quel.
 *
 * ⚠️ **Elle est lue n'importe où dans la ligne**, pas seulement au début :
 * `npm run match -- <partie> lower endTurn --scope local` marche, parce que
 * c'est l'ordre dans lequel on l'ajoute quand on dépanne.
 */
export function storeChosen(argv: readonly string[]): Chosen {
  const words: string[] = [];
  let scope: Scope | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const word = argv[i] as string;
    if (word === SCOPE_OPTION) {
      scope = theOne(SCOPE_OPTION, argv[i + 1], SCOPES) as Scope;
      i += 1;
    } else {
      words.push(word);
    }
  }

  if (scope === undefined) {
    throw new Error(`${SCOPE_OPTION} ${SCOPES.join(' or ')} is needed: it is never guessed`);
  }
  return { scope, words };
}
