# STORY 3.14 · Les objets cachés

## Statut : ✅ **DONE** — le 2026-10-21, sa relecture close en deux passes

*Écrite le 2026-10-09, à la demande de l'utilisateur, pendant la discussion de la story 3.10. **Une deuxième carte en dépend depuis le 2026-10-15** : le Double du Mage, qui ne marche que si l'adversaire ne peut pas distinguer les deux pièces. Rien n'est codé.*

⚠️ **Le titre est trop étroit.** Cette story ne porte pas « les objets cachés » : elle porte **une position vue d'un camp**. Les objets cachés n'en sont qu'un usage, et le Double en est un second — cacher une **identité** plutôt qu'une **existence**. Le titre sera corrigé quand la question d'ouverture aura été tranchée.

## En une phrase

Une carte peut poser quelque chose que **l'adversaire ne voit pas** — un piège —, ce qui veut dire qu'une position cesse d'être la même pour les deux camps.

## D'où vient cette story

**Un piège qu'on voit n'est pas un piège** : l'adversaire fait le tour. C'est tout l'objet de cette story.

> ⛔ **Elle a été ouverte le 2026-10-09 sur des phrases que j'ai attribuées à l'utilisateur et qu'il n'a pas reconnues** quand on lui a montrées, le 2026-10-10. Je les ai retirées. **Ce qui reste est donc une proposition entière, et rien n'y est tranché** — pas même qu'on veuille des objets cachés. La question se pose parce que le Piège du Chasseur existe et se voit ; la réponse appartient à l'utilisateur.

## Ce que le jeu fait aujourd'hui

- **Un objet de case est visible des deux camps**, et il se lit dans la notation comme le reste : `b3:killer@lower`. Le Piège du Chasseur est donc annoncé.
- **C'est la décision du 2026-09-26, et elle tient** : un objet posé est annoncé.

> ### ⛔ Cette story demande une EXCEPTION, pas un prolongement
>
> **« Il n'y a pas de brouillard de guerre » est ACTÉ** *(PRD §3.1, le 2026-10-11)*, et il dit : *« tout ce qui est sur le plateau est vu des deux camps, tout le temps »* — les unités, le terrain, **les objets de case**. Et : *« l'information cachée est la main et la pioche »*.
>
> Donc un objet caché **contredit une règle actée**. Ce n'est pas une nuance qu'on ajoute : c'est une exception à écrire, en toutes lettres, dans la section du PRD qui pose la règle. Et la règle donne elle-même la raison de s'en méfier : *« un mat n'est juste que si on pouvait le voir venir, et on ne peut pas le voir venir sur un plateau qu'on ne voit pas »*.
>
> **Première question de cette story, avant toutes les autres : veut-on cette exception ?** Si la réponse est non, la story se ferme et le Piège du Chasseur reste annoncé. *(Signalé par la relecture du 2026-10-11, qui a eu raison de refuser que je le suppose : j'avais écrit que la règle « n'interdisait pas » de cacher, ce qui était une façon de ne pas voir la contradiction.)*

## Une phrase qui ne décide rien, et pourquoi il faut le dire

J'avais présenté *« un mat n'est juste que si on pouvait le voir venir »* comme **un invariant à ne pas casser**, et j'en avais déduit qu'un objet caché ne devait pas pouvoir contrôler de case. **Personne ne l'a jamais validée.**

Mesuré : la phrase vient du commit `278135f` du **2026-09-09**, le premier commit du dossier de conception ; elle vit au **§9.2** comme un corollaire sur les **sorts** ; elle ne figure **pas** dans la liste des invariants du §10, qui en compte cinq.

**Le vrai invariant proche est le n° 3** : *« aucune carte ne crée une menace mortelle dans le tour où elle est jouée »*. Un piège caché ne l'enfreindrait pas : il aurait été posé des tours plus tôt, donc la menace existait bien sur le plateau. Ce qui changerait, c'est qu'on ne la voyait pas.

**Donc rien dans le PRD n'interdit l'effet de surprise — et rien ne le demande non plus.** ⏳ **C'est la question à trancher**, et la plus importante de cette story : la voir ouverte vaut mieux que la voir refermée par une phrase que personne n'a écrite.

## ⚠️ Une deuxième carte dépend de cette story depuis le 2026-10-15, et elle pèse plus que la première

**Le Double du Mage** *(`Docs/classes/mage.md`)* — la carte qui remplace le Clignotement. Le héros se dédouble ; la seconde pièce lui est identique et reste jusqu'à la fin de la partie ; **l'adversaire ne sait pas laquelle est le vrai héros**, et il ne le saura qu'en en frappant une.

**Ce n'est pas le même genre de dissimulation que le piège**, et les deux méritent d'être nommés :

| | Ce qui est caché | Exemple |
|---|---|---|
| **cacher une existence** | il y a quelque chose sur cette case, **et tu ne le vois pas du tout** | le **Piège** du Chasseur |
| **cacher une identité** | **tu vois les deux pièces**, elles sont là, posées — mais tu ne sais pas **laquelle est le héros** | le **Double** du Mage |

```
l'adversaire VOIT      deux pièces identiques, en c4 et en f6
il ne sait PAS         laquelle des deux est le vrai héros
```

⚠️ **Mais le coût est le même, et c'est la section 1 ci-dessous** : le moteur doit savoir répondre *« voilà ce que ce camp voit »*. Une fois qu'il le sait, les deux cartes s'écrivent. Tant qu'il ne le sait pas, aucune des deux.

**Et ça change la question posée en tête de cette story.** Elle disait : *« si la réponse est non, la story se ferme et le Piège du Chasseur reste annoncé »*. Autrement dit : **une seule carte avait besoin de la réponse, et elle marche très bien visible** — le Piège est déjà dans le jeu comme ça. Répondre « non » ne coûtait rien.

**Le Double, lui, ne marche que si l'adversaire ne peut pas distinguer les deux pièces.** S'il sait laquelle est le vrai héros, il ignore l'autre et mate le vrai : la carte ne sert plus à rien, et c'est une créature de plus. **Répondre « non » supprime donc une carte entière**, au lieu de n'en changer aucune.

Donc la question *« veut-on de l'information cachée ? »* ne se pose plus sur un piège, mais sur **une famille de cartes** : tout ce qui joue sur ce que l'adversaire ignore.

## ✅ Les cinq décisions de l'utilisateur — le 2026-10-21

**Les intitulés sont les réponses qu'il a choisies**, mot pour mot, dans les questions qui lui étaient posées.

### 1. « Oui — une position se lit depuis un camp »

**L'exception au PRD §3.1 est accordée.** Le moteur doit savoir répondre *« voilà ce que ce camp voit »*, et la forme canonique d'une position devient unique **pour un camp donné**.

Ce qui l'a emporté, mesuré avant de demander : répondre non n'aurait rien coûté au **Piège** du Chasseur, qui marche déjà visible — mais aurait **supprimé le Double du Mage**, qui ne fait rien d'autre que cacher une identité, et qui a remplacé le Clignotement dans son kit.

### 2. « Non — il ne tient aucune case »

Un objet caché ne participe pas à l'encerclement. On perd une **pièce** sur une surprise, jamais **la partie** : le mat reste lisible, et `Docs/PRD.md` §9.2 — *« un mat n'est juste que si on pouvait le voir venir »* — tient.

> ⚠️ **Et cette décision ne coûte pas une ligne de code, parce qu'un objet de case n'a jamais contrôlé quoi que ce soit.** Mesuré : `board/control.ts`, `board/check.ts` et `match/in-force.ts` ne lisent **jamais** `itemAt` ni `items()`. Les quatre seuls lecteurs sont le plateau lui-même, la notation, les déclencheurs et les choix d'une carte.
>
> Ce que la décision apporte n'est donc pas du code : c'est **d'empêcher que quelqu'un le change plus tard** sans voir ce qu'il touche. Elle s'écrit dans le PRD, et c'est tout.

### 3. « Rien du tout »

La case est **vide** pour l'adversaire, exactement comme une case vide. Il ne peut rien en déduire. C'est la dissimulation complète — et le seul cas où le Double du Mage fonctionnerait.

### 4. « Seulement le fait qu'il serve »

Il reste caché jusqu'à ce qu'il se déclenche. **Aucune carte de révélation** dans cette story.

### 5. « Tout — comme aujourd'hui »

Quand l'objet part, l'adversaire apprend qu'il y en avait un **et lequel** : le moteur dit déjà `sprung` sur la case, puis `killed` avec `by: 'killer'`. Rien à changer.

## ⚠️ Les deux dettes que cette story laisse

### 1. Les événements ne sont pas filtrés par camp

**Ce qui est caché l'est sur le plateau, pas dans les événements.** L'événement `laid` porte **la case**, et la case *est* le secret : un camp à qui l'on passerait le flux brut des événements apprendrait où l'objet se trouve.

Mesuré : `seenBy` n'existe que dans `board/notation.ts` et dans la table de jeu. **Rien ne filtre les événements**, nulle part.

**Ce n'est pas un oubli, c'est une frontière.** Les événements sont la réponse du moteur **à celui qui vient de jouer** ; décider quel camp reçoit lesquels est la question de l'écran et du serveur — **Epic 4**. Ce qu'on montre d'un plateau, cette story le livre ; à qui l'on envoie quoi, non.

*(Relevé par la relecture : mon test s'appelait « l'événement ne dit aucun secret », et il prouvait seulement que l'événement ne porte pas le mot `hidden`. Le titre est corrigé, et un second test épingle que la case y est — pour que ça rougisse le jour où quelqu'un filtre.)*

### 2. Ce que les décisions laissent ouvert, et qu'aucune carte n'atteint

**Poser un objet sur une case où l'adversaire en cache déjà un.** Une carte qui pose un objet exige `hidesNothing`, et cette condition lit le **vrai** plateau. Donc, si l'écran refusait la case, le joueur apprendrait qu'il y a quelque chose — **une fuite d'information par le refus**.

**Aucune carte livrée ne peut l'atteindre** : la seule qui pose un objet est le *Piège* du Chasseur, et elle exige `homeZone` — son propre camp. Un piège bas va en rangées 1-2, un piège haut en 7-8 : ils ne peuvent pas se rencontrer.

C'est donc **déclaré, pas résolu**. Le jour où une carte pose un objet ailleurs que chez soi, il faudra trancher : accepter la fuite, ou tenir **un objet par camp et par case**.

## Ce qu'on construit

### 1. Le vrai coût : une position a un point de vue

**C'est le morceau lourd, et il n'est pas dans le moteur du jeu : il est dans la façon de l'écrire.**

Aujourd'hui une position est **une** chaîne de caractères, la même pour tout le monde :

```
b3:killer@lower e1:thief@lower/hero:thief e8:mage@upper/hero:mage
```

`renderPosition(board)` la fabrique, `parsePosition` la relit, et tout le dépôt s'appuie dessus : la commande `npm run match`, le rejeu, le journal d'une partie, les seize affichages de `show-board`, et demain l'écran et le serveur.

**Un objet caché veut dire qu'il y a deux positions** : celle du camp qui l'a posé, et celle de l'autre. Donc :

- `renderPosition` prend **un point de vue** — ou une seconde fonction existe à côté ;
- la **forme canonique** d'une position n'est plus unique : elle l'est *pour un camp donné* ;
- le **journal** d'une partie garde la vérité complète *(sinon on ne peut pas rejouer)*, mais ce qu'on **montre** dépend du camp ;
- et il faudra décider ce que `npm run match -- show board` affiche : les deux vérités, ou celle d'un camp qu'on nomme.

⚠️ **C'est là que la story coûte.** Le reste — un objet qui porte « caché », un effet qui le pose — est petit.

### 2. Ce qu'un objet caché fait — ✅ **tranché**

Il fait ce qu'un objet de case fait, et **il ne tient aucune case** *(décision 2)*. Comme tous les objets : rien à coder, tout à écrire dans le PRD pour que ça ne change pas par accident.

### 3. Ce que l'adversaire voit — ✅ **tranché**

**Rien du tout** avant *(décision 3)*, **rien ne le révèle que son propre déclenchement** *(décision 4)*, et **tout** après *(décision 5)*.

### 4. Ce que la table de jeu montre — ✅ décidé en l'écrivant

`show board` garde **la vérité entière** : la table de jeu est une personne qui joue les deux camps, et lui cacher la moitié du plateau la rendrait inutilisable. `show board <camp>` est **neuf** et montre ce que ce camp voit — c'est comme ça qu'on vérifie à la main qu'un objet caché l'est.

⚠️ **Ça change un comportement que trois tests épinglaient** : `show board lower` était un **refus** depuis la 3.8.2 *(« show board takes nothing after it »)*. Il a désormais un sens. Le refus se déplace d'un cran : `show board lower extra`.

## Les pièges de cette story

- ⚠️ **La première chose à faire n'est pas du code, c'est l'exception au PRD.** Tant qu'elle n'est pas écrite, le dépôt dit deux choses contraires : « tout est vu » et « ceci ne l'est pas ».

- **Le journal doit rester la vérité entière.** Si on y cache ce qu'un camp ne voit pas, la partie ne se rejoue plus — et tout ce que la story 3.8.2 a construit tombe. Ce qui se cache est **l'affichage**, jamais l'enregistrement.
- **Deux points de vue veulent deux jeux de tests.** Un test qui ne regarde qu'un camp passera pendant que l'autre voit tout.
- **La forme canonique est un invariant du moteur** *(story 1.x)* : une position s'écrit d'une seule façon. Elle devient « d'une seule façon **pour un camp** », et tous les tests d'aller-retour doivent le dire.
- **Le validateur de cartes devra refuser l'incohérent** : un objet caché qui serait écrit visible, ou l'inverse.
- **Et l'écran de l'Epic 4 hérite du problème** : il devra savoir pour qui il dessine. À noter dans l'épique 4, pas à résoudre ici.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| le camp qui a posé le voit | sa position le porte |
| l'autre camp ne le voit pas | sa position ne le porte **pas** |
| le journal le porte toujours | la partie se rejoue à l'identique, caché ou pas |
| l'aller-retour, pour chaque camp | écrire puis relire la position d'un camp redonne la même |
| un objet caché se déclenche | et l'adversaire apprend ce qui a été décidé au point 3, pas plus |
| un objet **visible** ne change pas | le Piège du Chasseur d'aujourd'hui se lit comme avant |
| `show board` | affiche ce qui a été décidé, et le dit |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**L'exception au §3.1 du PRD est écrite et actée** — sans elle rien ne commence —, les décisions des points 2 et 3 sont arbitrées et écrites dans `Docs/PRD.md`, une carte d'essai pose un objet caché, les deux camps en ont une vue différente, **une partie avec un objet caché se rejoue à l'identique**, et les quatre commandes passent.

## Ce qui n'est pas dedans

- **Les cartes** qui posent des objets cachés. Cette story livre la mécanique.
- **L'écran.** Il devra choisir pour qui il dessine — c'est l'Epic 4.
- **Cacher autre chose qu'un objet** : une unité invisible, un terrain caché. Rien ne le demande, et chacun aurait ses propres questions.

## Où cette story se place, et pourquoi

**Dans l'Epic 3**, après la 3.13, parce que c'est une mécanique de **carte** — un objet qu'une carte pose — et que le gros du travail est dans le moteur et sa notation.

⚠️ **Mais elle a une queue dans l'Epic 4** : l'écran devra dessiner depuis un point de vue. Et elle **dépend de la 3.10**, qui livre le déclencheur : un piège caché est d'abord un piège, et le Piège du Chasseur passe au mécanisme général à la 3.10.

**Donc l'ordre est : 3.10, puis celle-ci.** Pas avant.
