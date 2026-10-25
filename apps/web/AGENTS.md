<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- Ce qui suit est à nous, hors des marqueurs ci-dessus : `next dev` ne réécrit
     que le bloc qu'ils encadrent. -->

## Lu et gardé exprès — 2026-10-25

**Le bloc ci-dessus est écrit par `next dev` lui-même**, pas par nous. Il a été relu à la relecture de la story 4.1, et ses deux affirmations sont vérifiées : le générateur est bien à `node_modules/next/dist/server/lib/generate-agent-files.js`, et le dossier `node_modules/next/dist/docs/` existe.

**On le garde, parce que son conseil est juste.** La story 4.1 s'est cognée deux fois à ce qu'il annonce : le modèle Supabase écrivait `React.SubmitEvent`, qui n'existe pas dans les types de React 19, et sa configuration ESLint en `FlatCompat` ne se résout pas dans un espace de travail npm. Lire la documentation locale de Next avant d'écrire aurait évité les deux.

⚠️ **Le supprimer ne sert à rien** : `next dev` le réécrit au démarrage suivant.

## Ce que cette application attend d'un agent, en plus

- **Le moteur n'est pas ici.** Les règles du jeu vivent dans `packages/engine`, qui n'importe rien — ni React, ni le DOM. Une règle de jeu écrite dans `apps/web` est au mauvais endroit *(ADR-06)*.
- **On ne modifie jamais l'état du jeu à la main.** On envoie une action au moteur, il rend un état neuf, on le pose entier — voir `.claude/rules/state-management.md` et `lib/game.ts`.
- **En cas de doute sur la pile** — Next, Supabase, Legend State, les tests — **on lit `/home/ravayak/projects/ENRProCalc/app` avant d'inventer.** Il est en production sur la même pile.
