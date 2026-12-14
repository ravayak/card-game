# EPIC-04 — L'application et le plateau

> **Relue et mise à jour le 2026-10-24**, à la fermeture de l'epic 3. Elle avait été écrite avant les stories 3.7 à 3.20, et trois de ses affirmations étaient devenues fausses — elles sont corrigées plus bas, sous « Ce qui a changé depuis que cette epic a été écrite ».

> ## ⚠️ Redécoupée le 2026-12-01 — l'écran de jeu passe à l'Epic 5
>
> **Cette epic n'a pas livré ce que son titre annonce.** Elle devait rendre le jeu jouable à deux sur un plateau. Elle a livré autre chose, dont on avait besoin d'abord : l'application Next.js, la simulation dans le navigateur, les cartes versionnées et lisibles en deux langues, et les parties dans la base.
>
> **Elle se ferme donc sur ce qu'elle a réellement fait**, et tout ce qui touche à l'écran de jeu — le contrat du plateau, Babylon.js, la main, le déploiement, les réglages, la partie à deux, l'internationalisation — **devient l'Epic 5**. Aucune de ces stories n'avait de fichier.
>
> | | |
> |---|---|
> | **Ce qui reste à faire dans cette epic** | finir la story 4.3, puis la story 4.4 *(les cartes en base)* |
> | **Ce qui part à l'Epic 5** | les anciennes lignes 4.3 à 4.9 de la liste, et les trois stories « à écrire » |
> | **Ce qui reste valable plus bas** | les décisions sur le plateau *(pas de grille CSS, la position vue depuis un camp, `Docs/interface.md`)*. Elles restent ici tant que `EPIC-05` n'est pas écrit, puis elles y déménagent |

## Objectif

**Tel qu'il a été réalisé** : avoir l'application, un outil pour jouer et rejouer une partie dans le navigateur, et un seul endroit où vivent les cartes et les parties — la base.

**Tel qu'il était écrit, et qui devient celui de l'Epic 5** : rendre le jeu jouable — deux joueurs, chacun sur son écran, par le serveur, du déploiement au mat. Moche, mais complet. *(Il disait « sur la même machine » : changé le 2026-12-01.)*

## Ce qui est dedans

- Le dépôt organisé en trois morceaux : l'application, le moteur, les cartes.
- L'application Next.js, avec **Legend State** pour l'état de l'interface (ADR-16).
- Le **contrat du plateau** : il reçoit les unités, les destinations permises et les cases à surligner ; il renvoie « telle unité vers telle case ». **Il ne connaît aucune règle.** C'est ce qui garde le rendu remplaçable — et, sans écran simple pour l'éprouver d'abord, c'est désormais la **seule** chose qui le garde.
- **Le plateau en Babylon.js** — le vrai, celui qu'on garde. Pas d'étape en grille CSS *(décision du 2026-10-24, voir ci-dessous)*.
- **Une page qui refait la ligne de commande** — le plateau en texte, les mêmes verbes, dans le navigateur *(story 4.1.1)*. Elle **reste** quand le vrai plateau arrive.
- L'affichage des menaces : les cases contrôlées autour du héros, les rayons d'une unité au survol, l'échec, l'acculé.
- La main, le déploiement, le déclenchement des actions.
- Le **panneau de réglages** : changer la vitesse du héros, la portée des tirs, le nombre d'activations — **en cours de partie**.
- ~~La partie locale à deux.~~ *(Supprimée le 2026-12-01 : pas de mode un-écran, tout passe par le réseau — Epic 5.)*

## ⛔ Pas d'étape en grille CSS — tranché le 2026-10-24

> *« Je n'ai pas envie de mettre ça en place, je veux directement travailler sur le vrai plateau qu'on souhaite mettre en place avec babylon.js. […] J'ai pas envie de passer par cette étape »*

**Le premier plateau écrit est le bon.** L'ADR-06 actait une « version 1 en DOM / grille CSS » avant de basculer en volume : elle est **supprimée**, pas repoussée. L'ADR est révisé en conséquence, et **Babylon.js n'est plus un choix ouvert** — Three/R3F est écarté.

**Ce que ça coûte, dit une fois.** La grille CSS était la façon d'avoir un jeu jouable en quelques jours. En la sautant, le moment où deux personnes jouent une vraie partie — le critère de fin de cet epic — arrive **plus tard**.

**Ce qui amortit, et qui n'existait pas quand l'ADR a été écrit** : le jeu est **déjà jouable et déjà réglable** dans le terminal. `npm run match` joue une partie entière des deux camps, et `withRules()` change les chiffres en cours de partie. Régler le jeu n'attend pas l'écran.

**Et la story 4.1.1 finit de l'amortir** : elle porte ce terminal dans le navigateur, avec le même plateau en texte. C'est elle qui rend le jeu jouable sans attendre Babylon — **demandée le 2026-10-25**, et c'est pour ça qu'elle vient juste après la 4.1 plutôt qu'à la fin.

## ⛔ Le document qui gouverne tout cet epic

**[`Docs/interface.md`](../../Docs/interface.md)** — écrit pendant l'epic 3, et l'epic 4 n'en est que la réalisation. Sa règle fondatrice :

> **Un clic, pas de mode.** Le joueur sélectionne une pièce, l'écran allume les cases permises, il clique une case. Jamais « appuyez sur A pour attaquer ».

Deux conséquences que l'epic 4 ne peut pas contourner :

- **Le trait d'une classe est passif** : rien à cliquer. Il change seulement ce qui est permis, donc ce que l'écran allume.
- **Le coup du Guerrier touche deux pièces, et le joueur n'en nomme qu'une.** Le moteur tire la seconde au sort, depuis la graine. L'écran ne demande pas deux cibles.

## Ce qui a changé depuis que cette epic a été écrite

L'epic 3 a livré vingt-quatre stories. Quatre choses que l'écran devra faire **n'existaient pas** quand ce document a été écrit.

| Ce que l'epic disait | Ce qui est vrai aujourd'hui |
|---|---|
| *« Le Chasseur… son trait n'est pas codé. Un préalable côté moteur »* | **Fait.** `walksAgainAway` est dans `packages/engine/src/classes/`. Il n'y a plus de préalable |
| *« le Chasseur est l'une des deux classes du MVP »* | **Six classes** existent : Guerrier, Mage, Chasseur, Voleur, Prêtre, Druide. Chacune a ses crochets **et son pouvoir** |
| *« le pouvoir de héros n'existe pas et n'est pas prévu »* | **Il existe depuis la 3.13.** Mais ce n'est pas un bouton à la Hearthstone : on **sélectionne le héros et on le fait frapper**, et ça coûte une activation comme un pas. Et une **pièce posée** peut avoir son propre pouvoir *(le Héraut, le Confesseur — 3.7)* : gratuit, une fois par tour, déclenché sur la pièce |
| *(rien)* | **L'écran dessine le plateau en vigueur**, `boardInForce(match)`, jamais `match.board` — ADR-15. Les auras, le terrain et les effets qui durent y sont déjà calculés. Dessiner le plateau imprimé montrerait des portées fausses |

### Et cinq choses de plus que l'écran doit savoir faire

| Ce que c'est | Ce que l'écran doit en faire |
|---|---|
| **la consécration** *(phase `consecrating`)* | au début de chaque tour, le camp gagne des cristaux et doit leur **choisir une couleur**. Rien d'autre ne passe tant qu'il n'a pas répondu |
| **le Chambellan** *(phase `discarding`, 3.7)* | le tour s'arrête **entre la pioche et les activations** et demande : garder la carte piochée, ou la jeter. Deux Chambellans demandent deux fois |
| **l'Escorte qui suit** *(3.4)* | quand le héros marche, le joueur **place lui-même** les Escortes voisines sur une case libre à côté de lui. C'est un second clic, et il est gratuit |
| **tourner un tireur** *(action `face`)* | un tireur tient quatre cases sur **une** des huit directions. La tourner coûte une activation : il faut pouvoir choisir la direction |
| **la graine** *(ADR-18)* | le moteur n'importe rien, pas même `crypto` : c'est **l'écran** qui lui donne un nombre au départ de la partie, et ce nombre va dans le journal |

## ✅ Le plateau reçoit la position vue depuis un camp — tranché le 2026-10-24

Depuis la 3.14, une carte peut poser un objet que l'autre camp **ne voit pas** : le Piège, et plus tard le Double du Mage.

**Décision de l'utilisateur, le 2026-10-24 :**

> *« Oui un camp ne doit pas avoir les objets posés par un autre camp parfois comme les pièges. »*

**Donc le plateau ne reçoit jamais la vérité entière** : il reçoit la position **telle que la voit le camp au trait**. Le moteur sait déjà la donner — `renderPosition(board, seenBy)` —, et `npm run match -- <partie> show board <camp>` fait déjà exactement ça dans le terminal. C'est une contrainte du **contrat** de la story 4.3, pas une option.

⚠️ **Et une limite qu'aucun code ne lève, écrite ici pour qu'elle ne passe pas pour un oubli.** *(Écrit quand on pensait faire jouer deux personnes devant le même écran. **Plus vrai depuis le 2026-12-01** : chacun a son écran, donc le secret tient. Et l'écran d'attente « passe la machine » n'existe plus.)* Ce qui reste exigé, et que le serveur tient : **le joueur ne reçoit jamais ce qu'il ne doit pas voir** — l'objet caché de l'autre camp, sa main, sa pioche. C'est la `StateView` de Colyseus *(Epic 5)*.

## Ce qui n'y est pas

Le réseau · les comptes et la sauvegarde · **l'art** *(les figurines restent des images d'essai : c'est le rendu qu'on construit, pas les dessins)* · le son (l'ADR-14 est prêt, l'implémentation vient après) · **l'horloge** — la règle est actée (PRD §4.4), le moteur reçoit déjà `timeout` (story 2.7), mais **l'algorithme de la pendule est à reprendre de lichess** (`lila`, `Clock` : délai réseau, incrément, déconnexion), pas à réinventer ; il viendra avec le serveur, qui doit faire autorité sur le temps.

**Un bouton de pouvoir à la Hearthstone n'est toujours pas prévu**, et c'est désormais une décision, plus un manque : le pouvoir d'un héros **est** son coup, et [`Docs/interface.md`](../../Docs/interface.md) interdit un second geste pour la même chose. Si ça se révèle trop maigre en jouant, le PRD §12 dit sous quelles formes on le rouvrira — notamment **une carte qui revient en main à chaque tour**.

## Ce dont elle dépend

Les Epics 1, 2 et 3 — **toutes terminées le 2026-10-24**.

Décisions : **ADR-04** (aucun nombre en dur), **ADR-06** (le plateau ne connaît aucune règle), **ADR-07**, **ADR-13**, **ADR-15** (le plateau en vigueur), **ADR-16** (Legend State), **ADR-17** (les couleurs et les cristaux), **ADR-18** (la graine vient du dehors).

## Comment on sait que c'est fini

**Depuis le redécoupage du 2026-12-01** : les stories 4.3 et 4.4 sont closes. Un dépôt neuf, `supabase start`, `npm run db:reset`, et la page `/simulation` joue une partie dont les cartes et les coups sont lus et écrits dans la base.

**Les deux critères d'origine passent à l'Epic 5** : deux personnes jouent trois parties d'affilée **et veulent en faire une quatrième** *([PRD §13](../../Docs/PRD.md))* ; et on peut changer un chiffre pendant une partie et voir immédiatement l'effet sur le plateau.

## Stories

- **4.1** — Le dépôt en trois morceaux et l'application Next.js
- **4.1.1** — **La simulation sur une page** — tout ce que `npm run match` et `npm run replay` font, dans le navigateur, avec le même plateau en texte. Commence par réunir la simulation — code, cartes, positions, parties — dans `packages/simulation/`, **une seule source** pour la ligne de commande et pour le web *(✅ done le 2026-10-25)*
- **4.1.2** — **Le plateau que l'écran dessine** — un test qui échoue si l'écran repasse aux pièces telles que les cartes les impriment. Ferme la première dette de la 4.1 *(✅ done le 2026-11-29)*
- **4.1.3** — **La simulation qu'on peut utiliser sans la connaître** — la page refaite après la recette à la main de la 4.1.1, et **trois verbes qui manquaient aux deux bouts** : supprimer une partie, la nommer, garder sa position comme situation de départ. Plus un mémo des commandes et un index des 181 mots du moteur, tous deux **lus des mêmes listes que les messages d'erreur**, donc impossibles à périmer *(✅ done le 2026-10-28)*
- **4.1.4** — **Les cartes versionnées, et d'où elles viennent** — une partie n'emporte plus les 38 cartes du jeu dans son `match.json`, mais la liste de celles dont elle se sert avec leur numéro de version ; et les cartes sont lues par une couche qui lit un dossier aujourd'hui, une base demain *(✅ done le 2026-10-28)*
- **4.1.5** — **L'index des cartes, et la carte qu'on ouvre** — une page `/cards` qui liste les 38 cartes par classe, chacune dans un dépliant qui montre son JSON tel quel ; et, sur la simulation, la main et la pioche en pastilles qu'on clique *(✅ done le 2026-11-02)*
- **4.1.6** — **Une carte écrite en français** — un lecteur qui prend une carte, d'où qu'elle vienne, et rend ce qu'elle fait en phrases lisibles, en anglais et en français ; avec le test qui interdit qu'un mot du moteur n'ait pas sa phrase *(✅ done le 2026-11-05)*
- **4.1.6.1** — **Les phrases à l'écran** — ce que le lecteur de cartes écrit, montré sur les pages *(✅ done le 2026-11-13)*
- **4.1.7** — **Les parties de référence, commitées** — un dossier `packages/simulation/replays/` que le dépôt livre, lu en plus du bac à sable `matches/` ; le verbe `keep-as` pour en fabriquer une ; deux cartes distinctes dans l'interface ; et **la partie du §11 du PRD dedans**, qui se termine par un mat *(✅ done le 2026-10-30 — ⚠️ **le dossier et le verbe sont supprimés à la 4.3.1** : la partie du §11 est écrite dans le fichier de seed)*
- ~~**4.2.0**~~ et ~~**4.2.1**~~ — le journal de partie en local, puis en base *(❌ remplacées le 2026-11-29 par la 4.2, jamais codées)*
- **4.2** — **Les parties dans la base** — chaque partie et chacun de ses coups gardés dans Supabase, avec ce que le moteur a répondu, pour qu'un rejeu qui ne redonne plus la même chose se voie *(✅ done le 2026-11-30)*
- **4.2.2** — **La base depuis la page** — `/simulation` écrit ses parties dans la base, et choisit l'environnement `local` ou `prod` *(✅ done le 2026-12-01)*
- **4.3** — **Tout en base, plus rien en fichier** — les départs et les parties livrées avec le jeu vont en base aussi, `--store` disparaît, et les tests parlent à la vraie base *(✅ done le 2026-12-02)*
- **4.3.1** — **Un seul fichier de seed, et plus aucun dossier de données** — `packages/simulation/positions/` et `replays/` supprimés, la commande `npm run db:seed` supprimée, les verbes `keep-as` et `full` supprimés ; ce que le dépôt livre est écrit dans `supabase/migrations/20261129120100_seed_data_matches.sql`, et `npm run db:reset` le pose *(✅ done le 2026-12-03)*
- **4.3.2** — **Des verbes qui disent sur quoi ils portent** — `start-game`, `start-game-from`, `save-position`, `delete-game`, `rename-game` ; les trois boutons de la page nomment leur objet ; et trois garde-fous lisent le code, la documentation et le SQL pour qu'un verbe mort ne survive nulle part *(✅ done le 2026-12-04)*
- **4.3.3** — **Une partie de démonstration** — garder une partie jouée comme partie de démonstration, depuis la page : elle quitte vos parties, plus aucun coup ne s'y ajoute, et on la démarque quand on veut *(✅ done le 2026-12-06)*
- **4.3.4** — **La liste des parties, qu'on peut lire et où on peut faire le ménage** — l'identifiant à côté du nom, la date, des cases à cocher pour supprimer plusieurs parties d'un coup, et une fenêtre qui **remplace** la liste déroulante *(✅ done le 2026-12-05)*
- **4.4** — **Les cartes en base** — la dernière chose encore lue dans un fichier. ⚠️ Elle s'appelait « story 5.1 » quand il n'y avait pas encore de base ; renumérotée et réécrite le 2026-12-01 *(⏳ à valider)*

**L'epic se ferme après la 4.4.**

### Ce qui est parti à l'Epic 5 le 2026-12-01

Ces lignes portaient les numéros 4.3 à 4.9 et n'ont jamais eu de fichier. Le numéro 4.3 a été pris entre-temps par « Tout en base ».

- le contrat du plateau
- le plateau en Babylon.js : la scène, la caméra, les 64 cases, les figurines
- l'affichage des menaces
- la main, le déploiement, les actions
- le panneau de réglages
- ~~la partie locale à deux~~ → remplacée par le jeu par le réseau, avec le serveur Colyseus
- l'internationalisation de l'application — **demandée le 2026-10-28** : *« dans tout le jeu il faut de l'internationalisation »*
- les trois stories « à écrire » listées plus bas : les deux moments où le tour pose une question, les gestes qui ne sont pas « une pièce vers une case », le choix des cibles d'une carte
- la seconde dette de la 4.1 : la graine fixe `FIRST_SEED = 2026`

### ⚠️ Les deux dettes de la 4.1

**1. ~~Rien ne tient le fait que l'écran lise le plateau en vigueur~~** → ✅ **fermée le 2026-11-28 par la story 4.1.2.**

**Le défaut, tel qu'il était** : `apps/web/lib/game.ts` lisait bien `boardInForce(match)` et non `match.board`, comme cet epic l'exige, mais **le casser ne faisait échouer aucun test** — mesuré à la relecture de la 4.1 —, et aucun test ne pouvait le voir *par le dessin* : l'écran ne montre qu'une lettre par pièce, et ce que le plateau en vigueur change, ce sont les **caractéristiques** d'une pièce, pas sa présence.

**Ce qui le tient maintenant**, et à deux endroits :

| Où | Ce qui le tient | Rouges en cassant la ligne |
|---|---|---|
| `apps/web/lib/game.ts` | `shownBoard(match)`, une fonction nommée que les deux dessins traversent ; la bénédiction du Prêtre et la forteresse occupée, chacune avec son cas témoin sur le plateau imprimé, plus un garde-fou qui lit le fichier et refuse `.board` | **3**, contre **0** avant |
| `packages/simulation/src/saved-match.ts` | la forteresse prise que `drawMatch` imprime *« stops enemies »* dans sa légende, avec la forteresse vide en cas témoin | **1**, contre **0** avant |

⚠️ **Le second est celui qu'un humain lit.** `lib/game.ts` n'est importé par aucun fichier depuis le 2026-10-28 *(relevé par la relecture de la 4.1.2)* : le plateau que `/simulation` et `npm run match` dessinent sort de `drawMatch`. La story 4.1.2 avait tenu le premier seul, et c'est la relecture qui a mesuré que le second était nu.

> ⚠️ **Et la recette que cette section donnait était fausse.** Elle disait qu'une pièce sur une **colline** suffisait, sa portée valant `+1` sur le plateau en vigueur. **Mesuré le 2026-10-25 : les deux plateaux donnent `range: 4`.** Le bonus de portée d'un terrain n'est pas intégré au plateau en vigueur ; il est lu au moment où on s'en sert, par `effectiveCoverage`. Ce qui diffère vraiment sans qu'aucune carte soit jouée, c'est **la bénédiction du Prêtre** (`armor: undefined` imprimé, `1` en vigueur) et **la forteresse occupée** (`blocksMovement: nobody` imprimé, `enemies` en vigueur). Les deux mesures sont dans la story 4.1.2.

**2. La graine de la première partie est fixe.**

`FIRST_SEED = 2026` dans `lib/game.ts`, parce que la page est pré-fabriquée : avec un nombre tiré au hasard au chargement du module, le serveur en tirerait un au build et le navigateur un autre. **Une vraie partie doit prendre `seedNow()`**, au moment où on la commence — ce qui arrive avec le déploiement, story 4.6.

**Trois stories manquent à cette liste**, pour ce que l'epic 3 a ajouté. **Elles s'écriront dans l'Epic 5** :

- **les deux moments où le tour s'arrête et pose une question** — la couleur à consacrer, et le Chambellan ;
- **les gestes qui ne sont pas « une pièce vers une case »** — tourner un tireur, placer les Escortes qui suivent, déclencher le pouvoir d'une pièce posée ;
- **le choix des cibles d'une carte** — un sort porte une liste de choix, et l'écran les demande un par un, en allumant `squaresFor` à chaque fois.

## Ce qui est déjà là, et qu'il ne faut pas réécrire

- **`packages/engine`, `packages/rules`, `packages/cards`** existent et sont à 100 % de couverture. L'epic 4 n'ajoute que `apps/web`.
- **`scripts/`** sait déjà jouer une partie entière dans le terminal — `npm run match`, `npm run replay`. **Ce sont la meilleure référence de ce que l'écran doit faire** : `scripts/saved-match.ts` appelle exactement les mêmes fonctions du moteur que l'écran appellera.
- **[`Docs/moteur/reference.md`](../../Docs/moteur/reference.md)** liste tout ce que le moteur accepte et renvoie — dix actions, trente refus, quarante-huit événements. L'écran n'a rien à deviner.
