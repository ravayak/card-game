# STORY 3.15 · Les trois cartes du Druide

## Statut : ✅ **DONE** — le 2026-10-19, sa relecture close

*Écrite le 2026-10-10, à la demande de l'utilisateur, après la relecture de la story 3.10. **Les trois questions qu'elle posait ont été tranchées le 2026-10-19**, et leurs réponses sont ci-dessous.*

> **Les titres des trois décisions sont les mots de l'utilisateur**, tels qu'il les a choisis dans la question qui lui était posée ce jour-là : *« Une liste sur la partie »*, *« Non — deux sources, un seul lecteur »*, *« Rien ne pousse, et c'est dit »*. Le texte sous chaque titre est la rédaction du développeur. Une quatrième décision, sur la durée de *Cycle*, est venue le même jour avec la relecture : elle est [plus bas](#-cycle-veille-deux-de-tes-tours--tranché-le-2026-10-19).

## En une phrase

Trois mécaniques, décidées ensemble parce qu'elles se tiennent — et au bout, les trois cartes du Druide que la 3.10 n'a pas pu livrer.

## D'où vient cette story

La story 3.10 a livré les **réactions** — « quand ceci arrive, fais cela » — et son critère de fin exigeait que quatre cartes se jouent pour de vrai. **Une seule l'a pu** : le Piège du Chasseur, qui est passé au mécanisme général sans qu'une ligne de sa carte change.

La relecture du 2026-10-10 a mesuré pourquoi les trois autres n'ont pas pu : **il ne leur manquait pas du temps, il leur manquait trois mécaniques.** Les trois cartes ont donc été retirées du critère de fin de la 3.10, et c'est l'utilisateur qui a demandé qu'elles fassent **une seule story** — pas une par carte.

## Les trois mécaniques, carte par carte

### 1. Une réaction portée par un camp, et datée — *Nécrose*

> **Nécrose** `necrosis` · 2 noir — *« Jusqu'à ton prochain tour, chaque minion ennemi qui meurt fait pousser un spore à toi sur sa case »* *(`Docs/classes.md:378`)*

**Ce qui manque.** Aujourd'hui une réaction est portée par **une pièce** ou par **un objet de case** : elle est lue sur la carte de ce qui est posé là, et elle s'arrête d'elle-même quand la chose disparaît. *Nécrose* est un sort : **il ne pose rien**. Il n'y a donc rien sur le plateau pour porter sa réaction.

Et *« jusqu'à ton prochain tour »* veut une **date**, comme un modificateur en porte une *(`Modifier.until`, ADR-15)*.

### ✅ Une liste sur la partie — tranché le 2026-10-19

**Une réaction qu'un sort pose vit dans une liste sur la partie**, à côté de `Match.modifiers`. Elle y porte à qui elle est, ce à quoi elle réagit, ce qu'elle fait, et sa date.

**Et ce n'est pas un modificateur de plus** : la lecture de la 3.10 tient — un modificateur **change une valeur** — ce qu'une pièce atteint, sa vitesse —, et cette valeur est relue à chaque question ; une réaction, elle, **ajoute des effets**. Deux métiers, deux listes.

> ⚠️ **Oui, ça revient sur le « rien n'est rangé » de la story 3.10** — mais cette phrase n'était déjà plus vraie : la partie range les **modificateurs** depuis la 3.2 et les **bénédictions dépensées** depuis la 3.18. Ce qui reste vrai, et qui est le vrai principe, c'est que **rien de déductible n'est rangé** : une aura, un pouvoir, ce qu'une pièce atteint, à qui est une forteresse — tout ça se relit à chaque fois qu'on le demande. Ce qu'un sort a posé ne se déduit de rien.

### ✅ Deux sources, un seul lecteur — tranché le 2026-10-19

**Les réactions portées par une pièce n'entrent pas dans cette liste.** Elles restent lues sur la carte de la pièce, à chaque fois, et elles s'arrêtent d'elles-mêmes quand la pièce meurt : rien à inscrire, rien à nettoyer — c'est l'ADR-15.

`watchers()` lit donc **deux sources** et rend **une seule liste** : le plateau *(objets de case et pièces)*, et la partie *(ce que les sorts ont posé)*. Deux sources qui disent deux choses différentes, et un seul chemin pour les lire.

### 2. Un sort qui donne une réaction à une pièce déjà posée — *Vieille souche*

> **Vieille souche** `old-stump` · 4 noir — *« Choisis une de tes créatures. Chaque fois qu'une unité meurt — des deux camps — un spore pousse sur une case vide voisine d'elle. Tant que la créature vit »*

**Ce qui manque.** `UnitTemplate.triggers` est **imprimé sur l'unité qu'une carte pose**, et relu sur la carte dont la pièce vient. On ne peut pas en accrocher une à une pièce qui est déjà là depuis cinq tours.

*(Le « tant que la créature vit » serait gratuit : une réaction lue sur la pièce s'arrête avec elle, sans rien à nettoyer.)*

**Ce que la décision du 2026-10-19 en fait.** La réaction de *Vieille souche* est posée par un **sort**, donc elle va dans la liste de la partie — mais elle y est accrochée à **une pièce** *(celle qu'on a choisie)* et non à un camp. *« Tant que la créature vit »* est alors gratuit : la liste nomme la pièce, et une réaction dont la pièce n'est plus sur le plateau ne part pas.

### 3. Une mort dont on se souvient jusqu'au tour suivant — *Cycle*

> **Cycle** `cycle` · 3 blanc — *« Quand une de tes unités meurt, une créature pousse sur sa case au début de ton prochain tour »*

**Ce qui manque.** La réaction a lieu à la mort **maintenant**, et l'effet arrive **un tour plus tard**, sur la case du cadavre. Il faut donc retenir *« une créature doit pousser sur c4 au début du prochain tour du camp bas »*.

**À décider :**

**Où** : la même liste sur la partie, décidée ci-dessus.

### ✅ La case reprise : rien ne pousse, et c'est dit — tranché le 2026-10-19

La carte dit *« sur sa case »*. Si quelqu'un s'y tient au début du tour suivant, **rien ne pousse**, et le moteur le dit — comme il dit déjà `noSquareToPick` quand une réaction n'a nulle part où poser.

**Ce que ça rapporte** : l'adversaire peut l'empêcher en occupant la case. Faire pousser à côté rendrait l'effet impossible à contrer — il faudrait tenir les neuf cases.

### Comment *Cycle* retient une case, en fin de compte

Une réaction qui en pose une autre, et rien de neuf à côté. *Cycle* est une réaction que le camp porte : *« quand une de tes unités meurt »*. Ce qu'elle fait, c'est **poser une seconde réaction, retenue sur la case du cadavre**, qui réagit *« au début de ton tour »* et fait pousser la créature. Quand celle-ci a servi, sa date est passée et elle s'en va.

La seule chose qu'il a fallu ajouter est donc **une troisième façon de dire d'où une réaction agit** : une case, à côté de la pièce et du héros. Elle s'écrit `where` sur la carte, `at` sur la partie, et elle **exige une date** — une case ne quitte jamais le plateau, donc rien d'autre ne l'arrêterait.

### ✅ *Cycle* veille deux de tes tours — tranché le 2026-10-19

**La carte garde son prix de 3 cristaux blancs, et elle s'arrête au bout de deux de tes tours.**

*(Décision prise le 2026-10-19 avec la relecture de cette story, et relayée mot pour mot : « **Cycle veille deux de tes tours, et reste à 3 cristaux blancs.** »)*

**Le raisonnement**, tel qu'il a été donné : *Nécrose* vaut 2 cristaux pour **un** tour ; un cristal de plus achète un tour de plus. *Vieille souche*, à 4, troque la date contre la vie d'une pièce. L'échelle des trois reste lisible.

**Pourquoi la question s'est posée.** `Docs/classes/druid.md` ne donnait **aucune durée** à *Cycle*, alors que ses deux voisines du même trio en ont une — c'est la fiche de la carte qui était incomplète, pas le code. Écrite sans date, la carte se nourrissait d'elle-même : la relecture l'a jouée douze tours de suite, une créature par tour, pour trois cristaux payés une fois, et la seule réponse d'en face était de ne plus tuer ce qu'elle posait.

**Ce que ça change dans le moteur** : rien. *Cycle* cesse d'être la forme *« ni date ni pièce »* et devient la forme datée, que tout le reste savait déjà traiter. Et le validateur **refuse de nouveau** la forme sans date ni pièce — voir juste en dessous.

### Ce que le validateur exige, et pourquoi il l'exige

**Toute réaction qu'un sort pose doit finir** : elle est accrochée à une pièce, ou elle porte une date. Une carte qui n'imprime ni l'une ni l'autre est **refusée**.

La règle a été assouplie une journée — le temps que *Cycle* soit écrite sans date — puis remise. Ce que cette journée a montré vaut d'être gardé : une réaction que le camp porte sans date ne s'arrête jamais, et si ce qu'elle produit peut mourir, elle se relance toute seule. Le validateur est ce qui empêche la prochaine carte de l'oublier.

Les trois formes qu'il accepte, et ce qui met fin à chacune :

| Ce que la carte imprime | D'où la réaction agit | Ce qui la fait lâcher |
|---|---|---|
| `on`, un choix qui nomme **une pièce** | la case de cette pièce | la pièce qui quitte le plateau |
| `where`, un choix qui nomme **une case**, et `turns` | cette case | sa date |
| `turns` seul | la case du **héros** du camp | sa date |

Et deux refus de plus : jamais `on` et `where` ensemble *(une réaction agit depuis un seul endroit)*, jamais `on` et `turns` ensemble *(deux vies pour une réaction)*.

### Ce que l'implémentation a trouvé en plus : à une mort, le filtre doit voir le mort

**Aucune carte du jeu ne pouvait dire *« chaque minion ennemi qui meurt »***, et personne ne s'en était aperçu — les quatre cartes de la 3.10 réagissaient à *n'importe quelle* mort.

Le premier choix d'une réaction est son **filtre** *(3.10, décision 2)*, et il est lu sur le plateau. À une mort, le cadavre a déjà été retiré : `whose: enemy` et `role: minion` n'ont plus personne à regarder, le filtre ne rend aucune case, et la réaction ne part pas. Pour une arrivée c'est l'inverse — la pièce est bien là, et c'est ce qui fait marcher le piège du Chasseur.

**La règle posée** : le premier choix est lu sur le plateau où se trouve **la pièce dont l'événement parle**. À une mort, le moteur remet donc le mort sur sa case, **pour ce seul choix**. Les cases que la réaction choisit ensuite sont lues sur le vrai plateau, où la case est de nouveau libre — c'est exactement ce qu'il faut pour que le spore de *Nécrose* pousse **sur le cadavre**.

Et un garde-fou avec : si quelqu'un a pris la case entre-temps, le mort n'y est pas remis. Le filtre lirait un fantôme à la place de la pièce qui s'y tient.

## Pourquoi les trois ensemble

Parce que les trois réponses sont **la même réponse**, ou alors on se contredit : *Nécrose* et *Cycle* demandent toutes deux quelque chose de rangé sur la partie, et *Vieille souche* demande où vit une réaction qu'un sort accroche. Les décider carte par carte donnerait trois mécanismes là où il en faut probablement un.

C'est la raison pour laquelle l'utilisateur a demandé une seule story *(le 2026-10-10)*.

## Les pièges de cette story

- **Le garde-fou de l'ADR-19 doit continuer à marcher.** Il reconnaît une carte par son porteur : la pièce *(son identifiant)* ou l'objet *(ce qu'il fait et où il est)*. Une réaction portée par un camp n'a ni l'un ni l'autre — **il faut lui donner de quoi être reconnue**, sinon elle réagira à ce qu'elle a provoqué elle-même, et c'est exactement la boucle que l'ADR-19 ferme.
- **Un objet de case s'use, une pièce non.** C'est ce qui décide si un enchaînement se construit ou pas *(étude §8)*. Un spore est une **pièce** : il ne s'use pas. Trois pièges autour d'une souche font sept vagues qui s'arrêtent seules parce que les pièges s'épuisent ; trois souches autour d'un piège, non.
- **Le plafond ne doit pas servir.** `rules.cascadeCap` vaut 64 et c'est un dernier recours (ADR-19). Si l'une des trois cartes le fait sonner en jeu normal, c'est que la mécanique est fausse, pas que le chiffre est trop bas.
- **Un spore ne demande rien au moteur** : une unité sans vitesse est déjà immobile *(`MOTIONLESS`)*, comme le Pavois. C'est écrit dans `Docs/classes.md` et ça reste vrai.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| *Nécrose* jouée, un minion ennemi meurt | un spore pousse sur sa case |
| *Nécrose* jouée, **le tour d'après** | plus rien ne pousse : la date a été atteinte |
| *Nécrose* jouée, **une pièce amie** meurt | rien ne pousse — la carte dit *minion ennemi* |
| *Vieille souche* sur une créature, une unité meurt | un spore pousse à côté de **la créature choisie**, des deux camps |
| la créature choisie meurt | la réaction s'arrête avec elle |
| *Cycle*, une unité amie meurt | rien tout de suite ; **au début du tour suivant**, une créature sur sa case |
| *Cycle*, et la case a été reprise entre-temps | ce qui aura été décidé, et c'est dit |
| le garde-fou tient | chacune des trois est reconnue dans une chaîne de causes et se range |
| une partie se rejoue à l'identique | les spores tirés au sort tombent aux mêmes cases |
| *Nécrose* jouée, **un minion ami** meurt | rien ne pousse — c'est la règle du filtre ci-dessus |
| une réaction accrochée à une pièce, **à la mort de cette pièce** | elle réagit **une dernière fois**, comme un râle imprimé sur la pièce, puis la ligne est balayée |
| le validateur | refuse `on` **et** `where` ensemble, `on` **et** `turns` ensemble, et `where` sans `turns` |

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**Les trois cartes se jouent pour de vrai, en données**, dans `packages/cards/druid-*.json` — pas en cartes d'essai —, `npm run check-cards` les accepte, une partie avec les trois se rejoue à l'identique, et **le plafond des réglages ne sonne jamais**.

## Ce qui n'est pas dedans

- **Le reste du kit du Druide.** *Écorce*, *Futaie*, *Animation* demandent l'armure donnée et l'effet de zone : c'est la story **3.11** *(pas encore écrite)*. *Bois dur*, *Pourriture*, *Ronces* demandent du terrain et du contrôle qui durent, pas des réactions.
- **Les objets cachés** — story [3.14](./STORY-3.14-les-objets-caches.md).
- **Une réaction qui annule une action** *(« quand on attaque ta pièce, l'attaque n'a pas lieu »)*. Aucune des trois ne le demande, et ça demanderait de rejouer l'action : un sujet entier.

## Où cette story se place

**Dans l'Epic 3, après la 3.10** dont elle prolonge la mécanique, et **indépendante de la 3.11 comme de la 3.14**. Elle peut se faire avant ou après elles.
