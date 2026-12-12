/**
 * **Which scope** — the only option every command that touches the database
 * receives, story 4.2, cut down at 4.3.
 *
 * ```bash
 * npm run match -- --scope local start "…"
 * npm run replay -- --scope local --from <uuid>
 * ```
 *
 * ## ⚠️ There is no longer a choice of backing store
 *
 * `--store file` and `--store db` existed between 4.2 and 4.3. The user settled
 * it on 2026-12-01: *« on va transférer les parties dans la base je ne veux
 * plus de fichier en local »*. **The matches live in the database, and only
 * there.**
 *
 * ## ⚠️ The scope is typed, it is not guessed
 *
 * *Asked by the user on 2026-11-29: « il faudra préciser le scope dans la
 * commande et documenter la commande dans `Docs/commandes/` ».*
 *
 * **No default value**, and that is the only decision that counts here: the
 * same database carries both scopes, so a guessed value would make someone who
 * wanted `prod` read `local` — or, the other way round, **write into the real
 * matches**. The command refuses and names both possible values.
 */

/** The two scopes. Adding one is a line of migration. */
export const LOCAL = 'local';
export const PROD = 'prod';
export const SCOPES = [LOCAL, PROD] as const;
export type Scope = (typeof SCOPES)[number];

export const SCOPE_OPTION = '--scope';

/** What was typed, once the option has been set aside. */
export type Chosen = {
  readonly scope: Scope;
  /** The words that are left: what the command reads next. */
  readonly words: readonly string[];
};

const theOne = (what: string, given: string | undefined, among: readonly string[]): string => {
  if (given === undefined) throw new Error(`${what} takes one of ${among.join(' or ')}`);
  if (!among.includes(given)) throw new Error(`${given} is not ${what.slice(2)}: pick ${among.join(' or ')}`);
  return given;
};

/**
 * **The option, taken out of the line** — and what is left given back as is.
 *
 * ⚠️ **It is read anywhere in the line**, not only at the beginning:
 * `npm run match -- <match> lower endTurn --scope local` works, because that is
 * the order in which one adds it when troubleshooting.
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
