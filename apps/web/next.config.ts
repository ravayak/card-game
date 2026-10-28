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
    // **Où `@card/simulation` est sur le disque** (story 4.1.1). Le paquet ne
    // peut pas le savoir lui-même une fois empaqueté : `import.meta.dirname` y
    // vaut `undefined`, et la page `/simulation` rendait une 500. L'application, elle,
    // sait où elle est — c'est le même `import.meta.dirname` qui lit la version
    // juste au-dessus.
    CARD_SIMULATION_PACKAGE: join(import.meta.dirname, '../../packages/simulation'),
  },
};

export default nextConfig;
