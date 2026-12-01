# Story 4.2.2 — Choisir la base depuis la page

## Statut : ⏳ **À VALIDER** — écrite le 2026-11-30

> ⚠️ **Elle porte le numéro 4.2.2, pas 4.2.1** : ce numéro-là est déjà pris par une story **remplacée**, `STORY-4.2.1-le-journal-de-partie-en-base.md`, et réemployer un numéro rendrait les deux introuvables.
>
> **Elle sort de la [story 4.2](./STORY-4.2-les-parties-dans-la-base.md).** Son critère de fin demandait que `/simulation` choisisse son support comme `npm run match` le fait ; ça n'a pas été livré, et la relecture a refusé que ça passe dans une ligne de compte rendu *(constat 4)*. Elle est donc nommée ici, avec son numéro, plutôt que tue.
>
> ⚠️ **Ce n'est pas le reste de la 4.2.** La page **écrit déjà par la porte**, sa mise en place et ses coups, sur les fichiers. Ce qui manque est le **choix du support** depuis le navigateur.

## La question

Au terminal on tape :

```bash
npm run match -- --store db --scope local <partie> lower consecrate:white
```

Dans le navigateur, la page lit et écrit **toujours les fichiers**. Donc une partie que la base porte ne s'ouvre pas sur `/simulation`, et une partie commencée sur la page ne part jamais en base.

## Ce qu'il y a à construire

| | |
|---|---|
| **l'écran** | de quoi choisir le support et l'environnement — et **l'environnement ne se devine pas**, comme au terminal : la page refuse plutôt que de supposer |
| **l'échange** | les deux choix traversent la requête, à côté des mots tapés |
| **la route** | elle ouvre la porte que le choix désigne, au lieu de `matchesInFiles()` en dur |

## ⚠️ Les deux pièges connus

- **La clé de service ne doit jamais partir au navigateur.** Son nom ne commence pas par `NEXT_PUBLIC_`, et c'est ce qui l'en empêche — mais c'est la **route** qui doit ouvrir la base, jamais la page.
- **Le choix voyage, il ne se range pas.** Si la page gardait « je suis en base » dans son coin, une requête perdue laisserait les deux côtés en désaccord sur l'endroit où la partie vit.

## Ce qui n'y est pas

La base déployée, et l'authentification des joueurs — Epic 5.

## Critère de fin

Une partie commencée sur `/simulation` avec la base choisie est écrite dans la base locale, s'y rejoue, et la page refuse de deviner l'environnement. `npm test`, `npm run coverage` (100 %) et les deux `typecheck` passent.
