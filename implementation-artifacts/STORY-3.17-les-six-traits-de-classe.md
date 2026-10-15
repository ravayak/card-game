# STORY 3.17 · Les six traits de classe

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-15, sortie de la story [3.13](./STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md) le jour où l'utilisateur a séparé le **trait** du **pouvoir** et réécrit deux des six traits. Rien n'est codé.*

## En une phrase

Les six traits de classe entrent dans le moteur — et trois d'entre eux demandent une mécanique qui n'existe pas, dont une qui **touche le calcul du mat**.

## Pourquoi cette story existe

Le 2026-10-15, en reprenant les six classes une par une, l'utilisateur a :

- **séparé le trait du pouvoir**, que `Docs/classes.md` confondait depuis le début — une seule colonne « son trait » portait tantôt l'un, tantôt l'autre ;
- **réécrit deux traits** : le Mage ne traverse plus les murs, **il se téléporte** ; le Prêtre ne marque plus le sol, **il convertit** ;
- **précisé les quatre autres**.

La story 3.13 portait *« le pouvoir de base de chaque classe »* — la **portée du coup** d'un héros. Les traits sont autre chose, et ils coûtent beaucoup plus cher. D'où cette story.

> ### ⚠️ Le trait n'est pas le pouvoir
>
> | | **Le trait** | **Le pouvoir** |
> |---|---|---|
> | Ce que c'est | un **pouvoir spécial** — il change une règle du jeu pour ce héros-là | ce qu'on joue **quand on sélectionne le héros et qu'on le fait attaquer** |
> | Ce qu'il coûte | **jamais une activation en plus** — trois se greffent sur un pas qu'on payait déjà | **une activation**, comme un pas |
>
> Le détail des six est dans [`Docs/classes/`](../Docs/classes/README.md), un fichier par classe.

## Les six traits, et ce que chacun coûte au moteur

| Classe | Son trait | Ce que le moteur en dit |
|---|---|---|
| **Guerrier** | il **charge** — seul héros à finir son pas sur une case tenue — **et sa charge emmène son coup**, pour une seule activation | le droit d'entrer **existe** *(`endsOnControlled`)*. **Le coup qui vient avec, non** |
| **Voleur** | il **échange sa case** avec une unité amie voisine | **existe** — `swapsWithFriend` |
| **Chasseur** | il **marche une seconde fois**, gratuitement, à condition de s'éloigner de **chaque** ennemi | **n'existe pas.** Une unité ne bouge qu'une fois par tour *(`movedThisTurn`)*, et rien ne sait lever cette règle |
| **Mage** | il **se téléporte jusqu'à 2 cases** au lieu de marcher | **n'existe pas** — et ⛔ **ça casse le calcul du mat**, voir ci-dessous |
| **Prêtre** | il **convertit** une créature qu'il a **endormie** : elle passe dans son camp | **n'existe pas** — `Unit.side` est posé à la création et n'a jamais bougé |
| **Druide** | il **pose une créature à côté d'un de ses minions** au lieu de son camp, une fois par tour | **n'existe pas** — un déploiement se fait dans le `homeZone` |

## ⛔ Le morceau dangereux : les cases de fuite

**C'est le seul endroit où cette story touche la condition de victoire, et il faut le traiter en premier.**

```ts
export function escapesOf(hero: Unit, board: Board): SquareSet   // ses HUIT VOISINES, point
```

Un Mage qui se téléporte de 2 peut partir sur **24 cases** au centre, pas 8. Le moteur le déclarerait donc **mat alors qu'il peut s'échapper** — ce n'est pas un réglage, c'est un faux résultat sur la condition de victoire.

**Ce qu'il faut** : que les cases de fuite demandent **« où ce héros peut-il aller ? »** au lieu de regarder ses voisines. Le moteur sait déjà répondre à cette question pour une unité — `reachableFrom`, dans `board/movement.ts`.

⚠️ **Et c'est le code le plus sensible du projet.** `escapesOf` est lu par `isInCheck`, `isCornered`, `endOfTurn`, la sanction et le mat. **Aucun test de mat existant ne doit changer de résultat** : un héros qui marche d'une case doit continuer à avoir exactement ses huit voisines.

> **Mesuré le 2026-10-15** — là où un héros peut fuir :
>
> ```
>                      au centre      au bord      dans un coin
> marche d'1 case          8             5             3
> téléporte à 2           24            14             8
> ```
>
> C'est ce qui a fait choisir **2 et non 3** : à 3 il aurait eu 48 cases au centre et 15 dans un coin, donc il aurait été immatable. À 2, l'arc du jeu tient — on ne le coince pas au centre, on l'**accule**, et dans un coin il retombe au niveau d'un héros ordinaire en plein champ.

## Les deux mécaniques neuves

### 1. Un changement qui TUE à sa date — le poison du Voleur

Il empoisonne **une** créature ; elle meurt **à son prochain tour** ; et **le poison perce l'armure** — les jetons ne la sauvent pas.

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| un changement qui dure et porte une date | **il sait** — `hold { change, on, turns }` |
| ce changement **tue** la pièce à sa date | **il ne sait pas.** Un modificateur qui s'en va ne fait rien |
| la mort ignore l'armure | **il sait** — `kill` ne lit pas les jetons, seul un **coup** les lit |

**Donc il manque une chose et une seule** : au balayage *(`modifiersLetGo`)*, un changement qui expire peut **tuer** ce qu'il portait.

⚠️ **Le piège** : le balayage a lieu **après** la lecture du mat, jamais avant *(glossaire, et c'est une décision)*. Une mort au balayage arrive donc **après** que le mat a été lu. À vérifier que ça donne ce qu'on veut, et à écrire dans un test.

### 2. Changer le camp d'une pièce — la conversion du Prêtre

Une créature ennemie **qu'il a endormie** passe dans son camp.

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| savoir qu'une pièce est **endormie par lui** | il sait qu'elle est endormie *(`cannotAct` + `controlsNothing`)*, **pas par qui** |
| changer `Unit.side` | **rien ne le fait.** Le camp est posé à la création |
| que le contrôle suive | **gratuit** : le contrôle est relu à chaque fois sur le plateau en vigueur |

⚠️ **Deux questions de règles** : la pièce convertie arrive-t-elle **inerte** *(comme une créature invoquée)* ? Et reste-t-elle **endormie** après la conversion, ou se réveille-t-elle ?

## Ce qu'on construit, en plus

- **Le second pas du Chasseur** : lever `movedThisTurn` une fois par tour, à la condition que la case d'arrivée soit **strictement plus loin de chaque** unité ennemie. La condition existe déjà, c'est `awayFromEnemies` dans les choix d'une carte — **et c'est une donnée, pas une règle du moteur**.
- **La charge du Guerrier emmène son coup** : une activation achète le pas **et** le coup, pour lui seul. ⚠️ **C'est le premier trait qui touche ce qu'une activation achète** — à écrire comme un crochet, jamais comme un `if (classe === guerrier)`.
- **La pose du Druide** : un déploiement à côté d'un de ses minions au lieu du `homeZone`, une fois par tour.

## Les pièges de cette story

- **Le mat ne doit pas bouger d'un résultat.** Toutes les positions de mat du PRD §4 et des stories 2.x doivent donner **exactement** la même chose qu'avant. C'est le premier test à écrire, et il doit être écrit **avant** de toucher à `escapesOf`.
- **Aucun `if (classe === …)` dans le moteur.** Les traits sont des **crochets**, et `classes/` en porte déjà deux. Six traits veulent six crochets, pas six exceptions.
- **Le Prêtre doit savoir QUI a endormi.** Un modificateur ne retient pas son auteur aujourd'hui. C'est peut-être la vraie dépense de sa conversion.
- **Deux traits se greffent sur le pas** *(Guerrier, Voleur)*, **un le remplace** *(Mage)*, **un l'ajoute** *(Chasseur)*. Quatre façons différentes de toucher le déplacement, dans un seul fichier — `movement.ts` ne doit pas devenir une liste de cas.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| **le mat ne change pas** | toutes les positions de mat existantes, **exactement** le même résultat |
| un héros qui marche d'une case | ses cases de fuite sont ses **huit voisines**, comme avant |
| **un Mage en échec s'échappe à deux cases** | et le moteur **ne le déclare pas mat** |
| un Mage acculé dans un coin | **8 cases de fuite**, et il est matable |
| un Chasseur marche deux fois | gratuitement, et **seulement** s'il s'éloigne de chaque ennemi |
| un Chasseur essaie de s'approcher au second pas | **refusé** |
| un Guerrier charge **et** frappe | une seule activation, et il ne meurt pas à la fin de son tour |
| une créature empoisonnée | elle meurt **au tour suivant**, et **l'armure ne la sauve pas** |
| une créature empoisonnée **avec deux jetons** | elle meurt quand même |
| le Prêtre convertit une pièce qu'il a endormie | elle change de camp, et le contrôle suit |
| le Prêtre essaie de convertir une pièce **qu'il n'a pas endormie** | **refusé** |
| le Druide pose une créature à côté d'un minion | et **pas** à côté de son héros |
| **aucun `if` sur une classe** | un test lit la source du moteur, comme `caught-first.test.ts` le fait pour les erreurs |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les six traits sont codés comme des **crochets**, `Docs/classes/` les décrit tous les six, **aucun test de mat existant n'a changé de résultat**, et un Mage en échec au centre du plateau s'échappe là où le moteur le déclarait mat.

## Ce qui n'est pas dedans

- **Les six pouvoirs** — c'est la story [3.13](./STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md), et elle passe avant : un héros qui tient ce que son pouvoir atteint est ce qui rend ces traits nécessaires.
- **Le Double du Mage** *(`Docs/classes/mage.md`)* — il demande qu'une pièce **mente sur ce qu'elle est**, donc une position vue d'un camp : c'est la story [3.14](./STORY-3.14-les-objets-caches.md), où rien n'est tranché.
- **Le Clignotement**, que le trait du Mage condamne. Il reste en données tant que le trait n'est pas codé ; le Double le remplacera.
- **Les kits du Guerrier et du Voleur** — hors MVP.

## Ce dont elle dépend

**De la 3.13**, et pour une raison précise : c'est elle qui donne à chaque héros **la portée de son pouvoir**, donc ce qu'il tient. Tant qu'un héros ne tient rien, la charge du Guerrier n'a aucun usage et la téléportation du Mage ne change presque rien au mat.
