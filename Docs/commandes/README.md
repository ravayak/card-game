# Les commandes du projet

> **Un fichier par commande `npm`.** Chaque option écrite ici a été essayée dans un terminal.
>
> **Règle :** une commande ajoutée au `package.json` reçoit son fichier dans ce dossier, dans le même commit, et une ligne dans le tableau ci-dessous.
>
> Les consignes pour les agents — quelle commande lancer, et à quel moment — sont dans [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

## Sommaire

- [Les commandes](#les-commandes)
  - [Pour jouer et regarder des parties](#pour-jouer-et-regarder-des-parties)
  - [Pour vérifier le code et les cartes](#pour-vérifier-le-code-et-les-cartes)
- [Donner des options à une commande](#donner-des-options-à-une-commande)
- [Les commandes prévues](#les-commandes-prévues)

## Les commandes

### Pour jouer et regarder des parties

| Commande | À quoi elle sert | Son fichier |
|---|---|---|
| **`npm run dev`** puis **`/simulation`** | **La simulation dans le navigateur.** Les mêmes verbes que `match` et `replay`, sur **la même base** : une partie commencée au terminal s'y ouvre, et une partie commencée dans la page se continue au terminal. Nommer, supprimer et rejouer une partie se font au bouton ; un mémo déplie chaque commande avec ses paramètres, et un index liste les 181 mots du moteur | [`simulation.md`](simulation.md) |
| **`npm run dev`** puis **`/cards`** | **L'index des cartes** *(4.1.5)*. Les 38 cartes du dépôt, rangées par classe, chacune dans un dépliant qui montre **son fichier tel qu'il est écrit** — indenté, coloré, copiable. Rien n'est traduit | [`simulation.md`](simulation.md) |
| **`npm run match -- --scope local`** | **Jouer une partie dans le terminal.** On tape un coup, le terminal affiche le plateau. Au coup suivant, la partie reprend là où on l'avait laissée. On joue les deux camps soi-même. La partie est gardée **dans la base**, et `--scope local` ou `--scope prod` dit dans quel environnement *(4.3)* | [`match.md`](match.md) |
| **`npm run replay -- --scope local`** | **Revoir une partie déjà jouée** avec `match`, coup par coup, en avant et en arrière, comme on fait défiler une vidéo. On ne joue rien de nouveau. `--scope local` ou `--scope prod` dit quel environnement de la base on lit *(4.3)* | [`replay.md`](replay.md) |
| `npm run show-board` | **Poser une question sur une position, sans jouer de partie.** On écrit les pièces sur la ligne de commande, et le terminal dessine la réponse : les cases qu'un archer tient, les cases où un héros peut fuir… | [`show-board.md`](show-board.md) |

### Pour l'application web

| Commande | À quoi elle sert | Son fichier |
|---|---|---|
| **`npm run dev`** | **lancer le site en local**, sur `http://localhost:3000`, et le recharger à chaque fichier enregistré | [`dev.md`](dev.md) |
| **`npm run dev-3001`** | **la même chose, sur le port 3001** — pour travailler pendant qu'un autre projet occupe le 3000 | [`dev.md`](dev.md#sur-un-autre-port) |

### Pour la base de données

**Tout tourne en local, dans Docker. Il n'y a aucune base déployée.** ⚠️ Et nos ports ne sont pas ceux de Supabase par défaut : ils sont **décalés de cent**, parce qu'un autre projet occupait les habituels.

| Commande | À quoi elle sert | Son fichier |
|---|---|---|
| **`npm run db:start`** | **démarrer la base locale** et les services autour. La première fois, elle télécharge les images Docker | [`base.md`](base.md) |
| **`npm run db:stop`** | les arrêter. Les données restent | [`base.md`](base.md) |
| **`npm run db:reset`** | **effacer tout et rejouer les migrations depuis la première** — celle du seed comprise, qui pose ce que le dépôt livre. À lancer après avoir écrit une migration | [`base.md`](base.md#écrire-une-migration) |
| **`npm run db:test`** | **lancer les tests de la base**, écrits en pgTAP. Tout ce qui touche la base est testé | [`base.md`](base.md#les-tests-de-la-base) |

### Pour fabriquer et relire l'application

| Commande | À quoi elle sert | Son fichier |
|---|---|---|
| `npm run build` | **fabriquer la version de production** du site. Elle vérifie aussi les types : un build qui passe est un site qui compile | [`build.md`](build.md) |
| `npm run lint` | **relire le code de l'application** et signaler ce qui ne respecte pas les conventions React et Next | [`lint.md`](lint.md) |

### Pour vérifier le code et les cartes

| Commande | À quoi elle sert | Son fichier |
|---|---|---|
| `npm test` | lancer tous les tests une fois | [`test.md`](test.md) |
| `npm run test:watch` | relancer les tests tout seul chaque fois qu'on enregistre un fichier | [`test-watch.md`](test-watch.md) |
| `npm run coverage` | vérifier que les tests font tourner chaque ligne du code, sans exception | [`coverage.md`](coverage.md) |
| `npm run typecheck` | vérifier que TypeScript ne trouve aucune erreur, dans tout le dépôt — **l'application comprise** *(elle lance `typecheck:web` à la suite)* | [`typecheck.md`](typecheck.md) |
| `npm run typecheck:web` | la même chose, mais **sur l'application seule** — elle a ses propres réglages, parce qu'elle voit le navigateur et le JSX, que le reste du dépôt ne voit pas | [`typecheck-web.md`](typecheck-web.md) |
| `npm run typecheck:engine` | vérifier que le **moteur** — le code des règles du jeu, `packages/engine` — pourra tourner partout : dans le navigateur, sur un serveur, dans les tests. Elle refuse qu'il écrive dans le terminal, lise un fichier ou touche à une page web, parce que chacune de ces choses n'existe qu'à un seul de ces endroits | [`typecheck-engine.md`](typecheck-engine.md) |
| `npm run check-cards` | **vérifier que les cartes sont bien écrites**, avant de jouer avec : une clé mal orthographiée, un coût impossible, un effet qui ne fait rien. Elle affiche chaque faute trouvée | [`check-cards.md`](check-cards.md) |

Pour apprendre à jouer une partie dans le terminal, du début à la fin, il faut lire [`Docs/moteur/simulation.md`](../moteur/simulation.md). Les mots qu'on écrit dans une position, les actions, les refus et les événements du moteur sont dans [`Docs/moteur/reference.md`](../moteur/reference.md).

## Donner des options à une commande

On écrit `npm run <commande> -- <options>`. Le `--` sépare ce qui est destiné à npm de ce qui est destiné à la commande.

Il est facultatif quand l'option ne commence pas par un tiret : `npm run show-board names` marche. Il devient **obligatoire dès que l'option commence par un tiret** : `npm test -- -t "corners"`.

Aucune commande n'accepte d'autres paramètres que ceux décrits dans son fichier.

## Les commandes prévues

| Commande | Quand | Ce qu'elle fera |
|---|---|---|
| `supabase db reset`, `make gen-types` | Epic 5 | recréer la base de données, et générer ses types |
