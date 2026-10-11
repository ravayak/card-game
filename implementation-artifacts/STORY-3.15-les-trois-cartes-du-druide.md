# STORY 3.15 · Les trois cartes du Druide

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-10, à la demande de l'utilisateur, après la relecture de la story 3.10. Rien n'est codé.*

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

**À décider :**

- où vit une réaction qui n'a pas de pièce. La réponse la plus courte serait **une liste sur la partie**, comme `Match.modifiers` — ce qui revient sur le choix de la 3.10, *« rien n'est rangé »*. Est-ce qu'on l'assume ?
- est-ce que c'est **un modificateur de plus** *(un `Change` qui réagit)*, ou **une liste à côté** ? La 3.10 avait écarté la première lecture : un modificateur *change* une valeur que `boardInForce` relit, une réaction *ajoute des effets*. Deux métiers.
- et si la réponse est une liste sur la partie, alors les réactions portées par une pièce doivent-elles y aller aussi, pour qu'il n'y ait **qu'un** chemin ? Deux chemins pour une même chose finissent toujours par divergerer.

### 2. Un sort qui donne une réaction à une pièce déjà posée — *Vieille souche*

> **Vieille souche** `old-stump` · 4 noir — *« Choisis une de tes créatures. Chaque fois qu'une unité meurt — des deux camps — un spore pousse sur une case vide voisine d'elle. Tant que la créature vit »*

**Ce qui manque.** `UnitTemplate.triggers` est **imprimé sur l'unité qu'une carte pose**, et relu sur la carte dont la pièce vient. On ne peut pas en accrocher une à une pièce qui est déjà là depuis cinq tours.

*(Le « tant que la créature vit » serait gratuit : une réaction lue sur la pièce s'arrête avec elle, sans rien à nettoyer.)*

**À décider :** une réaction accrochée à une pièce **est-elle écrite sur la partie** — *(« cette pièce-là réagit comme ceci »)* — ou est-ce que `boardInForce` la **déduit**, comme il déduit déjà le terrain et les auras ? La seconde lecture est celle de l'ADR-15 et ne range rien ; la première est plus simple à lire.

### 3. Une mort dont on se souvient jusqu'au tour suivant — *Cycle*

> **Cycle** `cycle` · 3 blanc — *« Quand une de tes unités meurt, une créature pousse sur sa case au début de ton prochain tour »*

**Ce qui manque.** La réaction a lieu à la mort **maintenant**, et l'effet arrive **un tour plus tard**, sur la case du cadavre. Il faut donc retenir *« une créature doit pousser sur c4 au début du prochain tour du camp bas »*.

**À décider :**

- **où.** Une liste sur la partie, encore — et c'est la même question que pour *Nécrose*, d'où l'intérêt de les décider ensemble ;
- **et ce qui arrive si la case n'est plus libre.** Un cadavre dont la case a été reprise : rien ne pousse *(comme `noSquareToPick` aujourd'hui)*, ou ça pousse à côté ? La carte dit *« sur sa case »* ; je penche pour **rien ne pousse, et c'est dit**.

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

Et les mesures : `npm test`, les deux `typecheck`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

**Les trois cartes se jouent pour de vrai, en données**, dans `packages/cards/druid-*.json` — pas en cartes d'essai —, `npm run check-cards` les accepte, une partie avec les trois se rejoue à l'identique, et **le plafond des réglages ne sonne jamais**.

## Ce qui n'est pas dedans

- **Le reste du kit du Druide.** *Écorce*, *Futaie*, *Animation* demandent l'armure donnée et l'effet de zone : c'est la story **3.11** *(pas encore écrite)*. *Bois dur*, *Pourriture*, *Ronces* demandent du terrain et du contrôle qui durent, pas des réactions.
- **Les objets cachés** — story [3.14](./STORY-3.14-les-objets-caches.md).
- **Une réaction qui annule une action** *(« quand on attaque ta pièce, l'attaque n'a pas lieu »)*. Aucune des trois ne le demande, et ça demanderait de rejouer l'action : un sujet entier.

## Où cette story se place

**Dans l'Epic 3, après la 3.10** dont elle prolonge la mécanique, et **indépendante de la 3.11 comme de la 3.14**. Elle peut se faire avant ou après elles.
