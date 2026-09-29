# STORY 2.9 — Une action par tour, et la boue qui retient

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md) — une correction de règle, après sa clôture.*
*Écrite le 2026-09-26, sur décision de l'utilisateur le jour même.*

## Statut : ✅ **DONE** — le 2026-09-26, sa relecture étant close

## Ce qu'elle change, en une phrase

**Un joueur fait une seule chose par tour** — déplacer une unité, ou attaquer avec une unité — comme aux échecs ; et **le prix d'une case se paie en la quittant**, si bien qu'un marais retient celui qui y est entré.

## Les quatre décisions de l'utilisateur, du 2026-09-26

1. **Une activation par tour**, au lieu de deux.
2. **Les sorts ne coûtent pas d'activation** — seuls les cristaux les limitent. *(Déjà le cas depuis la 3.1 ; c'est ce qui rend l'activation unique jouable : le héros peut lancer un ou plusieurs sorts et garder son action.)*
3. **Le prix d'une case se paie en la quittant**, pas en y entrant. Le PRD dit aujourd'hui l'inverse ; c'est lui qui change.
4. **Une case trop chère se paie sur plusieurs tours** — l'unité ne bouge que lorsque le prix est payé en entier.
5. **Un héros qui ne peut pas sortir de sa case à son tour, et qui est en échec, est mat.** *(Décidé le 26 : « il ne peut pas sortir à son tour et il est encerclé, il est mat ».)* C'est nouveau : jusqu'ici le mat ne regardait que la géométrie.

## Un exemple, pour fixer les idées

Un marais en `e4` *(coût 2)*. Le héros a **1 point** de déplacement et **1 activation** par tour.

| | Ce que le joueur fait | Ce qui arrive |
|---|---|---|
| **Tour 5** | il déplace son héros de `e3` vers `e4` | `e3` est du sol nu, il coûte **1** à quitter : le héros **entre dans le marais** |
| **Tour 6** | il veut en sortir, vers `e5` | quitter `e4` coûte **2**, il n'a qu'**1** activation : elle est dépensée, **le héros ne bouge pas** |
| **Tour 7** | il redemande `e5` | la seconde activation tombe, **le héros sort** |

**Le héros a perdu un tour dans la boue**, et l'adversaire a joué deux tours pendant qu'il patinait. C'est exactement ce qu'on veut d'un marais.

## Ce qu'on construit

**Le réglage** : `activationsPerTurn` passe de 2 à 1 dans `packages/rules/default.json`. **Rien à coder** — le moteur lit déjà ce chiffre *(ADR-04)*.

**Le prix se paie en quittant.** Deux endroits, une ligne chacun : `reachableFrom` *(où une unité peut marcher)* et `move` *(ce qu'un pas coûte en activations)* lisent le coût de la case **de départ** au lieu de celle d'arrivée. La case d'arrivée devient gratuite ; celle qu'on quitte se paie.

**Le paiement étalé sur plusieurs tours.** Un nouveau champ sur le camp : **`paying`** — *« cette unité a déjà mis tant d'activations pour aller sur telle case »*.

- Le joueur demande un pas trop cher : le moteur prend **toutes les activations disponibles**, les met de côté, et **l'unité ne bouge pas**. Un événement le dit : `paidTowards { side, id, to, paid, needed }`.
- Il redemande **le même pas** plus tard : les activations s'ajoutent. Quand le total atteint le prix, **l'unité bouge** — `moved`, comme d'habitude.
- **Ce qui annule la mise de côté** : viser une autre case avec la même unité, ou la case visée qui se fait prendre. Les activations déjà dépensées sont **perdues** — on a patiné dans la boue. Un événement le dit : `paymentLost { side, id }`.

**Ce que ça change dans ce qui existe :** `EVENTS` gagne `paidTowards` et `paymentLost` ; `SideState` gagne `paying` ; `renderMatch` dit ce qui est en cours de paiement ; l'exemple de `Docs/commandes.md` qui déplace **puis** attaque devient impossible et se réécrit, son test avec.

**Ce qui ne change pas :** « une unité ne se déplace qu'une fois par tour » reste vrai — mais devient presque sans objet, puisqu'une seule action est possible. Elle garde son sens quand une carte offre une activation *(le Héraut)*.

## Ce que ça change au jeu — à savoir avant de dire oui

**Le mat va devenir bien plus lent.** L'attaquant referme une case par tour, le héros en ouvre une en fuyant. Avec deux activations, l'attaquant refermait deux cases quand le héros n'en ouvrait qu'une — c'est ce que le PRD §12 appelle « à quelle vitesse les cases se ferment », et cette analyse est à réécrire. **C'est un réglage** : si le mat ne tombe jamais, on remonte à 2.

**Le Héraut devient la carte la plus forte du jeu** : il offrait +50 % de ton tour, il le **double** maintenant. Son prix passe de 3 à **4 cristaux** *(décidé le 26)*, et il reste à surveiller.

**Le Fou du Roi devient plus fort aussi** : *« +1 cristal à chaque tour où le héros ne s'est pas déplacé »* — le héros bouge moins souvent, puisqu'il n'a qu'une action à donner.

## Le piège de cette story

**Le prix payé en quittant se lit à l'envers partout.** `reachableFrom` a un commentaire qui dit exactement le contraire — *« le prix d'une case est le prix d'y entrer, jamais de celle qu'on quitte, sinon se tenir dans un marais rendrait chaque départ cher »*. C'est précisément ce qu'on veut maintenant. Ce commentaire est à réécrire, sinon le prochain lecteur croira à un bug.

**La case de départ n'est plus gratuite, mais elle n'est toujours pas une destination.** Une unité ne « va » jamais sur la case où elle est déjà.

**Ce que voit `reachableFrom` avec une vitesse de 2.** Un chemin de deux cases paie la première case, puis la deuxième : `a → b → c` coûte le prix de `a` plus celui de `b`. La dernière est gratuite.

**Le mat regarde maintenant le prix de la case, et c'est le point délicat.** Un héros embourbé qui ne peut pas quitter sa case en un tour **est mat s'il est en échec** *(décision 5)*. Deux choses à ne pas mélanger :

- **`escapesOf` reste de la pure géométrie**, dans `board/` : les voisines libres que l'ennemi ne contrôle pas. Elle ne connaît ni les activations ni les prix, et elle ne doit pas les connaître — tout l'Epic 1 en dépend.
- **C'est `end-of-turn.ts` qui ajoute la question du prix**, parce que lui seul a la partie sous la main : *« le héros peut-il payer la sortie de sa case avec les activations d'un tour ? »* Si non, il n'a aucune case où aller, quoi que dise la géométrie.

**Le prix se paie en quittant, donc la question ne dépend pas de la destination — sauf pour ce qui est mis de côté.** *(Corrigé à la relecture : la story affirmait « un seul calcul, pas huit », et c'était faux. Une mise est faite **pour une case précise** ; si l'ennemi la ferme ensuite, elle n'achète plus rien. `canLeave` parcourt donc les cases de fuite et demande, pour chacune, ce qui a vraiment été mis de côté vers elle. Sans ça, un mat était manqué et le héros mourait de la sanction au tour suivant.)*

**Et ce qu'il a déjà mis de côté compte** : un héros qui a déjà payé 1 activation sur les 2 pour sortir sortira au tour suivant — il n'est donc pas mat.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **une seule action par tour** | avec `activationsPerTurn: 1`, le second déplacement du tour est refusé — `notEnoughActivations` |
| **les sorts ne coûtent rien** | on joue trois cartes et on garde son activation |
| **le prix se paie en quittant** | `reachableFrom` : depuis un marais, une unité à 2 points n'atteint qu'une case ; depuis du sol nu vers un marais, elle en atteint huit |
| **entrer dans un marais est normal** | le héros entre pour une activation |
| **en sortir coûte deux tours** | l'exemple ci-dessus, tour par tour : `paidTowards` puis `moved` |
| **changer de cible perd la mise** | il paie 1 vers `e5`, puis vise `d4` : `paymentLost`, et la mise repart de zéro |
| **la case visée se fait prendre** | il paie 1 vers `e5`, l'ennemi s'y met : `paymentLost` |
| **le héros embourbé est mat** | dans un marais *(sortir coûte 2)*, en échec, une seule activation par tour : **mat**, même si trois cases libres l'entourent |
| **et il ne l'est pas s'il a déjà payé** | le même héros qui a mis 1 activation de côté sortira au tour suivant : **pas mat** |
| **ni s'il n'est pas en échec** | embourbé sans être menacé : ce n'est pas un mat, c'est juste un tour perdu |
| **l'affichage** | `renderMatch` dit ce qui est en cours de paiement ; l'exemple de `Docs/commandes.md` réécrit |
| **les listes retenues** | `EVENTS` en clair, avec les deux nouveaux |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Lire le prix de la case d'arrivée fait tomber la suite.**
- **Faire bouger l'unité avant que le prix soit payé fait tomber la suite.**
- **Garder la mise de côté quand la cible change fait tomber la suite.**
- **Oublier le prix de la sortie dans la lecture du mat fait tomber la suite.**
- `packages/rules/default.json` dit **1**, et aucun `2` ne traîne dans le PRD à propos des activations.
- Le PRD §8.2 est réécrit, §12 aussi *(à quelle vitesse les cases se ferment)*, et `Docs/cartes-communes.md` met le Héraut à 4.

## Ce qui n'est pas dedans

- **Le Chambellan** — sa nouvelle forme *(refuser la carte piochée, gratuitement, elle repart sous le paquet)* est une **règle de carte**, pas une règle de tour : elle part avec la story « utiliser le pouvoir d'une pièce ». Son texte est corrigé dans `Docs/cartes-communes.md` en même temps, parce que le mot « enterrer » était mauvais.
- **La Reine** — son pouvoir est invalidé et en attente ; on décidera après avoir joué avec une seule activation.
- **Remonter à 2 activations** si le mat ne tombe jamais — c'est un chiffre du fichier de réglages, pas une story.

## Ce qui est tranché

**Le 2026-09-26, par l'utilisateur** : une activation par tour · le prix d'une case se paie en la quittant · le paiement s'étale sur plusieurs tours · **un héros qui ne peut pas quitter sa case à son tour et qui est en échec est mat** · le Héraut passe à 4 cristaux · la Reine attend.

Et sur la lenteur du mat : *« il devient aussi lent qu'aux échecs »* — c'est accepté, ce n'est pas un défaut.
