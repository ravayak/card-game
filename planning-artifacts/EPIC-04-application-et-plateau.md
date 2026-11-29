# EPIC-04 — L'application et le plateau

> **Relue et mise à jour le 2026-10-24**, à la fermeture de l'epic 3. Elle avait été écrite avant les stories 3.7 à 3.20, et trois de ses affirmations étaient devenues fausses — elles sont corrigées plus bas, sous « Ce qui a changé depuis que cette epic a été écrite ».

## Objectif

Rendre le jeu jouable : deux joueurs sur la même machine, chacun son tour, du déploiement au mat. Moche, mais complet.

## Ce qui est dedans

- Le dépôt organisé en trois morceaux : l'application, le moteur, les cartes.
- L'application Next.js, avec **Legend State** pour l'état de l'interface (ADR-16).
- Le **contrat du plateau** : il reçoit les unités, les destinations permises et les cases à surligner ; il renvoie « telle unité vers telle case ». **Il ne connaît aucune règle.** C'est ce qui garde le rendu remplaçable — et, sans écran simple pour l'éprouver d'abord, c'est désormais la **seule** chose qui le garde.
- **Le plateau en Babylon.js** — le vrai, celui qu'on garde. Pas d'étape en grille CSS *(décision du 2026-10-24, voir ci-dessous)*.
- **Une page qui refait la ligne de commande** — le plateau en texte, les mêmes verbes, dans le navigateur *(story 4.1.1)*. Elle **reste** quand le vrai plateau arrive.
- L'affichage des menaces : les cases contrôlées autour du héros, les rayons d'une unité au survol, l'échec, l'acculé.
- La main, le déploiement, le déclenchement des actions.
- Le **panneau de réglages** : changer la vitesse du héros, la portée des tirs, le nombre d'activations — **en cours de partie**.
- La partie locale à deux.

## ⛔ Pas d'étape en grille CSS — tranché le 2026-10-24

> *« Je n'ai pas envie de mettre ça en place, je veux directement travailler sur le vrai plateau qu'on souhaite mettre en place avec babylon.js. […] J'ai pas envie de passer par cette étape »*

**Le premier plateau écrit est le bon.** L'ADR-06 actait une « version 1 en DOM / grille CSS » avant de basculer en volume : elle est **supprimée**, pas repoussée. L'ADR est révisé en conséquence, et **Babylon.js n'est plus un choix ouvert** — Three/R3F est écarté.

**Ce que ça coûte, dit une fois.** La grille CSS était la façon d'avoir un jeu jouable en quelques jours. En la sautant, le moment où deux personnes jouent une vraie partie — le critère de fin de cet epic — arrive **plus tard**.

**Ce qui amortit, et qui n'existait pas quand l'ADR a été écrit** : le jeu est **déjà jouable et déjà réglable** dans le terminal. `npm run match` joue une partie entière des deux camps, et `withRules()` change les chiffres en cours de partie. Régler le jeu n'attend pas l'écran.

**Et la story 4.1.1 finit de l'amortir** : elle porte ce terminal dans le navigateur, avec le même plateau en texte. C'est elle qui rend le jeu jouable sans attendre Babylon — **demandée le 2026-10-25**, et c'est pour ça qu'elle vient juste après la 4.1 plutôt qu'à la fin.

## ⛔ Le document qui gouverne tout cet epic

**[`Docs/interface.md`](../Docs/interface.md)** — écrit pendant l'epic 3, et l'epic 4 n'en est que la réalisation. Sa règle fondatrice :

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
| *(rien)* | **L'écran dessine le plateau en vigueur**, `boardInForce(match)`, jamais `match.board` — ADR-15. Les auras, le terrain et les effets qui durent y sont déjà pliés. Dessiner le plateau imprimé montrerait des portées fausses |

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

⚠️ **Et une limite qu'aucun code ne lève, écrite ici pour qu'elle ne passe pas pour un oubli.** L'epic 4 fait jouer deux personnes **devant le même écran** : celle qui regarde pendant que l'autre pose son piège l'a vu se poser. Le secret ne tient vraiment que le jour où chacun a son écran, c'est-à-dire avec le réseau. Ce que l'epic 4 garantit est plus étroit : **le plateau n'affiche jamais ce que le camp au trait ne doit pas voir.**

Reste ouvert, et ce n'est pas urgent : faut-il un écran d'attente entre les deux tours — *« passe la machine, ne regarde pas »* ? C'est une story d'interface, pas le contrat du plateau.

## Ce qui n'y est pas

Le réseau · les comptes et la sauvegarde · **l'art** *(les figurines restent des images d'essai : c'est le rendu qu'on construit, pas les dessins)* · le son (l'ADR-14 est prêt, l'implémentation vient après) · **l'horloge** — la règle est actée (PRD §4.4), le moteur reçoit déjà `timeout` (story 2.7), mais **l'algorithme de la pendule est à reprendre de lichess** (`lila`, `Clock` : délai réseau, incrément, déconnexion), pas à réinventer ; il viendra avec le serveur, qui doit faire autorité sur le temps.

**Un bouton de pouvoir à la Hearthstone n'est toujours pas prévu**, et c'est désormais une décision, plus un manque : le pouvoir d'un héros **est** son coup, et [`Docs/interface.md`](../Docs/interface.md) interdit un second geste pour la même chose. Si ça se révèle trop maigre en jouant, le PRD §12 dit sous quelles formes on le rouvrira — notamment **une carte qui revient en main à chaque tour**.

## Ce dont elle dépend

Les Epics 1, 2 et 3 — **toutes terminées le 2026-10-24**.

Décisions : **ADR-04** (aucun nombre en dur), **ADR-06** (le plateau ne connaît aucune règle), **ADR-07**, **ADR-13**, **ADR-15** (le plateau en vigueur), **ADR-16** (Legend State), **ADR-17** (les couleurs et les cristaux), **ADR-18** (la graine vient du dehors).

## Comment on sait que c'est fini

Deux personnes jouent trois parties d'affilée **et veulent en faire une quatrième**. C'est le critère du [PRD §13](../Docs/PRD.md).

Et, parce qu'on a sauté les parties sur papier : on peut changer un chiffre pendant une partie et voir immédiatement l'effet sur le plateau.

## Stories

- **4.1** — Le dépôt en trois morceaux et l'application Next.js
- **4.1.1** — **La simulation sur une page** — tout ce que `npm run match` et `npm run replay` font, dans le navigateur, avec le même plateau en texte. Commence par réunir la simulation — code, cartes, positions, parties — dans `packages/simulation/`, **une seule source** pour la ligne de commande et pour le web *(✅ done le 2026-10-25)*
- **4.1.2** — **Le plateau que l'écran dessine** — un test qui échoue si l'écran repasse aux pièces telles que les cartes les impriment. Ferme la première dette de la 4.1 **sans attendre la 4.5** *(⏳ à valider)*
- **4.1.3** — **La simulation qu'on peut utiliser sans la connaître** — la page refaite après la recette à la main de la 4.1.1, et **trois verbes qui manquaient aux deux bouts** : supprimer une partie, la nommer, garder sa position comme situation de départ. Plus un mémo des commandes et un index des 181 mots du moteur, tous deux **lus des mêmes listes que les messages d'erreur**, donc impossibles à périmer *(✅ done le 2026-10-28)*
- **4.1.4** — **Les cartes versionnées, et d'où elles viennent** — une partie n'emporte plus les 38 cartes du jeu dans son `match.json`, mais la liste de celles dont elle se sert avec leur numéro de version ; et les cartes sont lues par une couche qui lit un dossier aujourd'hui, une base demain *(✅ done le 2026-10-28)*
- **4.1.5** — **L'index des cartes, et la carte qu'on ouvre** — une page `/cards` qui liste les 38 cartes par classe, chacune dans un dépliant qui montre son JSON tel quel ; et, sur la simulation, la main et la pioche en pastilles qu'on clique *(🔨 en cours)*
- **4.1.6** — **Une carte écrite en français** — un lecteur qui prend une carte, d'où qu'elle vienne, et rend ce qu'elle fait en phrases lisibles ; avec le test qui interdit qu'un mot du moteur n'ait pas sa phrase *(⏳ à valider)*
- **4.1.7** — **Les parties de référence, commitées** — un dossier `packages/simulation/replays/` que le dépôt livre, lu en plus du bac à sable `matches/` ; le verbe `keep-as` pour en fabriquer une ; deux cartes distinctes dans l'interface ; et **la partie du §11 du PRD dedans**, qui se termine par un mat *(✅ done le 2026-10-30)*
- **4.2.0** — **Le journal de chaque partie, en local** — chaque coup d'une partie jouée avec `npm run match` ou sur `/simulation`, son heure et tout ce que le moteur a répondu, dans `matches/<id>/match-log.jsonl` ; et un journal technique (pino) dont chaque message porte l'identifiant de la partie *(⏳ à valider)*
- **4.2.1** — **Le journal de partie dans la base de données** — une ligne par partie, écrite par le serveur Colyseus à chaque fin de tour. Attend le serveur *(⏳ à valider)*
- **4.3** — Le contrat du plateau
- **4.4** — Le plateau en Babylon.js : la scène, la caméra, les 64 cases, les figurines
- **4.5** — L'affichage des menaces
- **4.6** — La main, le déploiement, les actions
- **4.7** — Le panneau de réglages
- **4.8** — La partie locale à deux
- **4.9** — **L'internationalisation de l'application** — *à écrire.* Tout le texte que le joueur lit, pas seulement les cartes : les boutons, les écrans, les messages. **Demandée le 2026-10-28** — *« dans tout le jeu il faut de l'internationalisation »*. Elle chargera les langues des cartes *(story 4.1.6)* telles quelles, d'où le choix d'ICU là-bas

### ⚠️ Les deux dettes de la 4.1

**1. ~~Rien ne tient le fait que l'écran lise le plateau en vigueur~~** → ✅ **fermée le 2026-11-28 par la story 4.1.2.**

**Le défaut, tel qu'il était** : `apps/web/lib/game.ts` lisait bien `boardInForce(match)` et non `match.board`, comme cet epic l'exige, mais **le casser ne faisait échouer aucun test** — mesuré à la relecture de la 4.1 —, et aucun test ne pouvait le voir *par le dessin* : l'écran ne montre qu'une lettre par pièce, et ce que le plateau en vigueur change, ce sont les **caractéristiques** d'une pièce, pas sa présence.

**Ce qui le tient maintenant**, et à deux endroits :

| Où | Ce qui le tient | Rouges en cassant la ligne |
|---|---|---|
| `apps/web/lib/game.ts` | `shownBoard(match)`, une fonction nommée que les deux dessins traversent ; la bénédiction du Prêtre et la forteresse occupée, chacune avec son cas témoin sur le plateau imprimé, plus un garde-fou qui lit le fichier et refuse `.board` | **3**, contre **0** avant |
| `packages/simulation/src/saved-match.ts` | la forteresse prise que `drawMatch` imprime *« stops enemies »* dans sa légende, avec la forteresse vide en cas témoin | **1**, contre **0** avant |

⚠️ **Le second est celui qu'un humain lit.** `lib/game.ts` n'est importé par aucun fichier depuis le 2026-10-28 *(relevé par la relecture de la 4.1.2)* : le plateau que `/simulation` et `npm run match` dessinent sort de `drawMatch`. La story 4.1.2 avait tenu le premier seul, et c'est la relecture qui a mesuré que le second était nu.

> ⚠️ **Et la recette que cette section donnait était fausse.** Elle disait qu'une pièce sur une **colline** suffisait, sa portée valant `+1` sur le plateau en vigueur. **Mesuré le 2026-10-25 : les deux plateaux donnent `range: 4`.** Le bonus de portée d'un terrain n'est pas plié par `boardInForce` ; il est lu au moment où on s'en sert, par `effectiveCoverage`. Ce qui diffère vraiment sans qu'aucune carte soit jouée, c'est **la bénédiction du Prêtre** (`armor: undefined` imprimé, `1` en vigueur) et **la forteresse occupée** (`blocksMovement: nobody` imprimé, `enemies` en vigueur). Les deux mesures sont dans la story 4.1.2.

**2. La graine de la première partie est fixe.**

`FIRST_SEED = 2026` dans `lib/game.ts`, parce que la page est pré-fabriquée : avec un nombre tiré au hasard au chargement du module, le serveur en tirerait un au build et le navigateur un autre. **Une vraie partie doit prendre `seedNow()`**, au moment où on la commence — ce qui arrive avec le déploiement, story 4.6.

**Trois stories manquent à cette liste**, pour ce que l'epic 3 a ajouté. À écrire quand on y sera :

- **les deux moments où le tour s'arrête et pose une question** — la couleur à consacrer, et le Chambellan ;
- **les gestes qui ne sont pas « une pièce vers une case »** — tourner un tireur, placer les Escortes qui suivent, déclencher le pouvoir d'une pièce posée ;
- **le choix des cibles d'une carte** — un sort porte une liste de choix, et l'écran les demande un par un, en allumant `squaresFor` à chaque fois.

## Ce qui est déjà là, et qu'il ne faut pas réécrire

- **`packages/engine`, `packages/rules`, `packages/cards`** existent et sont à 100 % de couverture. L'epic 4 n'ajoute que `apps/web`.
- **`scripts/`** sait déjà jouer une partie entière dans le terminal — `npm run match`, `npm run replay`. **Ce sont la meilleure référence de ce que l'écran doit faire** : `scripts/saved-match.ts` appelle exactement les mêmes fonctions du moteur que l'écran appellera.
- **[`Docs/moteur/reference.md`](../Docs/moteur/reference.md)** liste tout ce que le moteur accepte et renvoie — dix actions, trente refus, quarante-huit événements. L'écran n'a rien à deviner.
