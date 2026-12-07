# Story 4.3 — Tout en base, plus rien en fichier

## Statut : ✅ **DONE** — le 2026-12-02, relecture close à la passe 5 *(voir [`REVIEW-STORY-4.3.md`](REVIEW-STORY-4.3.md))*. Écrite le 2026-12-01, les quatre questions tranchées et le travail lancé le même jour ; la cinquième décision, sur la migration, prise le 2026-12-02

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
2. **`packages/simulation/positions/` et `replays/` cessent d'être la vérité.** Ils deviennent **ce avec quoi on seede la base** — comme `packages/cards/` l'est pour les cartes. Ils restent commités : sans eux, un dépôt neuf n'aurait rien à mettre en base.

## Les quatre décisions de l'utilisateur — 2026-12-01

| | Ce qui a été demandé | Ce qu'il a répondu |
|---|---|---|
| **A** | les débuts de partie vont-ils en base ? | **oui, comme tout le reste.** Plus aucun fichier n'est lu, ni par l'écran ni par les commandes |
| **B** | ses deux parties du 3 novembre, encore sur le disque ? | **les supprimer.** Le dossier `matches/` est jeté |
| **C** | garde-t-on `local` et `prod` ? | **oui, les deux**, séparés par la colonne `scope` |
| **D** | `npm test` devra-t-il exiger la base ? | **oui.** Ses mots : *« c'est intolérable, il faut réaliser des tests qui testent la vraie base »* |

### Une cinquième décision — 2026-12-02, pendant la relecture

| | Ce qui a été demandé | Ce qu'il a répondu |
|---|---|---|
| **E** | la migration `20261129120000_match.sql` est **commitée**, et ce lot la réécrit en place — colonne `match_start.shipped`, et les clés primaires de `match` et `match_move` élargies à `scope`. Trois issues : une migration neuve à côté, la réécriture en place **avec** un avertissement écrit, ou la réécriture en place simple | ses mots : *« on réécrit les migrations en place tant qu'on n'est pas en prod, garde le en mémoire »*. Et les deux lignes d'avertissement déjà écrites restent — elles ne coûtent rien et elles répondent au seul vrai risque, celui de quelqu'un qui tire ce lot avec une base déjà créée |

> ## ⚠️ Ce n'est pas une exception à ce lot — c'est la règle du projet jusqu'à la mise en ligne
>
> **Tant qu'il n'y a pas de base de production, toute migration qui doit changer se réécrit en place** — commitée ou non. On n'en écrit pas une seconde à côté pour corriger la première.
>
> La raison est dans la phrase de l'utilisateur : une migration ne devient intouchable que le jour où des données réelles en dépendent. Avant ça, un `npm run db:reset` recrée la base entière depuis la première migration, et une suite de correctifs empilés ne raconterait qu'une histoire de bugs.
>
> ⚠️ **Et cette décision lève une ligne d'une règle du dépôt.** [`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md) écrit, sans réserve : *« Une migration déjà appliquée ne se réécrit jamais : on en écrit une nouvelle. »* C'est **l'utilisateur** qui lève cette ligne, et jusqu'à la mise en ligne. ✅ **Et la règle porte l'exception depuis le 2026-12-02** : sa section « Les migrations » dit que, **dans ce projet**, une migration qui doit changer se réécrit en place, avec la citation de l'utilisateur et sa date. ⚠️ **Ecalis, lui, en écrit une nouvelle** — sa base porte des données réelles —, et c'est écrit là aussi : le jour où celle-ci en portera, on reviendra à sa règle.
>
> **Ce qui ne change pas** : [`destructive-migrations.md`](../../.claude/rules/destructive-migrations.md) reste entière. Réécrire une migration en place n'autorise pas une opération destructive sans accord — ce sont deux questions différentes, et le jour où la base portera des données réelles, les deux règles redeviendront celles qui s'appliquent.

**Ce que la décision ne couvre pas** : la justification que le compte rendu avait d'abord avancée — *« elle n'est pas commitée »* — était **fausse** *(`git log` la date : `0aeef9a`)*, et elle a été retirée. Ce qui autorise la réécriture est la phrase de l'utilisateur ci-dessus, et rien d'autre.

**Les deux lignes qui restent** : [`Docs/commandes/base.md`](../../Docs/commandes/base.md) dit que ce lot change la migration des trois tables et qu'il faut relancer `npm run db:reset`, avec ce qui manque sans ça ; [`Docs/commandes/test.md`](../../Docs/commandes/test.md) ne présente plus `db:reset` comme « la première fois » mais aussi quand un lot change une migration.

### ⚠️ Ce que la décision D change, et il faut le mesurer avant de s'y engager

Aujourd'hui les tests TypeScript qui touchent la base parlent à **une trentaine de lignes de TypeScript** qui rangent les lignes dans un tableau en mémoire et répondent aux quatre verbes `insert`, `select`, `update`, `remove`. Le code testé ne voit pas la différence. C'est ce qui fait tourner `npm test` en 70 secondes sans Docker.

**Ce tableau ne connaît aucune règle de la base**, et c'est son défaut : la base refuse une dérivée dont on connaît la partie d'origine mais pas le coup où elle est partie, et le tableau l'acceptait sans broncher. La relecture de la 4.2 l'avait d'ailleurs relevé — *« aucun test ne joint la vraie base »*.

Donc :

- **`npm test` exigera `supabase start`.** Un dépôt cloné ne se teste plus sans Docker.
- **Il faudra que chaque test parte d'une base propre** et n'écrase pas celle d'à côté : une transaction annulée à la fin, ou un `scope` à part pour les tests.
- **Les tests seront plus lents, mais sans doute de peu** — l'utilisateur l'a fait remarquer le 2026-12-01 : *« ce sera pas beaucoup plus lent puisque nos containers sont montés dans notre stack local »*. Chaque requête est un aller-retour local, et seuls les tests qui touchent la base changent — une centaine sur 2702. **À mesurer avant / après**, et le chiffre va dans le compte rendu plutôt qu'une affirmation.
- **`matchesHeld()` ne disparaît pas** : il reste le support d'une partie en cours côté serveur, ce dont parle une autre story. Il cesse seulement d'être ce sur quoi les tests de la base s'appuient.

## Déjà fait le 2026-12-01, avant même que la story soit validée

L'utilisateur a demandé le retrait immédiat du sélecteur : *« tu me vires cette merde puisque la base est le choix par défaut on conserve la sélection des scopes »*.

- **Le choix fichier / base a disparu de l'écran.** La page écrit toujours dans la base.
- **Le sélecteur d'environnement reste**, et c'est tout ce qui reste de ce cadre.
- Le reste de la story — **seeder la base**, retirer `--store` des commandes, retirer le support fichier du code — attend l'arbitrage des quatre questions.

## Critère de fin

1. Un dépôt neuf, `supabase start`, `npm run db:reset`, et la page montre les débuts de partie **et** les parties de démonstration **lus dans la base**.
2. **Aucun écran, aucune commande ne lit un fichier de partie.** `--store` n'existe plus ; `--scope` reste.
3. **Les tests de la base parlent à la vraie base**, et le compte rendu dit de combien `npm test` a ralenti.
4. `packages/simulation/matches/` est supprimé — **et il ne porte plus aucune partie quand il revient.** ⚠️ **Corrigé le 2026-12-02** *(relecture, passe 2, constat 6)* : le critère disait seulement « est supprimé », et il se lisait comme tenu alors qu'il décrit un état transitoire. `npm run replay -- --scope local full <partie>` recrée le dossier, **mesuré** — il y écrit ses deux affichages, `full-replay.log` et `full-replay.json`, et rien d'autre. Ce qui doit disparaître pour de bon, c'est `match.json` : la partie elle-même.
5. `npm run coverage` à 100 %, les deux `typecheck` à zéro, `npm run db:test` au vert.

### Comment un agent travaille désormais — ajouté le 2026-12-02

*(La recommandation 4 de la passe 1 demandait que ce soit écrit **dans la règle et dans la story** ; seule la règle le portait.)*

**Il n'y a plus de bac à sable.** Les parties de l'utilisateur sont les lignes de la table `match` en `--scope local`, et un agent écrit dedans comme lui. `CARD_SIMULATION` ne détourne **que** des fichiers — les deux affichages de `full`, le signet du rejeu, et les débuts de partie que le seed lit sur le disque. Donc :

- **Ce qu'un agent crée, il l'efface avant de rendre la main** : `npm run match -- --scope local <partie> delete`, `delete-position <nom>`, et `gio trash` pour un dossier de `replays/`.
- **Un agent ne tape jamais `--scope prod`.**
- Le détail et la suite de commandes sont dans [`.claude/rules/build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md).

### ⚠️ Une partie gardée par `keep-as` n'apparaît qu'après un `npm run db:seed`

*Ajouté le 2026-12-02 ; seul le compte rendu le disait depuis la livraison (passe 2, constat 8).*

`keep-as <nom>` écrit un **fichier** dans `packages/simulation/replays/<nom>/match.json`. Ce fichier n'est pas la partie livrée : c'est par lui qu'une partie **entre dans le dépôt**. On le commite, puis `npm run db:seed -- --scope <env>` pose la ligne en base — **et c'est seulement alors** que `--from <nom>` et la page `/simulation` la voient. Le message de la commande le dit à sa façon : *« commit it, or it stays on this machine only »*.
