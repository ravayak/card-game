# Les commandes du projet

> **Un seul fichier, et une table des matières.** Il y en avait seize, un par commande, et dix d'entre eux tenaient en vingt lignes : on ne retrouvait plus les six qui comptent. Fondu le 2026-12-06, sur ces mots : *« le dossier Docs/commandes commence à être surchargé, je n'y comprends plus grand chose »*, puis *« tu fonds tout en un seul fichier et tu fais une table des matières »*.
>
> **Règle :** une commande ajoutée au `package.json` reçoit **sa section ici**, dans le même commit, et ses lignes dans la table des matières. Chaque option écrite ici a été essayée dans un terminal.
>
> Les consignes pour les agents — quelle commande lancer, et à quel moment — sont dans [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).
>
> Pour apprendre à jouer une partie dans le terminal, du début à la fin : [`Docs/moteur/simulation.md`](../moteur/simulation.md). Les mots d'une position, les actions, les refus et les événements du moteur : [`Docs/moteur/reference.md`](../moteur/reference.md).

## Table des matières
  - [Pour jouer et regarder des parties](#pour-jouer-et-regarder-des-parties)
  - [La base de données](#la-base-de-données)
  - [Les cartes](#les-cartes)
  - [Pour fabriquer et relire l’application](#pour-fabriquer-et-relire-lapplication)
  - [Pour vérifier le code](#pour-vérifier-le-code)
- [Donner des options à une commande](#donner-des-options-à-une-commande)
- [Les commandes prévues](#les-commandes-prévues)

### Pour jouer et regarder des parties

- [La simulation dans le navigateur](#la-simulation-dans-le-navigateur) — la page `/simulation`, et l’index des cartes `/cards`
  - [Ce qu'on y voit](#ce-quon-y-voit)
    - [⚠️ Deux choses différentes, et il faut les distinguer](#-deux-choses-différentes-et-il-faut-les-distinguer)
  - [Ce qu'on y tape](#ce-quon-y-tape)
    - [⚠️ Une seule fenêtre — corrigé le 2026-10-27](#-une-seule-fenêtre--corrigé-le-2026-10-27)
    - [⚠️ Un seul champ, et il prend tout — corrigé le 2026-10-27](#-un-seul-champ-et-il-prend-tout--corrigé-le-2026-10-27)
  - [Sept choses que le terminal ne fait pas](#sept-choses-que-le-terminal-ne-fait-pas)
  - [La même base que le terminal](#la-même-base-que-le-terminal)
  - [L'environnement de la base — le choix se fait sur la page](#lenvironnement-de-la-base--le-choix-se-fait-sur-la-page)
    - [Les deux variables, dans `.env.local` à la racine](#les-deux-variables-dans-envlocal-à-la-racine)
  - [Ailleurs que dans le dépôt — `CARD_SIMULATION`](#ailleurs-que-dans-le-dépôt--cardsimulation)
  - [Deux limites, dites franchement](#deux-limites-dites-franchement)
  - [L'index des cartes — `/cards`](#lindex-des-cartes--cards)
  - [Et le vrai plateau ?](#et-le-vrai-plateau-)
- [`npm run match`](#npm-run-match) — jouer une partie dans le terminal
  - [Toutes les commandes de `match`](#toutes-les-commandes-de-match)
  - [Chaque commande de `match`, avec un exemple](#chaque-commande-de-match-avec-un-exemple)
    - [Commencer une partie — `start-game`](#commencer-une-partie--start-game)
    - [Partir d'un début de partie — `start-game-from`](#partir-dun-début-de-partie--start-game-from)
    - [Donner sa pioche à un camp — `<camp> deck`](#donner-sa-pioche-à-un-camp--camp-deck)
    - [Revoir le plateau — `show board`](#revoir-le-plateau--show-board)
    - [Revoir le plateau tel qu'un camp le voit — `show board <camp>`](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp)
    - [Voir la main et la pioche d'un camp — `show deck <camp>`, en jouant](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp-en-jouant)
    - [Voir où une carte peut être jouée — `<camp> where <carte>`](#voir-où-une-carte-peut-être-jouée--camp-where-carte)
    - [Jouer — `<camp> <action>`](#jouer--camp-action)
    - [Nommer une partie — `rename-game`](#nommer-une-partie--rename-game)
    - [En faire une partie de démonstration — `demo-game` et `undemo-game`](#en-faire-une-partie-de-démonstration--demo-game-et-undemo-game)
    - [Sauvegarder une position comme situation de départ — `save-position`](#sauvegarder-une-position-comme-situation-de-départ--save-position)
    - [La partie que le dépôt livre](#la-partie-que-le-dépôt-livre)
    - [Effacer une partie — `delete-game`](#effacer-une-partie--delete-game)
    - [Effacer une situation de départ — `delete-position`](#effacer-une-situation-de-départ--delete-position)
  - [Reprendre une partie inachevée](#reprendre-une-partie-inachevée)
  - [Repartir d'un coup plus ancien — `at`](#repartir-dun-coup-plus-ancien--at)
  - [Les débuts de partie](#les-débuts-de-partie)
  - [La pioche, et la main qui en vient](#la-pioche-et-la-main-qui-en-vient)
  - [Les cartes de la simulation](#les-cartes-de-la-simulation)
  - [Les parties vivent dans la base — `--scope`](#les-parties-vivent-dans-la-base----scope)
    - [⚠️ L'environnement ne se devine jamais](#-lenvironnement-ne-se-devine-jamais)
    - [⚠️ Ce qu'on y perd, dit franchement](#-ce-quon-y-perd-dit-franchement)
    - [De quoi la base a besoin](#de-quoi-la-base-a-besoin)
      - [On ne les retape pas — elles vivent dans `.env.local`](#on-ne-les-retape-pas--elles-vivent-dans-envlocal)
  - [Où chaque chose est gardée](#où-chaque-chose-est-gardée)
    - [Le témoin d'un coup](#le-témoin-dun-coup)
    - [Ce qu'une partie porte](#ce-quune-partie-porte)
    - [`rules` — les chiffres de **cette** partie](#rules--les-chiffres-de-cette-partie)
    - [`cards` — ce que la partie fige, et quand](#cards--ce-que-la-partie-fige-et-quand)
  - [Ce que chaque commande affiche](#ce-que-chaque-commande-affiche)
  - [`where` — les cases où une carte peut être jouée](#where--les-cases-où-une-carte-peut-être-jouée)
  - [Un mat, du début à la fin](#un-mat-du-début-à-la-fin)
  - [Tous les messages d'erreur de `match`](#tous-les-messages-derreur-de-match)
- [`npm run replay`](#npm-run-replay) — revoir une partie déjà jouée, coup par coup
  - [Toutes les commandes de `replay`](#toutes-les-commandes-de-replay)
  - [Chaque commande de `replay`, avec un exemple](#chaque-commande-de-replay-avec-un-exemple)
    - [Ouvrir une partie — `--from <partie>`](#ouvrir-une-partie----from-partie)
    - [Avancer d'un coup — `next`](#avancer-dun-coup--next)
    - [Reculer d'un coup — `back`](#reculer-dun-coup--back)
    - [Aller au dernier coup — `end`](#aller-au-dernier-coup--end)
    - [Revoir le plateau — `show board` et `show board <camp>`](#revoir-le-plateau--show-board-et-show-board-camp)
    - [Voir la main et la pioche d'un camp — `show deck <camp>`, au rejeu](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp-au-rejeu)
  - [`replay` ne joue jamais](#replay-ne-joue-jamais)
  - [⚠️ `full` n'existe plus — story 4.3.1](#-full-nexiste-plus--story-431)
  - [L'environnement de la base — `--scope`](#lenvironnement-de-la-base----scope)
  - [Les parties dérivées](#les-parties-dérivées)
  - [Les parties qu'on rejoue — les vôtres, et celles que le jeu livre](#les-parties-quon-rejoue--les-vôtres-et-celles-que-le-jeu-livre)
  - [Où le rejeu est enregistré](#où-le-rejeu-est-enregistré)
  - [Tous les messages d'erreur de `replay`](#tous-les-messages-derreur-de-replay)
- [`npm run show-board`](#npm-run-show-board) — poser une question sur une position, sans jouer de partie
  - [Comment on écrit la commande](#comment-on-écrit-la-commande)
  - [Les affichages qui ne demandent aucune position](#les-affichages-qui-ne-demandent-aucune-position)
  - [Écrire une position](#écrire-une-position)
    - [Lire la sortie](#lire-la-sortie)
    - [Une case](#une-case)
    - [Une unité : `case:nom@camp`](#une-unité--casenomcamp)
      - [Les cases qu'elle atteint : `forme:portée` ou `forme:portée:direction`](#les-cases-quelle-atteint--formeportée-ou-formeportéedirection)
      - [Jusqu'où elle marche : `move-<points>`](#jusquoù-elle-marche--move-points)
      - [L'armure qu'elle porte : `armor-<nombre>`](#larmure-quelle-porte--armor-nombre)
      - [Comment elle se déplace, et ce qu'elle fait pour son héros](#comment-elle-se-déplace-et-ce-quelle-fait-pour-son-héros)
      - [Le héros : `hero` ou `hero:<classe>`](#le-héros--hero-ou-heroclasse)
    - [Les deux camps : `lower` et `upper`](#les-deux-camps--lower-et-upper)
    - [Du terrain : une case sans `@`](#du-terrain--une-case-sans-)
      - [Les objets cachés sur une case](#les-objets-cachés-sur-une-case)
      - [Chaque mot de terrain se voit avec un affichage précis](#chaque-mot-de-terrain-se-voit-avec-un-affichage-précis)
      - [Unités et terrain sur le même plateau](#unités-et-terrain-sur-le-même-plateau)
    - [Les règles d'écriture](#les-règles-décriture)
  - [Trois questions sur une position](#trois-questions-sur-une-position)
  - [Les cases qu'une forme atteint — `coverage`](#les-cases-quune-forme-atteint--coverage)
    - [Les huit directions](#les-huit-directions)
    - [Les six formes](#les-six-formes)
    - [Un exemple complet](#un-exemple-complet)
    - [Un tir s'arrête sur la première unité, et l'atteint](#un-tir-sarrête-sur-la-première-unité-et-latteint)
    - [Une forêt arrête le tir avant elle](#une-forêt-arrête-le-tir-avant-elle)
  - [Les cases qu'une unité tient — `control`](#les-cases-quune-unité-tient--control)
  - [Les cases où une unité peut marcher — `reach`](#les-cases-où-une-unité-peut-marcher--reach)
    - [Le Cavalier passe par-dessus les pièces — `line`](#le-cavalier-passe-par-dessus-les-pièces--line)
  - [Les cases où le héros peut fuir — `escapes`](#les-cases-où-le-héros-peut-fuir--escapes)
    - [Acculé : aucune case pour fuir, sans être en échec](#acculé--aucune-case-pour-fuir-sans-être-en-échec)
    - [Une Escorte laisse passer son héros](#une-escorte-laisse-passer-son-héros)
    - [La classe du héros change les cases où il peut fuir](#la-classe-du-héros-change-les-cases-où-il-peut-fuir)
  - [Les cases où un camp déploie — `homeZone`](#les-cases-où-un-camp-déploie--homezone)
  - [Jouer des actions sur une partie — `play`](#jouer-des-actions-sur-une-partie--play)
    - [Le début d'un tour attend des réponses](#le-début-dun-tour-attend-des-réponses)
    - [Les dix actions](#les-dix-actions)
    - [Les cartes et les réglages de cette commande](#les-cartes-et-les-réglages-de-cette-commande)
    - [Une partie complète, ligne par ligne](#une-partie-complète-ligne-par-ligne)
    - [Une seule action par tour](#une-seule-action-par-tour)
    - [Une case difficile à quitter retient l'unité plusieurs tours](#une-case-difficile-à-quitter-retient-lunité-plusieurs-tours)
    - [Un refus n'est pas une erreur](#un-refus-nest-pas-une-erreur)
    - [Tourner un tireur](#tourner-un-tireur)
    - [Jouer une carte](#jouer-une-carte)
    - [Une carte dont l'effet dure](#une-carte-dont-leffet-dure)
    - [Une Escorte qui suit son héros](#une-escorte-qui-suit-son-héros)
    - [La fin du tour : le mat, la mort du héros, le héros acculé](#la-fin-du-tour--le-mat-la-mort-du-héros-le-héros-acculé)
    - [D'autres règles qu'on peut observer avec `play`](#dautres-règles-quon-peut-observer-avec-play)
  - [Le déploiement, avant le premier tour — `setup`](#le-déploiement-avant-le-premier-tour--setup)
  - [Tous les messages d'erreur de `show-board`](#tous-les-messages-derreur-de-show-board)

### La base de données

- [Les cinq commandes `db:*`](#les-cinq-commandes-db) — démarrer, arrêter, remettre à zéro et tester la base locale
  - [Les cinq commandes](#les-cinq-commandes)
  - [⚠️ Nos ports ne sont pas ceux de Supabase par défaut](#-nos-ports-ne-sont-pas-ceux-de-supabase-par-défaut)
  - [Écrire une migration](#écrire-une-migration)
  - [Les tests de la base](#les-tests-de-la-base)
    - [Mesurer, puis corriger le plan](#mesurer-puis-corriger-le-plan)
  - [Ce qui n'existe pas encore](#ce-qui-nexiste-pas-encore)
  - [Le fichier de seed — ce que le dépôt livre](#le-fichier-de-seed--ce-que-le-dépôt-livre)
    - [⚠️ Pourquoi une migration, et pas `supabase/seed.sql`](#-pourquoi-une-migration-et-pas-supabaseseedsql)
    - [⚠️ Rien de ce que vous avez écrit n'est touché](#-rien-de-ce-que-vous-avez-écrit-nest-touché)
    - [⚠️ L'identifiant d'une partie de démonstration est calculé depuis son nom](#-lidentifiant-dune-partie-de-démonstration-est-calculé-depuis-son-nom)

### Les cartes

- [`npm run write-card-seed`](#npm-run-write-card-seed) — écrire la migration qui pose les cartes en base
  - [Quand écrire le seed des cartes](#quand-écrire-le-seed-des-cartes)
- [`npm run check-cards`](#npm-run-check-cards) — dire tout ce qui ne va pas dans les cartes
  - [Ce qu'elle lit](#ce-quelle-lit)
  - [Ce que `check-cards` affiche](#ce-que-check-cards-affiche)
  - [Ce qu'elle vérifie](#ce-quelle-vérifie)
  - [Pourquoi vérifier les cartes avant de jouer](#pourquoi-vérifier-les-cartes-avant-de-jouer)
  - [Tous les messages d'erreur de `check-cards`](#tous-les-messages-derreur-de-check-cards)

### Pour fabriquer et relire l’application

- [`npm run dev`](#npm-run-dev) — lancer le site en local
  - [Sur un autre port](#sur-un-autre-port)
    - [⚠️ Pourquoi un script, et pas une option](#-pourquoi-un-script-et-pas-une-option)
  - [Ce qu'on voit aujourd'hui *(story 4.1)*](#ce-quon-voit-aujourdhui-story-41)
  - [D'où vient le numéro de version](#doù-vient-le-numéro-de-version)
  - [⚠️ Il faut la pile Supabase en marche](#-il-faut-la-pile-supabase-en-marche)
    - [Les clés](#les-clés)
    - [Arrêter la pile](#arrêter-la-pile)
  - [Les erreurs de `dev`](#les-erreurs-de-dev)
- [`npm run build`](#npm-run-build) — fabriquer la version de production
  - [Elle vérifie aussi les types](#elle-vérifie-aussi-les-types)
  - [Quand la lancer](#quand-la-lancer)
  - [Les erreurs de `build`](#les-erreurs-de-build)
- [`npm run lint`](#npm-run-lint) — relire le code de l’application
  - [Ce qu'elle refuse, et ce qu'elle tolère](#ce-quelle-refuse-et-ce-quelle-tolère)
  - [Pourquoi sa configuration ne ressemble pas à celle du modèle](#pourquoi-sa-configuration-ne-ressemble-pas-à-celle-du-modèle)

### Pour vérifier le code

- [`npm test`](#npm-test) — lancer tous les tests, une fois
  - [Les options de `npm test`](#les-options-de-npm-test)
  - [Jouer les tests en ordre mélangé — ce que ça trouve](#jouer-les-tests-en-ordre-mélangé--ce-que-ça-trouve)
  - [Compter les tests](#compter-les-tests)
  - [Et la couverture ?](#et-la-couverture-)
- [`npm run test:watch`](#npm-run-testwatch) — les relancer à chaque enregistrement
  - [Les touches](#les-touches)
- [`npm run coverage`](#npm-run-coverage) — mesurer la couverture des tests, seuil à 100 %
  - [Ce que `coverage` affiche](#ce-que-coverage-affiche)
  - [Vérifier qu'aucun fichier n'a échappé à la mesure](#vérifier-quaucun-fichier-na-échappé-à-la-mesure)
  - [Ce qui est mesuré](#ce-qui-est-mesuré)
    - [L'application est mesurée elle aussi — **tranché par l'utilisateur le 2026-10-25**](#lapplication-est-mesurée-elle-aussi--tranché-par-lutilisateur-le-2026-10-25)
  - [Pourquoi les points d'entrée des commandes sont exclus](#pourquoi-les-points-dentrée-des-commandes-sont-exclus)
  - [Les options de `coverage`](#les-options-de-coverage)
- [`npm run typecheck`](#npm-run-typecheck) — vérifier les types de tout le dépôt
  - [Pourquoi elle ne suffit pas pour le moteur](#pourquoi-elle-ne-suffit-pas-pour-le-moteur)
- [`npm run typecheck:web`](#npm-run-typecheckweb) — ceux de l’application seule
  - [Pourquoi elle existe à côté de `npm run typecheck`](#pourquoi-elle-existe-à-côté-de-npm-run-typecheck)
  - [Elle n'assouplit rien](#elle-nassouplit-rien)
- [`npm run typecheck:engine`](#npm-run-typecheckengine) — l’isolation du moteur
  - [Ce qu'elle protège](#ce-quelle-protège)
  - [Afficher quelque chose depuis le moteur](#afficher-quelque-chose-depuis-le-moteur)
- [`npm run verify`](#npm-run-verify) — les quatre vérifications, d’affilée
- [`npm run install-hooks`](#npm-run-install-hooks) — poser les deux hooks git, une fois par machine
  - [Ce que les deux hooks font](#ce-que-les-deux-hooks-font)
  - [Quand la base n’est pas démarrée](#quand-la-base-nest-pas-démarrée)
  - [Passer outre](#passer-outre)

## Donner des options à une commande

On écrit `npm run <commande> -- <options>`. Le `--` sépare ce qui est destiné à npm de ce qui est destiné à la commande.

Il est facultatif quand l'option ne commence pas par un tiret : `npm run show-board names` marche. Il devient **obligatoire dès que l'option commence par un tiret** : `npm test -- -t "corners"`.

Aucune commande n'accepte d'autres paramètres que ceux décrits dans son fichier.

## Les commandes prévues

| Commande | Quand | Ce qu'elle fera |
|---|---|---|
| `supabase db reset`, `make gen-types` | Epic 5 | recréer la base de données, et générer ses types |

---

# Pour jouer et regarder des parties

## La simulation dans le navigateur

*La page `/simulation`, et l’index des cartes `/cards`.*

> Arrivée avec la [story 4.1.1](../../artifacts/stories/STORY-4.1.1-la-simulation-sur-une-page.md), le 2026-10-25.

**Tout ce que [`npm run match -- --scope local`](#npm-run-match) et [`npm run replay -- --scope local`](#npm-run-replay) font, dans une page** — avec le même plateau en texte et les mêmes verbes, **sur la même base**. Une partie commencée au terminal s'ouvre ici, et l'inverse, à condition que la page lise le même environnement — sa liste déroulante en haut à droite choisit `local` ou `prod`, comme `--scope`.

```bash
npm run dev
```

puis **<http://localhost:3000/simulation>**.

### Ce qu'on y voit

> Refaite à la [story 4.1.3](../../artifacts/stories/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md), après la recette à la main du 2026-10-25, puis **reprise le 2026-10-26** — voir l'annexe de cette story.

```
La simulation                                              --scope [ local ▾ ]

┌─ Les commandes                    ▾ ─┐  ┌─ Les mots du moteur          ▾ ──┐
│ Cliquez sur un exemple : il s’écrit  │  │ 19 listes · 187 mots · le détail │
│ dans le champ du bas.                │  │ est dans Docs/moteur/reference.md│
└──────────────────────────────────────┘  └──────────────────────────────────┘
        ↑ repliées au départ ; dépliées, un dépliant par verbe

┌─ 1 · Choisir un début de partie ─────────────────────────────────────────┐
│ Les pièces sont posées et les cartes sont données. Personne n’a joué.    │
│ ┌────────────────────────────┐                                           │
│ │ checkmate-in-the-corner  ▾ │                                           │
│ └────────────────────────────┘                                           │
│ 1 lower · 1 upper · lower commence · 0 terrain · 2 cartes…               │
│ … · seed 2026                                                            │
│ ▸ la position, en toutes lettres        ← repliée : trois lignes de mots │
│ [ écrire la ligne start-game-from ]  [ supprimer ce début de partie ]    │
└──────────────────────────────────────────────────────────────────────────┘

┌─ 2 · Jouer vos parties ──────────────────────────────────────────────────┐
│ Ce sont les vôtres, et vous seul les jouez.                              │
│ ┌──────────────────────────────────────────────────────────────────────┐ │
│ │ le mat du PRD        [ 🎬 en faire une démonstration ]  [ rejouer ]  │ │
│ │ 01a24585-d150 · 05/12 10:25 · 5 coups                                │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
│ [ mes parties · 3 ]   ← ouvre la fenêtre                                 │
└──────────────────────────────────────────────────────────────────────────┘

   la fenêtre :
   ┌─ Toutes vos parties ───────────────────────────────────────────────┐
   │ Cliquez une partie pour l’ouvrir.                                  │
   │ ☐  le mat du PRD  01a24585-d150  05/12 10:25  5 coups  ✎ ⊞ 🎬 🗑   │
   │ ☑  01994f12-7a01                 04/12 18:02  0 coups  ✎ ⊞ 🎬 🗑   │
   │ [ 🗑 supprimer 1 partie ]                                          │
   │                       ✎ renommer · ⊞ en faire un début de partie   │
   │                       🎬 en faire une démonstration · 🗑 supprimer │
   └────────────────────────────────────────────────────────────────────┘

┌─ 3 · Regarder une partie de démonstration ───────────────────────────────┐
│ Vous les regardez coup par coup. Personne n’y joue : celles que le jeu   │
│ livre, jamais ; celles que vous avez marquées, tant qu’elles le sont.    │
│ [ les démonstrations · 2 ]   ← vos démonstrations, puis celles du jeu    │
└──────────────────────────────────────────────────────────────────────────┘

┌─ Revoir « le mat du §11 du PRD » ────────────────────────┐
│ coup 3 sur 54 · une partie de démonstration              │
│ [ ⇤ début ] [ ← back ] [ next → ] [ ⇥ end ]              │
└──────────────────────────────────────────────────────────┘

┌─ ▸ Les cartes en jeu ────────────────────────────────────┐
│ le mat du §11 du PRD — cliquez sur une carte pour la lire│
└──────────────────────────────────────────────────────────┘

┌─ La partie ──────────────────────────────── [ vider ] ───┐
│ > lower consecrate:white                                 │
│   lower consecrates it white                             │
│                                                          │
│        a  b  c  d  e  f  g  h                            │
│    8   .  .  .  .  m  .  .  .                            │
│    1   T  .  .  .  .  .  .  a                            │
│                                                          │
│   turn 1 — lower to play, free · one activation left     │
│   …                                            ▲ ça suit │
└──────────────────────────────────────────────── le bas ──┘

  le mat du PRD >  ▌                              [ jouer ]
  Choisissez une partie, ou commencez-en une.
```

#### ⚠️ Deux choses différentes, et il faut les distinguer

| Ce que c'est | Où ça vit | Ce qu'on en fait |
|---|---|---|
| **une partie** | une ligne de la table `match` | elle porte des coups, elle change, on peut l'effacer |
| **un début de partie** | une ligne de la table `match_start` | il ne se joue jamais : on en **commence** une partie |
| **une partie livrée avec le jeu** | une ligne de `match` avec `shipped = true`, posée par le fichier de seed | **on la regarde, on n'y joue pas** : deux déclencheurs de la base refusent le moindre coup, et la moindre écriture |
| **une partie de démonstration** *(4.3.3)* | une ligne de `match` avec `demo = true`, marquée par un joueur | **on la regarde** aussi, un déclencheur refuse les coups — mais son joueur la démarque, la renomme et l'efface |

C'est pour ça qu'elles sont dans **deux cartes séparées** : *« Pourquoi différencier checkmate-in-the-corner des autres matchs affichés au-dessus ? On n'en comprend pas »* — l'utilisateur, le 2026-10-25, quand elles étaient collées l'une sous l'autre.

**Et ni l'une ni l'autre ne commence quoi que ce soit** : on commence une partie **en tapant `start-game` ou `start-game-from`** dans le champ du bas, comme tout le reste.

| | |
|---|---|
| **1 · choisir un début de partie** | une liste déroulante. Celle qu'on choisit montre **ce qu'elle contient** : les pièces, le camp qui ouvre, le terrain, les objets, les pioches, et **`seed`**, le nombre dont partent tous les tirages *(le mot du code, et c'est voulu : cette page n'a pas de joueur, elle a un testeur, qui lit aussi la colonne `seed` de `match_start` — tranché le 2026-12-06, après « graine 2026 » et « les tirages partent de 2026 », refusés tous les deux)* — tout **compté dans ce qui est enregistré**, rien n'y est écrit. Elle **ne commence rien** : un bouton **écrit** `start-game-from <nom>` dans le champ du bas, et c'est vous qui l'envoyez |
| **supprimer ce début de partie** | un bouton, et une confirmation. Sa ligne s'en va ; les parties déjà commencées depuis elle n'en souffrent pas, chacune en porte sa propre copie ; et un début **livré avec le jeu** ne s'efface pas du tout — la base le refuse *(4.3.1)* |
| **2 · jouer vos parties** *(redessinée le 2026-12-06)* | **la partie ouverte**, en clair — son nom, son identifiant, sa date, ses coups — et les **deux** boutons qu'on y a sous la main : **rejouer**, grisé quand elle ne porte aucun coup, avec la raison au survol ; et 🎬 **en faire une démonstration** *(4.3.3)*, qui demande son nom. Il n'y a **plus de liste déroulante** : *« pourquoi on a encore cette liste déroulante de merde ? »* |
| **la fenêtre, `mes parties · N`** | **toutes** les parties, une par ligne. On clique une ligne pour l'ouvrir, et chacune porte **quatre boutons** : ✎ renommer, ⊞ en faire un début de partie, 🎬 en faire une démonstration *(4.3.3)*, 🗑 supprimer. **« en faire un début de partie »** écrit la position **en base**, dans `match_start`, sous un nom qu'on tape, et elle apparaît aussitôt dans la carte du dessus |
| **les cases à cocher** *(4.3.4)* | pour en supprimer **plusieurs d'un coup** : un bouton apparaît, la confirmation **les nomme une par une**, et autant de `delete-game` partent que de parties cochées |
| **3 · regarder une partie de démonstration** *(4.1.7, élargie à la 4.3.3)* | **une troisième carte**, et c'est demandé en ces mots : *« attention la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*. Elle porte **deux sortes de parties**, et on ne fait que les regarder : celles que le jeu **livre** — `mate-in-nine`, la partie du §11 du [PRD](../PRD.md), du déploiement au mat —, qui ne portent **aucun bouton**, et **vos démonstrations**, marquées depuis la fenêtre du dessus ou depuis la carte 2, qui en portent **quatre** : renommer, en faire un début de partie, démarquer, supprimer. Sur une partie livrée, renommer et supprimer ne sont même pas dessinés : le paquet les refuserait, et montrer un bouton qu'on refusera est une promesse qu'on ne tient pas |
| **les cartes en jeu** *(4.1.5)* | la main et la pioche de chaque camp, **une pastille par carte**, et **cliquer une pastille ouvre la carte** — son fichier, tel qu'il est écrit dans le dépôt. **Le panneau est replié au départ**, et se déplie d'un clic sur son titre. Demandé en ces mots le 2026-10-28 : *« rajouter un lien par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre une popup et affiche les caractéristiques de la carte »*. ⚠️ **Les noms ne sont pas cherchés dans le texte affiché** : la page les reçoit en données, sinon `bolt` se ferait attraper au milieu d'un refus et les pastilles disparaîtraient en silence le jour où une phrase change. Le panneau **dit de quelle partie il parle**, parce qu'un rejeu ne parle pas de celle qui est ouverte — et pendant un rejeu, il montre la main **au coup atteint** |
| **la barre du rejeu** | elle n'apparaît que pendant un rejeu, **porte le nom de la partie dans son titre**, et dit **où l'on en est** : `coup 3 sur 54`, **et de quel groupe la partie vient** — « une partie de démonstration », « une des vôtres ». Quatre boutons : début, back, next, end. Flèches ← et → au clavier, hors des champs de saisie |
| **la partie** | **une seule fenêtre**, et tout y passe : la ligne tapée, puis **la réponse entière**, plateau compris, exactement comme au terminal. Elle suit le bas et se remonte pour relire. **Le bouton « vider »** la remet à zéro — c'est de l'affichage : **rien n'est effacé de la base**, la partie garde sa ligne et tous ses coups, et elle reste ouverte |
| **la ligne de saisie** | **le seul endroit où l'on tape**, et elle prend tout : on y écrit **exactement ce qu'on écrit au terminal, sans l'identifiant**. `start-game`, `start-game-from` et `delete-position` y partent **sans rien devant** — ils ne parlent d'aucune partie ouverte |
| **le mémo** | un dépliant par verbe, avec ses paramètres. **Cliquer un exemple le pose dans la ligne du bas**, sans son `<match>` de tête — la page met l'identifiant devant elle-même. **Tous les verbes**, sans exception |
| **l'index des mots du moteur** | les 19 listes et leurs 187 mots, lues du moteur lui-même. Le détail est dans [`Docs/moteur/reference.md`](../moteur/reference.md) |

### Ce qu'on y tape

Les **mêmes mots qu'au terminal**, moins l'identifiant de la partie :

| Au terminal | Dans la page |
|---|---|
| `npm run match -- --scope local start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` | `start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` |
| `npm run match -- --scope local start-game-from checkmate-in-the-corner` | `start-game-from checkmate-in-the-corner` — ou le bouton qui l'écrit |
| `npm run match -- --scope local delete-position checkmate-in-the-corner` | `delete-position checkmate-in-the-corner` — ou le bouton, qui demande confirmation |
| `npm run match -- --scope local <partie> lower consecrate:white` | `lower consecrate:white` |
| `npm run match -- --scope local <partie> show board upper` | `show board upper` |
| `npm run match -- --scope local <partie> at 3 upper endTurn` | `at 3 upper endTurn` |
| `npm run replay -- --scope local --from <partie>` | `replay --from <partie>` |
| `npm run replay -- --scope local next` | `replay next` |
| `npm run match -- --scope local <partie> rename-game "le mat du PRD"` | `rename-game "le mat du PRD"` — ou le bouton |
| `npm run match -- --scope local <partie> save-position mon-essai` | `save-position mon-essai` — ou le bouton **« en faire un début de partie »** |
| `npm run match -- --scope local <partie> delete-game` | `delete-game` — ou le bouton, qui demande confirmation |

#### ⚠️ Une seule fenêtre — corrigé le 2026-10-27

*« tout se répète, c'est complètement stupide ???? pourquoi tu n'affiches pas tout dans la même fenêtre ??? »* — l'utilisateur.

Il y en avait **deux** : un plateau redessiné en place, et le journal sous lui. Mais **chaque réponse de la commande porte déjà le plateau** — un `start-game` comme un `endTurn`, et on le voit en lançant `npm run match -- --scope local`. La page le redemandait donc au serveur après chaque ligne, et l'affichait une seconde fois, à l'identique.

Le second affichage est retiré. Ce qu'on y gagne, en plus de l'écran : **un aller-retour au serveur en moins par ligne jouée**.

#### ⚠️ Un seul champ, et il prend tout — corrigé le 2026-10-27

*« vire cet input … c'est plus source d'erreurs qu'autre chose, c'est très mal conçu. Quand on démarre une partie on la démarre en tapant toute la commande et non pas seulement "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" dans l'input en faisant "sauter" le start-game !!!! On garde qu'un seul input c'est suffisant pour entrer nos commandes »* — l'utilisateur.

La veille, une carte « Commencer une partie » portait un champ qui prenait une position **sans son verbe** : on y collait `a1:thief@lower/…` et la page ajoutait `start-game` elle-même. C'était une syntaxe de plus, qui n'existe ni au terminal ni dans le mémo.

**Ce champ est supprimé, et la carte avec lui.** Il reste la ligne du bas, qui prend `start-game` et `start-game-from` comme elle prend le reste.

**Les guillemets tiennent quand même, comme dans un shell** — pour `rename-game "le mat du PRD"`, et pour une position tapée au terminal. Une position porte plusieurs pièces séparées par des espaces : sans guillemets, la seconde arriverait là où `start-game` attend le camp qui ouvre, et la commande répondrait *« not a side: e8:mage@upper/hero:mage »*. Les guillemets simples marchent aussi.

**L'identifiant est donné à chaque appel** — la règle de la story 3.8.4 tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts de celui qui tape. Elle le peut parce qu'elle **reste ouverte**, là où chaque `npm run match -- --scope local` est un processus neuf qui meurt aussitôt et ne retient rien.

**Et sans partie ouverte, elle ne devine rien non plus** : elle le dit sous la ligne — *« Choisissez une partie, ou commencez-en une. »* — et n'envoie rien.

### Sept choses que le terminal ne fait pas

1. **L'identifiant se donne une fois**, en choisissant une partie dans la liste ou en en créant une.
2. **Les lignes déjà tapées se rappellent** — flèche haut et flèche bas, comme dans un shell.
3. **Des boutons écrivent la ligne à votre place** — rejouer, renommer, en faire un début de partie, supprimer, et les cinq verbes du rejeu.
4. **Le mémo est à côté de la ligne**, et ses exemples se recopient d'un clic.
5. **Supprimer demande confirmation**, et la confirmation nomme la partie et son nombre de coups.
6. **Vider remet l'affichage à zéro** sans rien effacer de la base : la partie garde sa ligne et tous ses coups.
7. **Les débuts de partie se lisent et s'effacent** à la souris, avec ce qu'ils contiennent sous les yeux ; au terminal il faut les afficher un par un.

Rien d'autre ne change. **Aucun verbe ne lui appartient** : la page envoie la ligne, le serveur appelle `answer()`, et c'est la même fonction que la ligne de commande appelle.

### La même base que le terminal

Une partie commencée au terminal **s'ouvre dans la page**, et l'inverse :

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner   # au terminal
#   … on la joue dans la page, jusqu'au mat …
npm run replay -- --scope local --from <partie>                     # et on la relit au terminal
```

Les deux lisent et écrivent **la même base**, dans le même environnement, et il n'en existe aucune copie.

### L'environnement de la base — le choix se fait sur la page

*(Story 4.2.2, réduite à la 4.3 : il y avait deux listes déroulantes, `--store` et `--scope`. L'utilisateur a retiré la première — « tu me vires cette merde puisque la base est le choix par défaut ».)*

En haut à droite, **à côté du titre**, une liste déroulante porte le mot du terminal. *(Elle avait une carte à elle jusqu'au 2026-12-06 : *« ça bouffe un espace totalement déraisonnable »*.)*

| | |
|---|---|
| `--scope` | `local` ou `prod`, et **« choisissez » tant qu'on n'a pas choisi** |

C'est exactement ce que `npm run match -- --scope local` fait, et les deux passent par la **même relecture** : prendre la base sans dire l'environnement est refusé des deux côtés, avec la même phrase — *« --scope local or prod is needed: it is never guessed »*.

Ce que le choix change, tout de suite :

- **la liste des parties** n'est plus la même, donc celle qui était ouverte se referme ;
- un refus qui ne trouve pas une partie dit **où elle aurait dû être** : *« the database — local »*.

> ### ⚠️ Le choix part à chaque fois, il n'est rangé nulle part
>
> Chaque ligne envoyée porte ce mot, comme chaque commande du terminal porte son option. Si le serveur se souvenait, une requête perdue laisserait les deux côtés en désaccord sur l'environnement.
>
> ### ⚠️ Et c'est le serveur qui ouvre la base, jamais le navigateur
>
> Écrire demande la clé de service, qui passe le RLS. Le navigateur n'envoie qu'un mot — `local` —, qui n'est pas un secret.

#### Les deux variables, dans `.env.local` à la racine

Les mêmes que pour le terminal, et **le même fichier** : `apps/web/next.config.ts` le lit, parce que Next.js ne lit de lui-même que celui du dossier de l'application.

⚠️ **Il y en avait un second, dans `apps/web/`**, posé par le modèle Supabase, et il portait **l'ancien port 54321** : la page ouvrait une base qui n'existait plus pendant que les commandes ouvraient la bonne. Il a été retiré le 2026-12-01 — **un seul fichier, à la racine**.

### Ailleurs que dans le dépôt — `CARD_SIMULATION`

```bash
CARD_SIMULATION=$(mktemp -d) npm run dev
```

**Depuis la 4.3, cette variable ne détourne plus les parties** : elles vivent en base, et c'est `--scope` qui sépare les environnements. **Depuis la 4.3.1 elle ne détourne plus qu'une chose** : le signet du rejeu, `replay.json`. Un agent qui veut ne rien laisser derrière lui travaille donc **en `--scope local`, et efface ses parties** — voir [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

### Deux limites, dites franchement

- **Elle ne marche qu'en local.** La base qu'elle sait joindre est celle de la machine : il faut que `npm run db:start` tourne. Une base **déployée** viendra plus tard.
- **Elle ne demande aucun compte.** Le modèle Supabase renvoie vers la connexion tout ce qui n'est ni `/`, ni `/login`, ni `/auth` ; `/simulation`, sa route et `/cards` en sont exemptées (`apps/web/lib/no-account.ts`). Ce sont des outils de développement : ils n'ont pas d'utilisateur. ⚠️ **Et elles lisent la base avec la clé de service** *(4.4)*, justement parce qu'elles n'ont pas de session — c'est ce qui les garde ouvertes sans compte.

### L'index des cartes — `/cards`

> Story 4.1.5, demandée le 2026-10-28 : *« un index de toutes les cartes qui s'affichent dans une autre page […] je veux avoir un visuel par classe et par carte avec un dépliant pour chacune des cartes »*.

Une page à côté de celle-ci. **Les 39 cartes, rangées par classe**, chacune dans un dépliant qui montre son fichier.

⚠️ **Elle lit les cartes dans la base** *(4.4)*, plus dans `packages/cards/`. Donc elle a un environnement, comme tout le reste :

| Ce qu'on ouvre | Ce qu'on voit |
|---|---|
| `/cards` | les cartes de **`local`** — l'environnement où l'on essaie, jamais celui des vraies données. C'est le même défaut que la simulation, et c'est voulu : **toute adresse sans paramètre doit ouvrir quelque chose** — une adresse tapée à la main, un signet, un lien gardé dans un compte rendu. *(La raison écrite ici jusqu'au 2026-12-07 était « la page d'accueil met `/cards` en lien tout court » : elle porte `?scope=local` depuis les deux liens.)* |
| `/cards?scope=prod` | celles de `prod`. **C'est le seul chemin qui les lit** : sans lui, les 43 lignes que le seed y pose ne seraient regardées par personne |
| `/cards?scope=nimportequoi` | la phrase du terminal, à la place des cartes — `nimportequoi is not scope: pick local or prod`. Pas une page d'erreur |

**Et elle dit sur quel environnement elle est, en haut à droite** *(tranché par l'utilisateur le 2026-12-07 : « Deux liens en haut »)*. Deux liens, `local` et `prod` ; celui qu'on regarde est encadré, l'autre se clique. *(Jusqu'à cette date la page ne le disait pas, et on n'en changeait qu'en tapant l'adresse.)*

```
the cards       39 cartes · 6 classes      --scope [local] prod

┌─ Cartes communes ─────────────────────────────── 17 cartes ─┐
│ ▸ archer           3 generic  unité  v1                     │
│ ▾ sentinel          3 generic  unité  v1        [ copier ]   │
│     {                                                       │
│       "id": "sentinel",                                      │
│       "cost": { "generic": 3 },                             │
│       "unit": { "coverage": { "shape": "cross",             │
│                               "range": 2 } }                │
│     }                                                       │
└─────────────────────────────────────────────────────────────┘

┌─ Guerrier ───────────────────────────────────────  0 cartes ┐
│ aucune carte pour l'instant                                 │
└─────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| **les six classes, toutes nommées** | même celles sans carte. Le Guerrier et le Voleur n'en ont aucune au 2026-10-30, et une page qui les cacherait laisserait croire que le jeu en compte quatre. La liste vient du moteur, jamais retapée |
| **la ligne repliée** | l'identifiant de la carte — **c'est son nom, il n'y en a pas d'autre** —, son prix une pastille par couleur, ce qu'elle est *(unité, sort, ou les deux)*, et le numéro de sa version |
| **le dépliant** | **le fichier de la carte, au caractère près** : indenté à deux espaces, coloré, et un bouton qui le copie. Un test tient cette égalité, carte par carte |
| **un dépliant par section** | ouvrir une carte du Mage ne referme pas celle du Druide : on peut comparer deux cartes de deux classes côte à côte |

⚠️ **Rien n'est traduit** : *« de manière brute ce que présente la carte dans le json »*. **Écrire une carte en français est la [story 4.1.6](../../artifacts/stories/STORY-4.1.6-une-carte-ecrite-en-francais.md)**, et l'utilisateur l'a voulue après celle-ci. La couleur d'un prix s'écrit donc avec le mot de la carte — `3 generic`, `2 white` — et pas « 3 gris » : la liste des couleurs **n'est pas fermée**, elle vient des réglages, et une table de noms français se périmerait en silence à la première couleur ajoutée.

**La même carte s'ouvre depuis la simulation**, en cliquant une pastille du panneau « Les cartes en jeu ».

### Et le vrai plateau ?

Il arrive aux stories 4.3 à 4.5, en Babylon.js. **Cette page garde le texte, pour toujours** : c'est son intérêt. Quand une partie tournera mal en 3D, on voudra la relire ici.

## `npm run match`

*Jouer une partie dans le terminal.*

**On joue une partie coup par coup, en tapant une commande par coup.** La commande applique le coup, affiche ce que le moteur a répondu et le plateau, puis enregistre la partie. On joue les deux camps soi-même.

**Chaque partie a un identifiant**, que `start-game` affiche quand il la crée : par exemple `01a236b4-d344-7e64-9c42-0a029cb48228`. Toutes les autres commandes commencent par cet identifiant. On sait donc toujours sur quelle partie on joue, et on reprend une partie inachevée simplement en tapant son identifiant.

Pour revoir ensuite une partie jouée, coup par coup, sans rien y changer, c'est [`npm run replay -- --scope local`](#npm-run-replay).

> Pour apprendre à jouer une partie du début à la fin, il faut lire [`Docs/moteur/simulation.md`](../moteur/simulation.md). Ce fichier-ci décrit chaque verbe et chaque fichier de la commande.

### Toutes les commandes de `match`

`<partie>` est l'identifiant que `start-game` ou `start-game-from` a affiché.

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run match -- --scope local start-game "<position>" [camp qui commence]` | [commence une partie](#commencer-une-partie--start-game) sur ce plateau, et affiche son identifiant |
| `npm run match -- --scope local start-game-from checkmate-in-the-corner` | [commence une partie](#partir-dun-début-de-partie--start-game-from) à partir d'un **début de partie** que la base porte, et affiche son identifiant |
| `npm run match -- --scope local <partie> lower deck snare,bolt,archer` | [donne sa pioche](#donner-sa-pioche-à-un-camp--camp-deck) au camp bas, avant le premier coup |
| `npm run match -- --scope local <partie> show board` | [réaffiche le plateau](#revoir-le-plateau--show-board), sans rien jouer |
| `npm run match -- --scope local <partie> show board lower` | [réaffiche le plateau tel que le camp bas le voit](#revoir-le-plateau-tel-quun-camp-le-voit--show-board-camp) |
| `npm run match -- --scope local <partie> show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp-en-jouant) du camp bas |
| `npm run match -- --scope local <partie> lower where snare` | [affiche les cases où le camp bas peut jouer cette carte](#voir-où-une-carte-peut-être-jouée--camp-where-carte), sans la jouer |
| `npm run match -- --scope local <partie> lower consecrate:white` | [joue une action](#jouer--camp-action) pour le camp bas |
| `npm run match -- --scope local <partie> at 3 lower move:c2:c3` | [repart du coup 3](#repartir-dun-coup-plus-ancien--at) dans une nouvelle partie, et y joue cette action |
| `npm run match -- --scope local <partie> rename-game "le mat du PRD"` | [pose un nom libre](#nommer-une-partie--rename-game) sur la partie — son identifiant ne bouge pas |
| `npm run match -- --scope local <partie> save-position mon-essai` | [garde sa position](#sauvegarder-une-position-comme-situation-de-départ--save-position) comme situation de départ, réutilisable par `start-game-from` |
| `npm run match -- --scope local <partie> delete-game` | [efface la partie](#effacer-une-partie--delete-game) — sa ligne, ses coups, et sans retour |
| `npm run match -- --scope local delete-position a-start-of-mine` | [efface un début de partie](#effacer-une-situation-de-départ--delete-position) — sa ligne dans la base, et sans retour |

### Chaque commande de `match`, avec un exemple

Toutes les sorties de cette partie sont copiées du terminal. Elles se suivent : c'est la même partie, commande après commande.

> ### ⚠️ Certains identifiants de cette page ne se recopient pas
>
> *Relevé le 2026-12-02, relecture de la story 4.3.*
>
> Les sorties de la promenade ci-dessous viennent d'une partie jouée aujourd'hui, et son identifiant est un **`uuid` de version 7** : `01a236b4-d344-7e64-9c42-0a029cb48228`, ce que `start-game` affiche depuis la story 4.2.
>
> **Mais quatre blocs plus bas sont des archives** — ceux des parties dérivées *(`at`)*, de `show-board` et de `where` —, pris quand un identifiant était une **date** : `2026-10-21T16-12-58-397Z`. Recopier une de leurs lignes donne, et c'est normal :
>
> ```
> there is no match called 2026-10-21T16-12-58-397Z: look in the database — local
> ```
>
> On tape à la place l'identifiant que son propre `start-game` vient d'afficher. Les plateaux et les phrases du moteur, eux, n'ont pas changé : c'est pour eux que ces blocs sont là.

#### Commencer une partie — `start-game`

```bash
npm run match -- --scope local start-game "<position>" [camp qui commence]
```

On écrit les pièces du plateau ([comment écrire une position](#écrire-une-position)). Le camp qui commence est facultatif : sans lui, c'est le camp bas.

Exemple : un héros Voleur en e1, un héros Mage en e8, un piège caché du camp haut en b3, et le camp haut qui commence.

```
$ npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief b3:killer@upper/hidden e8:mage@upper/move-1/hero:mage" upper
saved 01a236b4-d344-7e64-9c42-0a029cb48228

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  ×  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero
  ×  b3  upper's killer — an object, and it goes once it has served, and the other camp does not see it

turn 1 — upper to play, consecrating · awaiting a colour
lower  crystals none · hand none · deck 0
upper  crystals none · hand none · deck 0
to start again from here: b3:killer@upper/hidden e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage
```

`01a236b4-d344-7e64-9c42-0a029cb48228` est l'identifiant de la nouvelle partie. Toutes les commandes suivantes de cet exemple commencent par lui.

#### Partir d'un début de partie — `start-game-from`

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner
```

On garde une fois la position et les pioches qu'on veut retrouver — c'est un **début de partie** —, et on en commence autant de parties qu'on veut. Voir [les débuts de partie](#les-débuts-de-partie).

#### Donner sa pioche à un camp — `<camp> deck`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck snare,bolt,archer,blink,second-wind
lower got 5 cards — 4 in hand, 1 in deck
```

Le camp bas reçoit cinq cartes. Les quatre premières vont dans sa main, la cinquième reste dans la pioche. La sortie redessine le plateau sous cette phrase, et la ligne du camp bas devient :

```
lower  crystals none · hand snare, bolt, archer, blink · deck 1
```

**La phrase du haut compte sur le moteur**, elle ne recopie pas ce qui a été tapé *(story 4.1.5)*. Une main est les `handSize` premières cartes de la pioche — **4** dans les réglages du PRD — donc trois cartes données atterrissent **toutes** en main et la pioche reste vide :

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper deck snare,bolt,archer
upper got 3 cards — 3 in hand, 0 in deck
```

C'était la question de l'utilisateur, le 2026-10-28 : *« l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »*. La phrase dit les deux nombres côte à côte.

La pioche se donne **avant le premier coup** de la partie.

#### Revoir le plateau — `show board`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show board
```

Affiche le même plateau qu'après le dernier coup, sans rien jouer. Il montre tout, y compris le piège caché en b3.

#### Revoir le plateau tel qu'un camp le voit — `show board <camp>`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show board lower
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero
  …
```

Le camp bas ne voit pas le piège caché du camp haut : b3 est vide pour lui. C'est la seule différence avec `show board`.

#### Voir la main et la pioche d'un camp — `show deck <camp>`, en jouant

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show deck lower
lower
  hand    snare v1, bolt v1, archer v1, blink v1
  deck    second-wind v1          (in drawing order)
```

**Le numéro est la version de la carte** *(4.1.4)*, celle que la partie a figée quand on lui a donné sa pioche. Il est **écrit avec la partie**, jamais déduit — c'est ainsi qu'on sait laquelle a servi. Une partie d'avant la story n'en a pas écrit : elle n'affiche que les noms, ce qui est la réponse honnête.

#### Voir où une carte peut être jouée — `<camp> where <carte>`

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where snare
```

Affiche les cases sur lesquelles le joueur aurait le droit de cliquer pour jouer cette carte, sans la jouer. Voir [`where` en détail](#where--les-cases-où-une-carte-peut-être-jouée).

#### Jouer — `<camp> <action>`

```
$ npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper consecrate:white
upper consecrates it white
upper has nothing left to draw
…
turn 1 — upper to play, free · one activation left
```

Le camp haut donne la couleur blanche au cristal qu'il vient de gagner. La liste des actions est dans [« Les dix actions »](#les-dix-actions).

On peut jouer plusieurs actions en une commande, séparées par une virgule : `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 upper move:e8:e7,endTurn`.

#### Nommer une partie — `rename-game`

Une partie s'appelle par l'heure de sa création, et c'est illisible. On lui pose un nom :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 rename-game "le mat du PRD"
# → renamed 01a236b4-d344-7e64-9c42-0a029cb48228 — le mat du PRD
```

**L'identifiant ne bouge jamais** : c'est toujours lui qu'on tape, et c'est lui qui est la clé de la ligne. Le nom est là pour s'y retrouver — la page `/simulation` l'affiche en gros, et l'identifiant en petit dessous.

Les guillemets sont ceux du shell : sans eux, `rename-game le mat du PRD` marche aussi, les mots sont recollés.

#### En faire une partie de démonstration — `demo-game` et `undemo-game`

*(Story 4.3.3, demandée en ces mots le 2026-12-04 : « est-ce qu'il y a une manière — toujours à partir de l'interface — de sauvegarder une partie comme "partie de démonstration" », puis « on devrait pouvoir le faire ».)*

Une partie marquée **quitte vos parties** pour la carte « Regarder une partie de démonstration ». On la rejoue coup par coup, et **plus aucun coup ne s'y ajoute** :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 demo-game "le mat du PRD"
# → 01a236b4-d344-7e64-9c42-0a029cb48228 is a demonstration match now — le mat du PRD

npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower endTurn
# → 01a236b4-d344-7e64-9c42-0a029cb48228 is a demonstration match:
#   undemo-game it first, or play from a move with at
```

| | |
|---|---|
| **le nom est obligatoire** | une liste de démonstrations qui n'afficherait que des uuid ne servirait à rien. La commande le refuse, et la base aussi, par une contrainte |
| **une partie en cours se marque** | c'est le cas courant : on vient de jouer le mat, on le garde. Marquer la gèle là où elle en est |
| **on la démarque** | `undemo-game`, et elle revient dans vos parties sous le même nom. Un clic de trop n'est pas définitif |
| **on l'efface** | par `delete-game`, comme les autres. Pas besoin de la démarquer d'abord |
| **on en dérive une partie neuve** | `at <n>` écrit dans une partie **nouvelle**, qui n'est pas une démonstration : c'est la façon de repartir d'une position qu'on montre, sans l'abîmer. Elle prend le nom de la démonstration **suivi d'un numéro** — `le mat du PRD (2)`, puis `(3)` si on dérive encore — pour qu'aucune liste ne montre deux lignes du même nom *(tranché le 2026-12-06)* |

> ### ⚠️ Ce n'est pas une partie livrée avec le jeu
>
> | | Qui l'écrit | Ce qu'on peut en faire |
> |---|---|---|
> | **une partie de démonstration** | un joueur, depuis la page ou le terminal, dans **son** environnement | la démarquer, la renommer, l'effacer |
> | **une partie livrée avec le jeu** | le [fichier de seed](#le-fichier-de-seed--ce-que-le-dépôt-livre), en SQL, la même pour tout le monde | rien : deux déclencheurs refusent toute écriture |
>
> Les deux sont dans la même carte de la page, parce qu'on ne fait que les regarder. C'est ce qu'on peut en faire qui les sépare, et chaque ligne porte ses boutons.

#### Sauvegarder une position comme situation de départ — `save-position`

L'inverse exact de `start-game-from` : l'un lit un début de partie, l'autre en écrit un.

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position mon-essai
# → saved the start of a match called mon-essai — 2 pieces, upper opens, seed 210780621
#   start again with: start-game-from mon-essai
#   crystals and the turn are not kept: a situation is a start-game
```

Ce qu'il écrit : **le plateau**, le **camp au trait** (pour que la partie continue au lieu de recommencer), ce que chaque camp **possède** — sa main puis sa pioche —, et la **graine**, pour que la situation se rejoue pareil.

**Ce qu'il ne garde pas**, et la commande le dit : les cristaux, le numéro du tour et la phase. Une situation est un **départ**.

`at <n>` est accepté, et garde la position **telle qu'elle était à ce coup-là** :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 3 save-position avant-la-bourde
```

**Un nom déjà pris est refusé, jamais écrasé** — `there is already a start of a match called mon-essai: pick another name`. On en choisit un autre, ou on efface l'ancien avec [`delete-position`](#effacer-une-situation-de-départ--delete-position).

Le nom **est la clé** du début de partie : c'est lui qu'on tape après `start-game-from`, donc il ne porte que des minuscules, des chiffres et des tirets.

#### La partie que le dépôt livre

`mate-in-nine` est **la partie du §11 du [PRD](../PRD.md)**, du déploiement au mat : neuf tours, 54 coups, des cartes jouées, et `{ "winner": "lower", "because": "checkmate" }` au dernier. Elle est **écrite dans le fichier de seed**, `supabase/migrations/20261129120100_seed_data_matches.sql`, et `npm run db:reset` la pose en base avec les autres migrations.

Ses coups ne s'inventent pas : ils viennent de `packages/cards/armies-deployed.test.ts` *(story 3.20)*, rejoués ligne à ligne par cette commande. **Et un test la rejoue** — `packages/simulation/src/replays.test.ts`, qui la lit en base — parce qu'une partie livrée est figée là où le moteur ne l'est pas : le jour où une règle change, elle cesserait de mater **en silence**.

> ⚠️ **On n'y joue pas, et c'est la base qui le refuse.** Deux déclencheurs : l'un refuse qu'on lui ajoute un coup, l'autre qu'on change sa ligne. Sans eux, « on la regarde, on n'y joue pas » ne serait qu'une politesse de l'écran.

> ### ⚠️ `keep-as` n'existe plus — story 4.3.1
>
> Le verbe prenait une partie qu'on venait de jouer et l'écrivait dans `packages/simulation/replays/<nom>/match.json`, un dossier commité, que `npm run db:seed` posait ensuite en base. **Les deux ont disparu** : les parties que le dépôt livre sont écrites dans le fichier de seed, et il n'y a plus de commande de seed.
>
> Les mots de l'utilisateur, le 2026-12-02 : *« les fichiers locaux doivent disparaitre »*, et *« il faut un fichier de seed dédié »*. Le verbe avait servi **une fois**, en octobre, pour faire entrer la partie du §11 dans le dépôt — elle y est.
>
> Pour en livrer une deuxième, il faudra écrire ce qu'il faut à ce moment-là, en sachant à quoi ça sert.

#### Effacer une partie — `delete-game`

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 delete-game
# → deleted 01a236b4-d344-7e64-9c42-0a029cb48228 — 1 move, and everything that was kept of it
```

**Tout ce qui était gardé d'elle** s'en va : sa ligne, et ses coups un par un. Un rejeu ouvert sur elle s'arrête avec elle — son signet, lui, est un fichier à la racine de la simulation *(4.1.7)*, et c'est le seul fichier que la simulation écrive encore.

Ça marche aussi sur une partie dont le journal est **illisible** — c'est même le premier cas qui le demande : jusqu'ici le message disait *« delete it »* et aucune commande ne le pouvait.

> ⚠️ **`delete-game` ne vaut que pour une partie.** Un début de partie s'efface avec `delete-position`, juste en dessous — et c'est un verbe à part exprès : ce sont deux choses différentes, dans deux tables différentes, et `delete-position` ne nomme aucune partie.

#### Effacer une situation de départ — `delete-position`

```bash
npm run match -- --scope local delete-position a-start-of-mine
# → erased the start of a match called a-start-of-mine
```

**Sa ligne s'en va, et rien d'autre** — aucun fichier n'est touché. Trois choses à savoir :

- **Aucune partie n'en souffre.** Une partie copie la position chez elle au moment où elle commence. Effacer le début dont elle vient ne la rend pas injouable.
- **Le verbe ne nomme aucune partie**, comme `start-game` et `start-game-from` : il ne parle pas d'une partie, il parle d'un début de partie.
- **Un début livré avec le jeu ne s'efface pas** *(4.3.1)* : le verbe le refuse — `armies-deployed is a start of a match shipped with the game: it can be started from, not erased`. Il est écrit dans le fichier de seed, et l'effacer ferait diverger la base du dépôt en silence. La base le refuse aussi, par un déclencheur ; ce refus-ci existe pour que le joueur lise une phrase qui parle de son jeu au lieu d'une erreur de Postgres *(recette du 2026-12-03)*.

> ⚠️ **Une porte.** Le nom doit être un de ceux que la base liste **elle-même** — donc ni `..`, ni `.`, ni un chemin. Les mots qui arrivent là viennent d'un corps de requête : rien n'est construit à partir d'eux.

> ⚠️ **Décidé deux fois, et dans les deux sens.** Le 2026-10-25 l'utilisateur répondait *« non — git s'en occupe »* ; le 2026-10-27, après avoir utilisé la page, il a demandé *« une liste déroulante qu'on doit également pouvoir supprimer »*. Les deux phrases sont dans l'annexe 3 de `artifacts/stories/STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md`.

### Reprendre une partie inachevée

Il suffit de taper la commande suivante avec l'identifiant de la partie. Elle reprend là où on s'était arrêté, même si d'autres parties ont été commencées depuis :

```bash
npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower endTurn
```

Pour retrouver l'identifiant d'une ancienne partie, on ouvre la page `/simulation`, qui les liste avec leur nom libre. Un identifiant commence par la milliseconde où la partie est née, donc les parties se trient dans l'ordre où on les a créées.

### Repartir d'un coup plus ancien — `at`

Pour essayer une autre suite à partir d'un coup donné, on écrit `at` et le numéro du coup juste après l'identifiant. La partie d'origine n'est pas modifiée : la commande crée une **nouvelle partie**, qui reprend les coups jusqu'à celui-là, puis joue la nouvelle action.

```
$ npm run match -- --scope local 2026-10-21T16-12-58-397Z at 1 upper endTurn
2026-10-21T16-12-58-397Z derives at move 1 — the new match is 2026-10-21T16-12-59-992Z
…
```

Ici, la partie d'origine compte trois coups. La nouvelle, `2026-10-21T16-12-59-992Z`, garde le premier et joue `upper endTurn` à la place du deuxième. On continue ensuite la nouvelle partie avec son propre identifiant.

`at` marche aussi avec `show` et `where`, pour regarder la partie à ce coup-là sans rien jouer : `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 show board`.

`at 0` veut dire : avant le premier coup. Le dernier numéro possible est le nombre de coups joués ; avec lui, la commande joue normalement, à la fin de la partie.

**Si le coup est refusé, aucune partie n'est créée.** On tape `at` sans voir le plateau à ce coup-là, donc on se trompe souvent — et une partie qui ne contiendrait qu'un refus ne servirait à rien. La commande affiche le refus, et rien n'est écrit en base :

```
$ npm run match -- --scope local 2026-10-24T13-35-23-918Z at 1 lower move:a1:a2
2026-10-24T13-35-23-918Z derives nothing at move 1: the move was refused

refused move a1 a2 by lower: it is not lower to play
…
```

*(C'est la seule exception à la règle juste au-dessous, « un coup refusé est quand même écrit dans le journal » : ici il n'y a pas encore de journal où l'écrire.)*

### Les débuts de partie

Une position de cinq pièces fait déjà quarante caractères, et il faut encore donner les deux pioches. Pour ne pas tout retaper, on la garde une fois comme **début de partie**, et `start-game-from <nom>` en commence autant de parties qu'on veut.

**Un début de partie est une ligne de la base**, dans la table `match_start` *(story 4.3)*. On l'y met de deux façons : `save-position <nom>` depuis une partie en cours, ou — pour ceux que le dépôt livre — **le fichier de seed**, que `npm run db:reset` joue avec les autres migrations *(4.3.1)*. **`start-game-from`, lui, ne lit que la base.**

Voici le début de partie que le dépôt livre sous le nom `checkmate-in-the-corner`, tel que son fichier l'écrit :

```json
// ce que le fichier de seed écrit pour checkmate-in-the-corner, en JSON
{
  "position": "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "decks": {
    "lower": ["snare", "bolt"],
    "upper": []
  },
  "seed": 2026
}
```

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner
→ saved 01a23670-7988-78d4-ae43-69f29dd9a974 — from the start of a match called checkmate-in-the-corner
```

La partie obtenue est exactement celle qu'on aurait obtenue en tapant la position et les deux pioches à la main.

| La clé | Ce qu'elle contient |
|---|---|
| `position` | **obligatoire** — le plateau, sur une ligne, comme on l'écrirait après `start-game` |
| `opening` | facultative — le camp qui ouvre, `lower` ou `upper`. Sans elle, c'est le camp bas |
| `decks` | facultative — la pioche de chaque camp. Un camp absent joue sans pioche |
| `seed` | facultative — le nombre dont partent les tirages au sort. Avec la même valeur, la partie tire les mêmes cases à chaque fois. Sans elle, la commande en prend une au hasard |

**Il n'y a pas de clé pour la main.** La main, ce sont les quatre premières cartes de la pioche (voir plus bas). Une clé de plus permettrait d'écrire une carte en main qui ne serait pas dans la pioche. Pour commencer avec une carte en main, on la met en tête de la pioche.

**Une clé inconnue arrête la commande, et elle la nomme.** Sans ça, `deck` écrit à la place de `decks` lancerait la partie avec deux pioches vides, sans prévenir.

**Le nom dit ce que le début de partie contient** : `checkmate-in-the-corner`, pas `payload-1`. Un test refuse un nom qui contient un chiffre.

**Les deux débuts que le dépôt livre sont écrits dans le fichier de seed** *(4.3.1)*, et `npm run db:reset` les pose en base. Ils portent `shipped = true`, et la base refuse qu'on les change ou qu'on les efface. Celui qu'on a écrit soi-même avec `save-position` porte `shipped = false` : il s'efface, et rien ne le remet.

⚠️ **Et un début de partie gardé par `save-position` n'apparaît sur la page `/simulation` que si elle lit le même environnement** — la liste déroulante en haut à droite choisit `local` ou `prod`, comme `--scope`.

### La pioche, et la main qui en vient

**On donne une seule liste par camp : sa pioche.** La commande met les quatre premières cartes dans la main, comme au début d'une vraie partie, et le reste forme la pioche. Le moteur ne mélange jamais rien : **on choisit donc sa main en choisissant l'ordre de la pioche.** Une carte qu'on veut essayer tout de suite, on la place parmi les quatre premières.

Un camp sans pioche joue seulement avec les pièces du plateau. C'est ce qu'il faut pour étudier un mat.

**La pioche se donne avant le premier coup.** Ensuite, la commande la refuse.

### Les cartes de la simulation

```json
// packages/simulation/cards.json
{ "cards": ["archer", "pikeman", "snare", "second-wind", "blink", "bolt"] }
```

Ce fichier liste les **identifiants** des cartes qu'on peut utiliser dans une partie. On le tient à jour à la main ; la commande va chercher la définition de chaque carte dans `packages/cards/`, **à sa version courante**. Pour retirer une carte de la simulation, on retire sa ligne.

⚠️ **Ce n'est pas une pioche, et ce n'est plus ce qu'une partie emporte** *(4.1.4)*. Il dit ce qu'une pioche a le droit de nommer, et ce que `<camp> where <carte>` accepte de regarder. Ce qu'une partie garde à côté d'elle, ce sont les cartes de ses **pioches**, pas cette liste.

Un identifiant qu'on ne trouve dans aucun fichier de `packages/cards/` arrête la commande, qui le nomme. Cela attrape une faute de frappe, ou une carte qui a été supprimée.

### Les parties vivent dans la base — `--scope`

*(Story 4.3. Avant elle, une partie était un dossier de fichiers, et `--store db` demandait la base. L'utilisateur l'a tranché : « on va transférer les parties dans la base je ne veux plus de fichier en local ». Donc il n'y a plus de choix, et `--store` n'existe plus.)*

```bash
npm run match -- --scope local start-game "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero"
# → saved 01a22806-e06e-7ccb-b84a-e83665923523

npm run match -- --scope local 01a22806-e06e-7ccb-b84a-e83665923523 lower consecrate:white
npm run match -- --scope local 01a22806-e06e-7ccb-b84a-e83665923523 show board
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit et on écrit | **aucune** |

#### ⚠️ L'environnement ne se devine jamais

```bash
npm run match -- show board
# → --scope local or prod is needed: it is never guessed
```

**La même base porte les deux environnements** — c'est tout l'intérêt de la colonne `scope`. Une valeur devinée ferait lire `local` à qui voulait `prod`, ou, dans l'autre sens, **écrire dans les vraies parties**. Donc la commande refuse et nomme les deux valeurs.

#### ⚠️ Ce qu'on y perd, dit franchement

**Jouer un coup demande maintenant que la base tourne**, donc Docker. C'était précisément la raison d'être du support fichier à la story 4.2, et on revient dessus sciemment : l'utilisateur ne veut plus de deux endroits où une partie peut être.

`npm run db:start` monte la base locale — voir [« Les cinq commandes `db:*` »](#les-cinq-commandes-db).

#### De quoi la base a besoin

| Variable | À quoi elle sert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | l'adresse de la base — le même nom que l'application emploie déjà |
| `SUPABASE_SERVICE_ROLE_KEY` | la clé qui passe le RLS |

```bash
npm run match -- --scope local show board
# → the database needs SUPABASE_SERVICE_ROLE_KEY: set it and try again
```

##### On ne les retape pas — elles vivent dans `.env.local`

`npm run match -- --scope local` et `npm run replay -- --scope local` **lisent `.env.local` à la racine du dépôt** avant tout le reste, donc les deux variables se posent **une fois** :

```bash
# .env.local — ignoré par git, parce que la clé est un secret
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54421
SUPABASE_SERVICE_ROLE_KEY=<ce que supabase status affiche>
```

[`.env.example`](../../.env.example) porte les deux noms sans leurs valeurs, et lui est commité : il dit quoi remplir.

- **Ce qui est déjà dans l'environnement gagne**, donc parler à une autre base pour une seule commande reste possible :
  ```bash
  NEXT_PUBLIC_SUPABASE_URL=https://ailleurs.supabase.co npm run match -- --scope prod show board
  ```

**Pourquoi la clé de service et pas celle du navigateur.** Les deux tables ont RLS **activé et forcé**, et tous les droits sont retirés à `anon` et `authenticated` : la clé publiable ne peut ni les lire ni les écrire. C'est voulu — les comptes des joueurs viennent plus tard, et d'ici là seule une clé de service entre.

⚠️ **Son nom ne commence pas par `NEXT_PUBLIC_`, et c'est ce qui la protège** : Next.js n'embarque dans ce qu'il envoie au navigateur que les variables qui portent ce préfixe.

### Où chaque chose est gardée

| Ce dont on parle | Où ça vit |
|---|---|
| **une partie** — la mise en place et les lignes tapées | une ligne de la table `match` |
| **le témoin d'un coup** — ce que le moteur a répondu | une ligne de `match_move`, **par coup** |
| **un début de partie** *(ce dont `start-game-from` part)* | une ligne de `match_start` |
| **une partie livrée avec le jeu** | une ligne de `match` avec `shipped = true` |
| **les cartes** | `packages/cards/`, un dossier par carte et un fichier par version — **commitées dans git** |

**L'identifiant d'une partie neuve est un `uuid` de version 7** : ses premiers chiffres sont la milliseconde de sa naissance, donc les parties se trient dans l'ordre où elles ont été créées, comme du texte.

#### Le témoin d'un coup

*(Story 4.2.)* Une ligne de `match_move` par coup, avec son numéro, l'heure, le camp, la ligne tapée et ce que le moteur a répondu :

```json
{"n":1,"at":"2026-11-29T15:41:09.563Z","side":"lower","typed":"lower consecrate:white","events":[{"type":"consecrated","side":"lower","count":1}]}
```

**Il ne sert pas à rejouer** — les lignes tapées suffisent pour ça. Il sert à **vérifier** : au rejeu on recalcule, on compare, et le premier coup qui diffère est le défaut qu'on cherchait.

> **Pourquoi en avoir besoin si le moteur est déterministe.** Parce que « déterministe » est une affirmation **sur le moteur**, pas une garantie. Si une date, un tirage au hasard ou un ordre de parcours s'y glisse un jour, le rejeu ne redonnera pas ce qui s'est passé — et c'est exactement le jour où on en a besoin. Sans ce témoin, on rejouerait, on obtiendrait un résultat propre, et on concluerait que tout va bien.

#### Ce qu'une partie porte

La ligne de la table `match` porte exactement ceci :

```json
{
  "id": "01a22806-e06e-7ccb-b84a-e83665923523",
  "position": "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "rules": { "activationsPerTurn": 1, "crystalCap": 10, "handSize": 4, "…": "…" },
  "decks": { "lower": ["snare", "bolt", "archer"], "upper": [] },
  "cards": [ { "id": "snare", "v": 1 }, { "id": "bolt", "v": 1 }, { "id": "archer", "v": 1 } ],
  "played": [
    { "by": "lower", "action": "consecrate:white" },
    { "by": "lower", "action": "move:c2:c3" }
  ],
  "seed": 2149610151
}
```

On y trouve la mise en place, les lignes tapées, et **la liste des cartes dont la partie se sert, avec le numéro de version de chacune**.

#### `rules` — les chiffres de **cette** partie

*(Story 4.2.)* Le plafond de cristaux, la taille de la main, les activations par tour : tout ce que le jeu règle.

Ils sont lus **une seule fois**, dans [`packages/rules/default.json`](../../packages/rules/default.json), au moment où la partie naît. Ensuite **plus rien ne regarde ce fichier**.

> **Pourquoi.** Avant cette story ils n'étaient pas écrits du tout : chaque lecture d'une partie reprenait `default.json`. Donc changer un chiffre là-dedans faisait rejouer autrement **toutes les parties déjà enregistrées**, en silence, et aucun test ne le voyait. Une partie de la veille se rejouait avec les règles du jour.

⚠️ **Une partie sans `rules` est refusée** — « it carries no rules ». Reprendre les chiffres du jour quand ils manquent serait exactement le défaut qu'on vient de fermer.

#### `cards` — ce que la partie fige, et quand

*(Story 4.1.4. Avant elle, ce champ portait la **définition entière** des 39 cartes du jeu : près de 900 lignes pour une partie qui n'en joue aucune.)*

| Quand | Ce que `cards` contient |
|---|---|
| après `start-game` | **ce que les pièces de la position nomment** — un Chambellan posé sur `c1` est une carte, lui aussi. Rien d'autre : les deux pioches sont vides |
| après `<partie> lower deck snare,bolt` | les deux, **à leur version courante** |
| après `<partie> upper deck pikeman` | les trois |
| après `start-game-from <situation>` | les cartes des pioches de la situation, à leur version courante |

**Les cartes vivent dans `packages/cards/`, un dossier par carte et un fichier par version** : `packages/cards/archer/1.json`. Le numéro de version **est le nom du fichier**, et rien d'autre.

> ### On ne modifie jamais une carte. On en écrit une nouvelle version.
>
> On corrige l'Archer demain : ça fait un `archer/2.json`, et `archer/1.json` ne bouge pas. La partie d'hier pointe sur `{ "id": "archer", "v": 1 }` et rejoue **exactement** pareil ; une partie neuve prend la v2.

**Et on voit laquelle a servi** : `show deck <camp>` imprime `archer v1`.

⚠️ **Une partie écrite avant cette story se lit encore.** Son `cards` porte les corps entiers ; la commande reconnaît les deux formes et n'en convertit aucune. Une partie n'existe **qu'à un seul endroit** — sa ligne de la base, et avant la 4.3 son fichier —, donc une conversion ratée la perdrait.

**`seed` est le nombre dont partent les tirages au sort.** Le moteur tire certaines cases au sort ; rejouer les mêmes lignes ne suffit donc pas, il faut aussi retirer les mêmes cases. `start-game` choisit ce nombre au hasard et l'écrit ici, une fois pour toutes. Une partie dérivée garde celui de la partie dont elle vient.

**Une partie se rejoue donc des mois plus tard**, même si `packages/simulation/cards.json` a changé, et même si le prix d'une de ses cartes a changé — parce qu'un prix qui change écrit une **version neuve**, et que la partie nomme la sienne. L'état du moteur n'est jamais écrit dans ce fichier : à chaque commande tapée, elle rejoue la partie depuis ses lignes.

### Ce que chaque commande affiche

Dans l'ordre :

1. **ce que le moteur a répondu**, un événement par ligne ;
2. **le plateau**, suivi d'une ligne par pièce qui dit de quelle carte elle vient — sans cette légende, un plateau de huit pièces est illisible ;
3. **l'état des deux camps**, et ce que le moteur attend.

Voici quatre commandes — un piquier marche sur le piège du camp haut :

```bash
npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief c2:pikeman@lower/cross:1/move-2 c3:killer@upper e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-11-470Z
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower deck snare,bolt,archer
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower consecrate:white
npm run match -- --scope local 2026-10-21T15-31-11-470Z lower move:c2:c3
```

Le quatrième affiche ceci, copié du terminal :

```
lower moves pikeman from c2 to c3
lower spends 1 activation — 0 left
upper's object on c3 springs, and is gone
killer kills pikeman on c3

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  T  .  .  .

  T  e1  thief@lower · hero
  m  e8  mage@upper · hero

turn 1 — lower to play, free · no activation left
lower  crystals white · hand snare, bolt, archer · deck 0
upper  crystals none · hand none · deck 0
to start again from here: e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage
```

**Le plateau dessiné et la dernière ligne ne disent pas toujours la même chose, et c'est voulu.**

- Le **dessin** montre les pièces telles qu'elles sont en ce moment, avec les bonus et les effets en cours.
- La ligne **`to start again from here:`** écrit les pièces telles que leurs cartes les impriment. C'est elle qu'on recopie après `start-game` pour repartir de cette position.

Tant qu'aucun effet ne dure, les deux sont identiques.

**Un coup refusé affiche le refus et ne change rien.** La partie reste où elle était, et on tape autre chose. Le coup refusé est quand même écrit dans le journal : le journal garde tout ce qu'on a tapé, pas seulement ce qui a marché.

### `where` — les cases où une carte peut être jouée

`where` ne joue rien : elle affiche les cases sur lesquelles le joueur aurait le droit de cliquer. Les exemples qui suivent sont copiés du terminal, sur la même partie — le héros bas en `e1`, le héros haut en `e8` :

```bash
npm run match -- --scope local start-game "e1:thief@lower/move-1/hero:thief e8:mage@upper/move-1/hero:mage"
# → saved 2026-10-21T15-31-10-431Z
npm run match -- --scope local 2026-10-21T15-31-10-431Z lower deck snare,bolt,force-wall
```

```
$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where snare
snare — choice 1 of 1: a square — empty, in your own camp, hiding no object, sheltering nobody
  a1 b1 c1 d1 f1 g1 h1 a2 b2 c2 d2 e2 f2 g2 h2
```

`e1` n'est pas dans la liste, parce que le héros s'y tient.

Une carte qui demande **plusieurs** choix affiche un bloc par choix. Quand un choix se compte à partir d'un autre, il faut d'abord donner la case du premier :

```
$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where force-wall
force-wall — choice 1 of 2: a friend unit
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  name choice 1 first: where force-wall <square>

$ npm run match -- --scope local 2026-10-21T15-31-10-431Z lower where force-wall e1
force-wall — choice 1 of 2: a friend unit — you clicked e1
  e1
force-wall — choice 2 of 2: a square — within 1 of choice 1, empty
  d1 f1 d2 e2 f2
```

À l'Epic 4, l'écran de jeu allumera les cases avec la même fonction du moteur : la commande et l'écran posent la même question.

### Un mat, du début à la fin

```bash
npm run match -- --scope local start-game-from checkmate-in-the-corner
# → saved 01a2366c-123d-7632-9e4e-5fc6f89ae4e4
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 lower consecrate:white
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 lower endTurn
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper consecrate:white
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w
npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper endTurn
```

Au départ, les trois pièces du camp haut ferment presque toutes les cases autour du héros bas. L'archer de `h1` tire vers le **nord** : `b1` reste donc libre, et le héros bas n'est pas en échec. Le camp haut tourne cet archer vers l'ouest, puis finit son tour.

Les deux dernières commandes affichent ceci :

```
$ npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w
upper turns archer-2 to face w
upper spends 1 activation — 0 left

$ npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper endTurn
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

*(Chaque commande affiche aussi le plateau et l'état des deux camps ; on les a retirés ici.)* Pour obtenir les cinq lignes en une seule commande, on donne les deux actions ensemble : `npm run match -- --scope local 01a2366c-123d-7632-9e4e-5fc6f89ae4e4 upper face:h1:w,endTurn`.

### Tous les messages d'erreur de `match`

Chacun de ces messages fait sortir la commande en **code 1**.

> **Ces tableaux sont vérifiés par `scripts/documented-errors.test.ts`.** Le test lance chaque ligne et compare le message mot pour mot. Dans l'autre sens, il relit `packages/simulation/src/saved-match.ts`, `packages/simulation/src/actions.ts` et `packages/simulation/src/card-store.ts`, et vérifie que chacun de leurs messages figure dans un tableau. Il vérifie de la même façon les messages de [« … de `show-board` »](#tous-les-messages-derreur-de-show-board), de [« … de `replay` »](#tous-les-messages-derreur-de-replay) et de [« … de `check-cards` »](#tous-les-messages-derreur-de-check-cards).

**Ceux d'une ligne de commande.** Dans ces exemples, `01a236b4-d344-7e64-9c42-0a029cb48228` est une partie qui existe.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run match -- --scope local` | a verb is needed: start-game, start-game-from, delete-position, or a match followed by show, delete-game, rename-game, save-position, demo-game, undemo-game, <camp> deck, <camp> where or <camp> <action> |
| `npm run match -- --scope local start-game` | start-game needs a position, as in start-game "a1:thief@lower/hero:thief e8:mage@upper/hero:mage" |
| `npm run match -- --scope local start-game "…" middle` | not a side: middle (expected lower or upper) |
| `npm run match -- --scope local start-game-from` | start-game-from needs a name, as in start-game-from checkmate-in-the-corner |
| `npm run match -- --scope local start-game-from nope` | there is no start of a match called nope |
| `npm run match -- --scope local show board` | name the match first, as in <match> show … — start-game prints its name |
| `npm run match -- --scope local lower endTurn` | name the match first, as in <match> lower … — start-game prints its name |
| `npm run match -- --scope local nowhere show board` | there is no match called nowhere: look in the database — local |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228` | 01a236b4-d344-7e64-9c42-0a029cb48228 what? show, delete-game, rename-game, save-position, demo-game, undemo-game, or a camp followed by deck, where or an action |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 show` | show knows board and deck: say which, as in show board |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 9 show board` | at needs a move from 0 to 1, as in at 1 |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower` | lower what? a deck, a where, or an action |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck` | deck needs its cards, as in lower deck snare,bolt,archer |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck wyvern` | not in this simulation: wyvern |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower deck snare` | the match has begun: a deck is only given before the first move |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 lower deck snare` | deck takes no at: a deck is given before the first move |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where` | where needs a card, as in lower where snare |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where wyvern` | not a card of this match: wyvern |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 lower where archer` | archer asks for nothing: it carries no spell |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 delete-game now` | delete-game takes nothing after it |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 delete-game` | delete-game takes no at: a match is deleted whole |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 rename-game` | rename-game needs a name, as in rename-game "the mate of the PRD" |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 rename-game x` | rename-game takes no at: a name is the match's own |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position` | save-position needs a name, as in save-position a-start-of-mine |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position a b` | save-position takes one name |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position Mon_Essai` | the name of a start of a match holds lowercase letters, digits and hyphens, as in a-start-of-mine |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 save-position armies-deployed` | there is already a start of a match called armies-deployed: pick another name |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 demo-game` | demo-game needs a name, as in demo-game "the mate of the PRD" |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 demo-game x` | demo-game takes no at: a match is marked whole |
| `npm run match -- --scope local 01a236b4-d344-7e64-9c42-0a029cb48228 at 0 undemo-game` | undemo-game takes no at: a match is unmarked whole |
| `npm run match -- --scope local delete-position` | delete-position needs a name, as in delete-position checkmate-in-the-corner |
| `npm run match -- --scope local delete-position armies-deployed et-encore` | delete-position takes nothing after a name |
| `npm run match -- --scope local delete-position nowhere` | there is no start of a match to delete called nowhere |
| `npm run match -- --scope local delete-position armies-deployed` | armies-deployed is a start of a match shipped with the game: it can be started from, not erased |

Une action mal écrite — `move:e1`, `consecrate` sans couleur — donne les mêmes messages qu'avec `show-board`, parce que les deux commandes lisent les actions avec le même code. Ils sont dans le [tableau de `show-board`](#tous-les-messages-derreur-de-show-board).

**Ceux qui viennent de ce qui est gardé** — une ligne de la base abîmée, ou un fichier de carte mal écrit. Aucune ligne de commande ne les provoque ; ils sont vérifiés dans le sens où chaque message du code doit figurer ici.

| Quand | Ce qu'elle dit |
|---|---|
| `packages/simulation/cards.json` n'a pas la forme attendue | packages/simulation/cards.json must hold { "cards": [ "archer", … ] } |
| il nomme une carte qu'aucun fichier de `packages/cards/` ne contient | packages/simulation/cards.json names cards no kit holds: wyvern |
| **la ligne nomme une partie livrée avec le jeu et veut l'écrire** *(4.1.7, récrit à la 4.3.1)* — jouer un coup dessus, la renommer, l'effacer. ⚠️ **Et la raison a changé** : c'était *« une référence est commitée »*, et c'est faux depuis la 4.3 — une partie livrée est une **ligne de la base**, aucun fichier ne bouge. La base refuse la même chose, par deux déclencheurs ; ce refus-ci existe pour que le joueur lise une phrase qui parle de son jeu au lieu d'une erreur de Postgres. Pas de ligne de commande ici parce que le tableau se joue sur une partie ordinaire | mate-in-nine is a match shipped with the game: nothing changes it — watch it with --from mate-in-nine |
| **la ligne donne à une partie le nom d'une autre** *(4.3.4)* — l'utilisateur, le 2026-12-05 : *« on va se retrouver avec 36 parties du meme nom donc »*. Se renommer de son propre nom passe, et jouer un coup sur une partie dont une autre porte le nom aussi : **seuls les deux verbes qui POSENT un nom sont regardés** | there is already a match called test: pick another name |
| **la ligne marque une démonstration sous un nom déjà porté** *(4.3.3, tranché le 2026-12-06 : « Ça ne doit pas être possible… »)* — même refus, mot pour mot, parce que c'est la même question. ⚠️ **Et ce n'est pas la base qui refuse** : l'index n'est pas unique, et il ne le devient pas ; le joueur doit lire une phrase qui parle de son jeu | there is already a match called test: pick another name |
| **la ligne joue sur une partie de démonstration** *(4.3.3)* — marquée depuis la page, elle se regarde. La base le refuse aussi, par un déclencheur ; ce refus-ci existe pour la phrase. **Pas de ligne de commande ici** parce que le tableau se joue sur une partie ordinaire, et que marquer celle-ci la retirerait aux lignes suivantes | 01a236b4-d344-7e64-9c42-0a029cb48228 is a demonstration match: undemo-game it first, or play from a move with at |
| la ligne d'une partie est abîmée — ce n'est pas du JSON | the match called x is not readable: delete it, or begin a new match with start-game |
| **c'est du JSON, mais pas une partie** — sept cas : ce n'est pas un objet, il manque la position, il manque le camp qui ouvre, les pioches sont mal écrites, **son nom n'est pas du texte** *(4.1.3)*, il manque les cartes, les lignes jouées sont mal écrites | the match called x is not a match: it has no position. Delete it, or begin a new one with start-game |
| une situation de départ n'est pas du JSON | the start of a match called x is not readable JSON |
| elle n'est pas un objet — une liste, `null`, une chaîne | the start of a match called x must hold { "position": "…" } |
| elle porte une clé inconnue — `deck` au lieu de `decks` | the start of a match called x has keys that mean nothing: deck (expected position, opening, decks, seed) |
| elle n'a pas de position, ou une position vide | the start of a match called x needs a "position": the board, written as one line |
| son `seed` n'est pas un nombre entier | the start of a match called x has a "seed" that is not a whole number: soon |
| son `decks` n'est pas une liste par camp | the start of a match called x: decks holds a list per camp, as in { "lower": ["snare"], "upper": [] } |
| la pioche d'un camp ne contient pas des noms de cartes | the start of a match called x: the deck of lower holds card names, as in ["snare", "bolt"] |

**Ceux qui viennent du dossier des cartes** *(4.1.4)*. `packages/cards/` est **un dossier par carte, un fichier par version** — `archer/1.json`. Aucune ligne de commande ne provoque ces quatre messages : ils disent que l'arborescence elle-même est fautive, et ils arrêtent la commande avant qu'elle ne réponde.

| Quand | Ce qu'elle dit |
|---|---|
| une partie, une pioche ou une position nomme une carte que **le catalogue ne porte pas** *(4.4 : il vient de la base, plus d'un dossier, donc le refus n'envoie plus fouiller `packages/cards/`)* | no card is called wyvern |
| **la version qu'une partie a écrite n'est plus là** — la seule façon de casser un rejeu, et c'est pour ça qu'**on ne supprime jamais une version** : on en ajoute une | archer v7 is gone: a version is never deleted |
| le dossier d'une carte est là et **ne contient aucun fichier de version** | archer has no version: a card is a folder of numbered files |
| un fichier de ce dossier **n'est pas numéroté** — `latest.json`, `2.1.json`, `0.json` | archer/latest.json is not a version: a version is a whole number |

## `npm run replay`

*Revoir une partie déjà jouée, coup par coup.*

**On revoit, coup par coup, une partie jouée avec [`npm run match -- --scope local`](#npm-run-match)**, en avant ou en arrière, comme on fait défiler une vidéo. On ne joue rien de nouveau : pour jouer, c'est `match`.

La partie elle-même n'est jamais modifiée. La commande retient seulement **où l'on en est** : le numéro du dernier coup rejoué.

### Toutes les commandes de `replay`

| Ce qu'on tape | Ce que ça fait |
|---|---|
| `npm run replay -- --scope local --from <partie>` | [ouvre une partie](#ouvrir-une-partie----from-partie) et se place avant son premier coup |
| `npm run replay -- --scope local next` | [avance d'un coup](#avancer-dun-coup--next) |
| `npm run replay -- --scope local back` | [recule d'un coup](#reculer-dun-coup--back) |
| `npm run replay -- --scope local end` | [va au dernier coup](#aller-au-dernier-coup--end) |
| `npm run replay -- --scope local show board` | [affiche le plateau](#revoir-le-plateau--show-board-et-show-board-camp) au coup où l'on en est |
| `npm run replay -- --scope local show board lower` | [le même plateau, tel que le camp bas le voit](#revoir-le-plateau--show-board-et-show-board-camp) |
| `npm run replay -- --scope local show deck lower` | [affiche la main et la pioche](#voir-la-main-et-la-pioche-dun-camp--show-deck-camp-en-jouant) du camp bas |

### Chaque commande de `replay`, avec un exemple

Les sorties de cette partie sont copiées du terminal, sur une partie de cinq coups qui finit par un mat. Le nom d'une partie est son identifiant, celui que `start-game` affiche.

> ### ⚠️ L'identifiant de ces exemples ne se recopie pas — il a changé de forme
>
> *Relevé le 2026-12-02, relecture de la story 4.3, constat 9.*
>
> Ces sorties ont été prises **avant la story 4.2**, quand un identifiant était une date — `2026-10-21T15-30-42-803Z`. **Depuis, c'est un `uuid` de version 7**, fabriqué à la création de la partie : `01a2366b-cd3b-76b5-b5c7-00ab5058bdf5`.
>
> Recopier la ligne telle quelle donne donc, et c'est normal :
>
> ```
> there is no match called 2026-10-21T15-30-42-803Z: look in the database — local
> ```
>
> **Ce qu'il faut taper à la place** : l'identifiant que `npm run match -- --scope local start-game …` vient d'afficher, ou le nom d'une partie que le jeu livre — `--from mate-in-nine`. Les plateaux et les phrases du moteur, eux, n'ont pas changé : c'est pour eux que ces exemples sont là.

#### Ouvrir une partie — `--from <partie>`

```
$ npm run replay -- --scope local --from 2026-10-21T15-30-42-803Z
replaying 2026-10-21T15-30-42-803Z — 5 moves

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Ouvre la partie et se place **avant le premier coup** : on voit la position de départ.

#### Avancer d'un coup — `next`

```
$ npm run replay -- --scope local next
> 1/5   lower consecrate:white
lower consecrates it white
lower has nothing left to draw

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

`1/5` veut dire : le coup 1, sur les 5 de la partie. Suivent ce que le moteur a répondu à ce coup, puis le plateau.

#### Reculer d'un coup — `back`

```
$ npm run replay -- --scope local back
< 5/5   undone: upper endTurn
```

Affiche le coup qu'on vient d'annuler, puis le plateau d'avant ce coup.

Pour reculer, la commande rejoue simplement la partie depuis le début, et s'arrête un coup plus tôt.

#### Aller au dernier coup — `end`

```
$ npm run replay -- --scope local end
at the end — 5 moves played

     a  b  c  d  e  f  g  h
 …
```

#### Revoir le plateau — `show board` et `show board <camp>`

```
$ npm run replay -- --scope local show board
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
```

Affiche le plateau au coup où l'on en est, sans avancer. Avec un camp — `show board lower` —, les objets que l'autre camp a cachés n'apparaissent pas.

#### Voir la main et la pioche d'un camp — `show deck <camp>`, au rejeu

```
$ npm run replay -- --scope local show deck lower
lower
  hand    snare, bolt
  deck    none
```

La main est dans l'ordre où les cartes sont arrivées. La pioche est dans l'ordre où elles seront piochées : le moteur ne mélange jamais.

Dans `replay` comme dans `match`, `show` seul est refusé : il faut dire ce qu'on veut voir, `board` ou `deck`.

### `replay` ne joue jamais

`replay` ne fait que montrer. Pour continuer une partie, ou pour essayer une autre suite à partir d'un coup, c'est [`npm run match -- --scope local`](#npm-run-match), avec l'identifiant de la partie :

```bash
npm run match -- --scope local 2026-10-21T15-30-42-803Z lower endTurn               # continuer la partie à son dernier coup
npm run match -- --scope local 2026-10-21T15-30-42-803Z at 3 upper consecrate:black # repartir du coup 3, dans une nouvelle partie
```

Ce que `replay` est en train de montrer ne change rien à l'endroit où `match` joue.

### ⚠️ `full` n'existe plus — story 4.3.1

Le verbe écrivait la partie **en entier** dans deux fichiers de `packages/simulation/matches/<partie>/` : un à lire, un pour un programme. Les mots de l'utilisateur, le 2026-12-02 : *« ça sert à rien »*, et il faut *« mettre à jour l'interface web qui utilise cette commande pour exporter les fichiers dans un dossier, ce qui n'a plus lieu d'être »*.

Il est **supprimé**, de la commande comme de la page. Ce qui le remplace : les autres verbes, qui montrent la partie coup par coup — `--from`, `next`, `back`, `end`, `show`.

**Et c'est ce qui vide le dossier `matches/` pour de bon** : il était le dernier endroit où la simulation écrivait. Le seul fichier qu'elle écrive encore est `replay.json`, le signet qui dit où un rejeu en est.

### L'environnement de la base — `--scope`

*(Story 4.3. Avant elle, `--store file` ou `--store db` disait où la partie était gardée ; il n'y a plus de choix, les parties vivent en base.)*

```bash
npm run replay -- --scope local --from 01a2280b-529a-77bf-90a9-92b6a4a7c11e
# → replaying 01a2280b-529a-77bf-90a9-92b6a4a7c11e — 2 moves

npm run replay -- --scope local next
# → > 1/2   lower consecrate:white
#   lower consecrates it white
```

| L'option | Ce qu'elle dit | Sa valeur par défaut |
|---|---|---|
| `--scope local` · `--scope prod` | **quel environnement** de la base on lit | **aucune** — la commande refuse plutôt que de deviner |

> ### ⚠️ Le signet reste sur cette machine, même pour une partie de la base
>
> Où l'on en est de sa lecture est écrit dans `packages/simulation/replay.json`, le seul fichier qui reste. C'est voulu : **deux personnes qui revoient la même partie ne se suivent pas à la trace.** Le signet n'est pas un fait de la partie, c'est un fait de celui qui la regarde.

Ce dont la base a besoin — les deux variables, et pourquoi la clé de service — est dans [« De quoi la base a besoin »](#de-quoi-la-base-a-besoin).


### Les parties dérivées

Une partie dérivée naît d'un `npm run match -- --scope local <partie> at <coup> …` : elle reprend les coups de la partie d'origine jusqu'à ce coup, puis la nouvelle action. La partie d'origine n'est pas modifiée.

```
$ npm run match -- --scope local 2026-10-04T12-01-16-806Z at 3 upper consecrate:black
2026-10-04T12-01-16-806Z derives at move 3 — the new match is 2026-10-04T12-02-44-019Z
```

```
2026-10-04T12-01-16-806Z   5 coups   inchangée
2026-10-04T12-02-44-019Z   4 coups   la partie dérivée
```

**Rien n'est perdu**, et on peut comparer deux façons de jouer la même position. On revoit chacune avec `replay`, par son identifiant.

### Les parties qu'on rejoue — les vôtres, et celles que le jeu livre

*Story 4.1.7, récrite à la 4.3.*

`--from <nom>` accepte les deux, et il n'y a plus deux endroits à fouiller : les deux sont des lignes de la table `match`, dans l'environnement qu'on a donné.

| | **vos parties** | **les parties livrées avec le jeu** |
|---|---|---|
| ce que c'est | les parties jouées sur cette machine | les parties que le dépôt apporte, déjà finies |
| comment elles arrivent en base | `npm run match -- --scope local start-game …` | **le fichier de seed**, joué par `npm run db:reset` — voir [« Les cinq commandes `db:*` »](#les-cinq-commandes-db) |
| le nom d'une partie | un `uuid` de version 7 | un nom tapé — `mate-in-nine` |
| ce qu'on en fait | on y joue, on les rejoue, on les efface | **on les rejoue, on n'y joue pas** : un déclencheur de la base refuse tout coup |

La partie que le dépôt livre est **celle du §11 du [PRD](../PRD.md)** — neuf tours, 54 coups, un mat. Le détail est dans [« La partie que le dépôt livre »](#la-partie-que-le-dépôt-livre).

### Où le rejeu est enregistré

```
packages/simulation/
  replay.json         le rejeu ouvert : la partie et le coup — { "id": "mate-in-nine", "at": 3 }
```

**Un seul fichier, et c'est le seul qui reste** *(4.3)* : les parties et les débuts de partie sont des lignes de la base. Le signet, lui, est un fait de celui qui regarde, pas de la partie — voir l'encadré plus haut.

### Tous les messages d'erreur de `replay`

Chacun de ces messages fait sortir la commande en **code 1**. Ils sont vérifiés par `scripts/documented-errors.test.ts`, de la même façon que ceux de [« Tous les messages d'erreur de `match` »](#tous-les-messages-derreur-de-match).

Les sept premières lignes ne demandent aucun rejeu en cours ; les quatre `show` en supposent un.

| Ce qu'on tape | Ce qu'elle dit |
|---|---|
| `npm run replay -- --scope local` | a verb is needed: --from <match>, next, back, end, or show |
| `npm run replay -- --scope local --from` | --from needs the name of a match, as in --from 01a2366b-cd3b-76b5-b5c7-00ab5058bdf5 |
| `npm run replay -- --scope local --from nowhere` | there is no match called nowhere: look in the database — local |
| `npm run replay -- --scope local next` | no replay in progress: begin one with --from <match> |
| `npm run replay -- --scope local dance` | no such verb: dance (expected --from, next, back, end, or show) |
| `npm run replay -- --scope local show` | show knows board and deck: say which, as in show board |
| `npm run replay -- --scope local show deck` | show deck needs a camp, as in show deck lower |
| `npm run replay -- --scope local show board lower extra` | show board takes nothing after the camp |
| `npm run replay -- --scope local show deck lower extra` | show deck takes nothing after the camp |

Et un message qui vient du contenu du journal, qu'aucune ligne de commande ne provoque :

| Quand | Ce qu'elle dit |
|---|---|
| on demande au journal un coup qu'il ne contient pas | this match has no move 7: it holds 5 |

## `npm run show-board`

*Poser une question sur une position, sans jouer de partie.*

**On décrit un plateau sur la ligne de commande, et la commande le dessine en répondant à une question** : quelles cases cet archer tient-il ? où ce héros peut-il fuir ? jusqu'où ce piquier peut-il marcher ?

Elle ne garde rien. Chaque commande fabrique le plateau à partir de ce qu'on a tapé, répond, puis oublie tout. Pour jouer une partie qui continue d'une commande à l'autre, c'est [`npm run match`](#npm-run-match).

### Comment on écrit la commande

Le premier mot après `show-board` dit **ce qu'on veut voir**. Les mots suivants dépendent de ce choix.

```
npm run show-board  occupied  "h5:hero@upper"
                    └──────┘  └─────────────┘
                    ce qu'on   ce dont cet affichage
                    veut voir  a besoin
```

Il y a **seize affichages** : `numbers`, `names`, `set`, `neighbors`, `between`, `ray`, `occupied`, `movement`, `homeZone`, `sight`, `coverage`, `control`, `reach`, `escapes`, `play`, `setup`. Sans premier mot, on obtient `numbers`.

| Affichage | Ce qu'on tape | Ce qu'il montre |
|---|---|---|
| `numbers` | `npm run show-board numbers` | le numéro de chaque case, de 0 à 63 |
| `names` | `npm run show-board names` | le nom de chaque case, de `a1` à `h8` |
| `set` | `npm run show-board set <cases>` | les cases données, séparées par des virgules, marquées d'une croix |
| `neighbors` | `npm run show-board neighbors <case>` | les cases qui touchent celle-là : 8 au milieu du plateau, 3 dans un coin |
| `between` | `npm run show-board between <a> <b>` | les cases situées entre deux cases alignées |
| `ray` | `npm run show-board ray <a> <b>` | toute la ligne qui passe par deux cases, d'un bord à l'autre |
| `occupied` | `npm run show-board occupied "<position>"` | les cases où se tient une unité |
| `movement` | `npm run show-board movement <camp> "<position>"` | les cases où ce camp ne peut pas marcher |
| `homeZone` | `npm run show-board homeZone <camp>` | les cases où ce camp pose ses pièces avant la partie |
| `sight` | `npm run show-board sight "<position>"` | les cases qui arrêtent un tir |
| `coverage` | `npm run show-board coverage <case> <forme:portée[:direction]> "<position>"` | les cases qu'une forme atteint depuis cette case |
| `control` | `npm run show-board control <case> "<position>"` | les cases que l'unité posée sur cette case tient |
| `reach` | `npm run show-board reach <case> "<position>"` | les cases où l'unité posée sur cette case peut marcher |
| `escapes` | `npm run show-board escapes <case> "<position>"` | les cases où le héros posé sur cette case peut fuir, et s'il est en échec |
| `play` | `npm run show-board play <camp> <action,action,…> "<position>"` | une partie qui commence sur cette position, les actions jouées l'une après l'autre, et ce qui s'est passé |
| `setup` | `npm run show-board setup "<camp bas>" "<camp haut>"` | le déploiement : ce que chaque camp achète, pose, garde et remet, puis le camp qui commence |

**Chaque affichage attend un nombre précis de mots.** Un mot de trop ou de moins donne un message d'erreur et le **code de sortie 1**.

Dans ses messages, la commande appelle un affichage une **view**, le mot anglais :

```
unknown view: zzz                            ← cet affichage n'existe pas
the "set" view takes 1 argument, got 0       ← cet affichage attend un mot, il n'en a reçu aucun
```

*(Tout ce que la commande affiche est en anglais : c'est un outil de développement, et il parle la langue du code — voir [`.claude/rules/language.md`](../../.claude/rules/language.md).)*

### Les affichages qui ne demandent aucune position

Ces six affichages ne parlent que de géométrie, sur un plateau vide.

`numbers` — le numéro que le moteur donne à chaque case, de `a1` = 0 à `h8` = 63 :

```bash
npm run show-board numbers
```

```
     a  b  c  d  e  f  g  h
 8  56 57 58 59 60 61 62 63
 7  48 49 50 51 52 53 54 55
 6  40 41 42 43 44 45 46 47
 5  32 33 34 35 36 37 38 39
 4  24 25 26 27 28 29 30 31
 3  16 17 18 19 20 21 22 23
 2   8  9 10 11 12 13 14 15
 1   0  1  2  3  4  5  6  7
```

`names` — la même grille, avec le nom de chaque case comme aux échecs.

`set <cases>` — marque d'une croix `×` les cases qu'on donne, séparées par des virgules. Sert à voir un groupe de cases :

```bash
npm run show-board set h4,h5,h6
```

```
     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  .  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .
```

`neighbors <case>` — les cases qui touchent celle qu'on donne. La case donnée est marquée `⊙`, ses voisines `×`. On y voit pourquoi un héros coincé contre un bord est vite perdu : il a moins de cases où fuir.

```bash
npm run show-board neighbors d4
npm run show-board neighbors a1
```

Les deux grilles côte à côte, coupées — **8 voisines au milieu, 3 dans un coin** :

```
     a  b  c  d  e  f  g  h                     a  b  c  d  e  f  g  h
 5   .  .  ×  ×  ×  .  .  .                 3   .  .  .  .  .  .  .  .
 4   .  .  ×  ⊙  ×  .  .  .                 2   ×  ×  .  .  .  .  .  .
 3   .  .  ×  ×  ×  .  .  .                 1   ⊙  ×  .  .  .  .  .  .
```

`between <a> <b>` — les cases situées entre deux cases alignées, sans les deux cases elles-mêmes : ce sont les cases où une pièce peut s'interposer. Les deux extrémités sont marquées `⊙`.

```bash
npm run show-board between h1 h5
```

```
     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  ⊙
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ×
 1   .  .  .  .  .  .  .  ⊙
```

`ray <a> <b>` — toute la ligne qui passe par les deux cases, jusqu'aux bords du plateau.

Si les deux cases **ne sont pas alignées**, `between` et `ray` dessinent une grille vide et sortent en **code 0**. Ce n'est pas une erreur : la réponse est « aucune ligne ne relie ces deux cases ».

### Écrire une position

> **Il n'y a pas de partie en cours.** `show-board` n'observe rien : le plateau, c'est ce qu'on écrit entre guillemets, et rien d'autre.
>
> ```
> "e4:blocks-all"        ← un plateau vide, avec un mur sur e4
> "h5:hero@upper"        ← un plateau vide, avec une unité sur h5
> ""                     ← un plateau vide
> ```
>
> Si la grille montre un mur sur e4, c'est parce qu'on vient de l'y mettre en tapant `e4:blocks-all`.

Tous les affichages qui finissent par `"<position>"` dans le tableau ci-dessus attendent une position : `occupied`, `movement`, `sight`, `coverage`, `control`, `reach`, `escapes` et `play`. Elle s'écrit **sur une seule ligne, entre guillemets**, de la même façon pour tous.

Les exemples de cette partie sont des commandes complètes, et chaque sortie est copiée du terminal.

#### Lire la sortie

```bash
npm run show-board occupied "h5:hero@upper f5:melee@lower h2:archer@lower"
```

```
occupied — which squares hold a unit?

position: h2:archer@lower f5:melee@lower h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  U  .  U
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  U
 1   .  .  .  .  .  .  .  .

  U  yes — a unit is here, and a unit is here
  .  no — the square is empty
```

De haut en bas :

1. **La question posée** : *quelles cases portent une unité ?* Toute la grille répond à cette question.
2. **La position**, telle que la commande l'a comprise et réécrite dans son ordre à elle : le terrain d'abord, puis les unités, case par case. Si un mot qu'on a tapé n'y figure pas, c'est qu'il n'a pas été compris comme on le pensait.
3. **La grille.**
4. **La légende**, qui ne liste que les symboles présents sur la grille.

Chaque case porte **un seul caractère, qui dit deux choses** : si la case répond oui à la question, et ce qu'il y a dessus.

**Majuscule : oui. Minuscule ou point : non.**

| Caractère | La réponse | Ce qu'il y a sur la case |
|---|---|---|
| `×` | **oui** | rien |
| `U` | **oui** | une unité |
| `T` | **oui** | du terrain |
| `.` | non | rien |
| `u` | non | une unité |
| `t` | non | du terrain |
| `⊙` | — | la case sur laquelle on pose la question |

Comme aucun des deux renseignements ne cache l'autre, on distingue « la réponse est non » de « il n'y a rien ». On voit par exemple qu'un tir s'est arrêté sur une unité.

`×` est rare : il faut une case **vide** qui réponde oui. `occupied`, `movement` et `sight` parlent toujours de quelque chose qui est sur la case ; leurs oui sont donc des `U` ou des `T`.

#### Une case

`h5`, `f5`, `h2` : le nom de la case, comme aux échecs. Une **lettre de colonne** de `a` à `h`, puis un **chiffre de rangée** de `1` à `8`, en minuscules. `a1` est en bas à gauche, `h8` en haut à droite.

#### Une unité : `case:nom@camp`

```
h5:hero@upper
│  │    │
│  │    └─ le camp : lower ou upper
│  └────── le nom : celui qu'on veut
└───────── la case
```

**Le nom est libre.** `hero`, `archer`, `melee`, `u1` : la commande ne sait pas ce qu'est un archer. Le nom sert seulement à reconnaître l'unité d'une ligne à l'autre. Deux unités ne peuvent pas porter le même nom.

*(Un nom contient des lettres, des chiffres, des points, des tirets et des tirets bas, et commence par une lettre ou un chiffre.)*

Le nom ne dit pas ce que l'unité sait faire. On l'écrit ensuite, en morceaux séparés par des `/`. Chaque morceau est facultatif, s'écrit une seule fois, et peut venir dans n'importe quel ordre. La commande les réécrit toujours dans le même ordre.

##### Les cases qu'elle atteint : `forme:portée` ou `forme:portée:direction`

```
d1:archer@lower/ray:4:n      une ligne droite de 4 cases, vers le nord
d4:pike@lower/cross:1        les quatre cases qui la touchent par un côté
h5:hero@upper                rien : cette unité n'atteint aucune case
```

Les formes et les directions sont décrites plus bas, à [`coverage`](#les-six-formes).

##### Jusqu'où elle marche : `move-<points>`

```
d4:pike@lower/cross:1/move-3   il atteint ses 4 voisines, et il marche avec 3 points
d4:pike@lower/move-3           il marche, et n'atteint aucune case
d4:tower@lower/cross:1         sans move- : elle ne bouge pas
```

**Ce n'est pas un nombre de cases, c'est un nombre de points à dépenser.** Quitter une case coûte 1 point, ou plus pour certains terrains : `cost-2` pour un marais. Avec 3 points, une unité va trois cases plus loin sur un sol nu, mais seulement deux si elle passe par un marais. L'affichage [`reach`](#les-cases-où-une-unité-peut-marcher--reach) le montre.

On écrit `move-3`, et pas `3` tout seul : dans `d4:pike@lower/cross:1/3`, on ne saurait pas si le `3` est une portée ou des points.

##### L'armure qu'elle porte : `armor-<nombre>`

Une attaque tue une unité, sauf si elle porte de l'armure : elle perd alors un jeton d'armure, et survit *(`Docs/PRD.md` §6.1)*.

```
e5:ogre@upper/cross:1/armor-1    survit à la première attaque, meurt à la deuxième
e5:ogre@upper/armor-2            survit à deux attaques
```

Une unité sans armure s'écrit sans ce morceau. Quand elle perd son dernier jeton, la commande retire le morceau. `armor-0` est refusé.

##### Comment elle se déplace, et ce qu'elle fait pour son héros

| Le morceau | Ce qu'il veut dire | La carte qui le porte |
|---|---|---|
| `line` | elle avance en ligne droite et passe par-dessus ce qui est sur son chemin — voir [`reach`](#le-cavalier-passe-par-dessus-les-pièces--line) | le Cavalier |
| `nothing-after-moving` | le tour où elle a marché, elle ne tient aucune case | l'Éclaireur |
| `follows` | quand son héros marche, elle peut le suivre sans dépenser d'action — voir [`play`](#jouer-des-actions-sur-une-partie--play) | l'Escorte |
| `lets-hero-through` | quand son héros est en échec, il peut prendre sa place — voir [`escapes`](#une-escorte-laisse-passer-son-héros) | l'Escorte |

##### Le héros : `hero` ou `hero:<classe>`

La partie doit savoir quelle pièce est le héros de chaque camp. On l'écrit avec le morceau `hero` :

```
e1:king@lower/move-1/hero              le héros du camp bas, sans classe ; il marche d'une case
e8:mage@upper/move-1/hero:mage         le héros du camp haut, un Mage
```

**Un seul héros par camp.** Un deuxième est refusé. Les affichages qui ne jouent pas de partie fonctionnent sans héros ; `play` exige un héros dans chaque camp, sinon personne ne pourrait être en échec.

**Le héros marche s'il a `move-1`, comme toute unité.** Sans ce morceau, il ne bouge pas.

**Sa classe change ce qu'il tient et ce qu'il frappe.** Il y a six classes : `warrior`, `mage`, `hunter`, `thief`, `priest`, `druid`. Un héros avec une classe tient exactement les cases qu'il peut frapper : le Mage, par exemple, frappe et tient les cases à deux pas de lui. **Un héros sans classe ne tient aucune case et ne frappe rien.** On n'écrit donc jamais de portée pour un héros : elle vient de sa classe.

Sa classe change aussi sa façon de marcher. Le Voleur échange sa place avec une unité amie voisine ; le Guerrier peut finir son pas sur une case tenue par l'autre camp ; le Mage fait des pas de deux cases. Le détail de chaque classe est dans [`Docs/classes/`](../classes/README.md).

#### Les deux camps : `lower` et `upper`

Les deux camps sont nommés d'après **le bout du plateau où ils posent leurs pièces** :

```
     a  b  c  d  e  f  g  h
 8   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓     ← le camp haut, upper : les rangées 7 et 8
 7   ▓  ▓  ▓  ▓  ▓  ▓  ▓  ▓
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .        les rangées du milieu n'appartiennent à personne
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   ░  ░  ░  ░  ░  ░  ░  ░
 1   ░  ░  ░  ░  ░  ░  ░  ░     ← le camp bas, lower : les rangées 1 et 2
```

**Ce ne sont pas des couleurs.** Le jeu n'a ni blancs ni noirs. Ce qui ne change jamais d'une partie à l'autre, c'est le bout du plateau que tient chaque joueur. Voir le [§3 du PRD](../PRD.md).

#### Du terrain : une case sans `@`

Une case peut porter autre chose qu'une unité : un mur, un marais, une forêt, une forteresse. C'est le **terrain**.

**C'est le `@` qui fait la différence.** `d4:pikeman@lower` est une unité ; `e4:blocks-all` est du terrain.

On décrit un terrain par **ce qu'il fait**, avec un ou plusieurs de ces dix mots :

| Le mot | Ce qu'il veut dire | Ce que ça donne dans le jeu |
|---|---|---|
| `blocks-all` | **personne ne peut entrer** sur cette case | le mur posé par le Mage |
| `blocks-lower` | **le camp bas ne peut pas entrer** ; le camp haut, si | — |
| `blocks-upper` | **le camp haut ne peut pas entrer** ; le camp bas, si | — |
| `blocks-sight` | **les tirs s'arrêtent avant cette case**. Celui qui s'y tient ne peut être frappé que depuis une case voisine — ⚠️ **sauf s'il s'est exposé** *(4.9)* : agir de loin depuis un abri le fait sortir de ce que le terrain cache, et un tir le trouve | une forêt |
| `cost-2` | **quitter cette case coûte 2 points** de déplacement au lieu de 1 | un marais |
| `range-up-1` | **celui qui s'y tient atteint une case plus loin — s'il tire ou lance des sorts** *(4.9)* ; un frappeur ne gagne rien. **Et il ne frappe plus les cases voisines** : un terrain qui élève les lui retire | une colline |
| `range-down-1` | **celui qui s'y tient atteint une case moins loin** | — |
| `protects` | **personne n'y est frappé — sauf s'il a tiré ou lancé un sort depuis l'abri** *(4.9)* — **et celui qui s'y tient ne frappe pas les cases voisines** | une forteresse |
| `name-wood` | **le nom de ce terrain**, ici `wood`. Une carte qui vise un terrain le désigne par ce nom | un bois |
| `gives-crystal-1` | **le camp qui a une pièce sur cette case gagne un cristal de plus à chaque tour** | une fontaine de mana |

On écrit `range-up-1`, et pas `range+1`, parce que le `+` sert déjà à séparer deux mots.

On combine les mots avec `+`, dans n'importe quel ordre :

| Ce qu'on écrit | Ce que ça décrit |
|---|---|
| `e4:blocks-all` | une case où personne n'entre, mais **à travers laquelle on peut tirer** |
| `e4:blocks-all+blocks-sight` | un **sol muré** : personne n'entre, et les tirs ne passent pas |
| `c5:blocks-sight+cost-2` | une **forêt** : on peut y entrer, en sortir coûte double, et elle cache celui qui s'y tient |

**On n'écrit jamais le nom d'une carte.** Le moteur ne connaît aucune carte, seulement ce qu'elles font ([ADR-05](../architecture.md)). Quelle carte pose quel terrain est écrit dans [`Docs/cartes-communes.md`](../cartes-communes.md) et dans [`Docs/classes/`](../classes/README.md).

*(Aucune carte ne pose aujourd'hui `blocks-lower` ou `blocks-upper`. Une forteresse, elle, s'écrit `protects` : elle n'arrête l'autre camp qu'une fois occupée, et c'est son occupant qui décide pour quel camp elle compte.)*

##### Les objets cachés sur une case

Une case peut porter une troisième chose, en plus d'une unité et d'un terrain : un **objet**. Un objet attend sur sa case, agit une fois, puis disparaît. Le terrain, lui, reste ; une unité, elle, marche et tient des cases.

Un seul objet existe aujourd'hui, le **piège** du Chasseur :

```
b3:killer@lower
```

On le lit *« sur b3, un objet du camp bas qui tue »*. Il appartient à un camp, donc il s'écrit avec un `@`, comme une unité. C'est le mot `killer` qui le distingue d'une unité : ce mot est réservé, aucune carte ne peut s'appeler ainsi.

**Ce qu'il fait.** Le premier **minion** ennemi qui entre sur la case meurt, et le piège disparaît avec lui. Un **héros** passe dessus sans rien subir, et le piège reste en place. Une unité du camp qui l'a posé ne le déclenche pas.

**Il ne tient aucune case.** Un piège ne change donc ni l'échec, ni les cases où le héros peut fuir, ni le mat.

**Un objet peut être caché à l'autre camp** : on ajoute `/hidden`, comme dans `b3:killer@lower/hidden`.

**Aucune grille ne lui donne de symbole.** `occupied` cherche les unités, et un objet n'en est pas une. On le voit sur la ligne `position:`, que chaque affichage répète :

```bash
npm run show-board -- occupied 'b2:killer@lower d1:king@lower/move-1/hero'
```

Pour le voir se déclencher, on le fait jouer avec `play` :

```bash
npm run show-board -- play lower 'consecrate:white,move:c2:c3' 'c3:killer@upper e1:king@lower/move-1/hero c2:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero'
```

```
> move:c2:c3
lower moves pike from c2 to c3
lower spends 1 activation — 0 left
upper's object on c3 springs, and is gone
killer kills pike on c3
```

##### Chaque mot de terrain se voit avec un affichage précis

Un mot de terrain répond à une seule question ; il faut donc choisir l'affichage qui pose cette question.

| Le mot | L'affichage qui le montre |
|---|---|
| `blocks-all` | `movement lower` **et** `movement upper` |
| `blocks-lower` | `movement lower` seulement |
| `blocks-upper` | `movement upper` seulement |
| `blocks-sight` | `sight` |
| `range-up-1` · `range-down-1` | `control` : ils changent les cases que tient l'unité posée dessus. ⚠️ **`range-up-1` ne donne qu'aux tireurs et aux lanceurs de sorts, et retire les cases voisines** *(4.9)* ; `range-down-1` gêne tout le monde |
| `protects` | aucun en propre ; `control` en tient compte, puisque personne ne frappe les cases voisines depuis une forteresse — et qu'elle **élève**, donc elle donne une case de portée à qui tire ou lance *(4.9)* |
| `cost-2` · `name-wood` · `gives-crystal-1` | aucun ; `npm run match` les écrit dans la légende de son plateau |

Prenons un plateau qui ne contient **qu'un mur sur e4**, et posons-lui d'abord **la mauvaise question** :

```bash
npm run show-board occupied "e4:blocks-all"
```

Sortie, coupée à la rangée 4 :

```
occupied — which squares hold a unit?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  t  .  .  .

  t  no — terrain is here
  .  no — the square is empty
```

Le `t` sur e4 est bien le mur. Mais il est en **minuscule** : `occupied` demande où se tient une unité, et un mur n'en est pas une. La réponse est donc non, même si la case porte quelque chose.

Posons maintenant **la bonne question** : où le camp bas ne peut-il pas marcher ?

```bash
npm run show-board movement lower "e4:blocks-all"
```

```
movement lower — which squares can the lower camp NOT walk onto?

     a  b  c  d  e  f  g  h
 4   .  .  .  .  T  .  .  .

  T  yes — the lower camp cannot walk onto this square, and terrain is here
  .  no — the square is empty
```

Cette fois, `T` est en **majuscule** : oui, le mur empêche de passer.

Un terrain qui n'arrête qu'un seul camp donne deux réponses différentes :

```bash
npm run show-board movement lower "f4:blocks-upper"
npm run show-board movement upper "f4:blocks-upper"
```

```
     movement lower                             movement upper
 4   .  .  .  .  .  t  .  .                 4   .  .  .  .  .  T  .  .
     minuscule : le camp bas passe               majuscule : le camp haut est arrêté
```

##### Unités et terrain sur le même plateau

Une position peut porter les deux, et chaque affichage n'en montre qu'une partie :

```
d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2
```

```
      occupied                                    sight
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  T  .  .  .  .  .   ← c5 arrête les tirs
 4   .  .  .  U  t  t  .  .                 4   .  .  .  U  T  t  .  .   ← e4 aussi, pas f4
       seules les deux unités                     f4 en minuscule : on tire à travers

      movement lower                              movement upper
 6   .  .  .  .  U  .  .  .                 6   .  .  .  .  U  .  .  .
 5   .  .  t  .  .  .  .  .                 5   .  .  t  .  .  .  .  .
 4   .  .  .  U  T  t  .  .                 4   .  .  .  U  T  T  .  .
                                                                 ↑ f4, qui n'arrête que le camp haut
```

Les unités répondent oui aux quatre questions. `c5` ne répond oui qu'à `sight`, et `f4` qu'à `movement upper`.

#### Les règles d'écriture

- **Les éléments d'une position sont séparés par des espaces** ; les retours à la ligne et les tabulations comptent aussi comme des espaces.
- **Chaque chose ne s'écrit qu'une fois.** `c3:cost-2+cost-3` est refusé, comme `c3:blocks-sight+blocks-sight`, ou la même case écrite deux fois.
- **L'ordre ne compte pas** : la commande pose tout le terrain d'abord, puis les unités.
- **Une position vide s'écrit `""`.**

### Trois questions sur une position

| L'affichage | La question | Les mots qu'il attend |
|---|---|---|
| `occupied "<position>"` | **où se tient une unité ?** Le terrain n'est jamais compté | 1 |
| `movement <camp> "<position>"` | **où ce camp ne peut-il pas marcher ?** La réponse dépend du camp | 2 |
| `sight "<position>"` | **où un tir s'arrête-t-il ?** | 1 |

**Aucune de ces réponses ne se déduit des deux autres.** Une case peut être vide et impossible à traverser (un mur). Elle peut laisser passer un camp et pas l'autre (une forteresse occupée).

```bash
npm run show-board sight "h5:hero@upper e4:blocks-sight"
```

```
sight — which squares stop a ray?

position: e4:blocks-sight h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  U
 4   .  .  .  .  T  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .

  U  yes — a ray stops here, and a unit is here
  T  yes — a ray stops here, and terrain is here
  .  no — the square is empty
```

On a tapé le héros en premier ; la ligne `position:` le remet après le terrain. C'est l'ordre de la commande, pas une erreur.

### Les cases qu'une forme atteint — `coverage`

`coverage` répond à la question centrale du jeu : **depuis cette case, quelles cases une unité de cette forme atteint-elle ?** Le héros adverse ne peut pas entrer sur une case atteinte par l'autre camp ; c'est avec ces cases qu'on construit un mat.

```
npm run show-board coverage <case> <forme:portée[:direction]> "<position>"
```

Trois mots : **la case** d'où l'on regarde, **la forme** de ce que l'unité atteint, et **la position**.

**La forme se donne à part, à la main.** `coverage` ne lit pas ce que l'unité porte dans la position : on lui demande ce que donnerait telle forme depuis telle case. Pour les cases que tient vraiment l'unité posée là, c'est [`control`](#les-cases-quune-unité-tient--control).

Le mot `archer` dans la position ne dit rien à la commande : c'est un nom choisi par celui qui tape. `ray:4:n`, en revanche, veut dire *une ligne droite de 4 cases, vers le nord*. Quelle carte a quelle forme est écrit dans [`Docs/cartes-communes.md`](../cartes-communes.md).

#### Les huit directions

Une ou deux lettres, comme sur une boussole. `n`, le nord, est le haut du plateau.

```
        nw    n    ne
           ↖  ↑  ↗
     w   ←    ⊙    →   e
           ↙  ↓  ↘
        sw    s    se
```

| Lettres | Direction | Sur le plateau |
|---|---|---|
| `n` · `s` | nord · sud | vers le haut · vers le bas |
| `e` · `w` | est · ouest | vers la droite · vers la gauche |
| `ne` · `se` · `sw` · `nw` | les quatre diagonales | |

#### Les six formes

**Une forme est un ensemble de lignes droites qui partent de la case.** La portée dit combien de cases chaque ligne parcourt.

| Forme | Combien de lignes, et lesquelles | Direction | Nombre maximal de cases à portée 4 |
|---|---|---|---|
| `ray` | **1** — droit devant | **obligatoire** | 4 |
| `forwardDiagonals` | **2** — les deux diagonales vers l'avant | **obligatoire** | 8 |
| `cone` | **3** — devant, et les deux diagonales vers l'avant | **obligatoire** | 12 |
| `cross` | **4** — nord, est, sud, ouest | **interdite** | **14** — et non 16 : le plateau est trop petit |
| `star` | **8** — toutes les directions | **interdite** | **27** — et non 32 |
| `nothing` | **aucune** | **interdite** | 0 |

Le nombre de lignes multiplié par la portée est un maximum théorique. Sur un plateau de 8 cases de côté, aucune case ne permet aux quatre lignes d'une croix de parcourir 4 cases chacune. Les chiffres du tableau sont les vrais maximums, mesurés sur les 64 cases.

Deux cas reviennent souvent :

- **`cross:1`** — les 4 cases qui touchent la case par un côté. C'est ce que tient un piquier.
- **`star:1`** — les 8 cases qui la touchent. C'est ce que tient un hallebardier.

`cross` et `star` **refusent** une direction au lieu de l'ignorer. Une croix va vers `n`, `e`, `s`, `w`. Si on lui donnait `ne`, il faudrait la tourner, et elle irait vers les quatre diagonales : ce serait une autre forme, obtenue sans le vouloir. La commande préfère refuser.

#### Un exemple complet

```bash
npm run show-board coverage h2 ray:4:n "h5:hero@upper f5:melee@lower h2:archer@lower"
```

```
coverage — which squares does the unit on h2 cover, with ray:4:n?

position: h2:archer@lower f5:melee@lower h5:hero@upper

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  u  .  U
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙
 1   .  .  .  .  .  .  .  .

  ×  yes — covered by the unit on h2
  U  yes — covered by the unit on h2, and a unit is here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Trois cases atteintes sur soixante-quatre.** Un tireur n'atteint rien sur ses côtés. Une unité de mêlée peut remonter toute la colonne `g` sans jamais être visée, puis le frapper de côté. C'est ce qui donne un rôle à chaque sorte de carte.

**Pourquoi pas h6 ?** Le tir s'arrête sur le héros en h5 : on tire *sur* lui, pas *à travers* lui. Pour savoir si le héros pourrait fuir en h6, il faut l'enlever du plateau, sinon il se protégerait lui-même. C'est une règle du jeu, écrite au [§4.2 du PRD](../PRD.md).

Sans le héros sur la ligne de tir :

```bash
npm run show-board coverage h2 ray:4:n "f5:melee@lower h2:archer@lower"
```

Sortie, coupée :

```
     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  u  .  ×
 4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙
```

Cette fois, h6 est atteinte : rien n'arrête le tir avant ses quatre cases.

#### Un tir s'arrête sur la première unité, et l'atteint

Une portée de 5 ne veut **pas** dire que cinq cases sont atteintes. Elle veut dire *au plus cinq cases*. Si une unité se trouve sur le chemin, le tir s'arrête **sur elle**.

```bash
npm run show-board coverage d1 ray:5:n "d4:pikeman@lower"
```

Sortie, coupée :

```
coverage — which squares does the unit on d1 cover, with ray:5:n?

     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  U  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — covered by the unit on d1
  U  yes — covered by the unit on d1, and a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Trois cases, et non cinq.** Le `U` sur d4 veut dire : cette case est atteinte, et une unité s'y trouve. C'est elle qui arrête le tir. d5 et d6 ne sont pas atteintes, alors que la portée aurait suffi.

#### Une forêt arrête le tir avant elle

Une **unité** arrête le tir et le reçoit. Un **terrain** qui arrête les tirs, comme une forêt, fait autre chose : il **cache** celui qui s'y tient. Le tir s'arrête **avant** la forêt *(PRD §3.1, décidé le 2026-09-22)*.

```bash
npm run show-board coverage d1 ray:5:n "d4:blocks-sight+cost-2"
```

Sortie, coupée :

```
 4   .  .  .  t  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — covered by the unit on d1
  t  no — terrain is here
```

**Deux cases, et d4 n'en fait pas partie** : le `t` est en minuscule. Un héros poursuivi peut donc se réfugier dans une forêt.

**Une seule exception** : une forêt **voisine** du tireur est atteinte quand même. On voit ce qui se trouve juste à côté de soi. C'est ce qui permet à une unité de mêlée d'aller chercher celui qui se cache.

*(Attention à ne pas confondre : dans l'affichage `sight`, oui veut dire « un tir s'arrête ici », pas « cette case est atteinte ».)*

### Les cases qu'une unité tient — `control`

`coverage` répond pour une forme qu'on lui donne à la main. `control` répond pour **l'unité qui se trouve sur la case**, avec ce qu'elle porte dans la position, et en comptant le terrain sous elle.

```bash
npm run show-board control <case> "<position>"
```

Deux mots : la case, et la position.

**Le terrain sous l'unité change la réponse.** Le même archer, d'abord sur un sol nu, puis sur une colline :

```bash
npm run show-board control d1 "d1:archer@lower/ray:4:n"
```

Sortie, coupée :

```
control — which squares does the unit on d1 hold, from where it stands?

     a  b  c  d  e  f  g  h
 6   .  .  .  .  .  .  .  .
 5   .  .  .  ×  .  .  .  .
 4   .  .  .  ×  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ×  .  .  .  .
 1   .  .  .  ⊙  .  .  .  .

  ×  yes — held by the unit on d1
  .  no — the square is empty
  ⊙  the square you asked about
```

```bash
npm run show-board control d2 "d2:range-up-1 d2:archer@lower/ray:4:n"
```

Sortie, coupée :

```
control — which squares does the unit on d2 hold, from where it stands?

     a  b  c  d  e  f  g  h
 7   .  .  .  ×  .  .  .  .
 6   .  .  .  ×  .  .  .  .
 5   .  .  .  ×  .  .  .  .
 4   .  .  .  ×  .  .  .  .
 3   .  .  .  ×  .  .  .  .
 2   .  .  .  ⊙  .  .  .  .

  ×  yes — held by the unit on d2
  .  no — the square is empty
  ⊙  the square you asked about
```

**Quatre cases, puis cinq.** Même unité, même carte : c'est la colline qui ajoute une case. C'est pour ça que le moteur ne retient jamais les cases tenues : il les recalcule pour chaque position, puisqu'une unité qui se déplace peut changer de portée ([ADR-15](../architecture.md)).

*(La colline est sous le `⊙`, donc on ne la voit pas sur la grille. On la voit sur la ligne `position:`, ou avec l'affichage `sight`.)*

### Les cases où une unité peut marcher — `reach`

```bash
npm run show-board reach <case> "<position>"
```

Deux mots : la case de l'unité, et la position. Les points de déplacement de l'unité sont dans la position, avec le morceau [`move-<points>`](#jusquoù-elle-marche--move-points).

Un piquier en d4 avec **2 points**, et un marais en **c3**, dont la sortie coûte 2 :

```bash
npm run show-board reach d4 "d4:pike@lower/move-2 c3:cost-2"
```

```
reach — where can the unit on d4 walk, with 2 points?

position: c3:cost-2 d4:pike@lower/move-2

     a  b  c  d  e  f  g  h
 8   .  .  .  .  .  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  ×  ×  ×  ×  ×  .  .
 5   .  ×  ×  ×  ×  ×  .  .
 4   .  ×  ×  ⊙  ×  ×  .  .
 3   .  ×  T  ×  ×  ×  .  .
 2   .  .  ×  ×  ×  ×  .  .
 1   .  .  .  .  .  .  .  .

  ×  yes — the unit on d4 can walk here
  T  yes — the unit on d4 can walk here, and terrain is here
  .  no — the square is empty
  ⊙  the square you asked about
```

Ce qu'il faut lire :

- **c3 est accessible** (le `T`) : entrer dans le marais coûte 1 point, comme une case ordinaire.
- **b3 aussi** : le piquier passe par c4, puis b3, pour 2 points.
- **b2 ne l'est pas** : y aller en passant par c3 obligerait à sortir du marais, ce qui coûte 2 points de plus, et en contournant il faudrait 3 points.

**On ne traverse aucune unité,** ni amie ni ennemie : une unité ferme sa case, donc aussi le passage. Un terrain qui interdit l'entrée au camp de l'unité la bloque aussi.

**La case de départ n'est jamais dans la réponse** : on demande où l'unité peut **aller**.

#### Le Cavalier passe par-dessus les pièces — `line`

Une unité qui porte le morceau **`line`** ne marche pas case par case. Elle choisit une direction, avance tout droit, et **rien sur son chemin ne l'arrête**. Voici un Cavalier de 3 points, avec un piquier ami juste devant lui et un orc ennemi juste derrière le piquier :

```bash
npm run show-board reach d4 "d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper d1:king@lower/move-1/hero e8:queen@upper/move-1/hero"
```

```
reach — where can the unit on d4 walk, with 3 points?

position: d1:king@lower/move-1/hero d4:rider@lower/move-3/line d5:pike@lower/move-1 d6:orc@upper e8:queen@upper/move-1/hero

     a  b  c  d  e  f  g  h
 8   .  .  .  .  u  .  .  .
 7   ×  .  .  ×  .  .  ×  .
 6   .  ×  .  u  .  ×  .  .
 5   .  .  ×  u  ×  .  .  .
 4   ×  ×  ×  ⊙  ×  ×  ×  .
 3   .  .  ×  ×  ×  .  .  .
 2   .  ×  .  ×  .  ×  .  .
 1   ×  .  .  u  .  .  ×  .

  ×  yes — the unit on d4 can walk here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

Ce qu'il faut lire :

- **d7 est accessible**, alors que d5 et d6 sont occupées : il passe par-dessus.
- **d5 et d6 ne le sont pas** : il passe par-dessus une unité, mais ne s'arrête pas sur sa case. Il en va de même pour un sol muré.
- **Il ne quitte jamais ses lignes droites.** e6 se trouve à deux cases au nord puis une à l'est : une unité qui marche normalement avec 3 points y arrive, le Cavalier jamais.
- **d1 est fermée**, parce que son héros s'y tient ; d2 et d3 restent accessibles.

### Les cases où le héros peut fuir — `escapes`

```bash
npm run show-board escapes <case> "<position>"
```

Deux mots : la case du héros, et la position. La première ligne de la sortie dit aussi **dans quel état il est** : en échec, acculé, ou ni l'un ni l'autre.

Une case voisine du héros est une case où il peut fuir, **sauf** si quelque chose la ferme. Il y a quatre façons de la fermer :

| Ce qui ferme la case | L'affichage qui le montre |
|---|---|
| elle est **hors du plateau** | — |
| une unité s'y tient, amie ou ennemie | `occupied` |
| le **terrain interdit l'entrée au camp du héros** — une forteresse occupée par l'autre camp | `movement <camp du héros>` |
| une unité **de l'autre camp la tient** | `control`, sur cette unité |

```bash
npm run show-board escapes h5 "h5:hero@upper f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

Sortie, coupée :

```
escapes — where can the hero on h5 flee to? (he is in CHECK)

     a  b  c  d  e  f  g  h
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  u  .  ⊙
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  u

  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Aucune case pour fuir, et le héros est en échec.** L'unité de mêlée en f5 tient g4, g5 et g6 ; l'archer en h2 tient h4 et h6. Les deux `u` montrent ces deux unités.

**Le cas de h6.** Sur le plateau tel qu'il est, le héros arrête lui-même le tir de l'archer, donc h6 n'est tenue par personne. Mais pour savoir s'il peut y fuir, le moteur **l'enlève du plateau** : le tir parcourt alors ses quatre cases, et atteint h6. C'est la règle des échecs, écrite au [§4.2 du PRD](../PRD.md).

Avec l'archer en h1 au lieu de h2, le tir s'arrête en h5 et n'atteint plus h6 : le héros peut fuir en h6.

#### Acculé : aucune case pour fuir, sans être en échec

```bash
npm run show-board escapes h5 "h5:hero@upper f5:a@lower/star:1 g3:b@lower/star:1 g7:c@lower/star:1"
```

Première ligne de la sortie :

```
escapes — where can the hero on h5 flee to? (he is CORNERED — nowhere to go, and not in check)
```

Trois unités de mêlée ferment les cinq cases autour du héros, **sans qu'aucune n'atteigne h5**. Il n'est pas en échec, mais il perdra au coup suivant : il suffira d'une unité qui atteigne sa case. Le moteur signale cet état ; ce que l'écran de jeu en fera n'est pas encore décidé *(PRD §4.4)*.

#### Une Escorte laisse passer son héros

Une unité qui porte le morceau `lets-hero-through` **laisse sa case à son héros quand il est en échec** : il prend sa place, et elle prend la sienne. Ici, le héros du camp bas est coincé en h8, et l'archer du camp haut tire le long de la rangée 8 :

```bash
npm run show-board escapes h8 "h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through a8:archer@upper/ray:7:e f6:pike@upper/star:1 a1:queen@upper/move-1/hero"
```

```
escapes — where can the hero on h8 flee to? (he is in CHECK)

position: a1:queen@upper/move-1/hero f6:pike@upper/star:1 h7:escort@lower/star:1/move-1/follows/lets-hero-through a8:archer@upper/ray:7:e h8:king@lower/move-1/hero

     a  b  c  d  e  f  g  h
 8   u  .  .  .  .  .  .  ⊙
 7   .  .  .  .  .  .  .  U
 6   .  .  .  .  .  u  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   u  .  .  .  .  .  .  .

  U  yes — the hero on h8 may flee here, and a unit is here
  u  no — a unit is here
  .  no — the square is empty
  ⊙  the square you asked about
```

**Le `U` en h7 veut dire : le héros peut fuir ici, et une unité s'y trouve.** C'est son Escorte, et c'est sa seule issue : g8 est tenue par l'archer, g7 par le piquier de f6.

Si on retire `/lets-hero-through` de l'Escorte, la même position ne laisse plus aucune case pour fuir : c'est mat.

**Quand le héros n'est pas en échec, la case de l'Escorte reste fermée**, comme celle de n'importe quelle unité. Un héros peut donc n'avoir aucune case pour fuir sans être acculé : si l'autre camp l'attaquait, l'Escorte lui ouvrirait sa case. La commande le signale. Ici, un Pavois ami ferme g8 sans mettre le héros en échec :

```bash
npm run show-board escapes h8 "h8:king@lower/move-1/hero h7:escort@lower/star:1/move-1/follows/lets-hero-through g8:pavise@lower f6:pike@upper/star:1 a1:queen@upper/move-1/hero"
```

Première ligne de la sortie :

```
escapes — where can the hero on h8 flee to? (he is neither in check nor cornered — nothing is open to him until he is attacked)
```

**Le mat, c'est l'échec sans aucune case pour fuir** *(`Docs/PRD.md` §4.3)*. `escapes` donne les deux renseignements ; c'est à la fin du tour de l'attaquant que le moteur déclare le mat — voir [`play`](#la-fin-du-tour--le-mat-la-mort-du-héros-le-héros-acculé).

#### La classe du héros change les cases où il peut fuir

Voici la position du §5.2 du PRD : le héros du camp haut en h5, ses deux gardes en g5 et h6, un archer ennemi en h1 qui tire vers le nord, et deux unités de mêlée ennemies en f6 et f3.

```bash
npm run show-board escapes h5 "h5:hero@upper/hero g5:guard1@upper h6:guard2@upper h1:archer@lower/ray:4:n f6:m1@lower/star:1 f3:m2@lower/star:1"
```

Pour ce héros sans classe, la rangée 6 de la grille est `.  .  .  .  .  u  .  u` : g6 et h6 répondent non, et h6 est fermée par sa propre garde. **Aucune case pour fuir, en échec : c'est mat.**

Le même héros, mais **Voleur** — on écrit `h5:hero@upper/hero:thief` : la rangée 6 devient `.  .  .  .  .  u  .  U`. h6 répond oui, avec une unité dessus : c'est sa garde, et le Voleur peut échanger sa place avec elle. Il ne peut pas échanger avec la garde de g5, parce que f6 tient cette case. **Une case pour fuir : ce n'est pas mat.** Pour mater ce Voleur, il faut une unité de mêlée de plus, en g7.

### Les cases où un camp déploie — `homeZone`

```bash
npm run show-board homeZone <camp>
```

Les cases où un camp pose ses pièces avant le premier tour : les rangées de son bout du plateau, 1 et 2 pour `lower`, 7 et 8 pour `upper` *(`Docs/PRD.md` §3)*. Les rangées du milieu n'appartiennent à personne. Le nombre de rangées est un réglage, `homeZoneDepth` dans `packages/rules/default.json` ; la commande lit ce fichier.

```bash
npm run show-board homeZone upper
```

```
homeZone upper — where does the upper camp deploy?

     a  b  c  d  e  f  g  h
 8   ×  ×  ×  ×  ×  ×  ×  ×
 7   ×  ×  ×  ×  ×  ×  ×  ×
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .

  ×  yes — the upper camp deploys here
  .  no — the square is empty
```

### Jouer des actions sur une partie — `play`

Les affichages précédents décrivent un **plateau**. Celui-ci décrit une **partie** : à qui c'est de jouer, à quel tour, ce que chaque camp possède, et ce qui se passe quand il agit.

```bash
npm run show-board play <camp> <action,action,…> "<position>"
```

La commande crée une partie **qui commence** sur cette position, joue les actions l'une après l'autre, et raconte tout : l'état avant, chaque action avec ce qu'elle a produit, et l'état après.

**Toutes les actions viennent du même camp,** et c'est le camp bas qui commence. Pour jouer les deux camps et continuer une partie d'une commande à l'autre, c'est [`npm run match`](#npm-run-match).

**La position doit avoir un héros dans chaque camp**, par exemple `e1:king@lower/move-1/hero e8:queen@upper/move-1/hero`. Sinon la partie est refusée : sans héros, personne ne pourrait être en échec.

#### Le début d'un tour attend des réponses

Au début de son tour, un camp gagne un cristal, et **doit lui donner une couleur avant de faire quoi que ce soit d'autre**. C'est pour ça que presque toutes les listes d'actions commencent par `consecrate:<couleur>`.

Le début du tour s'arrête à deux endroits. À chacun, le moteur attend une réponse, et refuse toute autre action en attendant :

```
les cristaux dépensés reviennent · le camp gagne un cristal
        ↓
   ⏸  le moteur attend une couleur          →  consecrate:<couleur>
        ↓
le camp pioche une carte
        ↓
   ⏸  le moteur attend le Chambellan         →  usePower:<sa case>  pour jeter la carte
        ↓                                       keep                pour la garder
le moteur prévient si le héros est en échec · le camp reçoit son action du tour
```

La couleur se choisit donc avant de piocher, sans savoir quelle carte va venir *(`Docs/PRD.md` §8.3)*. Le deuxième arrêt n'a lieu que si le camp a un **Chambellan** sur le plateau et qu'il a pioché une carte. Avec deux Chambellans, le moteur s'arrête deux fois.

#### Les dix actions

Un camp n'a qu'**une action par tour** *(PRD §8.2)* : marcher, attaquer, ou tourner un tireur. Jouer une carte ou déclencher un pouvoir ne la consomme pas.

| L'action | Ce qu'elle fait | Quand elle est refusée |
|---|---|---|
| `consecrate:<couleur>` | donne sa couleur au cristal qu'on vient de gagner ; le tour continue avec la pioche | ce n'est pas le tour de ce camp · aucun cristal n'attend de couleur · cette couleur n'existe pas |
| `move:<départ>:<arrivée>` | déplace l'unité de la case de départ jusqu'à la case d'arrivée, pour une action. Si quitter sa case coûte plus de points que l'unité n'en a, voir plus bas. On peut ajouter des Escortes qui suivent le héros : `move:e1:e2:d2-d3` | pas son tour · une couleur est attendue · plus d'action ce tour-ci · aucune unité de ce camp sur la case de départ · elle a déjà marché ce tour-ci · trop loin · **le héros** vers une case tenue par l'autre camp · une Escorte qui ne peut pas suivre |
| `attack:<départ>:<cible>` | l'unité de la case de départ tue l'unité ennemie de la case cible, **sans bouger**, pour une action. Si la cible porte de l'armure, elle perd un jeton au lieu de mourir. Le héros ne tue pas toujours : celui du Prêtre **endort**, celui du Druide **immobilise**. ⚠️ **Le Guerrier frappe deux pièces**, mais on n'en nomme qu'une : le moteur tire l'autre au sort parmi les ennemis qu'il atteint | pas son tour · une couleur est attendue · plus d'action · aucune unité de ce camp sur la case de départ · aucun ennemi sur la cible · hors de portée · un minion qui vise le héros |
| `face:<case>:<direction>` | **tourne le tireur** de cette case vers une des huit directions. Coûte l'action du tour. Un tireur ne vise qu'une ligne parmi huit : choisir laquelle est tout son intérêt *(PRD §12)*. Tourner ne compte pas comme marcher | pas son tour · une couleur est attendue · plus d'action · aucune unité de ce camp sur la case · **sa forme n'a pas de direction** (une croix, une étoile, une unité qui n'atteint rien) · ce n'est pas une des huit directions · l'unité vient d'être posée · elle est gelée |
| `usePower:<case>[:<case>…]` | **déclenche le pouvoir de la pièce** de cette case : le Héraut donne une action à un voisin, le Confesseur libère une case voisine. Les cases suivantes sont celles que le joueur clique. Ne coûte ni cristal ni action, mais **une seule fois par tour** | pas son tour · une couleur est attendue · aucune unité de ce camp sur la case · sa carte n'a pas de pouvoir · le pouvoir a déjà servi ce tour-ci · elle est gelée · une case que le pouvoir n'autorise pas |
| `keep` | **garde la carte qu'on vient de piocher** : c'est l'autre réponse au Chambellan. Le tour reprend | personne n'attend de réponse |
| `playCard:<carte>[:<case>…]` | **joue une carte de la main** : son nom, puis les cases qu'elle demande, dans l'ordre. Elle coûte des cristaux, et **pas l'action du tour** *(PRD §8.1)*. La commande paie à la place du joueur, avec les couleurs dont il a le plus | pas son tour · une couleur est attendue · la carte n'est pas dans la main · pas assez de cristaux · une case que la carte n'autorise pas |
| `endTurn` | finit le tour : c'est à l'autre camp de jouer | pas son tour · une couleur est attendue |
| `resign` | abandonne : l'autre camp gagne | jamais, quel que soit le camp et le moment |
| `timeout` | **le temps de ce camp est écoulé** : l'autre camp gagne. Le joueur ne tape pas cette action ; c'est l'écran ou le serveur qui l'envoie, parce que le moteur ne mesure pas le temps | jamais, comme `resign` |

⚠️ **Cette commande ne sait pas donner de direction à une carte qui pose un tireur** (l'Archer, le Frondeur, l'Arquebusier). Le moteur la refuse alors avec `noFacingGiven`. Pour essayer un tireur, on l'écrit directement dans la position — `h2:archer@lower/ray:4:n` — puis on le tourne avec `face`.

#### Les cartes et les réglages de cette commande

La commande joue avec **ses propres cartes**, pas celles de `packages/cards/` :

- sept unités : `pikeman` (2 cristaux), `archer` (3), `scout` (2), `pavise` (2), `ogre` (5), `herald` (4) et `chamberlain` (2). Le `herald` a un pouvoir que le joueur déclenche ; le `chamberlain` interroge le joueur à chaque pioche ;
- deux sorts : `bolt` — *tue un minion ennemi à quatre cases ou moins, même derrière un obstacle*, pour 1 cristal — et `hunters-eye` — *jusqu'à la fin du tour, une unité de son camp atteint deux cases plus loin*, pour 1 cristal.

La pioche du camp bas commence par `bolt`, suivi de cinq cartes sans effet, `card-2` à `card-6`. Celle du camp haut va de `card-7` à `card-12`. Le camp bas a aussi `hunters-eye` en main avant le premier tour : c'est le `hand 1` de la ligne `before:`.

Les réglages sont ceux de `packages/rules/default.json` : les couleurs `white`, `blue`, `black`, `green` et `red`, au plus 10 cristaux, 1 action par tour, 1 carte piochée par tour, et une partie nulle après 50 tours complets sans attaque. Le moteur ne connaît pas ces chiffres : la commande les lui donne ([ADR-04](../architecture.md)). Pour jouer avec d'autres chiffres, on modifie ce fichier.

#### Une partie complète, ligne par ligne

```bash
npm run show-board play lower consecrate:white,attack:c3:c4 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper"
```

```
play — what happens when lower plays consecrate:white,attack:c3:c4, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 c4:orc@upper e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> consecrate:white
lower consecrates it white
lower draws bolt

> attack:c3:c4
pike kills orc on c4
lower spends 1 activation — 0 left

after: turn 1 — lower to play
position: e1:king@lower/move-1/hero c3:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero
lower: crystals white · hand 2 · deck 5 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0
```

De haut en bas :

- **Avant**, le camp bas doit donner une couleur à son cristal (`consecrating`, `+ one to consecrate`), et n'a encore rien pioché.
- Il choisit le blanc. **Ensuite seulement**, il pioche `bolt` et reçoit son action du tour.
- Le piquier tue l'orc en c4 **sans s'y déplacer** : dans la position d'après, il est toujours en c3.

Chaque ligne d'état d'un camp donne, dans l'ordre : ses cristaux par couleur, le nombre de cartes en main, le nombre de cartes dans la pioche, et le nombre d'actions qui lui restent (`activations`).

#### Une seule action par tour

Si on en demande deux, la deuxième est refusée :

```bash
npm run show-board play lower consecrate:white,move:c2:c3,attack:c3:c4 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero c2:pike@lower/cross:1/move-2 c4:orc@upper"
```

```
> move:c2:c3
lower moves pike from c2 to c3
lower spends 1 activation — 0 left

> attack:c3:c4
refused attack c3 c4 by lower: not enough activations left
```

#### Une case difficile à quitter retient l'unité plusieurs tours

Quitter certaines cases coûte plus cher : sortir d'un marais coûte 2 points *(PRD §3.1)*. Quand une unité n'a pas assez de points pour sortir en un tour, elle met de côté ce qu'elle peut, et **reste sur place** :

```
pike puts 1 of 2 activations towards c3 — it does not move yet
```

Tant que ça dure, la ligne d'état de son camp le rappelle :

```
lower: crystals red · hand 2 · deck 4 · activations 0 · pike paying 1 towards c3
```

Si l'unité vise ensuite une autre case, ou si la case visée est prise entre-temps, elle perd ce qu'elle avait mis de côté :

```
pike loses what it had put aside
```

*(Ces trois lignes sont des extraits de sorties ; elles ne viennent pas d'une même commande.)*

#### Un refus n'est pas une erreur

On demande au camp bas de finir son tour alors qu'il n'a pas encore donné de couleur à son cristal :

```bash
npm run show-board play lower endTurn "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero"
```

```
play — what happens when lower plays endTurn, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> endTurn
refused endTurn by lower: lower still has a crystal to consecrate

after: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero e8:queen@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0
```

La commande sort en **code 0** : le moteur a répondu, et sa réponse est non. L'état d'après est identique à l'état d'avant, puisqu'un refus ne change rien. **Un refus n'arrête pas la liste** : les actions suivantes sont jouées sur la même partie.

#### Tourner un tireur

L'archer de h2 tire vers l'est ; on le tourne vers le nord, ce qui lui coûte l'action du tour :

```bash
npm run show-board play lower consecrate:white,face:h2:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:e"
```

```
> face:h2:n
lower turns archer to face n
lower spends 1 activation — 0 left
```

La position d'après contient `h2:archer@lower/ray:4:n` : seule la direction de l'archer a changé.

#### Jouer une carte

`bolt` est la première carte de la pioche du camp bas : il l'a en main dès sa première pioche.

```bash
npm run show-board play lower consecrate:white,playCard:bolt:d2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero d2:orc@upper"
```

```
> playCard:bolt:d2
lower plays bolt
lower pays white
bolt kills orc on d2
```

Trois lignes : la carte quitte la main, elle est payée, elle fait ce qu'elle dit. Le sort n'est écrit nulle part dans le code du moteur : il est décrit dans les données de la carte.

#### Une carte dont l'effet dure

`hunters-eye` fait qu'une unité atteint deux cases plus loin jusqu'à la fin du tour. Le camp bas l'a en main dès le départ. L'archer de h2 atteint quatre cases ; tant que la carte fait effet, il en atteint six.

```bash
npm run show-board play lower consecrate:white,playCard:hunters-eye:h2 "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
```

```
> playCard:hunters-eye:h2
lower plays hunters-eye
lower pays white
lower holds +2 range until the end of hand-over 1

after: turn 1 — lower to play
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n e8:queen@upper/move-1/hero
lower: crystals none (spent white) · hand 1 · deck 5 · activations 1
upper: crystals none · hand 0 · deck 6 · activations 0
holds: +2 range on archer until 1
```

**La ligne `holds:`** dit quel effet dure, sur quelle unité, et jusqu'à quand. Elle n'apparaît que lorsqu'un effet dure. Le moteur compte cette durée en demi-tours : un tour complet, où chaque camp a joué, en compte deux. « Jusqu'à 1 » veut donc dire : jusqu'à la fin du premier tour du camp bas.

**La position n'a pas changé** : l'archer est toujours écrit `ray:4:n`. Le moteur garde l'effet à part — *+2 de portée, sur cette unité, jusqu'au demi-tour 1* — et l'ajoute chaque fois qu'il calcule ce que l'archer atteint. Quand l'effet prend fin, l'archer retrouve donc sa portée d'origine sans rien avoir à corriger.

Avec `endTurn` à la fin de la même liste, on voit l'effet prendre fin. Il prend fin **après** que le moteur a vérifié s'il y avait mat : une carte de ce genre peut donc servir à mater le tour où on la joue.

```
> endTurn
lower ended their turn
+2 range is over on archer
turn 1 — upper to play
upper gains 1 crystal — waiting for a colour
```

`play` affiche les événements et l'état des camps, pas les cases atteintes. Pour les voir, on utilise `coverage`, en donnant la portée à la main : quatre cases sans la carte, six avec.

```bash
npm run show-board coverage h2 ray:4:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
npm run show-board coverage h2 ray:6:n "e1:king@lower/move-1/hero e8:queen@upper/move-1/hero h2:archer@lower/ray:4:n"
```

```
 8   .  .  .  .  u  .  .  .          8   .  .  .  .  u  .  .  ×
 7   .  .  .  .  .  .  .  .          7   .  .  .  .  .  .  .  ×
 6   .  .  .  .  .  .  .  ×          6   .  .  .  .  .  .  .  ×
 5   .  .  .  .  .  .  .  ×          5   .  .  .  .  .  .  .  ×
 4   .  .  .  .  .  .  .  ×          4   .  .  .  .  .  .  .  ×
 3   .  .  .  .  .  .  .  ×          3   .  .  .  .  .  .  .  ×
 2   .  .  .  .  .  .  .  ⊙          2   .  .  .  .  .  .  .  ⊙
 1   .  .  .  .  u  .  .  .          1   .  .  .  .  u  .  .  .
        ray:4:n — quatre cases              ray:6:n — six, jusqu'au bord
```

*(Les deux grilles sont côte à côte pour la lecture ; chaque commande en affiche une, avec sa légende.)*

#### Une Escorte qui suit son héros

Quand le héros marche, chaque paire ajoutée à `move` emmène une Escorte : **la case où elle se tient**, un tiret, **la case où le joueur la place**. Ça ne coûte rien de plus : l'action du tour paie le pas du héros, et c'est tout.

```bash
npm run show-board play lower consecrate:white,move:e1:e2:d2-d3 "e1:king@lower/move-1/hero d2:escort@lower/star:1/follows e8:queen@upper/move-1/hero"
```

```
> move:e1:e2:d2-d3
lower moves king from e1 to e2
escort follows lower's hero from d2 to d3 — free
lower spends 1 activation — 0 left
```

**Deux pièces déplacées pour une seule action** : c'est le seul cas où ça arrive. C'est le morceau `follows` de l'Escorte qui l'autorise ; sans lui, toute l'action est refusée. Sans la paire `d2-d3`, le héros part seul, et l'Escorte reste où elle est : **elle ne suit jamais d'elle-même**.

#### La fin du tour : le mat, la mort du héros, le héros acculé

À chaque `endTurn`, **avant** de donner la main à l'autre camp, le moteur examine la position *(`Docs/PRD.md` §4.3)* :

1. si le camp qui finit son tour est **en échec, son héros meurt** ;
2. sinon, si le héros de l'autre camp est **en échec sans aucune case pour fuir, il est mat** ;
3. sinon, s'il n'a aucune case pour fuir sans être en échec, il est **acculé**, et le moteur le signale.

Voici un mat : l'unité de mêlée en f5, l'archer en h2 qui tire vers le nord, et le héros du camp haut en h5.

```bash
npm run show-board play lower consecrate:white,endTurn "e1:king@lower/move-1/hero h5:hero@upper/move-1/hero f5:melee@lower/star:1 h2:archer@lower/ray:4:n"
```

```
play — what happens when lower plays consecrate:white,endTurn, on a match about to start-game

before: turn 1 — lower to play, consecrating
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero
lower: crystals none + one to consecrate · hand 1 · deck 6 · activations 0
upper: crystals none · hand 0 · deck 6 · activations 0

> consecrate:white
lower consecrates it white
lower draws bolt

> endTurn
lower ended their turn
upper is checkmated — in check, nowhere to go
over — lower wins by checkmate

after: over — lower wins by checkmate
position: e1:king@lower/move-1/hero h2:archer@lower/ray:4:n f5:melee@lower/star:1 h5:hero@upper/move-1/hero
lower: crystals white · hand 2 · deck 5 · activations 1
upper: crystals none · hand 0 · deck 6 · activations 0
```

**La partie s'arrête là.** Il n'y a pas de ligne `turn 1 — upper to play` : le camp haut ne gagne pas de cristal, ne pioche pas, ne joue pas. Le héros maté reste sur sa case.

Cette position était la fin de la partie racontée au §11 du PRD jusqu'au 2026-10-21. Le récit finit désormais autrement : son héros est un Mage, et un Mage, qui fait des pas de deux cases, s'échapperait d'ici. Pour un héros sans classe, c'est toujours un mat.

Avec l'archer en h1 au lieu de h2, h6 n'est plus atteinte : le héros a une case pour fuir, la partie continue, et le camp haut est prévenu de l'échec au début de son tour. S'il le finit encore en échec, la commande affiche `upper's hero dies on h5 — still in check at the end of its turn`, et le camp bas gagne. **Peu importe d'où vient l'échec** : même si le camp haut a lui-même retiré la pièce qui protégeait son héros, son héros meurt.

#### D'autres règles qu'on peut observer avec `play`

- **Une unité ne marche qu'une fois par tour.**
- **Une case tenue par l'autre camp est interdite au héros, pas aux minions.**
- **Une unité frappe les cases qu'elle tient ; un héros frappe les cases que sa classe lui permet d'atteindre.**
- **Un minion peut mettre le héros en échec, mais pas le tuer** : seul un héros peut tuer un héros, et la partie s'arrête alors.
- **Après cinquante tours complets sans qu'aucune unité n'en attaque une autre, la partie est nulle** : la commande affiche `over — draw by noAttack`. Le nombre de tours sans attaque apparaît dans l'en-tête dès le premier tour sans attaque.

### Le déploiement, avant le premier tour — `setup`

```bash
npm run show-board setup "<camp bas>" "<camp haut>"
```

Avant le premier tour, sans voir ce que fait l'autre, chaque camp :

1. **achète** des cartes communes avec ses cristaux gris ;
2. **pose** celles qu'il veut dans ses deux rangées, avec son héros ;
3. **garde** les autres en main ;
4. **pioche** sa main de départ, et **remet** sous la pioche les cartes qui ne lui conviennent pas.

Le moteur vérifie tout, puis **le camp qui a gardé le plus de cristaux gris commence**. Voir `Docs/PRD.md` §7.1 à §7.3.

Chaque camp s'écrit sur une ligne, **un mot par carte** :

| Le mot | Ce qu'il veut dire |
|---|---|
| `hero:d1` | le héros, en d1 — obligatoire, une seule fois |
| `hero:d1:thief` | le même, avec sa classe : `warrior`, `mage`, `hunter`, `thief`, `priest` ou `druid` |
| `pikeman:c2` | une carte achetée **et posée** en c2 |
| `archer:b1:n` | une carte posée avec sa direction — obligatoire pour un tireur, interdite pour les autres |
| `+pavise` | une carte achetée **et gardée en main** |
| `-card-2` | une carte de la main de départ, **remise sous la pioche** |

Les cartes, leurs prix et les pioches sont ceux de la commande, décrits [plus haut](#les-cartes-et-les-réglages-de-cette-commande). Les réglages viennent de `packages/rules/default.json` : 18 cristaux gris, une main de départ de 4 cartes, deux rangées par camp. Aucune portée maximale n'est fixée par défaut : le réglage `maxRange` existe pour qui en voudrait une.

```bash
npm run show-board setup "hero:d1 pikeman:c2 pikeman:e2 archer:b1:n scout:b2 +pavise -card-2" "hero:e8 pikeman:d7 ogre:f7"
```

```
setup — before turn one: what each camp bought, placed and kept

lower: spends 11 of 18 generic crystals · keeps in hand pavise · puts back card-2
upper: spends 7 of 18 generic crystals · keeps in hand nothing · puts back nothing

upper opens — kept 11 generic crystals against 7
upper gains 1 crystal — waiting for a colour

turn 1 — upper to play, consecrating
position: a3:name-fortress+blocks-sight+protects+range-up-1 e6:name-fortress+blocks-sight+protects+range-up-1 b1:archer-1@lower/ray:4:n/move-1 d1:hero-lower@lower/move-1/hero b2:scout-1@lower/cross:1/move-3 c2:pikeman-1@lower/cross:1/move-1 e2:pikeman-2@lower/cross:1/move-1 d7:pikeman-3@upper/cross:1/move-1 f7:ogre-1@upper/star:1/armor-1 e8:hero-upper@upper/move-1/hero
lower: crystals none · hand 5 · deck 2 · activations 0
upper: crystals none + one to consecrate · hand 4 · deck 2 · activations 0
lower holds pavise, bolt, card-3, card-4, card-5 — deck card-6, card-2
upper holds card-7, card-8, card-9, card-10 — deck card-11, card-12
```

Ce qu'il faut lire :

- **Le camp bas a dépensé 11 cristaux et en a gardé 7 ; le camp haut en a dépensé 7 et gardé 11.** Le camp haut commence donc, et c'est lui qui doit choisir une couleur.
- **La position commence par deux forteresses**, une dans chaque moitié du plateau : `a3` et `e6`. Le moteur les place au hasard. Le réglage `shelterRanks` donne la rangée, comptée depuis le bord de chaque camp — **`[3]` depuis la story 4.9**, donc la rangée 3 pour le camp bas et la rangée 6 pour le camp haut. Une seule valeur : le rang ne se **choisit** plus — le tirage a lieu quand même et consomme la graine, il n'a plus rien à choisir. **La case, elle, se tire vraiment.** Puis il tire une case sur cette rangée pour chaque camp. ⚠️ **Et chaque forteresse porte `range-up-1`** *(4.9)* : elle donne une case de portée à qui tire ou lance des sorts depuis elle. Comme la commande part toujours du même nombre pour ses tirages, elle place les forteresses aux mêmes cases à chaque fois.
- **Chaque unité posée porte ce que dit sa carte** — le piquier sa croix et sa vitesse, l'ogre son étoile et son armure — et un numéro, parce que deux piquiers sont deux pièces différentes : `pikeman-1`, `pikeman-2`, `pikeman-3`.
- **Le camp bas a remis `card-2`** : elle est sous sa pioche, et il a pioché `card-5` à la place. Sa main compte aussi le Pavois qu'il a gardé.

**Une erreur refuse tout le déploiement,** car une partie ne commence pas à moitié installée. La commande sort en **code 1** avec la raison : acheter plus que le stock, poser une carte qu'on n'a pas achetée, poser hors de ses rangées ou sur une case déjà prise, oublier la direction d'un tireur, remettre une carte qui n'est pas dans la main de départ. Tous les messages sont dans le tableau ci-dessous.

### Tous les messages d'erreur de `show-board`

Chacun de ces messages fait sortir la commande en **code 1**.

> **Ce tableau est vérifié par `scripts/documented-errors.test.ts`.**
>
> - **Chaque ligne est lancée**, et son message comparé mot pour mot.
> - **Le nombre total de lignes est écrit dans le test** : en supprimer une le fait échouer.
> - **Dans l'autre sens**, le test relit `packages/simulation/src/board-views.ts` et `packages/simulation/src/actions.ts`, et vérifie que chacun de leurs messages figure dans un tableau. *(La liste des fichiers relus a été élargie le 2026-10-04 : la lecture des actions venait de déménager dans `actions.ts`, et onze messages avaient échappé au test sans que rien ne le signale.)*
>
> Deux limites. Les messages qui viennent du moteur ou de `scripts/show-board.ts` ne sont vérifiés que dans le premier sens. Les grilles de ce fichier ne sont pas vérifiées : plusieurs sont coupées, ou montrent deux commandes côte à côte.

**Sur la commande elle-même**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board zzz` | unknown view: zzz (expected numbers, names, set, neighbors, between, ray, occupied, movement, homeZone, sight, control, reach, escapes, play, setup, coverage) |
| `npm run show-board names extra` | the "names" view takes 0 arguments, got 1 — for example: npm run show-board names |
| `npm run show-board neighbors` | the "neighbors" view takes 1 argument, got 0 — for example: npm run show-board neighbors d4 |
| `npm run show-board between h1` | the "between" view takes 2 arguments, got 1 — for example: npm run show-board between h1 h5 |
| `npm run show-board movement lower` | the "movement" view takes 2 arguments, got 1 — for example: npm run show-board movement upper "d4:pikeman@lower e6:hero@upper e4:blocks-all+blocks-sight f4:blocks-upper c5:blocks-sight+cost-2" |

**Sur une case**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board set z9` | not a square name: "z9" (expected a1 to h8, lowercase) |
| `npm run show-board set` | the "set" view takes 1 argument, got 0 — for example: npm run show-board set h4,h5,h6 |
| `npm run show-board set ,,` | the "set" view needs squares, for example: npm run show-board set h4,h5,h6 |

**Sur une position.** *unknown terrain word* est aussi le message qu'on obtient quand on **oublie le camp** d'une unité : sans `@`, la commande croit lire du terrain.

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board sight "e4:blocks-everything"` | unknown terrain word "blocks-everything" in "e4:blocks-everything": expected blocks-all, blocks-lower, blocks-upper, blocks-sight, protects, cost-<n>, range-up-<n>, range-down-<n>, name-<word>, gives-crystal-<n>, or an id and its camp, as in h5:hero@lower |
| `npm run show-board occupied "h5:hero@red"` | unknown camp "red" in "h5:hero@red": expected lower or upper |
| `npm run show-board movement red "h5:hero@upper"` | not a side: red (expected lower or upper) |
| `npm run show-board sight "c3:cost-2+cost-3"` | "c3:cost-2+cost-3" says the cost twice: a position describes a square, it does not update it |
| `npm run show-board sight "c3:blocks-sight+"` | empty word in "c3:blocks-sight+": one + between two words, none at either end |
| `npm run show-board occupied "d4:-@lower"` | bad unit id "-" in "d4:-@lower": letters, digits, dot, dash and underscore, starting with a letter or a digit |
| `npm run show-board occupied "d4:pike@lower/move-x"` | bad speed "x" in "d4:pike@lower/move-x": expected a whole number, zero or more, as in move-3 |
| `npm run show-board occupied "d4:pike@lower/move-1/move-2"` | "d4:pike@lower/move-1/move-2" says how far it walks twice: a placement says each thing once |
| `npm run show-board occupied "d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra"` | malformed unit "d1:a@lower/ray:4:n/move-2/line/nothing-after-moving/follows/lets-hero-through/armor-1/hero/extra": eight / at most — what it reaches, how far it walks, line, nothing-after-moving, follows, lets-hero-through, its armor, and hero |
| `npm run show-board occupied "e5:ogre@upper/armor-0"` | bad armor "0" in "e5:ogre@upper/armor-0": expected a whole number, one or more, as in armor-1 — none is written by writing nothing |
| `npm run show-board occupied "e1:king@lower/hero/hero"` | "e1:king@lower/hero/hero" says hero twice: a placement says each thing once |
| `npm run show-board occupied "e1:king@lower/hero e2:duke@lower/hero"` | lower already has a hero, king on e1: one hero per camp |
| `npm run show-board occupied "e1:king@lower/hero:elf"` | unknown hero class "elf" in "e1:king@lower/hero:elf": expected warrior, mage, hunter, thief, priest, druid |
| `npm run show-board occupied "e1:king@lower/hero:thief:x"` | malformed hero "hero:thief:x" in "e1:king@lower/hero:thief:x": hero, or hero:<class>, and nothing after |

**Sur une forme**

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board coverage h2 ray "h5:hero@upper"` | malformed coverage "ray" in "ray": expected <shape>:<range> or <shape>:<range>:<facing>, as in ray:4:n |
| `npm run show-board coverage h2 disk:4:n "h5:hero@upper"` | unknown shape: disk (expected ray, forwardDiagonals, cone, cross, star, nothing) |
| `npm run show-board coverage h2 ray:x:n "h5:hero@upper"` | bad range "x" in "ray:x:n": expected a whole number, zero or more |
| `npm run show-board coverage h2 ray:4 "h5:hero@upper"` | missing facing in "ray:4": the ray shape needs one (expected n, ne, e, se, s, sw, w, nw) |
| `npm run show-board coverage d4 cross:2:n "h5:hero@upper"` | unexpected facing "n" in "cross:2:n": the cross shape takes none |

**Sur la case interrogée** — `control`, `reach` et `escapes` demandent une case où se tient une unité :

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board control a1 "d1:archer@lower/ray:4:n"` | no unit on a1: control is what a unit holds, so there has to be one |
| `npm run show-board reach a1 "d4:pike@lower/move-2"` | no unit on a1: reach is where a unit can walk, so there has to be one |
| `npm run show-board escapes a8 "h5:hero@upper"` | no unit on a8: escapes are the squares a hero can flee to, so there has to be one |

**Sur une action ou un déploiement.** `play` ne connaît que les dix actions du moteur, et exige un héros dans chaque camp. `npm run match` lit les actions avec le même code, et donne donc les mêmes messages.

| Ce qu'on tape | Le message |
|---|---|
| `npm run show-board play lower dance "e1:king@lower/hero e8:queen@upper/hero"` | unknown action: dance (expected endTurn, resign, consecrate, move, attack, playCard, face, usePower, keep, timeout) |
| `npm run show-board play lower consecrate "e1:king@lower/hero e8:queen@upper/hero"` | consecrate needs one colour after a colon, as in consecrate:white |
| `npm run show-board play lower endTurn:white "e1:king@lower/hero e8:queen@upper/hero"` | endTurn takes nothing after a colon |
| `npm run show-board play lower move:e1 "e1:king@lower/hero e8:queen@upper/hero"` | move needs two squares after colons, as in move:c2:c3 |
| `npm run show-board play lower attack:e1:e2:e3 "e1:king@lower/hero e8:queen@upper/hero"` | attack needs two squares after colons, as in attack:c2:c3 |
| `npm run show-board play lower move:e1:e2:d2-d3-d4 "e1:king@lower/hero e8:queen@upper/hero"` | an escort is written <where it stands>-<where it goes>, as in d2-d3 |
| `npm run show-board play lower playCard "e1:king@lower/hero e8:queen@upper/hero"` | playCard needs a card after a colon, as in playCard:bolt:d4 |
| `npm run show-board play lower face:c2 "e1:king@lower/hero e8:queen@upper/hero"` | face needs a square and a direction after colons, as in face:c2:n |
| `npm run show-board play lower face:c2:n:n "e1:king@lower/hero e8:queen@upper/hero"` | face needs a square and a direction after colons, as in face:c2:n |
| `npm run show-board play lower usePower "e1:king@lower/hero e8:queen@upper/hero"` | usePower needs the square of a piece, as in usePower:c2 |
| `npm run show-board play lower resign "e1:king@lower e8:queen@upper/hero"` | lower has no hero on this board: mark one unit with /hero |
| `npm run show-board setup "pikeman:c2" "hero:e8"` | lower has no hero: write hero:<square>, as in hero:d1 |
| `npm run show-board setup "hero:d1 hero:d2" "hero:e8"` | lower writes hero twice |
| `npm run show-board setup "hero:d1:elf" "hero:e8"` | lower's hero is of class elf, which is not one: expected warrior, mage, hunter, thief, priest, druid |
| `npm run show-board setup "hero:d1 foo" "hero:e8"` | cannot read "foo": expected hero:<square>[:<class>], <card>:<square>[:<facing>], +<card> or -<card> |
| `npm run show-board setup "hero:d1 archer:b1:x" "hero:e8"` | not a direction: x (expected n, ne, e, se, s, sw, w, nw) |
| `npm run show-board setup "hero:d1 archer:b1" "hero:e8"` | archer on b1 needs a facing |
| `npm run show-board setup "hero:d1 pikeman:c2:n" "hero:e8"` | pikeman on c2 takes no facing |
| `npm run show-board setup "hero:d1 +ghost" "hero:e8"` | lower buys ghost, a card the list does not know |
| `npm run show-board setup "hero:d1 -card-9" "hero:e8"` | lower puts back card-9, which is not in its opening hand |
| `npm run show-board setup "hero:d3" "hero:e8"` | lower places its hero on d3, outside its home zone |
| `npm run show-board setup "hero:d1 pikeman:c3" "hero:e8"` | lower places pikeman on c3, outside its home zone |
| `npm run show-board setup "hero:d1 ogre:a1 ogre:b1 ogre:c1 ogre:d2" "hero:e8"` | lower spends 20 generic crystals of 18 |
| `npm run show-board setup "hero:d1 pikeman:d1" "hero:e8"` | square d1 already holds unit hero-lower: two units never share a square |

---

# La base de données

## Les cinq commandes `db:*`

*Démarrer, arrêter, remettre à zéro et tester la base locale.*

> Stories 4.2 et **4.3**. Cinq commandes, et une seule chose à retenir : **tout tourne sur ta machine**, dans Docker. Il n'y a aucune base déployée.

### Les cinq commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run db:start` | démarre la base locale et les services autour. La première fois, elle télécharge les images Docker — comptez quelques minutes |
| `npm run db:stop` | les arrête. Les données restent : un `db:start` les retrouve |
| `npm run db:reset` | **efface tout et rejoue les migrations depuis la première.** C'est ce qu'on lance après avoir écrit ou modifié une migration |
| `npm run db:test` | lance les tests de la base, écrits en pgTAP, et dit combien passent — **120** le 2026-12-06, dans deux fichiers *(`match.test.sql` et `card.test.sql`)*. **Il se mesure en lançant la commande**, il ne se recopie pas : il est resté à 89 pendant deux stories |

### ⚠️ Nos ports ne sont pas ceux de Supabase par défaut

Les ports habituels — `54321` et `54322` — étaient déjà pris par un autre projet sur la même machine. **Les nôtres sont décalés de cent** *(changé le 2026-11-29)* :

| | Adresse |
|---|---|
| la base | `postgresql://postgres:postgres@127.0.0.1:54422/postgres` |
| l'API | `http://127.0.0.1:54421` |
| l'écran d'administration | `http://127.0.0.1:54423` |
| les courriels d'essai | `http://127.0.0.1:54424` |

Deux projets Supabase ne peuvent pas partager un port. Si tu en démarres un troisième, décale-le encore.

### Écrire une migration

Les migrations vivent dans `supabase/migrations/`, un fichier par migration, **nommé par la date et l'heure** : `20261129120000_match.sql`. Elles sont rejouées **dans l'ordre des noms**, et toujours depuis la première.

Donc pour voir l'effet d'une migration qu'on vient d'écrire :

```bash
npm run db:reset && npm run db:test
```

⚠️ **Tant que rien n'est déployé, on a le droit de récrire une migration en place** plutôt que d'en ajouter une qui corrige la précédente — c'est l'arbitrage de l'utilisateur du 2026-11-29 : *« on peut écraser les migrations précédemment écrites, les mettre à jour sans avoir besoin d'itérer »*. Le jour où une base portera de vraies données, cette liberté disparaît : une migration déjà jouée ne se récrit plus, et [`destructive-migrations.md`](../../.claude/rules/destructive-migrations.md) s'applique.

### Les tests de la base

Ils vivent dans `supabase/tests/`, un fichier par sujet, et ils sont écrits en **pgTAP** — une extension qui apporte à Postgres des fonctions de test : `has_table`, `col_not_null`, `throws_ok`, `is`.

**Tout ce qui touche la base est testé**, et c'est une exigence de l'utilisateur, pas une préférence.

Un test ressemble à ça :

```sql
begin;
select plan(3);                                   -- combien de tests ce fichier contient

select has_table('public', 'match', 'la table des parties existe');
select col_not_null('public', 'match', 'scope', 'l''environnement est obligatoire');
select throws_ok(
  $$ insert into public.match (scope, …) values ('staging', …) $$,
  '23514', null,
  'un environnement inconnu est refusé'
);

select * from finish();
rollback;                                          -- rien n'est gardé
```

Trois choses à savoir :

- **le nombre annoncé par `plan()` doit être exact.** Un test de plus ou de moins fait échouer le fichier entier, avec le message *« Bad plan »*. C'est voulu : ça attrape un test qui ne s'est pas exécuté.
- **`rollback` à la fin** : un test n'écrit jamais rien de durable.
- **`throws_ok` prend un code d'erreur Postgres**, pas une phrase : `23514` pour une contrainte violée, `23503` pour une clé étrangère, `23505` pour un doublon, `42501` pour un droit refusé.

#### Mesurer, puis corriger le plan

On ne compte pas les tests à la main. On lance, et le message dit le vrai nombre :

```
Looks like you planned 48 tests but ran 55
```

Puis on écrit `select plan(55);`.

### Ce qui n'existe pas encore

Aucune base déployée, aucun projet Supabase distant, aucune authentification. `supabase/config.toml` décrit **la pile locale, et rien d'autre**.

### Le fichier de seed — ce que le dépôt livre

*Story 4.3.1. Avant elle, une commande `npm run db:seed` — supprimée depuis — recopiait en base deux dossiers de fichiers JSON ; les mots de l'utilisateur, le 2026-12-02 : « les fichiers locaux doivent disparaitre », et « il faut un fichier de seed dédié ».*

La base part vide : créer les tables ne crée aucune partie dedans. Les trois lignes que le dépôt livre sont **écrites en SQL**, dans une migration à elles :

```
supabase/migrations/20261129120100_seed_data_matches.sql
```

| Ce qu'elle pose | Où |
|---|---|
| **deux débuts de partie** — `armies-deployed`, `checkmate-in-the-corner` | la table `match_start`, `shipped = true` |
| **la partie du §11 du PRD** — `mate-in-nine` | la table `match`, `shipped = true` |

**`npm run db:reset` la joue avec les autres migrations**, donc une base remise à neuf a de quoi montrer. Il n'y a **aucune commande de seed** : poser ces lignes, c'est jouer les migrations.

Chaque ligne y est écrite **deux fois, une par environnement** : les deux sont deux mondes séparés, et le dépôt livre la même chose aux deux.

#### ⚠️ Pourquoi une migration, et pas `supabase/seed.sql`

`supabase/seed.sql` n'est joué que par un `supabase db reset` **local**. La partie du §11 doit exister dans tous les environnements, donc elle voyage par une migration — ce que la règle du dépôt dit déjà : *« Les données de départ sont des migrations (`seed_data_*`), pas un `seed.sql`. »*

#### ⚠️ Rien de ce que vous avez écrit n'est touché

La migration **insère**, elle n'efface rien. Et ce qu'elle a posé est protégé par la base elle-même : `shipped = true` fait refuser, par un déclencheur, tout coup ajouté à cette partie, tout changement de sa ligne, et tout changement ou effacement d'un début de partie livré.

| Ce qui est à vous | Ce qui le distingue |
|---|---|
| **une partie que vous jouez** | `shipped = false` : vous y jouez, vous la renommez, vous l'effacez |
| **un début de partie gardé par `save-position`** | pareil, et `delete-position` l'efface — là où un début livré est refusé |

> ⚠️ **Et ce lot change la migration des trois tables.** Si vous avez lancé `npm run db:reset` sur une version antérieure du dépôt, **relancez-le** : sans ça votre base n'a ni le fichier de seed, ni le déclencheur qui protège les débuts livrés.

#### ⚠️ L'identifiant d'une partie de démonstration est calculé depuis son nom

`mate-in-nine` n'est pas un `uuid`, et la table en veut un. Il est donc **calculé** — une empreinte du nom, pliée à la forme d'un `uuid` de version 5 —, et toujours le même pour le même nom, sur toutes les machines. C'est cette valeur qui est écrite dans le fichier de seed.

Personne ne le lit à l'écran : ce que vous voyez est le nom libre de la partie, « le mat du §11 du PRD ».

---

# Les cartes

## `npm run write-card-seed`

*Écrire la migration qui pose les cartes en base.*

*(Story 4.4. Les cartes vivaient dans `packages/cards/` et le jeu les y lisait ; elles vivent maintenant dans la table `card`, et le dossier reste **la source** — tranché par l'utilisateur le 2026-12-06.)*

```bash
npm run write-card-seed
# → wrote /…/supabase/migrations/20261206120100_seed_data_cards.sql
```

Elle lit `packages/cards/`, et écrit le SQL qui pose ces cartes **dans les deux environnements** : **43 versions × 2 = 86 lignes** — une par version et par environnement, et non une par carte, puisque le fichier porte **toutes** les versions. Le fichier est ensuite **relu et commité**, comme n'importe quel code : c'est lui qui part en production, pas le dossier.

| | |
|---|---|
| **une migration, pas `supabase/seeds/`** | `[db.seed]` n'est joué qu'au `db reset` **local**. Une migration part dans **tous** les environnements, et les cartes sont le jeu : sans elles, un environnement distant n'a rien à jouer. Même raisonnement que le seed des parties *(4.3.1)* |
| **depuis `main`, et nulle part ailleurs** | demandé par l'utilisateur le 2026-12-06 : *« uniquement à partir de la branche main »*. Depuis une branche de travail, la commande refuse : `the card seed is written from main, not from <branche>` |
| **non destructif** | elle insère, et rien d'autre. La clé primaire `(scope, id, v)` refuse une seconde ligne pour la même version — c'est ce qui tient *« on ne modifie jamais une carte, on en écrit une de plus »* |
| **le fichier ne se modifie pas à la main** | on corrige la carte dans son dossier, et on réécrit le fichier. Un test compare les deux, carte par carte |

### Quand écrire le seed des cartes

À chaque carte ajoutée ou corrigée dans `packages/cards/`, **puis `npm run db:reset`** pour la voir en base.

⚠️ **La commande réécrit toujours le même fichier**, jamais un de plus. Elle l'a fait une fois autrement — un nom horodaté —, et deux seeds identiques se sont retrouvés dans l'arbre : `db:reset` cassait sur le second, `duplicate key … card_pkey`. C'est aussi la règle du dépôt tant qu'il n'y a pas de production : **on réécrit une migration, on n'en empile pas**.

## `npm run check-cards`

*Dire tout ce qui ne va pas dans les cartes.*

Lit les fichiers de cartes, les juge avec les réglages de `packages/rules/default.json`, et **liste tout ce qui ne va pas**, une ligne par problème.

```bash
npm run check-cards
```

### Ce qu'elle lit

Sans argument, elle lit **tout le catalogue** de `packages/cards/` — un dossier par carte, un fichier par version, et la **version courante** de chacune *(4.1.4)*. Le catalogue est incomplet : il ne porte que les cartes que le moteur sait déjà jouer.

⚠️ **Elle le juge en UNE fois**, là où elle lisait cinq fichiers l'un après l'autre. C'est strictement mieux : deux cartes qui partagent un identifiant, ou une carte qui en amène une qui n'existe pas, sont des questions sur **la liste entière** — d'un fichier à l'autre, rien ne pouvait les voir.

On peut aussi lui donner des fichiers à lire, autant qu'on veut — par exemple un brouillon de cartes qu'on n'a pas encore rangé dans `packages/cards/` :

```bash
npm run check-cards -- mes-cartes-en-chantier.json
```

> ### ⚠️ Un fichier donné en argument porte une **liste** de cartes
>
> `[ { "id": "…" }, { "id": "…" } ]`. Un fichier de `packages/cards/` n'en est pas un : `archer/1.json` porte **une** carte, et la commande le dit *(sortie du 2026-10-28)* —
>
> ```
> packages/cards/archer/1.json
> check-cards — 1 problem in 0 cards
>
>                 cards are a list, and this is not one
> ```
>
> **Pour vérifier une carte du dépôt, on lance la commande sans argument.** Elle lit tout le catalogue, et c'est la seule façon de voir deux cartes qui partagent un identifiant, ou une carte qui en amène une qui n'existe pas.
>
> *(Cet encadré remplace un exemple qui ne marchait pas — `npm run check-cards -- packages/cards/archer/1.json`, écrit par la story 4.1.4 et relevé par sa relecture, constat 5.)*

### Ce que `check-cards` affiche

Quand tout va bien, un bloc — le catalogue entier :

```
packages/cards/
check-cards — no problem in 39 cards
```

*(Sortie du 2026-10-28.)*

Quand un fichier a des problèmes, elle en écrit un par ligne, avec le nom de la carte, et **sort en code 1**. Voici un fichier de trois cartes fautives :

```
check-cards — 4 problems in 3 cards

  archer        no such key: portee
  archer        its coverage has no range
  ghost-summon  it summons, and prints no unit
  watchtower    it costs 0: a card costs 1 to 10
```

L'archer a deux problèmes pour une seule faute : la clé `portee` est inconnue, donc la clé `range` manque.

**Elle liste tous les problèmes, pas seulement le premier.** Celui qui écrit des cartes veut tout corriger en une fois, et non découvrir les fautes une par une.

### Ce qu'elle vérifie

Deux choses différentes.

- **La forme du fichier.** Une clé inconnue (`portee` au lieu de `range`), une clé obligatoire absente, une valeur du mauvais type, un mot qui n'est pas dans sa liste. **Rien d'autre ne le vérifie** : TypeScript ne signale une clé en trop que dans un objet écrit dans le code, jamais dans un fichier de données importé.
- **Les valeurs.** Un coût hors de l'échelle de 1 à 10, une couleur absente des réglages, une portée au-dessus du plafond quand les réglages en fixent un, un effet qui renvoie à un choix inexistant, une carte qui invoque sans dire quelle unité…

Elle ne vérifie pas qu'une carte est **équilibrée**. Aucun programme ne sait le faire : il faut `Docs/cartes-communes.md` et de vraies parties.

### Pourquoi vérifier les cartes avant de jouer

Le moteur refuse aussi ces cartes, mais **seulement au moment où on les joue**. Il s'arrête alors net, et la partie est perdue. Cette commande trouve les mêmes fautes avant qu'on commence à jouer.

Un test le vérifie phrase par phrase : `packages/engine/src/match/caught-first.test.ts`. Pour chaque phrase avec laquelle le moteur peut s'arrêter devant une carte, il joue une carte qui la provoque, et vérifie que `check-cards` l'aurait refusée avant. Les quelques phrases que le validateur ne peut pas prévoir sont déclarées dans ce test, chacune avec sa raison.

### Tous les messages d'erreur de `check-cards`

Ce message ne vient pas d'une ligne de commande mais du contenu d'un fichier. Il est vérifié par `scripts/documented-errors.test.ts`, comme les tableaux des autres commandes.

| Quand | Ce qu'elle dit |
|---|---|
| un fichier de cartes n'est pas du JSON — le plus souvent parce qu'il contient un commentaire | cards.json is not JSON — a comment in a .json file is the usual reason |

Un commentaire est accepté par `tsc` dans un `.json`, mais refusé par Node. ⚠️ Aujourd'hui, la commande imprime cette phrase **suivie de la pile des appels** : elle n'attrape pas l'erreur comme le fait `show-board`.

---

# Pour fabriquer et relire l’application

## `npm run dev`

*Lancer le site en local.*

```bash
npm run dev
```

Lance l'application Next.js sur **`http://localhost:3000`**. Chaque fichier enregistré recharge la page toute seule ; on laisse la commande tourner dans un terminal et on travaille à côté.

Pour l'arrêter : `Ctrl-C`.

### Sur un autre port

```bash
npm run dev-3001
```

La même chose, sur **`http://localhost:3001`**. Elle sert quand le port 3000 est pris par un autre projet qui tourne à côté, et qu'on veut savoir d'avance où le site va s'ouvrir.

⚠️ **Elle n'est pas nécessaire pour éviter une collision** : `npm run dev` prend le port suivant tout seul quand le 3000 est occupé, et l'annonce. Ce que `dev-3001` ajoute, c'est que le port est **le même à chaque fois** — une adresse qu'on peut mettre en favori.

Pour un autre port encore, rien à ajouter au dépôt :

```bash
PORT=3002 npm run dev
```

#### ⚠️ Pourquoi un script, et pas une option

```bash
npm run dev -- -p 3001   # ❌ ne marche pas
```

Il y a **deux `npm` en série** : le script de la racine est lui-même `npm run dev --workspace @card/web`. L'option traverse le premier, et c'est le **second** qui la lit — il prend `-p` pour une de ses propres options et passe `3001` à `next` comme nom de dossier :

```
Invalid project directory provided, no such directory: …/apps/web/3001
```

Le script, lui, pose le `--` au bon étage. *(Écrit le 2026-11-13, après s'être fait prendre.)*

### Ce qu'on voit aujourd'hui *(story 4.1)*

Une page volontairement moche : le plateau **en texte**, la liste des pièces, un bouton, et le numéro de version du jeu. Le vrai plateau — en volume, avec Babylon.js — est la story 4.4.

Au premier tour, le bouton n'est pas *« end turn »* mais une rangée de couleurs : un tour s'ouvre en devant une couleur à ses cristaux, et **rien d'autre ne passe** tant qu'elle n'est pas donnée. La page ne connaît pas cette règle — elle lit la phase que le moteur annonce et propose ce qui va avec.

### D'où vient le numéro de version

Du champ `"version"` du `package.json` **de la racine**, lu au démarrage par `apps/web/next.config.ts` et posé dans `NEXT_PUBLIC_GAME_VERSION`. Il n'est écrit nulle part ailleurs — voir [`.claude/rules/version-bump.md`](../../.claude/rules/version-bump.md).

### ⚠️ Il faut la pile Supabase en marche

```bash
supabase start      # la première fois, elle télécharge ses images Docker
npm run dev
```

**Pourquoi, alors que le jeu n'a pas de comptes.** L'application vient du modèle `with-supabase`, et ce modèle vérifie la session **à chaque requête**, dans `apps/web/proxy.ts`. Sans pile qui réponde, chaque chargement attend que la connexion échoue, et le terminal se remplit de :

```
[TypeError: fetch failed] { [cause]: Error: connect ECONNREFUSED 127.0.0.1:54321 }
```

*(Constaté le 2026-10-25, et c'est ce qui a fait monter la pile dans ce dépôt.)*

#### Les clés

`supabase start` les imprime à la fin ; `supabase status` les réaffiche. On les met dans **`apps/web/.env.local`**, qui n'est pas commité :

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<la clé « PUBLISHABLE_KEY » de supabase status>
```

⚠️ **Ne pas inventer ces valeurs.** Une URL qui ne répond pas est **pire** que pas de variable du tout : sans variables, le modèle saute la vérification et la page s'affiche tout de suite ; avec une mauvaise URL, il essaie et attend.

#### Arrêter la pile

```bash
supabase stop
```

Elle garde ses données. `supabase stop --no-backup` repart de zéro.

⚠️ **Elle prend les ports 54321 à 54324.** Une autre pile Supabase locale — celle d'ENRProCalc, par exemple — ne peut pas tourner en même temps.

### Les erreurs de `dev`

| Ce qu'on tape | Ce que la commande répond |
|---|---|
| `npm run dev` avec le port 3000 déjà pris | Next prend le port suivant tout seul et l'annonce : `- Local: http://localhost:3001` |
| `npm run dev` sans `supabase start` | la page s'affiche, mais **lentement**, et le terminal répète `ECONNREFUSED 127.0.0.1:54321` à chaque requête |
| `supabase start` avec une autre pile déjà en marche | `port 54321 is already in use` — il faut arrêter l'autre |

## `npm run build`

*Fabriquer la version de production.*

```bash
npm run build
```

Compile l'application Next.js telle qu'elle sera servie en ligne. La commande affiche, page par page, celles qui sont fabriquées à l'avance et celles qui seront calculées à la demande.

### Elle vérifie aussi les types

`next build` lance TypeScript sur toute l'application avant de compiler. **Un build qui passe est donc aussi un `typecheck:web` qui passe** — mais l'inverse n'est pas vrai : le build vérifie des choses de plus, comme les images et les routes.

### Quand la lancer

**Avant de proposer qu'une story de l'epic 4 soit terminée.** Les tests ne compilent pas l'application : une page peut être verte aux tests et refuser de se construire.

### Les erreurs de `build`

| Ce qu'on tape | Ce que la commande répond |
|---|---|
| `npm run build` avec une faute de type dans une page | le chemin du fichier, la ligne, et `Failed to type check.` |

## `npm run lint`

*Relire le code de l’application.*

```bash
npm run lint
```

Passe ESLint sur `apps/web` et signale ce qui ne respecte pas les conventions React et Next : un hook appelé au mauvais endroit, une balise `<img>` là où Next veut son composant, une variable inutilisée.

**Elle ne dit rien quand tout va bien** — pas de message, pas de résumé. C'est le comportement normal d'ESLint.

Elle ne regarde **que l'application** : le moteur et les scripts n'ont pas d'ESLint, leurs garde-fous sont les tests, la couverture et `typecheck`.

### Ce qu'elle refuse, et ce qu'elle tolère

| | |
|---|---|
| **erreur** | un hook appelé dans une condition *(`react-hooks/rules-of-hooks`)* · les règles Next *« core web vitals »* |
| **avertissement** | une variable inutilisée *(sauf si son nom commence par `_`)* · un `any` explicite · une dépendance manquante dans un `useEffect` |

### Pourquoi sa configuration ne ressemble pas à celle du modèle

Le modèle Supabase enveloppe `next/core-web-vitals` dans un `FlatCompat`. **Ça ne marche pas dans ce dépôt** : ESLint n'arrive pas à résoudre la configuration partagée à travers les `node_modules` d'un espace de travail. La configuration nomme donc ses greffons un par un — comme le fait ENRProCalc, en production sur la même pile.

---

# Pour vérifier le code

## `npm test`

*Lancer tous les tests, une fois.*

Lance tous les tests une fois, avec vitest, puis rend la main. C'est la commande à passer avant chaque commit.

```bash
npm test
```

Elle exécute les fichiers `packages/*/**/*.test.ts`, `scripts/**/*.test.ts` et `apps/web/**/__tests__/**/*.test.{ts,tsx}`. Cette liste est écrite dans `vitest.config.ts`.

> ## Il faut que la base tourne — depuis la story 4.3
>
> **Les tests de la simulation parlent à la vraie base locale**, pas à une imitation. Trois choses, donc, avant `npm test` :
>
> 1. **Docker démarré** — c'est lui qui fait tourner Supabase en local.
> 2. **`npm run db:start`**, puis `npm run db:reset` : il crée les tables et pose ce que le dépôt livre. ⚠️ **À relancer aussi quand un lot change une migration** — le dernier en date est la story 4.3, qui ajoute une colonne et élargit deux clés primaires. Sans ça, des tests échouent sur une colonne qui n'existe pas dans votre base.
> 3. **Un fichier `.env.local` à la racine**, qui porte `NEXT_PUBLIC_SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`. `supabase status -o env` les donne, et `vitest.setup.ts` lit ce fichier pour les tests.
>
> **Sans ça, 38 tests rouges** — mesuré le 2026-12-06, en retirant `.env.local` et en relançant `npm test` —, et leur message dit laquelle des deux variables manque. *(Il en disait **13**, chiffre de la story 4.3 resté écrit pendant que la base gagnait les débuts de partie, les démonstrations et les cartes.)* Le détail est dans [« Les cinq commandes `db:*` »](#les-cinq-commandes-db).
>
> ### Ce que `npm test` fait à vos données
>
> | | |
> |---|---|
> | **vos parties** | **rien.** Aucun test ne les lit ni ne les touche |
> | **vos débuts de partie** *(ceux que `save-position` garde)* | **rien.** Ils survivent à la suite, graine comprise — un test le vérifie, dans l'environnement `local` où vous travaillez |
> | **ce que la suite écrit elle-même** | des parties et des débuts sous **des noms à elle**, tirés au hasard, qu'elle efface en finissant |
> | **ce que le dépôt livre** | **rien ne l'écrit** *(4.3.1)* : les deux débuts et la partie de démonstration sont posés par une migration, et la base refuse qu'on les change. Les tests les **lisent** |
>
> **Donc après une exécution, la base porte ce que le seed écrit, plus tout ce que vous y aviez mis.** *(Ça n'a pas toujours été vrai : jusqu'au 2026-12-02, le seed effaçait les débuts de partie gardés par `save-position`, et la suite était verte. Le détail est dans [« Les cinq commandes `db:*` »](#les-cinq-commandes-db).)*
>
> **Pourquoi la base plutôt qu'une imitation.** C'est la décision de l'utilisateur à la story 4.3 — *« on va transférer les parties dans la base je ne veux plus de fichier en local »*. Il n'y a donc plus de support fichier, et rien à imiter : un test qui mentirait sur ce que la base accepte ne prouverait rien.

### Les options de `npm test`

| Option | Ce qu'elle change | Exemple |
|---|---|---|
| *un chemin de fichier* | ne lance que ce fichier | `npm test -- packages/engine/src/board/square.test.ts` |
| `-t "motif"` | ne lance que les tests dont le nom contient ce motif ; les autres sont marqués *skipped* | `npm test -- -t "corners"` |
| `--reporter=verbose` | affiche chaque test sur sa ligne, au lieu d'un résumé | `npm test -- --reporter=verbose` |
| `--bail=1` | s'arrête au premier test qui échoue | `npm test -- --bail=1` |
| `--no-color` | retire les couleurs, pour copier la sortie ailleurs | `npm test -- --no-color` |
| `--sequence.shuffle.tests` | joue les tests **dans un ordre tiré au sort**, au lieu de l'ordre du fichier | `npm test -- --sequence.shuffle.tests` |
| `--sequence.shuffle.files` | tire au sort l'ordre des **fichiers** | `npm test -- --sequence.shuffle.files` |
| `--sequence.seed=<n>` | fixe le tirage, pour rejouer **le même** ordre | `npm test -- --sequence.shuffle.tests --sequence.seed=7` |

### Jouer les tests en ordre mélangé — ce que ça trouve

Un test peut passer **parce qu'un autre a tourné avant lui**, et échouer le jour où quelqu'un ajoute un test au milieu du fichier. L'ordre habituel ne le montre jamais : la suite est verte, et le défaut dort.

```bash
npm test -- --sequence.shuffle.tests --sequence.shuffle.files --sequence.seed=7
```

**Ce que ça a trouvé, le 2026-12-09** : **cinq** tests tombaient, dans trois fichiers. La cause était unique — **la langue choisie est gardée dans le navigateur**, et un test qui cliquait « English » la laissait derrière lui ; tout test joué **après** lui ouvrait ses cartes en anglais, et le même test joué **seul** les ouvrait en français.

**Deux correctifs, et il en fallait deux** :

| Ce qui a été fait | Pourquoi |
|---|---|
| `vitest.setup.ts` vide `localStorage` **avant chaque test** | un ménage écrit dans un fichier de test soigne ce fichier-là et laisse le suivant malade. Il y a aussi des tests **sans navigateur** — le moteur, les commandes, la base —, d'où la question posée avant de vider |
| les deux espions de `apps/web/lib/__tests__/language.test.ts` se défont **eux-mêmes**, par `onTestFinished` | ⚠️ **`vi.restoreAllMocks()` ne défait PAS un espion posé sur `window.localStorage`** — mesuré sur `vitest` 4.1.11 : seul le `mockRestore()` de cet espion-là le retire. C'est pour ça que la première ligne ne suffisait pas |

**Vérifié sur cinq tirages** *(`--sequence.seed=` 1, 7, 42, 99, 2026)*, puis sur la suite entière avec les **fichiers** mélangés aussi : 2814 verts.

⚠️ **Ce n'est pas une commande à lancer à chaque fois** — elle ne dit rien de plus que `npm test` la plupart du temps. On la lance **quand on ajoute un test qui écrit quelque part** : dans le navigateur, dans un fichier, dans la base.

### Compter les tests

On les compte avec vitest, jamais avec `grep`. Un `grep` ne voit pas les tests créés dans une boucle :

```bash
npx vitest run --reporter=json --outputFile=/tmp/v.json
```

Le nombre de tests de chaque fichier est dans le champ `assertionResults` du fichier produit.

### Et la couverture ?

Pour mesurer la couverture, on lance [`npm run coverage`](#npm-run-coverage), pas `npm test -- --coverage` : seule la première porte les réglages et le seuil de 100 %.

## `npm run test:watch`

*Les relancer à chaque enregistrement.*

Lance les mêmes tests que [`npm test`](#npm-test), mais **reste ouverte** : à chaque fichier enregistré, elle relance les tests qui le concernent. On s'en sert pendant qu'on écrit du code.

```bash
npm run test:watch
```

### Les touches

Une fois lancée, elle attend une touche :

| Touche | Ce qu'elle fait |
|---|---|
| `a` | relance tous les tests |
| `f` | relance seulement ceux qui ont échoué |
| `q` | quitte |

## `npm run coverage`

*Mesurer la couverture des tests, seuil à 100 %.*

Lance les tests et **compte les lignes de code qu'ils exécutent vraiment**. Il en faut 100 % : une seule ligne jamais exécutée fait échouer la commande.

```bash
npm run coverage
```

### Ce que `coverage` affiche

Quand tout est couvert :

```
 % Coverage report from v8
-----------|---------|----------|---------|---------|-------------------
File       | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------|---------|----------|---------|---------|-------------------
-----------|---------|----------|---------|---------|-------------------

Statements   : 100% ( 3331/3331 )
Branches     : 100% ( 2327/2327 )
Functions    : 100% ( 491/491 )
Lines        : 100% ( 2864/2864 )
```

*(Mesuré le 2026-10-21. Les totaux augmentent à chaque story ; les chiffres du jour sont dans le compte rendu de la dernière.)*

**Le tableau est vide, et c'est normal** : il ne liste que les fichiers où une ligne manque.

Dès qu'une ligne n'est pas exécutée, son fichier apparaît avec le numéro de la ligne, et la commande sort en erreur. Par exemple :

```
 square.ts |   96.29 |      100 |      90 |   96.15 | 93
ERROR: Coverage for functions (94.11%) does not meet global threshold (100%)
```

### Vérifier qu'aucun fichier n'a échappé à la mesure

Un tableau vide a un défaut : un fichier qui ne serait plus mesuré du tout n'y apparaîtrait pas non plus. Pour voir la liste des fichiers mesurés, on lit `coverage/coverage-summary.json`, réécrit à chaque lancement :

```bash
node -e "const s=require('./coverage/coverage-summary.json'); console.log(Object.keys(s).filter(k => k !== 'total').join('\n'))"
```

Le **2026-12-06**, il en sort **75** : 37 dans `packages/engine` (les cinq `index.ts` compris), 17 dans `packages/simulation`, 8 dans `packages/card-text`, 3 dans `packages/match-log`, 8 dans l'application (`apps/web/lib/` et `apps/web/app/api/`) et **2** dans `scripts/` — `card-report.ts` et `card-seed.ts`, **les deux fichiers de ce dossier qui ne sont pas des points d'entrée**. Si le nombre baisse sans qu'on ait supprimé de fichier, un fichier est sorti de la mesure.

*(Il en sortait **quarante-deux** le 2026-10-25, et ce chiffre est resté écrit ici jusqu'au 2026-12-02 — relecture de la story 4.3. Puis **73** une journée, parce que je l'avais écrit sans le mesurer : la story 4.3.1 supprime `seed.ts`, donc `packages/simulation` en portait 16 et non 17 — relevé par la relecture, passe 2. Et **72** jusqu'au 2026-12-06 : la story 4.4 ajoute `card-store-db.ts` et `card-seed.ts`, et la 4.3.4 avait ajouté `apps/web/lib/matches.ts` sans que personne remesure — trois unités, trois stories. Le compte se **mesure**, avec la commande ci-dessus ; il ne se recopie pas, et il ne se devine surtout pas.)*

### Ce qui est mesuré

Tout est réglé dans `vitest.config.ts`.

| Réglage | Valeur |
|---|---|
| Seuil | **100 %** des instructions, des branches, des fonctions et des lignes |
| Fichiers mesurés | `packages/**/*.ts`, `scripts/**/*.ts`, **`apps/web/lib/**/*.ts`** et **`apps/web/app/api/**/*.ts`** *(4.2.2)* |
| Fichiers exclus | les fichiers `*.test.ts` · les **cinq points d'entrée des commandes** — `scripts/show-board.ts`, `scripts/check-cards.ts`, `scripts/match.ts`, `scripts/replay.ts`, `scripts/write-card-seed.ts` *(4.4)* · **l'échafaudage des tests de la base**, `packages/simulation/src/db.testing.ts` *(4.3 ; le fichier, pas un motif)* · et les **deux fichiers du modèle Supabase** que nous n'avons pas écrits, `apps/web/lib/utils.ts` et `apps/web/lib/supabase/**` |
| Rapport détaillé | `coverage/index.html`, à ouvrir dans un navigateur : chaque ligne y est colorée. Ce dossier est ignoré par git |

**Pourquoi 100 %.** Le moteur n'a ni interface ni réseau : chaque ligne peut être exécutée par un test. Avec ce seuil, la question « est-ce assez testé ? » ne se pose plus.

#### L'application est mesurée elle aussi — **tranché par l'utilisateur le 2026-10-25**

*(Ce document disait le contraire jusqu'à cette date : « L'application de l'Epic 4, elle, ne sera pas mesurée. » C'est faux depuis la story 4.1.)*

**Ce qui est mesuré : `apps/web/lib/**`** — ce que l'application *calcule*. **Ce qui ne l'est pas : les composants et les pages**, parce qu'un test ne peut pas les exécuter dans une mesure de couverture, et que la scène Babylon de la story 4.4 le rendra impossible pour de bon.

**C'est exactement la règle déjà écrite pour `scripts/`** : le point d'entrée est hors mesure, ce qu'il calcule ne l'est pas.

⚠️ **Hors mesure ne veut pas dire sans test.** `apps/web/components/simulation/screen.tsx` a ses propres tests — avec testing-library, dans `components/simulation/__tests__/` —, ils tournent avec les autres, ils ne comptent simplement pas dans le pourcentage. *(L'exemple était `game-board.tsx` jusqu'au 2026-10-28, jour où la page d'accueil a perdu son plateau en texte.)*

**Les fonctions non exportées comptent aussi.** Une fonction interne qu'aucun test n'exécute fait échouer la commande comme les autres.

**Les fichiers `index.ts` ne sont pas exclus.** Ils ne font que réexporter leur dossier ; si quelqu'un y glissait une ligne de logique, elle doit être mesurée.

### Pourquoi les points d'entrée des commandes sont exclus

Chacun de ces **cinq** fichiers lit les arguments de la ligne de commande, imprime une réponse et rend un code de sortie. Il ne calcule rien : le calcul vit dans un fichier à côté, qui est mesuré. *(Le compte est passé de quatre à **cinq** le 2026-12-06, avec `scripts/write-card-seed.ts` — story 4.4. Il avait déjà dit « cinq » une journée, le 2026-12-02, pour un point d'entrée entré le matin et sorti le soir avec la commande de seed de la story 4.3.1. **Il se lit sur `vitest.config.ts`, il ne se recopie pas** — et c'est la phrase qu'il aurait fallu suivre : cette ligne est restée à « quatre » une passe de plus parce que j'avais corrigé le tableau d'au-dessus sans compter ce qui restait.)*

Les tests vérifient ces commandes en les lançant pour de vrai, dans un autre processus. Or l'outil de mesure ne voit pas ce qui s'exécute dans un autre processus : ces fichiers ne peuvent donc pas être mesurés.

Un fichier entre dans cette liste à trois conditions, écrites dans [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) : être le fichier qu'appelle un script du `package.json`, ne contenir aucune logique, et être lancé pour de vrai par un test.

⚠️ **Et `packages/simulation/src/db.testing.ts` n'est pas un point d'entrée** : c'est l'échafaudage des tests de la base, exclu pour la même raison que les fichiers `*.test.ts`. Il est nommé **fichier par fichier** dans `vitest.config.ts`, pas par un motif — un motif `*.testing.ts` ferait sortir de la mesure tout fichier futur ainsi nommé, sans que personne le décide.

Cette règle vient de la story 1.3. `scripts/` n'était pas mesuré, et une constante utilisée avant d'être déclarée est passée inaperçue.

### Les options de `coverage`

| Option | Ce qu'elle change |
|---|---|
| `--coverage.thresholds.lines=0` *(et de même `functions`, `branches`, `statements`)* | abaisse le seuil, pour voir l'état de la couverture sans que la commande échoue |
| `--reporter=verbose` | ajoute le nom de chaque test au rapport |

```bash
npm run coverage -- --coverage.thresholds.lines=0 --coverage.thresholds.functions=0 --coverage.thresholds.branches=0 --coverage.thresholds.statements=0
```

## `npm run typecheck`

*Vérifier les types de tout le dépôt.*

Vérifie les types de **tout le dépôt** — le moteur, les scripts, les fichiers de configuration — sans rien produire.

```bash
npm run typecheck
```

Si elle n'affiche rien, tout va bien.

### Pourquoi elle ne suffit pas pour le moteur

Elle connaît les types de Node, parce que les scripts en ont besoin. C'est pour ça qu'elle ne suffit pas pour le moteur : un `console.log` glissé dans `packages/engine` passe sans erreur. Seule [`npm run typecheck:engine`](#npm-run-typecheckengine) le refuse.

## `npm run typecheck:web`

*Ceux de l’application seule.*

```bash
npm run typecheck:web
```

Passe TypeScript sur `apps/web`, et sur rien d'autre.

### Pourquoi elle existe à côté de `npm run typecheck`

**L'application ne se vérifie pas avec les mêmes réglages que le reste du dépôt.** Elle voit le navigateur (`dom`) et le JSX ; le moteur et les scripts ne voient ni l'un ni l'autre, et c'est voulu — c'est tout le sujet de [`npm run typecheck:engine`](#npm-run-typecheckengine). Deux mondes, deux fichiers de réglages, donc deux passes.

`npm run typecheck` lance les deux à la suite : c'est elle qu'on utilise normalement. Celle-ci sert quand on travaille dans l'application et qu'on veut une réponse en deux secondes au lieu de dix.

### Elle n'assouplit rien

`apps/web/tsconfig.json` **hérite de `tsconfig.base.json` sans rien désactiver** : l'application est vérifiée exactement aussi sévèrement que le moteur et les scripts. Elle ajoute seulement ce dont elle a besoin en plus — le navigateur (`dom`) et le JSX.

*(La première version de cette story avait assoupli quatre options — `noUnusedLocals`, `noUnusedParameters`, `exactOptionalPropertyTypes` et `verbatimModuleSyntax` — en supposant que les fichiers du modèle Supabase ne les respectaient pas. **C'était faux, et mesuré comme tel à la relecture** : les quatre rétablies, `npm run build` et `npm run typecheck:web` passent sans une erreur. Elles sont donc toutes revenues.)*

## `npm run typecheck:engine`

*L’isolation du moteur.*

Vérifie que le **moteur** — le code des règles du jeu, dans `packages/engine` — pourra tourner partout : dans le navigateur, sur un serveur, dans les tests.

Pour ça, le moteur n'a pas le droit d'écrire dans le terminal, de lire un fichier ou de toucher à une page web : chacune de ces choses n'existe qu'à un seul de ces endroits. La commande vérifie les types du moteur en faisant comme si aucune d'elles n'existait. Si le moteur s'en sert quelque part, elle échoue.

```bash
npm run typecheck:engine
```

### Ce qu'elle protège

Le moteur ne doit dépendre de rien ([ADR-02](../architecture.md)). Pour ce compilateur, `console`, `document`, `process` et `fs` n'existent pas. Un `console.log(...)` écrit dans `packages/engine` fait donc échouer la commande :

```
error TS2584: Cannot find name 'console'.
```

[`npm run typecheck`](#npm-run-typecheck) ne dirait rien dans ce cas. **C'est cette commande-ci qui empêche le moteur de dépendre de Node.**

### Afficher quelque chose depuis le moteur

Le moteur **renvoie** du texte, il ne l'affiche jamais. C'est à l'écran de jeu, ou à une commande de `scripts/`, de décider quoi en faire.

Pour déboguer, on ajoute dans `packages/engine/src/board/text.ts` une fonction qui renvoie une chaîne, et on l'affiche depuis un fichier de `scripts/`.

## `npm run verify`

**Les quatre vérifications que le dépôt exige avant un commit, d'affilée.** Elle s'arrête à la première rouge.

```bash
npm run verify
```

| Ce qu'elle enchaîne | |
|---|---|
| `npm test` | toute la suite |
| `npm run typecheck` | les types de tout le dépôt, application comprise |
| `npm run typecheck:engine` | l'isolation du moteur — ni DOM, ni Node |
| `npm run lint` | l'application |

Elle existe pour le hook d'envoi, qui l'appelle — mais elle se tape très bien à la main, et c'est plus court que les quatre lignes.

⚠️ **Elle a besoin de la base locale**, comme `npm test` : Docker démarré, `npm run db:start`, et un `.env.local` à la racine. Sans elle, 38 tests rouges qui ne sont pas des défauts.

---

## `npm run install-hooks`

**Pose les deux hooks git de ce dépôt** — une fois par machine, et c'est tout ce qu'elle fait :

```bash
npm run install-hooks
# → git config core.hooksPath .githooks
```

⚠️ **Cloner le dépôt ne les installe pas.** `core.hooksPath` est un **réglage local**, pas un fichier : il ne voyage pas avec les commits. Un hook non installé **ne dit rien**, et c'est exactement le cas où l'on se croit protégé.

**Un test s'en aperçoit** — `scripts/hooks.test.ts`, *« core.hooksPath points at .githooks »*. Sur une machine neuve il échoue, et son message dit quoi taper.

### Ce que les deux hooks font

| Le fichier | Quand | Ce qu'il fait |
|---|---|---|
| `.githooks/pre-commit` | à chaque `git commit` | **refuse un commit sur `main`**, et dit comment emporter le travail sur une branche : `git switch -c ma-modif` |
| `.githooks/pre-push` | à chaque `git push` | **lance `npm run verify`** et refuse l'envoi si l'une des quatre rougit |

Le détail, et pourquoi le refus est pris au commit plutôt qu'à l'envoi, est dans [`.claude/rules/branche-avant-de-coder.md`](../../.claude/rules/branche-avant-de-coder.md).

### Quand la base n'est pas démarrée

Le hook d'envoi **refuse**, et il **nomme la cause et la commande** au lieu de laisser lire 38 échecs qui ne parlent pas du code :

```

  ⛔ La base locale ne répond pas sur http://127.0.0.1:54321.

     Démarre Docker, puis : npm run db:start

     Pour envoyer quand même, sans vérifier :

         git push --no-verify

```

Il dit la même chose, avec la bonne commande, quand `.env.local` manque ou ne porte pas ses deux variables.

### Passer outre

```bash
git commit --no-verify
git push --no-verify
```

**La porte de git, et le hook l'écrit lui-même dans son message.** C'est délibéré : la cacher ferait chercher un contournement pire. Mais ça veut dire que ces hooks sont **une aide, pas une barrière** — et qu'ils ne protègent que la machine où ils sont installés.

---
