import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';

/**
 * **The version of the game, read from the repository root at build time.**
 *
 * `.claude/rules/version-bump.md` holds the version in the ROOT `package.json`
 * and has promised since the start that the app would show it. This is where
 * it enters the bundle, and it is the only place.
 *
 * Read from the file rather than from `process.env.npm_package_version`: that
 * variable only exists when npm ran the command, and it would carry the
 * version of `apps/web`, which is not the one the player is told about.
 */
/**
 * **The variables of the repository root, read here** — story 4.2.2.
 *
 * ⚠️ **Next.js reads the `.env.local` of the APPLICATION folder**, and ours is
 * at the root of the repository, where `npm run match` and `npm run replay`
 * already read it. Without this line, the page refused to open the database —
 * *« the database needs SUPABASE_SERVICE_ROLE_KEY »* — while the file was
 * right there, two folders away. A second file in `apps/web` would have copied
 * a key into two places.
 *
 * ⚠️ **And it exposes nothing**: Next only embeds into the browser the
 * variables whose name begins with `NEXT_PUBLIC_`. The service key, whose name
 * does not begin with that, stays on the server side.
 *
 * ⚠️ **The file is optional AT BUILD TIME, and only there** *(made precise on
 * 2026-12-06, story 4.4: this line said « sans base, personne ne le demande »,
 * and that is no longer true)*. Since the cards live in the database,
 * `/simulation` **and** `/cards` read it on every render — both are
 * `force-dynamic`, so the build does not need it and returns 0 without it
 * *(measured)*, but **the two pages themselves do not answer without a
 * database**.
 */
try {
  process.loadEnvFile(join(import.meta.dirname, '../../.env.local'));
} catch {
  // No file: the build goes through anyway — both pages are `force-dynamic`
  // and only read the database when rendering (4.4).
}

const version = (JSON.parse(readFileSync(join(import.meta.dirname, '../../package.json'), 'utf8')) as { version: string })
  .version;

const nextConfig: NextConfig = {
  // **No `cacheComponents`** — the Supabase template turned it on, and we
  // turned it back off on 2026-10-25. It buys this app nothing today: the
  // board is rendered client-side, there is no slow data and no static
  // content to prerender. What it did buy us was a warning on every page load
  // with DevTools open (« Route / is rendering with server caches disabled »),
  // about a feature we do not use. ENRProCalc does not enable it either.
  //
  // It will be on by default in the next major Next release; the day a page
  // has real static content to prerender, we turn it on then and read the
  // warning for what it says.
  // **The workspace packages ship as TypeScript source, with no build step**
  // (ADR-07). Without this, Next refuses them: it does not compile files from
  // outside the app by default.
  transpilePackages: ['@card/engine', '@card/rules', '@card/cards', '@card/simulation'],
  env: {
    NEXT_PUBLIC_GAME_VERSION: version,
    // **Where `@card/simulation` is on disk** (story 4.1.1). The package
    // cannot know it itself once bundled: `import.meta.dirname` is `undefined`
    // there, and the `/simulation` page returned a 500. The application, on
    // the other hand, knows where it is — it is the same `import.meta.dirname`
    // that reads the version just above.
    CARD_SIMULATION_PACKAGE: join(import.meta.dirname, '../../packages/simulation'),
  },
};

export default nextConfig;
