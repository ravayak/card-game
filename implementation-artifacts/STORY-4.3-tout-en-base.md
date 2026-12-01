# Story 4.3 — Tout en base, plus rien en fichier

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-01

> **Elle naît d'une incohérence que l'utilisateur a vue à l'écran**, le 2026-12-01, en essayant la story 4.2.2 :
>
> > *« et pourquoi en sélectionnant store-db la page me sélectionne un fichier sur le disque et pas dans la base ? Non mais tu te rends compte du nombre d'incohérences que tu as introduites ??? »*
>
> et, sur ce qu'il veut :
>
> > *« on va transférer les parties dans la base je ne veux plus de fichier en local »*
>
> **Sa décision, prise le même jour** : tout en base, plus rien en fichier.

## Le défaut qu'elle corrige

La story 4.2.2 a donné à la page le choix entre les fichiers et la base. **Mais ce choix ne déplace qu'une chose sur trois.**

| Ce que l'écran montre | Où ça vit avec `--store db` |
|---|---|
| **Vos parties** | la base ✅ |
| **Commencer une partie** — les départs | un fichier du dépôt ❌ |
| **Des parties déjà jouées, livrées avec le jeu** | un fichier du dépôt ❌ |

Deux sources dans un même écran, et **rien ne le dit**. Pire, ça casse : ouvrir une partie livrée avec le jeu pendant qu'on a choisi la base donne une erreur brute de Postgres à l'écran — *« invalid input syntax for type uuid: "mate-in-nine" »* —, parce que son nom n'est pas un identifiant de base.

## Ce qu'on construit

**Un seul endroit où les parties vivent : la base.** Il n'y a plus de choix à faire, donc plus rien à se tromper.

| | |
|---|---|
| **les trois listes** | les parties jouées, les départs et les parties livrées avec le jeu sont **toutes** en base |
| **le seed** | une commande **seede la base** avec les parties du dépôt — `npm run db:seed`, lancée par `db:reset`. Sans elle, une machine neuve a une base vide et n'a rien à montrer |
| **l'écran** | le choix fichier / base **disparaît**. Reste l'environnement, qui ne se devine toujours pas |
| **les deux commandes** | `--store` disparaît aussi. `--scope` reste |
| **le support fichier** | retiré de `MatchStore` |

## ⚠️ Ce que ça coûte, et il faut le dire avant

1. **Jouer un coup exigera que la base tourne**, donc Docker, au terminal comme dans la page. C'était la raison pour laquelle les fichiers étaient le défaut *(story 4.2)* — cette story revient dessus sciemment.
2. **La suite de tests exigera-t-elle Docker ? C'est une question, pas une donnée.** ⚠️ La première version de cette story écrivait *« la suite de tests ne doit pas exiger Docker »* comme si c'était acquis. **Ça ne vient de personne d'autre que moi** : je l'avais inventé en écrivant la story 4.2, et recopié ici. L'utilisateur l'a relevé le 2026-12-01 — *« d'où tu tiens cette décision ??? »*. C'est donc la question **D** ci-dessous.
3. **`packages/simulation/positions/` et `replays/` cessent d'être la vérité.** Ils deviennent **ce avec quoi on seede la base** — comme `packages/cards/` l'est pour les cartes. Ils restent commités : sans eux, un dépôt neuf n'aurait rien à mettre en base.
4. **Les parties déjà jouées sur le disque** *(les deux de l'utilisateur, du 2026-11-03)* sont à reprendre ou à perdre. **À trancher** : une commande qui les transfère, ou on les laisse là où elles sont.

## Les questions à trancher avant de coder

| | |
|---|---|
| **A** | Les **départs** vont-ils en base eux aussi, ou restent-ils des fichiers du dépôt comme les cartes ? *(Ils ne sont pas des parties : ce sont des positions de départ, du contenu du jeu.)* |
| **B** | Que fait-on des deux parties déjà sur le disque ? Les transférer, ou les laisser ? |
| **C** | `prod` et `local` restent-ils les deux environnements, maintenant que tout passe par la base ? |
| **D** | **La suite de tests tourne-t-elle contre une vraie base** — donc Docker obligatoire pour lancer `npm test` —, ou garde-t-on le support en mémoire pour qu'elle tourne sans rien installer ? |

## Déjà fait le 2026-12-01, avant même que la story soit validée

L'utilisateur a demandé le retrait immédiat du sélecteur : *« tu me vires cette merde puisque la base est le choix par défaut on conserve la sélection des scopes »*.

- **Le choix fichier / base a disparu de l'écran.** La page écrit toujours dans la base.
- **Le sélecteur d'environnement reste**, et c'est tout ce qui reste de ce cadre.
- Le reste de la story — **seeder la base**, retirer `--store` des commandes, retirer le support fichier du code — attend l'arbitrage des quatre questions.

## Critère de fin

Un dépôt neuf, `npm run db:reset`, et la page montre les parties de démonstration **lues dans la base**. Aucun écran ne parle de fichiers. `npm run coverage` à 100 %, les deux `typecheck` à zéro.
