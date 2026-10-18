# STORY 3.18 · Le poison, l'aura et la forêt

## Statut : ⏳ **À VALIDER**

*Coupée de la story [3.17](./STORY-3.17-le-pas-des-heros.md) le 2026-10-17, sur décision de l'utilisateur : les six traits de classe faisaient une story trop grosse. **Réécrite le même jour**, quand les traits du Prêtre et du Druide ont changé — la conversion devient une carte, la pousse est remplacée par la forêt. Rien n'est codé.*

## En une phrase

Les trois derniers traits de classe — et chacun demande au moteur quelque chose qu'il ne sait pas faire : **tuer à une date**, **donner de l'armure et de l'attaque autour de soi**, et **sortir d'un terrain sans rien payer**.

## Les trois traits

| Classe | Son trait | Ce que le moteur en dit |
|---|---|---|
| **Voleur** | il **empoisonne** une créature : elle meurt **à son prochain tour**, et **l'armure n'y peut rien** | il sait faire durer et dater *(`hold`)*. **Il ne sait pas tuer à la date** |
| **Prêtre** | **une aura** : ses minions voisins gagnent **+1 armure** et **+1 attaque** | il sait lire une aura *(`Unit.gives`)*. **Il ne sait pas** en donner de l'armure, ni faire retirer deux jetons d'un coup |
| **Druide** | il **traverse les forêts sans rien payer** — zéro activation | il sait **nommer** un terrain *(story 3.16)*. **Il ne sait pas** le rendre gratuit pour quelqu'un |

⚠️ **Le poison du Voleur est son POUVOIR, pas son trait** — son trait est l'échange de case, qui est codé depuis la 2.5. Mais il est ici parce qu'il demande la même mécanique neuve, et parce que **tant qu'elle n'existe pas, un héros Voleur ne tient aucune case et ne frappe rien** *(story 3.13)*. C'est le seul des six héros à être encore muet.

## 1. Un changement qui TUE à sa date — le poison

Il empoisonne **une** créature ; elle meurt **à son prochain tour** ; et le poison **perce l'armure** — les jetons ne la sauvent pas.

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| un changement qui dure et porte une date | **il sait** — `hold { change, on, turns }`, et `Modifier.until` |
| ce changement **tue** la pièce à sa date | **il ne sait pas.** Un modificateur qui s'en va ne fait rien |
| la mort ignore l'armure | **il sait** — seul un **coup** lit les jetons ; `kill` ne les lit pas |

**Donc il manque une chose et une seule** : au balayage *(`modifiersLetGo`, dans `end-of-turn.ts`)*, un changement qui expire peut **tuer** ce qu'il portait.

Un septième mot dans `CHANGES`, qui s'appellerait quelque chose comme *« meurt à cette date »*.

> ### ✅ Le mat se lit AVANT le balayage — confirmé le 2026-10-17
>
> Une créature empoisonnée meurt **après** que le mat a été prononcé. Donc **elle ne peut pas ouvrir une case de fuite** à un héros déjà déclaré mat, ni en fermer une.
>
> C'est ce que le moteur fait déjà pour tous les modificateurs, et c'est écrit au glossaire : *« le balayage : ce qui a tenu assez longtemps s'en va — **après** la lecture du mat, jamais avant »*. **Rien à changer**, et un test l'écrira noir sur blanc pour que personne ne le déplace par mégarde.

**À décider :** le poison tue-t-il **un héros** ? Les cinq autres pouvoirs le peuvent, à leur manière, et la 3.13 a posé que *« chaque héros peut tuer l'autre en prenant le risque de jouer sa pièce »*. Si oui, c'est une **sixième** façon de finir une partie dans le temps — elle tomberait sous `heroDied`, à la date.

## 2. L'aura du Prêtre — **+1 armure et +1 attaque aux voisins**

*(Le trait du Prêtre a changé le 2026-10-17 : la **conversion** est partie, parce qu'elle ne pouvait pas se jouer à l'écran. Elle devient une carte — voir [`Docs/interface.md`](../Docs/interface.md).)*

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| une aura lue sur une pièce voisine, jamais écrite | **il sait** — `Unit.gives` le fait déjà pour la vitesse du Banneret, relu à chaque fois |
| **+1 armure** | les jetons existent, et `armorGiven` aussi. ⚠️ **Mais une aura n'est pas un jeton** : un jeton se perd quand un coup le prend, une aura revient dès qu'on se remet à côté. **À trancher** : est-ce un jeton de plus **tant qu'il est là**, ou un jeton **donné une fois** ? |
| **+1 attaque** | **rien.** Aujourd'hui un coup retire **un** jeton d'armure, toujours. Il faut que l'attaquant puisse en retirer deux |

**Donc deux choses manquent** : une aura qui donne de l'armure, et un coup qui retire plus d'un jeton.

⚠️ **« +1 attaque » ne veut rien dire tout seul dans ce jeu** — il n'y a ni dégâts ni points de vie. Il veut dire une chose et une seule : **son coup retire 2 jetons d'armure au lieu d'1**. Contre une pièce sans armure, il ne change rien : elle mourait déjà.

## 3. Le Druide traverse les forêts — **zéro activation**

*(Le trait du Druide a changé le 2026-10-17 : la **pousse** — poser une créature à côté d'un minion — est retirée et remplacée par celui-ci.)*

| Ce qu'il faut | Ce que le moteur en dit |
|---|---|
| savoir qu'une case est une **forêt** | **il sait depuis la story 3.16** — un terrain porte son nom, et le moteur le compare sans savoir ce qu'il veut dire |
| qu'un héros quitte cette case **sans rien payer** | **il ne sait pas.** `moveCost` est lu sur la case, pour tout le monde pareil |

**Donc une seule chose manque** : un crochet qui dise *« pour ce héros-là, ce terrain ne coûte rien à quitter »*.

⚠️ **Le nom du terrain vient des données, jamais du moteur** *(ADR-05)*. Le crochet dira donc *« ce héros sort gratuitement d'un terrain qui s'appelle … »*, et le mot `wood` vivra dans la table des classes, à côté des six portées.

## Les pièges de cette story

- **Aucun `if (classe === …)` dans le moteur.** `no-class-names.test.ts` lit les sources et le refuse.
- **Un mot de plus dans `CHANGES`** veut dire : le validateur de cartes, le rendu en texte, `Docs/moteur/reference.md` §6 et §8, et le glossaire — **dans le même commit**.
- **Une mort au balayage est une mort comme une autre** : elle doit déclencher les râles d'agonie *(`when: 'killed'`, story 3.10)*, et une vague de réactions part donc **après** la lecture du mat. À mesurer, et à écrire.
- **Une aura n'est pas un jeton, et c'est le piège du Prêtre.** `Unit.gives` est **relu à chaque fois et écrit sur personne** — le Banneret meurt, le bonus s'en va. L'armure, elle, est **écrite sur le plateau**, là même où un coup vient la reprendre *(story 3.11)*. Faire donner de l'armure par une aura mélange les deux : **à trancher avant de coder**.
- **Le nom d'un terrain vient des données** *(ADR-05)* : le mot `wood` du Druide vit dans la table des classes, jamais dans une règle du moteur.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| une créature empoisonnée | elle meurt **au tour suivant** |
| une créature empoisonnée **avec deux jetons d'armure** | elle meurt quand même : le poison ne lit pas l'armure |
| **la mort au balayage arrive après le mat** | un héros déclaré mat le reste, même si le corps qui l'enfermait meurt dans le même balayage |
| une mort au balayage **réveille un râle d'agonie** | une souche à côté fait pousser sa mousse |
| un minion à côté du Prêtre | il porte **un jeton d'armure de plus**, et son coup retire **deux** jetons |
| le même minion s'éloigne du Prêtre | il les perd — une aura est relue, jamais écrite |
| **le Prêtre meurt** | ses minions perdent la bénédiction **tout de suite**, sans que rien ne soit effacé |
| un minion béni frappe une pièce **à un seul jeton** | elle meurt : deux jetons retirés sur un, c'est une mort |
| un minion béni frappe une pièce **sans armure** | rien ne change — elle mourait déjà |
| le Druide sort d'une forêt | **zéro activation**, là où un autre héros y met plusieurs tours |
| le Druide sort d'un **marais** | il paie comme tout le monde : son trait ne vaut que pour la forêt |
| un **autre** héros sort d'une forêt | il paie — le trait est à lui seul |
| **aucun `if` sur une classe** | `no-class-names.test.ts`, inchangé et toujours vert |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les trois traits sont codés comme des **crochets**, `Docs/classes/` les décrit, **un héros Voleur tient enfin ses huit cases et frappe** — il est le dernier des six à être muet —, et aucune position de mat existante n'a changé de résultat.

**Et les six traits sont alors passifs pour de bon** : aucun ne demande un clic, ce qui est la règle posée le 2026-10-17 dans [`Docs/interface.md`](../Docs/interface.md).

## Ce dont elle dépend

**De la 3.17** pour l'ordre, pas pour le code : les deux stories ne touchent pas les mêmes fichiers. Elle peut se faire avant si on préfère ouvrir le Voleur plutôt que le mat.

**Et de la 3.16 pour la forêt** : un terrain porte son nom depuis le 2026-10-13, et sans ce nom le trait du Druide ne pourrait pas s'écrire.
