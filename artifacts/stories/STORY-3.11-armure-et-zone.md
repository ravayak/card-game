# STORY 3.11 · Donner de l'armure, et l'effet de zone

## Statut : ✅ **DONE** — le 2026-10-12

*Écrite le 2026-10-11, les trois décisions prises le même jour, **validée le 2026-10-11**. Livrée le 2026-10-11, relue le même jour, **les treize défauts de la relecture traités le 2026-10-12** — [REVIEW-STORY-3.11](./REVIEW-STORY-3.11.md) est close, [HANDOVER-STORY-3.11](./HANDOVER-STORY-3.11.md) porte les mesures finales.*

✅ **Les deux prix sont confirmés** : l'utilisateur a validé *Futaie* à 4 et *Bois dur* à 1 **à l'essai**, le 2026-10-12 — *« pour l'instant on reste à 4, on verra bien »*. On les regarde en jouant.

## En une phrase

Une carte peut **donner un jeton d'armure**, et un effet peut s'appliquer **à plus d'une case à la fois**.

## Pourquoi les deux ensemble

Une seule carte les demande toutes les deux, et c'est elle qui a ouvert la story : l'**Écorce** du Druide blanc — *« chacune de tes unités sur une case que tu choisis et sur ses voisines gagne un jeton d'armure — le héros compris »* *(`Docs/classes.md:330`)*. Un jeton, et neuf cases.

Et la zone seule sert déjà à une deuxième carte du même kit : la **Futaie** — *« toutes les cases vides voisines d'un de tes minions deviennent des bois »* *(ligne 332)*.

## Ce que le moteur sait déjà, et ce qui manque

### L'armure : le moteur sait déjà tout en faire — sauf en donner

| Ce qui existe | Où |
|---|---|
| une unité **porte** de l'armure | `Unit.armor`, et `/armor-1` dans la notation |
| un coup **retire un jeton**, et le dit | `activation.ts` — l'unité est réécrite sur le plateau avec un jeton de moins, et `armorLost` porte ce qui reste |
| l'armure **n'est pas plafonnée** | PRD §6.2 — c'est le prix de la carte qui la borne |

**Ce qui manque : une carte qui en donne.** Aucun des douze effets ne le fait.

⚠️ **Et il ne manque que ça** — pas de modificateur à inventer. Un jeton donné s'**écrit sur le plateau**, comme le coup qui le retire : le moteur fait déjà ça dans l'autre sens. Un jeton dure donc jusqu'à ce qu'un coup le prenne, ce qui est ce que dit le **§6.2** du PRD — *« on retire un jeton, on n'additionne jamais rien »*, et *« encaisser ne rend rien »*. ⚠️ **Le §5 du même document se lisait autrement** : il parlait de *« points d'armure temporaires »*, ce qui laisse croire à une date de fin. Relevé par la relecture ; la ligne du §5 a été alignée sur le §6.2 le 2026-10-12.

### La zone : rien du tout

Aujourd'hui **un effet nomme un choix, et un choix est une case**. `{ does: 'ground', where: 0 }` pose du terrain sur **la** case que le joueur a cliquée. Pour en poser sur neuf, il faudrait neuf choix — donc neuf clics, pour une carte qui dit *« toutes les cases voisines »*.

**Donc il faut dire, sur la carte, qu'un effet porte plus loin que sa case.**

## Ce qu'on construit

### 1. Donner de l'armure

```json
{ "does": "armor", "to": 0, "count": 1 }
```

- `to` est le numéro d'un choix, comme partout ;
- `count` est **imprimé sur la carte** — un pour l'*Écorce*, et rien n'interdit à une carte d'en donner deux ;
- le choix doit viser une **unité** *(`what: "unit"`)*, et le validateur l'exige — donner de l'armure à une case vide ne veut rien dire.

**L'Onction du Prêtre s'écrit alors en une ligne**, sans zone : `{ what: "unit", whose: "friend", range: … }` puis `{ does: "armor", to: 0, count: 1 }`. Elle n'attendait que ça.

### 2. La zone

**L'effet porte la zone, pas le choix.** Un choix reste une case cliquée ; l'effet dit à quelle distance autour d'elle il s'applique.

```json
{ "does": "armor", "to": 0, "count": 1, "zone": { "what": "unit", "whose": "friend", "shape": "star", "range": 1 } }
```

**Pourquoi sur l'effet et pas sur le choix** : le joueur clique **une** case, et c'est ce que l'écran doit allumer. Mettre la zone sur le choix voudrait dire qu'un choix rend plusieurs cases, et toute la mécanique des choix — `choices: readonly Square[]`, un effet qui nomme un choix par son numéro — repose sur « un choix, une case ». La zone est ce que l'**effet** fait de la case, pas ce que le joueur désigne.

**`zone` est une forme et une portée** *(tranché le 2026-10-11)*, et le nombre de cases en est la conséquence. Les six formes du moteur existent déjà, et `coveredFrom` sait ce qu'elles couvrent : rien à inventer.

⛔ **Une forme est un faisceau de rayons, pas un bloc plein** — et la première version de cette story se trompait dessus. Une étoile de portée 2 n'est **pas** un carré de cinq sur cinq : c'est huit rayons de deux cases, donc **17** et non 25. **Mesuré** le 2026-10-12, après qu'une relecture l'a relevé.

| Ce qu'une carte veut dire | Cases, au plus | Comment ça s'écrit |
|---|---|---|
| la case seule | 1 | pas de `zone` du tout |
| la case et ses 4 voisines droites | **5** | `{ "shape": "cross", "range": 1 }` |
| la case et ses 8 voisines *(l'Écorce)* | **9** | `{ "shape": "star", "range": 1 }` |
| huit rayons de deux cases | **17** | `{ "shape": "star", "range": 2 }` |
| huit rayons de quatre cases | **28** | `{ "shape": "star", "range": 4 }` |

⚠️ **Et « ses 4 voisines » tout court n'existe pas** : la case du choix est **toujours** dans la zone, donc une croix de portée 1 en couvre **cinq**. Pour n'en toucher que quatre, il faut une condition qui écarte la case du centre — et aucune carte ne le demande.

⚠️ **Un simple nombre a été essayé et abandonné** *(le 2026-10-11)* : `zone: 1` nommait neuf cases, ce qui ne se lit pas. Et il fermait la porte aux ensembles de 3, 4 ou 16 cases, qui sont des formes.

**La case choisie est toujours dans la zone**, et **les conditions du choix font le tri** : l'Écorce veut un ami, la *Futaie* veut une case vide — donc la case du minion qu'elle vise tombe d'elle-même. Rien n'a besoin de dire « sauf le centre ».

**La case choisie est dans la zone**, toujours. Les conditions de l'effet font le tri : la *Futaie* ne pose un bois que sur une case **vide**, donc la case de son minion tombe d'elle-même.

### 3. À qui la zone s'applique — et c'est là que le premier jet était faux

Une zone de neuf cases qui donne de l'armure ne doit pas en donner à l'adversaire.

⛔ **Ce que cette story disait d'abord ne marchait pas** : *« les conditions du choix font le tri »*. Pour l'*Écorce*, le choix est **une case** — `what: "square"` —, donc il ne porte aucun `whose`, et **la zone aurait armé les ennemis**. Pour la *Futaie*, le choix est **un minion** et la zone veut des cases **vides** : la condition n'est pas sur le choix non plus. **Les deux ne parlent pas de la même chose** : le choix dit ce qu'on a le droit de cliquer, la zone dit ce que l'effet touche.

✅ **Donc la zone porte ses propres mots — et ce sont ceux de `Target`**, qui existent déjà :

| La carte | Le choix *(ce qu'on clique)* | La zone *(ce que l'effet touche)* |
|---|---|---|
| **Écorce** | une case, à portée | `{ what: "unit", whose: "friend", shape: "star", range: 1 }` |
| **Futaie** | un de tes minions | `{ what: "square", must: ["empty"], shape: "star", range: 1 }` |
| **Animation** | une case, à portée | `{ what: "square", must: ["hasGround"], shape: "star", range: 1 }` |

**D'où la zone part est implicite : la case du choix que l'effet nomme.** Elle ne répète donc pas de `from`, et elle ne porte pas de `sight` — un effet ne voyage pas jusqu'à sa case, il la touche. **Pure géométrie**, qui ne s'arrête sur aucun obstacle ; une carte qui veut une ligne dégagée le dit sur son **choix**, avec `sight`.

⚠️ **Et l'Écorce touche le héros** *(ACTÉ le 2026-10-03)*. Donc la zone de l'*Écorce* ne porte **pas** de `role` : sans ce mot, un héros est une unité comme une autre. À vérifier par un test, parce que c'est le genre de chose qu'une lecture trop prudente retire sans le vouloir.

⚠️ **Et la forme ne lit aucune direction.** `cross` et `star` s'écrivent depuis le nord et n'ont pas besoin d'orientation ; `ray`, `cone` et `forwardDiagonals` en demandent une, et **une carte n'imprime jamais de direction** *(3.6)*. Le validateur ne laisse donc passer que `cross` et `star`.

## Les trois décisions, prises le 2026-10-11

**Les trois sont tranchées, le 2026-10-11.** Elles restent écrites ici parce que la story a été discutée dessus.

**1. ✅ La zone est une forme et une portée** — `{ shape, range }`, avec les six formes que le moteur a déjà. Le nombre de cases en découle : **5** pour une croix de portée 1, **9** pour une étoile de portée 1, **17** pour une étoile de portée 2 *(et non 25 : une forme est un faisceau de rayons, pas un bloc — corrigé le 2026-10-12)*. *(Un simple nombre a été essayé entre-temps et abandonné : `zone: 1` pour neuf cases ne se lit pas, et il fermait la porte aux ensembles de 3, 4 ou 16 cases.)* La question ouverte de `Docs/classes.md:345` — *« la case et ses huit voisines, ou seulement la croix ? »* — devient donc **une donnée de la carte**, et se change sans toucher au moteur.

**2. ✅ L'*Animation* est dehors**, et pas pour la raison que j'avais donnée. En creusant, elle est **plus proche que je ne le croyais** : zone + `raze` + `summon`, et les trois existent après cette story. Ce qui manque est ailleurs — la carte dit *« chaque **bois** »*, et **le moteur ne connaît aucun nom de terrain** (ADR-05). Sans une façon de dire de quel terrain on parle, l'Animation lèverait une forteresse, une montagne, ou le Mur de force adverse. C'est une décision de conception : [STORY-3.16](./STORY-3.16-un-terrain-porte-son-nom.md).

**3. ✅ *Bois dur* reste à 1** *(confirmé par l'utilisateur le 2026-10-12, à l'essai).* J'avais recommandé 2, et c'était une mauvaise recommandation : à 2, la *Futaie* devient **cinq fois** plus efficace par bois *(~0,4 contre 2)* et Bois dur ne se joue plus jamais. Et l'argument que j'avais donné — *« le Druide plante des bois plus vite que l'autre camp n'en détruit »* — ne tient pas : **aucune carte qui détruit un terrain n'est écrite**, donc son prix est encore libre, et c'est là que le débit se règle. ✅ **Et la *Futaie* passe de 3 à 4** *(tranché par l'utilisateur le 2026-10-11)* : à 3, huit bois d'un coup écrasaient Bois dur et toutes les autres façons de planter. ⏳ **Le chiffre qui reste à écrire est le prix de la carte qui détruit un terrain** — c'est lui qui règle à quelle vitesse une forêt se défait.

## Les pièges de cette story

- **Une zone n'est pas une portée, même si elle s'écrit pareil.** `coverage` est ce qu'une **unité atteint** depuis sa case ; `zone` est ce qu'un **effet** couvre autour de la case choisie. Les deux portent une forme et une portée, et **c'est exactement pour ça qu'on les confondra** : une unité qui atteint quatre cases n'est pas un effet qui en touche quatre. Deux mots, deux endroits, et le glossaire devra le dire.
- **L'ordre dans la zone doit être écrit.** Neuf cases qui reçoivent un effet, c'est neuf événements : s'ils ne sortent pas toujours dans le même ordre, une partie rejouée diverge. **Par le numéro de la case, la plus petite d'abord** — comme l'ordre des réactions de la 3.10.
- **Un effet de zone qui ne touche rien doit se taire proprement.** Une *Écorce* sur un coin où il n'y a personne : la carte est jouée, les cristaux sont partis, et rien ne se passe. C'est acceptable *(le joueur a visé)*, mais **il faut que ce soit un choix et non un oubli**. ✅ **Tranché en codant : le silence** — la carte est jouée, les cristaux sont dépensés, et aucun événement de zone n'est dit. Un test l'écrit, donc changer d'avis fera échouer un test.
- ✅ **Le plafond de portée s'applique à une zone** *(tranché et livré le 2026-10-12)*. `rules.maxRange` borne ce qu'une carte **imprime** comme portée ; une zone est le même genre de nombre, et sinon le plafond ne voudrait plus rien dire — avec `maxRange: 4`, une zone de portée 20 passait. *(Le piège était écrit ici et je l'avais abandonné sans répondre ; une relecture l'a relevé.)*
- **Le validateur doit refuser l'incohérent** : une zone sur un effet qui n'en veut pas *(`discard`, `face`)*, un `count` d'armure à zéro, un `armor` qui vise un choix de **case** et non d'unité.
- **Deux cartes de la 3.10 ont déjà la forme d'une zone sans le mot.** Un déclencheur porte `within`, qui est *« à quelle distance de sa pièce la chose doit arriver »*. **Ce n'est pas la même chose** — l'un filtre un événement, l'autre étend un effet — mais les deux se mesurent en cases, et il faudra que le glossaire le dise clairement.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| l'*Onction* donne un jeton à une unité amie | `armor` seul, sans zone |
| un coup prend le jeton donné | il s'écrit là où le moteur lit déjà l'armure |
| deux *Onctions* sur la même unité | elle porte deux jetons, et il faut deux coups |
| l'*Écorce* donne un jeton aux neuf cases | **et au héros** |
| l'*Écorce* ne donne rien à l'adversaire | `whose: "friend"` filtre la zone |
| l'*Écorce* sur un coin du plateau | la zone se coupe au bord, et ne casse rien |
| l'*Écorce* où il n'y a personne | ce qui aura été décidé, et c'est dit |
| la *Futaie* pose des bois sur les cases **vides** voisines | `must: ["empty"]` filtre la zone |
| les événements d'une zone sortent **dans l'ordre des cases** | une partie rejouée ne diverge pas |
| une zone en croix et une zone en étoile | 5 cases contre 9, et c'est la carte qui décide |
| une zone de portée 2 | **17** cases et non 25 — huit rayons, pas un bloc |
| une zone qui dépasse le plafond de portée des réglages | refusée, comme une portée imprimée sur une unité |
| le validateur refuse une zone sur `discard`, un `count` à zéro, un `armor` sur une case | les cartes impossibles n'atteignent pas une partie |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**L'*Onction*, l'*Écorce* et la *Futaie* se jouent pour de vrai, en données**, dans `packages/cards/` — pas en cartes d'essai —, `npm run check-cards` les accepte, et une partie qui les emploie se rejoue à l'identique.

## Ce qui n'est pas dedans

- **L'*Animation*** — sauf si la décision 2 dit le contraire.
- **Retirer plus d'un jeton d'un coup.** Le PRD l'ouvre *(§6.2 : « rien n'interdit à une carte de retirer deux jetons »)* et aucune carte ne le demande. Le moteur en retire un.
- **Soigner, rendre un jeton perdu, plafonner l'armure.** Les trois sont exclus par le PRD, pas par cette story.
- **Une zone qui ne part pas d'une case** — *« toutes tes unités »*, *« tout le plateau »*. Aucune carte du dépôt ne le demande.

## Où cette story se place

**Dans l'Epic 3, après la 3.10**, et **elle ne dépend de rien d'autre** : ni du pouvoir des classes *(3.13)*, ni des objets cachés *(3.14)*, ni des trois mécaniques du Druide noir *(3.15)*.

⚠️ **Mais le kit blanc du Druide a une autre dette** : `Docs/classes.md:347` dit qu'il n'est pas jouable sans la story **3.9** — un plateau couvert de bois permanents est imbattable à longue portée s'il n'existe aucun moyen de détruire un terrain. **La 3.9 est faite** *(détruire un terrain, et atteindre ce qui s'abrite)*, donc cette dette est payée.
