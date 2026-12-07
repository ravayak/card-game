# STORY 3.17 · Le pas des héros

## Statut : ✅ **DONE** — le 2026-10-18, sa relecture close en trois passes

*Écrite le 2026-10-15, sortie de la story [3.13](./STORY-3.13-le-pouvoir-de-base-de-chaque-classe.md). **Coupée en deux le 2026-10-17**, sur décision de l'utilisateur : celle-ci porte les trois traits qui touchent le **déplacement**, les trois autres partent en [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md). Rien n'est codé.*

## En une phrase

Trois héros ne marchent plus comme les autres — le Mage **saute**, le Chasseur **marche deux fois**, le Guerrier **frappe en chargeant** — et le premier des trois oblige à rouvrir le calcul du mat.

## Pourquoi ces trois-là ensemble

Parce qu'ils touchent **le même endroit** : ce qu'un héros a le droit de faire de son pas. Les séparer ferait passer trois fois dans `escapesOf`, `movement.ts` et `activation.ts`, et c'est le code le plus sensible du projet.

Les trois autres traits — le poison du Voleur, la conversion du Prêtre, la pousse du Druide — ne touchent pas le déplacement du tout : ils demandent qu'un changement **tue**, qu'une pièce **change de camp**, et qu'on **pose ailleurs que chez soi**. Ils ont leur story.

> ### ⚠️ Le trait n'est pas le pouvoir
>
> | | **Le trait** | **Le pouvoir** |
> |---|---|---|
> | Ce que c'est | un **pouvoir spécial** — il change une règle du jeu pour ce héros-là | ce qu'on joue **quand on sélectionne le héros et qu'on le fait attaquer** |
> | Ce qu'il coûte | **jamais une activation en plus** | **une activation**, comme un pas |
>
> Les six pouvoirs sont livrés *(story 3.13)*. Le détail de chaque classe est dans [`Docs/classes/`](../../Docs/classes/README.md).

## Les trois traits

| Classe | Son trait | Ce que le moteur en dit aujourd'hui |
|---|---|---|
| **Mage** | il **se téléporte jusqu'à 2 cases** au lieu de marcher | **rien** — et ⛔ ça fausse le mat, voir plus bas |
| **Chasseur** | il **marche une seconde fois**, gratuitement, à condition de s'éloigner de **chaque** ennemi | **rien** — une unité ne bouge qu'une fois par tour *(`movedThisTurn`)* |
| **Guerrier** | il **charge** — seul héros à finir son pas sur une case tenue — **et sa charge emmène son coup**, pour une seule activation | le droit d'entrer existe *(`endsOnControlled`)*. **Le coup qui vient avec, non** |

### ⛔ Et la charge ne sert aujourd'hui qu'à mourir

*(Mesuré le 2026-10-15, en lisant le moteur.)* Il y a **une activation par tour**. Donc :

```
il charge  ->  son tour s'arrête  ->  il est en échec  ->  HERO_DIED
```

`end-of-turn.ts` est sans appel : en échec à la fin de **son propre** tour, le héros meurt. Il ne peut pas charger **et** frapper, donc **il n'existe aucun chemin où la charge serve à quelque chose**. C'est un défaut ouvert, laissé par la story 3.13, et cette story le referme.

## ⛔ Le morceau dangereux : les cases de fuite

**C'est le seul endroit où cette story touche la condition de victoire, et il se traite en premier.**

```ts
export function escapesOf(hero: Unit, board: Board): SquareSet   // ses HUIT VOISINES, point
```

Un Mage qui part à 2 cases peut s'échapper sur **24 cases** au centre, pas 8. Le moteur le déclarerait **mat alors qu'il peut partir** — ce n'est pas un réglage, c'est un faux résultat sur la condition de victoire.

**Ce qu'il faut** : que les cases de fuite demandent **« où ce héros peut-il aller ? »** au lieu de regarder ses voisines.

⚠️ **`escapesOf` est lu par cinq endroits** — le pas du héros *(`activation.ts`)*, le mat et la sanction *(`end-of-turn.ts`, deux fois)*, `isCornered`, et la vue `escapes` de `npm run show-board` *(`scripts/board-views.ts`)*. *(La story en annonçait quatre et en listait quatre : elle oubliait la commande. Corrigé à la relecture du 2026-10-17.)*

> ### ✅ Deux positions de mat changent, et c'est voulu — ACTÉ le 2026-10-17
>
> La première version de ce paragraphe exigeait : *« aucun test de mat existant ne doit changer de résultat »*. **C'est intenable, et c'était une promesse plus forte que ce que la story fait** : donner au Mage deux cases de pas change nécessairement les positions où il était mat.
>
> **Deux endroits changent, et les voici :**
>
> | Où | Ce qui change |
> |---|---|
> | `board/mate-positions.test.ts` — le critère de l'Epic 2 | la liste des classes matées perd `hero:mage`. Il s'échappe par `h7`, en sautant son propre garde sur `h6` — **et il faut une unité de plus pour le mater**, exactement comme pour le Voleur |
> | `match/end-of-turn.test.ts` — le mat lu à la fin du tour | la boucle remplace `hero:mage` par `hero:priest`, et le Mage rejoint le Voleur dans les classes qui s'en sortent |
>
> **Les deux tests neufs sont plus forts que ceux qu'ils remplacent** : ils prouvent les **deux** sens — il s'échappe, *et* une unité de plus le mate. L'ancien ne prouvait qu'un seul.
>
> **Ce qui reste vrai, et c'est le vrai critère** : un héros qui marche d'**une** case a exactement ses huit voisines, pour les cinq classes concernées, et aucune autre position de mat n'a bougé.

> **Mesuré le 2026-10-15** — là où un héros peut fuir :
>
> ```
>                      au centre      au bord      dans un coin
> marche d'1 case          8             5             3
> saute à 2 cases         24            14             8
> ```
>
> C'est ce qui a fait choisir **2 et non 3** : à 3 il aurait eu 48 cases au centre et 15 dans un coin, donc il aurait été immatable. À 2, l'arc du jeu tient — on ne le coince pas au centre, on l'**accule**, et dans un coin il retombe au niveau d'un héros ordinaire en plein champ.

## ✅ Le Mage saute par-dessus tout — tranché le 2026-10-17

**Rien n'est « en chemin » : seule la case d'arrivée compte.** Elle doit être libre et non tenue par l'ennemi, comme pour n'importe quel héros. Les pièces, le bois, un sol muré, un ravin : il passe au-dessus.

**Ce que ça change, mesuré** — un héros entouré de ses **huit propres corps** :

```
aujourd'hui, n'importe quel héros   aucune case de fuite
le Mage, demain                     les 16 cases du second anneau
```

C'est la raison d'être du trait : **un mur de corps ne tient plus un Mage**, et il sort d'un encerclement par ses propres hommes.

> ⚠️ **Deux conséquences qui viennent avec, et il faut les assumer.**
>
> 1. **Il peut sauter dans une forteresse vide** à deux cases de là. Une forteresse protège totalement qui s'y tient *(PRD §3.1)*, donc un Mage qui y entre devient intouchable. ⚠️ **L'option « il saute, mais pas dans une forteresse » a été proposée et écartée le 2026-10-17** : c'est donc un choix, pas un oubli. Aujourd'hui déjà un héros peut y **marcher** s'il est voisin ; le Mage le fait de plus loin.
> 2. **C'est, de fait, l'ancien trait « il traverse les murs »** que l'utilisateur avait retiré le 2026-10-15 — mais par-dessus et non à travers : il ne peut pas **s'arrêter** dans un sol muré, qui barre tout le monde.

## Ce qu'on construit

### 1. Les cases de fuite demandent où le héros peut aller

Un seul endroit décide du pas d'un héros, et `escapesOf` le lit. La forme proposée : la classe dit **jusqu'où** et **comment**, comme elle dit déjà ce que son pouvoir atteint.

```ts
// dans classes/ — à côté de Hooks et de Power
readonly stepsUpTo: number;   // 1 partout, 2 pour le Mage
readonly jumps: boolean;      // faux partout, vrai pour le Mage
```

**Les deux chiffres vivent dans la table des classes**, comme les six portées de la 3.13 : changer un chiffre change le jeu et ne touche aucune règle.

⚠️ **Ce n'est pas `reachableFrom`.** Cette fonction est celle d'un **minion** : elle lit `Unit.moves`, `Unit.speed` et le coût du terrain. Le héros a son propre chemin depuis toujours *(PRD §6)*, et `escapesOf` est de la **pure géométrie** — qu'une case soit difficile à quitter se lit ailleurs, dans `canLeave`. À décider en codant : une fonction à part, ou le même `coveredFrom` qui sert déjà aux portées.

### 2. Le second pas du Chasseur

Lever `movedThisTurn` **une fois par tour**, à la seule condition que la case d'arrivée soit **strictement plus loin de chaque** unité ennemie.

**La condition existe déjà** : `awayFromEnemies`, dans les choix d'une carte *(`cards/target.ts`)* — *« plus loin de **chaque** ennemi que la case quittée »*. C'est une **donnée**, pas une règle du moteur, et c'est exactement ce qu'il faut.

### 3. La charge du Guerrier emmène son coup

Une activation achète le pas **et** le coup, pour lui seul.

⚠️ **C'est le premier trait qui touche ce qu'une activation achète.** À écrire comme un crochet, jamais comme un `if (classe === …)`.

### ✅ Le pas gratuit du Chasseur n'emmène aucune Escorte

*(Question posée à l'utilisateur le 2026-10-17 — « Le Chasseur a un second pas gratuit. Peut-il emmener une Escorte avec ce pas-là ? » — et réponse choisie : **« Non — le pas gratuit n'emmène personne »**. Inscrite ici le 2026-10-18, parce qu'elle ne vivait que dans la conversation : une décision qu'on ne peut pas retrouver dans le dépôt n'en est pas une.)*

Une **Escorte** est une unité qui avance librement avec son héros quand il marche. Le Chasseur marche deux fois ; **seul le premier pas en emmène une**.

**Mesuré avant la règle** : avec deux Escortes, il en déplaçait **deux** dans le même tour pour une seule activation — la première avec son pas payé, la seconde avec son pas gratuit. Un pas gratuit qui déplace en plus une pièce gratuitement double le cadeau, et le trait dit seulement *« il marche une seconde fois pour s'éloigner »*.

### Charger n'oblige pas à frapper

✅ *(tranché le 2026-10-17)*. Il charge, et s'il trouve une cible il frappe gratuitement. L'obliger aurait demandé une action composée, et aurait refusé la charge quand rien n'est à portée.

## ✅ Les trois décisions du 2026-10-17, et ce qu'elles veulent dire

> **Rappel, parce que la question a d'abord été posée en charabia.** Certaines cases sont **dures à quitter** — la boue, le marais. Plus une case est dure à quitter, plus la pièce y reste longtemps. Mesuré sur un héros, une activation par tour, une case difficile à **3** :
>
> ```
> tour 1 : il essaie de partir → il ne bouge pas, il a avancé 1/3
> tour 2 : il essaie encore    → il ne bouge pas, 2/3
> tour 3 : il part enfin
> ```
>
> *(C'est la règle du PRD §3.1, actée le 2026-09-26 : « ce qu'il coûte de quitter une case, pas d'y entrer ».)*

| | La question | Ce qui a été tranché |
|---|---|---|
| 1 | **Un marais retient-il le Mage ?** | ❌ **Non.** Il se dématérialise : la boue n'a rien à retenir. Il sort d'un marais **en un tour** là où tout le monde en met trois. ⚠️ C'est un **second avantage** par-dessus le saut, et il faut le savoir : non seulement rien ne le bloque en chemin, mais rien ne le retient là où il est |
| 2 | **Un marais retient-il le second pas du Chasseur ?** | ✅ **Oui**, c'est un pas ordinaire, terrain compris. Dans un marais il ne s'éloigne donc pas du tout : **son trait ne le sauve pas d'un mauvais terrain, il le récompense d'être en terrain libre** |
| 3 | **Charger oblige-t-il à frapper ?** | ❌ **Non** |

**Ce que 1 et 2 veulent dire ensemble** : le Mage est le seul des six que le terrain ne retient pas, et c'est la troisième chose que son trait lui donne, après la distance et le saut. Le Chasseur, lui, doit **choisir où il se tient** — un tireur embourbé ne décolle pas.

## ⚠️ Un morceau du Guerrier est à reprendre, et il est déjà commité

**Décidé le 2026-10-17, à propos de l'interface** : le joueur ne clique qu'**une** cible, et le moteur **tire la seconde au sort** parmi les pièces ennemies voisines.

Or la story 3.13 a livré l'inverse : l'action `attack` porte **`also`**, une liste de cases que l'écran remplit *(commit `3e1253a`)*. C'est donc **à reprendre**, et ça tient dans cette story puisque c'est le pas et le coup du Guerrier.

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| tirer une pièce au sort parmi plusieurs | **il sait** — `pick(draws, among)` tire depuis une graine, et une partie rejouée donne le même tirage |
| que l'écran n'ait plus à donner la seconde case | `also` disparaît de l'action, et `tooManyTargets` avec lui |

✅ **Le tirage peut tuer le héros d'en face** *(tranché le 2026-10-17)*. La seconde cible se tire parmi **toutes** les pièces ennemies voisines, héros compris — donc **une partie peut se finir sur un tirage**, et c'est assumé : qui amène son héros à côté d'un Guerrier voit les deux pièces et prend le risque.

⚠️ **J'avais recommandé l'inverse**, en m'appuyant sur le mot « minion » employé dans la phrase d'origine. L'utilisateur a tranché dans l'autre sens.

**Ce que ça change au test du balayage** : un Guerrier voisin du héros adverse **et** d'un minion le tue une fois sur deux. Le corps qui accompagne le héros ne le protège plus — il **donne** au balayage de quoi tirer.

> **Et c'est voulu, dans les mots de l'utilisateur** *(2026-10-17)* :
>
> > « c'est ce qui fait la force du guerrier, vu qu'il ne tire pas de loin et qu'il sera limité en sorts, il lui faut une compensation assez forte en corps à corps »
>
> Le Guerrier tient **8 cases**, les moins du jeu avec le Chasseur, et il doit venir se coller pour exister. Le balayage est ce qu'il gagne en échange d'avoir traversé tout le plateau.

## Les pièges de cette story

- **Le mat ne doit bouger que là où le trait l'exige.** Toutes les positions de mat du PRD §4 et des stories 2.x doivent donner **exactement** la même chose, **sauf** celles où un Mage se tient : voir l'encadré ci-dessus. C'est le premier test à lancer, et il se lance **avant** de toucher `escapesOf`.
- **Aucun `if (classe === …)` dans le moteur.** `no-class-names.test.ts` lit les sources et le refuse. Trois traits veulent trois crochets.
- **Trois façons différentes de toucher le déplacement dans un seul fichier** : un qui s'y greffe *(Guerrier)*, un qui le remplace *(Mage)*, un qui l'ajoute *(Chasseur)*. `movement.ts` ne doit pas devenir une liste de cas.
- **Le Voleur échange déjà sa case** *(`swapsWithFriend`)* et **l'Escorte s'écarte** *(3.4)* : `escapesOf` porte déjà deux exceptions. Une troisième ne doit pas en faire un empilement — c'est le moment de regarder si les trois se disent d'une seule façon.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| **le mat ne change que là où le Mage se tient** | les deux positions nommées dans l'encadré ACTÉ plus haut changent, **et elles seules** ; chacune porte le couple qui le prouve dans les deux sens. Toutes les autres donnent **exactement** le même résultat |
| un héros qui marche d'une case | ses cases de fuite sont ses **huit voisines**, comme avant — pour les cinq classes qui ne sautent pas |
| **un Mage entouré de huit corps amis** | **16 cases de fuite** là où tout autre héros en a zéro |
| **un Mage en échec s'échappe à deux cases** | et le moteur **ne le déclare pas mat** |
| un Mage acculé dans un coin | **8 cases de fuite**, et il reste matable |
| un Mage saute par-dessus un bois, un sol muré, un ravin | et il ne peut pas **s'arrêter** sur un sol muré |
| un Chasseur marche deux fois | gratuitement, et **seulement** s'il s'éloigne de chaque ennemi |
| un Chasseur essaie de s'approcher au second pas | **refusé** |
| un Chasseur essaie un troisième pas | **refusé** |
| un Guerrier charge **et** frappe | une seule activation, et il ne meurt pas à la fin de son tour |
| un Guerrier charge sans frapper | permis, et il meurt — la charge reste un risque |
| **aucun `if` sur une classe** | `no-class-names.test.ts`, inchangé et toujours vert |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les trois traits sont codés comme des **crochets**, `Docs/classes/` les décrit, **les deux seules positions de mat qui changent sont celles du Mage, et chacune porte le couple qui le prouve dans les deux sens** *(voir plus haut)*, un Mage encerclé par ses propres hommes s'en va, et un Guerrier qui charge peut enfin frapper au lieu de mourir.

Et les décisions d'interface de cette story sont dans **[`Docs/interface.md`](../../Docs/interface.md)**, ouvert le 2026-10-17 : la règle du clic unique, le trait passif, et le tirage du balayage.

## Ce qui n'est pas dedans

- **Le poison du Voleur, l'aura du Prêtre, la forêt du Druide** — story [3.18](./STORY-3.18-le-poison-l-aura-et-la-foret.md), coupée d'ici le 2026-10-17.
- **Le Double du Mage** *(`Docs/classes/mage.md`)* — il demande qu'une pièce **mente sur ce qu'elle est**, donc une position vue d'un camp : story [3.14](./STORY-3.14-les-objets-caches.md), où rien n'est tranché.
- **Le Clignotement**, que le trait du Mage condamne. Il reste en données tant que le trait n'est pas codé ; le Double le remplacera.
- **Les kits du Guerrier et du Voleur** — hors MVP.

## Ce dont elle dépend

**De la 3.13**, close le 2026-10-17 : c'est elle qui donne à chaque héros la portée de son pouvoir, donc ce qu'il tient. Tant qu'un héros ne tenait rien, la charge du Guerrier n'avait aucun usage et la téléportation du Mage ne changeait presque rien au mat.
