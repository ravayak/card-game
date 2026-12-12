/**
 * **How we reach the database** — story 4.2.
 *
 * ## ⚠️ The service key, and not the browser's one
 *
 * Both tables have RLS **enabled and forced**, and every right is revoked from
 * `anon` and `authenticated`: the browser's publishable key can neither read
 * nor write them. That is deliberate — player authentication is Epic 5, and
 * until then only a service key gets in.
 *
 * It is the same reasoning as `needsNoAccount`: the simulation is a development
 * tool, it has no user.
 *
 * ⚠️ **So this key NEVER goes to the browser.** Its name does not begin with
 * `NEXT_PUBLIC_`, and that is what prevents it: Next.js only embeds those in
 * what it sends.
 *
 * ## Why a function, and not two `process.env` at the call site
 *
 * So that an omission says itself plainly. Without it, `createClient(undefined,
 * undefined)` goes off and the first request fails on a message from the
 * Supabase client, which does not say which variable is missing.
 */

/** The database's address — the same name the application already uses. */
export const URL_VARIABLE = 'NEXT_PUBLIC_SUPABASE_URL';

/** The key that gets past RLS. **Never `NEXT_PUBLIC_`** — see above. */
export const KEY_VARIABLE = 'SUPABASE_SERVICE_ROLE_KEY';

export type Connection = { readonly url: string; readonly key: string };

/**
 * **The address and the key, or a refusal that names what is missing.**
 *
 * The environment is **given**, not read here: that is what makes the function
 * measurable without touching the machine's own.
 */
/** What we read the environment from: `process.env`, or a test table. */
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
