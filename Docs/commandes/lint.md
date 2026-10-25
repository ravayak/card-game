# `npm run lint` — relire le code de l'application

```bash
npm run lint
```

Passe ESLint sur `apps/web` et signale ce qui ne respecte pas les conventions React et Next : un hook appelé au mauvais endroit, une balise `<img>` là où Next veut son composant, une variable inutilisée.

**Elle ne dit rien quand tout va bien** — pas de message, pas de résumé. C'est le comportement normal d'ESLint.

Elle ne regarde **que l'application** : le moteur et les scripts n'ont pas d'ESLint, leurs garde-fous sont les tests, la couverture et `typecheck`.

## Ce qu'elle refuse, et ce qu'elle tolère

| | |
|---|---|
| **erreur** | un hook appelé dans une condition *(`react-hooks/rules-of-hooks`)* · les règles Next *« core web vitals »* |
| **avertissement** | une variable inutilisée *(sauf si son nom commence par `_`)* · un `any` explicite · une dépendance manquante dans un `useEffect` |

## Pourquoi sa configuration ne ressemble pas à celle du modèle

Le modèle Supabase enveloppe `next/core-web-vitals` dans un `FlatCompat`. **Ça ne marche pas dans ce dépôt** : ESLint n'arrive pas à résoudre la configuration partagée à travers les `node_modules` d'un espace de travail. La configuration nomme donc ses greffons un par un — comme le fait ENRProCalc, en production sur la même pile.
