# Story 4.2.2 — Choisir la base depuis la page

## Statut : ✅ **DONE** — le 2026-12-01

> Écrite le 2026-11-30, implémentée le 2026-12-01, relue deux fois le même jour. La première passe a trouvé onze défauts, dont un bloquant : **rien ne tenait la ligne qui ouvre la base** — on pouvait lui faire rendre les fichiers pour `--store db` et les 2688 tests restaient verts. Les onze sont traités et vérifiés ; la mutation donne maintenant un rouge nommé. Clos par l'agent de relecture — voir [`REVIEW-STORY-4.2.2.md`](./REVIEW-STORY-4.2.2.md).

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

## Ce qui a changé en la faisant — trois choses que la story ne disait pas

### 1. Le socle était écrit DEUX fois, et la page en aurait fait une troisième copie

Ouvrir la base et charger la partie avant d'y répondre vivaient **dans les deux commandes**, recopiés. Une règle du dépôt le dit déjà : un verbe de la simulation vit dans `packages/simulation`, jamais dans `scripts/` ni dans `apps/web`. C'est maintenant `store-open.ts` — `storeOpened`, `namedInLine`, `overStore` —, et les deux commandes s'en servent.

### 2. La porte a appris à LISTER

La story ne parlait que d'écriture. Mais choisir la base sans que **la liste déroulante** change ne sert à rien : la page proposerait des parties qu'elle ne sait plus ouvrir. `MatchStore.listed()` répond à ça, et la base y répond **d'une seule requête** — lire chaque partie entière pour n'en compter que les lignes en ferait une par ligne de la liste.

### 3. Un refus renvoyait vers un dossier pour une partie de la base

*« there is no match called … : look in packages/simulation/matches/ »* est faux quand la partie vit en base : on fait fouiller un dossier pour un identifiant qui est juste. Les deux contextes portent maintenant `keptIn`, la phrase que le refus imprime, et `overStore` y met *« the database — local »*.

## ⚠️ Et un piège que personne n'avait vu : DEUX fichiers `.env.local`

Le modèle Supabase avait posé `apps/web/.env.local`, avec **l'ancien port 54321**. Next.js ne lit que celui du dossier de l'application, donc **c'est le périmé qui gagnait** : la page refusait d'ouvrir la base pendant que les commandes ouvraient la bonne, et le message ne parlait que d'une variable manquante.

Corrigé le 2026-12-01 : **un seul fichier, à la racine**, que `next.config.ts` charge comme il charge déjà la version. L'ancien a été retiré, son contenu repris.

## Critère de fin

Une partie commencée sur `/simulation` avec la base choisie est écrite dans la base locale, s'y rejoue, et la page refuse de deviner l'environnement. `npm test`, `npm run coverage` (100 %) et les deux `typecheck` passent.
