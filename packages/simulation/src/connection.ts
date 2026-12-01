/**
 * **Comment on joint la base** — story 4.2.
 *
 * ## ⚠️ La clé de service, et pas celle du navigateur
 *
 * Les deux tables ont RLS **activé et forcé**, et tous les droits sont retirés
 * à `anon` et `authenticated` : la clé publiable du navigateur ne peut ni les
 * lire ni les écrire. C'est voulu — l'authentification des joueurs est l'Epic
 * 5, et d'ici là seule une clé de service entre.
 *
 * C'est le même raisonnement que `needsNoAccount` : la simulation est un outil
 * de développement, elle n'a pas d'utilisateur.
 *
 * ⚠️ **Donc cette clé ne part JAMAIS au navigateur.** Son nom ne commence pas
 * par `NEXT_PUBLIC_`, et c'est ce qui l'empêche : Next.js n'embarque que
 * celles-là dans ce qu'il envoie.
 *
 * ## Pourquoi une fonction, et pas deux `process.env` à l'appel
 *
 * Pour qu'un oubli se dise en clair. Sans ça, `createClient(undefined,
 * undefined)` part et la première requête échoue sur un message du client
 * Supabase, qui ne dit pas quelle variable manque.
 */

/** L'adresse de la base — le même nom que l'application emploie déjà. */
export const URL_VARIABLE = 'NEXT_PUBLIC_SUPABASE_URL';

/** La clé qui passe le RLS. **Jamais `NEXT_PUBLIC_`** — voir plus haut. */
export const KEY_VARIABLE = 'SUPABASE_SERVICE_ROLE_KEY';

export type Connection = { readonly url: string; readonly key: string };

/**
 * **L'adresse et la clé, ou un refus qui nomme ce qui manque.**
 *
 * L'environnement est **donné**, pas lu ici : c'est ce qui rend la fonction
 * mesurable sans toucher à celui de la machine.
 */
/** Ce qu'on lit l'environnement : `process.env`, ou une table d'essai. */
export type Env = Readonly<Record<string, string | undefined>>;

export function connectionIn(env: Env): Connection {
  const url = env[URL_VARIABLE];
  const key = env[KEY_VARIABLE];
  const missing = [
    ...(url === undefined || url.length === 0 ? [URL_VARIABLE] : []),
    ...(key === undefined || key.length === 0 ? [KEY_VARIABLE] : []),
  ];
  if (missing.length > 0) {
    throw new Error(`the database needs ${missing.join(' and ')}: set ${missing.length === 1 ? 'it' : 'them'} and try again`);
  }
  return { url: url as string, key: key as string };
}
