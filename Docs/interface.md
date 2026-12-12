# L'interface — ce que le joueur clique

> Ouvert le 2026-10-17, parce qu'une question d'écran a montré qu'une règle de jeu ne tenait pas : *« dans le cas du Prêtre, comment on sait en cliquant sur une unité si c'est le trait ou le pouvoir qu'on veut activer ? »*
>
> Ce document ne décrit pas des écrans. Il consigne les **décisions d'interface qui contraignent la conception du jeu** — celles qu'il faut connaître avant d'inventer une classe ou une carte.

> **La liste de tout ce que le joueur doit voir et pouvoir faire** est dans [`interface-attendus.md`](./interface-attendus.md).

---

## ⛔ La règle fondatrice : un clic, pas de mode

**ACTÉ le 2026-10-17.**

> **Le joueur clique une pièce à lui, puis une case. Ce qui se passe dépend de la case, jamais d'un mode qu'il aurait choisi avant.**

| Ce qu'il y a sur la case cliquée | Ce qui se passe |
|---|---|
| **rien** | la pièce s'y déplace |
| **une unité ennemie** | la pièce la frappe — et pour un **héros**, frapper **c'est** jouer son pouvoir |
| **une unité à soi** | rien, sauf pour le Voleur, qui échange sa place avec elle |

**Il n'y a pas de bouton « attaquer », pas de bouton « pouvoir », pas de mode à sélectionner.** C'est l'interface des échecs : on prend une pièce, on la pose, et le jeu sait ce que ça veut dire.

### Ce que cette règle interdit

**Aucun pouvoir de héros ne peut demander un clic qui ne soit pas « une case ».** Dès qu'une classe aurait deux choses à faire sur une même case, le joueur devrait choisir laquelle — donc un bouton, donc un mode, donc la règle tombe.

C'est une **contrainte de conception**, pas une préférence d'affichage : elle se vérifie en écrivant une classe, et elle refuse les mauvaises avant qu'elles coûtent du code.

> **L'exemple qui l'a fait naître.** Le Prêtre devait **endormir** *(son pouvoir)* et **convertir une créature endormie** *(son trait)*. Les deux se jouent en cliquant une unité ennemie. Rien à l'écran ne pouvait dire laquelle des deux le joueur voulait. **La conversion a donc été retirée des traits et devient une carte** — une carte se joue en la cliquant **dans sa main**, et il n'y a jamais d'ambiguïté.

---

## ⛔ Le trait est passif. Le pouvoir est ce qu'on joue.

**ACTÉ le 2026-10-17**, et ça remplace ce que `Docs/classes/README.md` disait depuis le 2026-10-15 — *« les six traits sont actifs »*, qui était faux et illisible.

| | **Le trait** | **Le pouvoir** |
|---|---|---|
| **Ce que c'est** | une règle du jeu **différente pour ce héros-là** | ce qu'il fait quand on le fait frapper |
| **Comment on l'active** | **jamais** — il n'y a rien à cliquer, rien à déclencher | en cliquant une case où se tient un ennemi |
| **Ce qu'il coûte** | rien, ou rien **de plus** qu'un pas qu'on payait déjà | **une activation**, comme le pas d'une unité |
| **Dans l'interface** | il se **voit** : des cases s'allument que les autres héros n'ont pas | c'est le geste de frapper |

**Un trait ne se joue pas, il change ce qui est permis.** Le Guerrier a le droit d'aller sur une case tenue : le joueur le voit parce que la case est allumée. Le Mage a le droit d'aller à deux cases : il voit plus de cases allumées. Le Druide traverse les forêts sans rien payer : il le voit parce que la forêt est allumée alors qu'elle ne le serait pas pour un autre.

> ⚠️ **Sauf un : l'aura du Prêtre ne s'allume sur aucune case.** Elle n'est pas sur lui, elle est **sur ses minions voisins**. Elle se montrera donc sur les pièces et non sur le plateau — *un liseré sur les minions bénis*, retenu comme piste le 2026-10-17. C'est le premier trait qui demande autre chose que des cases allumées, et il ne sera pas le dernier.

> ⚠️ **Un trait qui demanderait au joueur de décider n'est pas un trait.** C'est le test, et il est simple : *si le joueur doit choisir entre deux choses sur la même case, c'est raté.*

---

## Ce que le joueur voit avant de s'engager

**Quand il prend son héros, les cases s'allument** — et ce sont **exactement** les cases que son pouvoir atteint *(story 3.13)*.

C'est ce qui rend ce jeu lisible : **ces mêmes cases sont celles où le héros d'en face ne peut pas mettre les pieds.** Le joueur ne lit pas une portée dans un menu, il la voit sur le plateau, et elle lui dit deux choses à la fois — jusqu'où je frappe, et où l'autre ne passera pas.

### Le Guerrier ne fait pas exception : **un clic, et le moteur tire la seconde cible**

**ACTÉ le 2026-10-17.** Le Guerrier balaie **deux** créatures *(story 3.13)* — mais le joueur n'en clique **qu'une**. La seconde est **une autre pièce ennemie voisine, tirée au sort** s'il y en a plusieurs.

```
je clique le Guerrier    les cases qu'il atteint s'allument
je clique un ennemi      les deux tombent — le second est tiré au sort
```

**C'est la règle du clic unique qui l'impose**, et c'est pour ça que la décision est ici et pas dans une story : demander deux cases aurait voulu dire une case qui s'allume sans que le coup parte, donc un état intermédiaire, donc un mode.

> ### ✅ Et le tirage peut tuer le héros d'en face — ACTÉ le 2026-10-17
>
> **La seconde cible est tirée parmi toutes les pièces ennemies voisines, le héros compris.** Donc un Guerrier voisin du héros adverse **et** d'un minion le tue une fois sur deux, même si le joueur a cliqué le minion.
>
> **Ce que ça veut dire à la table** : on ne se tient pas à côté d'un Guerrier avec son héros, jamais, même protégé par un corps. Le corps ne protège plus — il **double** le danger, puisqu'il faut deux pièces voisines pour que le balayage ait de quoi tirer.
>
> ⚠️ **Et oui, une partie peut se finir sur un tirage.** C'est assumé : le joueur qui amène son héros à côté d'un Guerrier a pris le risque, et le risque est lisible — il voit les deux pièces.

> ✅ **Le moteur tire, depuis la story 3.17.** `also` — la liste de cases que l'écran remplissait *(story 3.13, commit `3e1253a`)* — a été retirée de l'action, et avec elle le refus `tooManyTargets`. Le tirage part de la graine de la partie, donc un rejeu tire la même case. Et il **n'offre jamais une pièce que le coup devrait refuser** : une pièce dans une forteresse n'entre pas dans le tirage, sinon un clic légal serait jeté.
>
> ⚠️ **Et depuis la story 4.9, le tirage est un cran plus restrictif que le coup.** Une pièce **exposée** dans une forteresse — qui a tiré ou lancé un sort de là — est une cible légale, et le tirage l'écarte quand même. **Ça ne se voit pas aujourd'hui** : le seul pouvoir qui balaie est celui du Guerrier, à `star 1`, donc toute pièce qu'il pourrait balayer est **voisine** — et un coup d'une case voisine n'entre jamais dans un abri, exposé ou non. Le premier pouvoir balayant à portée 2 devra regarder l'exposition, sans quoi il **écartera en silence une cible permise**. C'est écrit dans `match/activation.ts`, au-dessus du filtre.

---

## Les cartes ne posent pas le problème

**Une carte se joue en la cliquant dans sa main**, puis en cliquant les cases qu'elle demande, dans l'ordre. Il n'y a jamais d'ambiguïté : le joueur a dit quelle carte avant de montrer où.

C'est pour ça que tout ce qui ne tient pas dans « un clic sur une case » a sa place dans une **carte**, et pas dans un trait.

---

## Le journal des décisions

| Date | Ce qui a été décidé | Ce que ça a coûté |
|---|---|---|
| **2026-10-17** | **Un clic, pas de mode** : la case cliquée décide, jamais un bouton | la contrainte de conception qui ouvre ce document |
| **2026-10-17** | **Le trait est passif**, le pouvoir est ce qu'on joue | `Docs/classes/README.md` disait l'inverse depuis le 2026-10-15 |
| **2026-10-17** | **La conversion du Prêtre quitte les traits** et devient une carte | elle demandait un second clic sur la même case que son pouvoir |
| **2026-10-17** | **Le trait du Prêtre devient une aura de bénédiction** : ses minions voisins gagnent **+1 armure** et **+1 attaque** *(son coup retire 2 jetons d'armure au lieu d'1)* | — |
| **2026-10-17** | **Le trait du Druide devient : il traverse les forêts gratuitement** — 0 activation | il remplace « poser une créature à côté d'un minion », qui n'a jamais été codé |
| **2026-10-17** | **Le Guerrier ne clique qu'une cible** ; la seconde est tirée au sort parmi les ennemis voisins, **le héros compris** — une partie peut donc se finir sur un tirage | le moteur attend aujourd'hui que l'écran les donne toutes les deux |
| **2026-10-17** | **Une aura se montrera sur les pièces qui en bénéficient** — un liseré sur les minions bénis du Prêtre, probablement | rien : c'est de l'affichage, et il n'y a pas d'écran avant l'Epic 4 |
