# Organisation du dépôt

```
package.json              racine — déclare les espaces de travail npm
tsconfig.base.json        options TypeScript partagées

packages/
  engine/                 le moteur de règles — TypeScript pur, ZÉRO dépendance
  match-log/              CE QU'UNE PARTIE ENREGISTRÉE CONTIENT (4.2) — son identifiant, une entrée
                          par coup, et la comparaison qui dit qu'un rejeu a dérivé. N'importe que le
                          moteur : le serveur Colyseus le reprendra tel quel
  rules/                  les réglages — default.json, les chiffres du PRD (ADR-04)
  cards/                  les cartes — **un dossier par carte, un fichier par version** (4.1.4)
    archer/1.json         le numéro EST le nom du fichier · on ne modifie jamais une carte
  card-text/              LIRE UNE CARTE pour un joueur (4.1.6) — anglais ET français, zéro dépendance
    cards.en.txt          les 39 cartes rendues en ANGLAIS — la langue de base (2026-11-03)
    cards.fr.txt          les mêmes en français — COMMITÉS, c'est eux qu'on relit pour juger la langue
    src/languages/en.ts   l'anglais · fr.ts le français — un modèle ICU par mot du moteur, un nom par carte
  simulation/             LA SIMULATION — une seule source, lue par la ligne de commande ET par le web (4.1.1)
    cards.json            les cartes qu'on veut dans la simulation — COMMITÉ
    replay.json           où le rejeu en est — LE SEUL fichier que la simulation écrive (4.3.1)
    src/
      index.ts            ce que le paquet expose
      home.ts             OÙ sont les fichiers, et le nom qu'on en imprime — CARD_SIMULATION les détourne
      card-store.ts       D'OÙ viennent les cartes (4.1.4, ADR-20) — un dossier aujourd'hui, une base demain
      match-store.ts      OÙ sont les parties (4.2, ADR-21) — la base, et la mémoire pour une partie en cours
      start-store.ts      OÙ sont les débuts de partie (4.3) — la base
      on-disk.ts          le disque lu et écrit, UNE seule fois pour les trois appelants
      saved-match.ts      la partie gardée, son rejeu, son dessin
      board-views.ts      ce que show-board dessine
      actions.ts          comment une action s'écrit sur une ligne de commande

apps/
  web/                    l'application Next.js            (Epic 4)
    app/simulation/       LA SIMULATION dans le navigateur — les verbes de match et replay (4.1.1)
    app/api/simulation/   la route qui lit la base et le disque pour elle — le navigateur ne les lit pas
    app/cards/            L'INDEX DES CARTES (4.1.5) — les 39 cartes, par classe, le fichier dedans
    lib/simulation.ts     ce qu'elle calcule : répondre à une ligne, garder — MESURÉ
    lib/cards.ts          ce que l'index décide : ranger, résumer un prix, colorer le JSON — MESURÉ
    lib/no-account.ts     les chemins qui passent le proxy sans compte — MESURÉ
    components/simulation/  l'écran et ses six morceaux — screen.tsx assemble
    components/cards/     l'index, et le JSON coloré d'une carte — lus par les deux pages
    lib/game.ts           la frontière moteur → écran (4.1)
  server/                 le serveur Colyseus              (Epic 5)

supabase/
  migrations/             le schéma de la base             (Epic 5)

scripts/                  les ENTRÉES en ligne de commande — chacune lit process.argv, imprime, rend un code
  show-board.ts           · match.ts · replay.ts · check-cards.ts · write-card-seed.ts (4.4)
  card-report.ts          ce que check-cards imprime
  card-seed.ts            le SQL que write-card-seed écrit — MESURÉ, lui
  *.test.ts               les tests qui lancent une commande POUR DE VRAI, en sous-processus

Docs/                     PRD, architecture, audits — en français
  architecture.md         LES ADR — une décision technique par section, avec sa date
  architecture/           les DIAGRAMMES des ADR, quand une chaîne traverse plusieurs paquets
    replaying-a-match.md    comment on retrouve les cartes d'une partie qu'on rejoue (ADR-20, ADR-21)
    move-flow.md            le chemin d'un coup, du clic à l'écran — la chaîne entière (ADR-09)
    a-match-over-the-network.md  CE QUI CIRCULE entre le serveur et les deux navigateurs (5.2) —
                            le tableau partagé et les messages, l'entrée des joueurs, la perte du réseau
  commandes/README.md     TOUTES les commandes npm, un seul fichier, une table des matières
  moteur/reference.md     TOUT ce qu'on passe au moteur et tout ce qu'il renvoie — tenu à jour avec lui
  moteur/simulation.md    comment jouer une partie dans le terminal
artifacts/                le récit daté du projet — en français
  README.md               comment une story naît, vit et se clôt
  epics/                  EPIC-01 … EPIC-07 — le quoi et le pourquoi
  etudes/                 etude-* et piste-* — ce qu'on a lu avant de trancher
  stories/                STORY-* · HANDOVER-* · REVIEW-* — le comment
```

⚠️ **Une partie n'est plus un fichier, et le dossier `matches/` n'existe plus** *(stories 4.3 et 4.3.1)*. `matches/<id>/match.json` était « le journal, LA SOURCE » jusqu'au 2026-12-01 ; **une partie est une ligne de la table `match`**, et ses coups des lignes de `match_move`. Le verbe `npm run replay -- full`, qui écrivait deux affichages dans ce dossier, est supprimé à son tour.

⚠️ **Et ce que le dépôt LIVRE n'est plus un fichier non plus** *(4.3.1)*. Les dossiers `positions/` et `replays/` sont supprimés : les deux débuts de partie et la partie du §11 du PRD sont écrits en SQL, dans **`supabase/migrations/20261129120100_seed_data_matches.sql`**, et `npm run db:reset` les pose en base avec les autres migrations. Il n'y a plus de commande de seed. Les mots de l'utilisateur, le 2026-12-02 : *« les fichiers locaux doivent disparaitre »*, et *« il faut un fichier de seed dédié »*.

**Le seul fichier que la simulation écrive encore** est `packages/simulation/replay.json`, le signet qui dit où un rejeu en est.

## Dans le moteur : un dossier par domaine

```
packages/engine/src/
  index.ts                  ce que le paquet expose (réexporte les dossiers)
  dependencies.test.ts      le garde-fou, qui parle du paquet lui-même

  board/                    Epic 1 — la géométrie
    index.ts                réexporte le dossier, et rien d'autre
    square.ts               la case : nom, numéro, coordonnées
    text.ts                 le rendu texte d'un plateau
    …                       square-set, tables, control, notation

  match/                    Epic 2 — le tour, les activations, les cristaux, le mat
  cards/                    ce que le moteur sait d'une carte : `Card` (id, coût par couleur, unité posée)
                            depuis la 2.4 — l'Epic 3 y ajoute les sélecteurs et les effets
  classes/                  les classes de héros et leurs crochets (2.5) — ne dépend de rien ;
                            le plateau et la partie le lisent, jamais l'inverse
```

**Règles :**

- **Jamais de fichier de code à la racine de `src/`**, hors `index.ts` et les tests qui portent sur le paquet lui-même.
- **Un dossier = un domaine**, et il porte son `index.ts`. On importe `from './board'`, jamais `from './board/square'` depuis un autre dossier.
- **Le test est à côté de ce qu'il teste** : `square.test.ts` près de `square.ts`.
- **Un nom de fichier dit ce que le fichier fait.** `text.ts` et non `debug.ts`.

## Dans `scripts/` : l'entrée ne contient rien

Un script en ligne de commande se coupe en deux : **ce qui calcule** (des fonctions qui renvoient des chaînes, testées, mesurées) et **ce qui parle au terminal** (`process.argv`, `console.log`, le code de sortie). Seule la seconde moitié échappe aux tests, et elle doit tenir en trois lignes.

C'est ce qui a manqué à la story 1.3 : tout `show-board.ts` était hors mesure, et une constante utilisée avant sa déclaration est passée à travers.

## Les frontières, à ne jamais franchir

- **`packages/engine` n'importe rien.** Ni React, ni Legend State, ni Supabase, ni Babylon, ni le DOM. Aucune dépendance npm non plus. Un test le vérifie et échoue sinon.
- **`packages/simulation` a le droit de lire le disque et l'environnement**, et c'est le seul paquet qui l'ait : ce n'est pas le moteur. Mais il ne porte **aucune règle de jeu** — il donne des lignes au moteur et met en forme ce qu'il répond.
- **`packages/card-text` n'importe que le moteur.** Ni `node:fs`, ni le DOM, ni une bibliothèque d'internationalisation : il tourne au terminal, dans le navigateur et demain sur le serveur. `Intl.PluralRules` et `Intl.ListFormat` sont dans la plateforme, pas des dépendances. Un test l'épingle, comme pour le moteur.
- **`packages/rules` et `packages/cards` ne contiennent que des données.** Pas de logique. ⚠️ **Et plus un seul fichier par classe** *(4.1.4)* : un dossier par carte, un fichier par version, et la classe est écrite **dans** la carte — `heroClass`. Le moteur ne les lit pas : la commande et l'écran les lui donnent. ⚠️ **Et depuis la 4.4, le jeu ne lit plus ce dossier du tout** : les cartes viennent de la table `card`, et `packages/cards/` est **la source** qu'un script recopie en base — `npm run write-card-seed`. Deux commandes seulement le lisent encore, et un test le tient : `check-cards`, qui le juge, et `write-card-seed`, qui le recopie. Leur **test**, lui, a le droit d'appeler le moteur pour vérifier que la donnée est jouable — c'est alors une `devDependencies` déclarée, comme dans `packages/rules/package.json`.
- **Le sens des dépendances est unique** : `apps/*` → `packages/*`. Jamais l'inverse.
- **Le composant Plateau ne connaît aucune règle** (ADR-06) : il reçoit ce qu'il doit afficher, il renvoie un clic.

## Où va quoi

| Ce que j'écris | Où |
|---|---|
| Une règle de jeu | `packages/engine` |
| Une carte | `packages/cards` |
| **Une phrase que le joueur lit sur une carte** | `packages/card-text/src/languages/<langue>.ts` — **jamais dans le code** |
| Un chiffre qui règle le jeu | `Rules` dans le moteur, sa valeur dans `packages/rules/default.json` |
| Un écran, un composant | `apps/web` |
| Un verbe de la simulation | `packages/simulation` — **jamais** dans `scripts/` ni dans `apps/web` |
| Une décision technique | `Docs/architecture.md` |
| Une règle de jeu **décidée** | `Docs/PRD.md` |
