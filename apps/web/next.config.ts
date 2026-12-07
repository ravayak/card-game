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
 * **Les variables de la racine, lues ici** — story 4.2.2.
 *
 * ⚠️ **Next.js lit `.env.local` du dossier de l'APPLICATION**, et le nôtre est
 * à la racine du dépôt, où `npm run match` et `npm run replay` le lisent déjà.
 * Sans cette ligne, la page refusait d'ouvrir la base — *« the database needs
 * SUPABASE_SERVICE_ROLE_KEY »* — alors que le fichier était là, à deux
 * dossiers de distance. Un second fichier dans `apps/web` aurait recopié une
 * clé à deux endroits.
 *
 * ⚠️ **Et ça n'expose rien** : Next n'embarque dans le navigateur que les
 * variables dont le nom commence par `NEXT_PUBLIC_`. La clé de service, dont
 * le nom ne commence pas par là, reste du côté du serveur.
 *
 * ⚠️ **Le fichier est facultatif AU BUILD, et seulement là** *(précisé le
 * 2026-12-06, story 4.4 : cette ligne disait « sans base, personne ne le
 * demande », et ce n'est plus vrai)*. Depuis que les cartes vivent en base,
 * `/simulation` **et** `/cards` la lisent à chaque affichage — les deux sont
 * `force-dynamic`, donc le build n'en a pas besoin et rend 0 sans elle
 * *(mesuré)*, mais **les deux pages, elles, ne répondent pas sans base**.
 */
try {
  process.loadEnvFile(join(import.meta.dirname, '../../.env.local'));
} catch {
  // Pas de fichier : le build passe quand même — les deux pages sont
  // `force-dynamic` et ne lisent la base qu'à l'affichage (4.4).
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
    // **Où `@card/simulation` est sur le disque** (story 4.1.1). Le paquet ne
    // peut pas le savoir lui-même une fois empaqueté : `import.meta.dirname` y
    // vaut `undefined`, et la page `/simulation` rendait une 500. L'application, elle,
    // sait où elle est — c'est le même `import.meta.dirname` qui lit la version
    // juste au-dessus.
    CARD_SIMULATION_PACKAGE: join(import.meta.dirname, '../../packages/simulation'),
  },
};

export default nextConfig;
