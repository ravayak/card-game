# STORY 3.10 · Le déclencheur, et le tirage au sort

## Statut : ✅ **DONE** le 2026-10-11

> ✏️ **Ébauche du 2026-10-03, reprise le 2026-10-09**, codée, **relue trois fois** et corrigée. La review est close : [REVIEW-STORY-3.10](./REVIEW-STORY-3.10.md).
>
> **Ce que la story a livré** : les réactions, le tirage au sort, les deux forteresses, et le piège du Chasseur passé au mécanisme général sans qu'une ligne de sa carte change.
>
> **Ce qu'elle n'a pas livré, et qui est parti ailleurs** : les trois cartes du Druide, retirées du critère de fin le 2026-10-10 parce qu'il leur manque trois mécaniques — [STORY-3.15](./STORY-3.15-les-trois-cartes-du-druide.md).
>
> **Ce que la relecture a ajouté en cours de route** : le garde-fou de l'[ADR-19](../Docs/architecture.md), qui remplace le plafond chiffré comme ce qui arrête un enchaînement de réactions.

## En une phrase

Le moteur apprend à dire **« quand ceci arrive, fais cela »** — et à **tirer au sort** une case quand demander au joueur coûterait un clic par tour.

## Pourquoi les deux ensemble

Les mêmes cartes les réclament. *Nécrose* et *Vieille souche* **font pousser un spore à chaque mort** : sans déclencheur elles ne partent jamais, sans tirage elles demandent un clic à chaque fois. L'une sans l'autre ne livre aucune carte.

## 1. Le déclencheur

**Ce que le moteur ne sait pas faire**, mesuré le 2026-10-03 : rien dans `packages/engine` ne réagit à un événement. Les modificateurs tiennent un **état** pendant un temps *(ADR-15)* ; aucun ne regarde ce qui se passe.

**Quatre cartes l'attendent** : *Cycle* *(Druide blanc)*, *Nécrose* et *Vieille souche* *(noir)*, et le **Piège** du Chasseur — que la story 3.8 livre en **cousant son déclencheur à la main**, pour une carte et un seul événement.

**La forme retenue, celle de Duelyst** *(51 râles sur une seule classe de base)* : **un modificateur qui lit passer les actions**. Chez nous les modificateurs existent déjà et vivent sur la partie ; il leur manque un crochet.

```
une action est jouée
  → le moteur produit ses événements
  → chaque carte qui peut réagir lit ces événements
  → celui que ça concerne ajoute ses propres effets
```

### Un râle d'agonie n'est pas un mécanisme à part

**C'est un déclencheur dont l'événement est « une pièce est morte ».** *(Vu en répondant à l'utilisateur le 2026-10-09 : il a demandé si Nécrose en était un — elle en est un, et c'est tout ce qu'elle est.)*

Donc on n'écrit **pas** deux choses. On écrit **un** déclencheur, et le râle d'agonie est le cas où il écoute la mort. Le Piège du Chasseur est le cas où il écoute l'entrée sur une case. Même mécanisme, deux événements.

### Les quatre décisions du déclencheur — **arbitrées le 2026-10-09**

**1. La liste des événements qui déclenchent est FERMÉE, et elle en a quatre :**

| L'événement écouté | La carte qui l'attend |
|---|---|
| **une pièce est morte** | *Nécrose*, *Vieille souche* — le **râle d'agonie** |
| **une pièce entre sur une case** | le **Piège** du Chasseur |
| **une pièce est invoquée** | *Cycle* |
| **un tour commence** | *Cycle* aussi, selon ce que la carte dira |

**Pourquoi fermée, et ce n'est pas pour toujours.** Le moteur emploie partout des `switch` **exhaustifs** : TypeScript refuse le fichier quand un cas manque. Avec une liste fermée, ajouter un cinquième événement **casse la compilation** jusqu'à ce que quelqu'un ait dit ce qu'il en fait — c'est une ligne et une décision, pas un chantier. Avec une liste ouverte, une carte peut écouter n'importe quoi et plus personne ne sait quoi part quand.

**2. Une réaction peut en déclencher une autre, et c'est borné.** Sans borne, deux cartes se déclenchent l'une l'autre sans fin et le moteur ne termine pas. La borne est un **réglage**, comme tout chiffre du jeu (ADR-04), et quand elle est atteinte **un événement le dit** — on ne s'arrête pas en silence.

> ✅ **Repris le 2026-10-10, et c'est devenu autre chose.** Une borne chiffrée coupait une combinaison honnête au milieu, sans raison lisible : trois pièges autour d'une souche font sept vagues qui s'arrêtent seules, et le plafond de 4 les coupait à la cinquième. **Donc le plafond n'est plus ce qui arrête un enchaînement** — [ADR-19](../Docs/architecture.md) : une carte ne réagit pas, dans un même coup, à ce que sa propre réaction a provoqué. Le plafond reste en dernier recours, et passe à **64**, le nombre de cases.

**3. Une pièce qui quitte le plateau sans mourir ne fait rien réagir au râle d'agonie.** Elle n'est pas morte : il n'y a rien à quoi réagir. Et aujourd'hui rien ne le fait — aucune carte ne retire une pièce sans la tuer —, donc c'est écrit pour le jour où une le fera. ⏳ **Non confirmé par l'utilisateur** *(relecture du 2026-10-10)* : c'est la lecture qui tombe sous le sens, mais personne ne l'a tranchée.

**4. Le Piège du Chasseur passe au mécanisme général.** Il est aujourd'hui **écrit à la main pour lui seul** : une fonction, `sprang()`, appelée depuis les **dix** endroits où une pièce peut arriver sur une case. Deux façons de faire la même chose veut dire que la seconde carte à piège réinventera la première. **Le prix est assumé** : il faut retoucher une carte qui marche, et ses tests.

## 2. Le tirage au sort

**Décidé le 2026-10-03, et c'est l'[ADR-18](../Docs/architecture.md).** La raison est une raison de joueur : un spore qui pousse à chaque mort, désigné au clic, c'est **un clic par tour, tous les tours**, pour une carte posée une fois.

**Ce qu'on construit :**

- **une partie porte de quoi tirer** — une graine, et le compte des tirages déjà faits ;
- **un effet peut désigner sa case au hasard** parmi celles qui conviennent, au lieu de la demander ;
- **c'est le moteur qui tire, jamais l'écran.** Une règle du jeu ne vit pas dans l'interface.

**Les deux propriétés qui font que ça marche**, et chacune est un test :

- **rejouer une partie depuis ses actions redonne exactement la même partie** — ce dont le serveur a besoin, et la commande de la 3.8.1 pour rejouer coup par coup ;
- **un test choisit sa graine** et retrouve toujours le même tirage.

`play(match, action)` reste **déterministe** : le hasard est dans la partie qu'on lui donne, pas dans la fonction. Rien n'appelle `Math.random()`.

### Les trois décisions du tirage — **arbitrées le 2026-10-09**

**5. Le générateur : `xoshiro128**`, écrit à la main**, une quinzaine de lignes, aucune dépendance *(le moteur n'importe rien — ADR-01)*, et la graine étalée par `splitmix32` avant le premier tirage, ce qui est la pratique habituelle.

⚠️ **Et il y a un piège dans « pas prédictible »**, parce que la story demande aussi qu'une partie rejouée donne **la même** partie. Les deux ne se contredisent pas, mais ils ne portent pas sur la même chose :

| | |
|---|---|
| **la graine** | doit être **imprévisible** — c'est elle que l'adversaire ne doit pas pouvoir devenir |
| **la suite des tirages** | doit être **parfaitement reproductible** à partir de la graine, sinon on ne rejoue rien |

`Math.random()` est donc exclu : il n'accepte aucune graine, donc il rend le rejeu impossible.

**Et ce n'est pas le moteur qui fabrique la graine.** Il n'importe rien, pas même `crypto`. C'est **l'écran, et demain le serveur**, qui la lui donnent en créant la partie — au serveur, depuis une source cryptographique.

**6. L'événement d'un tirage porte la case qui est sortie.** Si le moteur tire `c5` et que l'événement ne dit pas `c5`, l'écran sait qu'un spore a poussé mais pas **où le dessiner**. *(En fait les événements existants la portent déjà — `summoned` a son `square` —, donc il n'y a probablement rien à ajouter. À vérifier en codant.)*

**7. Aucune case ne convient : rien ne pousse, et un événement le dit.**

*Nécrose* fait pousser un spore sur une case **libre voisine** du cadavre. Si le cadavre est entouré :

```
 5   .  p  .        p = un piquier ennemi
 4   p  X  p        X = ta créature qui vient de mourir
 3   .  p  .        les quatre voisines droites sont prises
```

Restent les diagonales ; si elles sont prises aussi, **il n'y a aucune case**. Alors rien ne pousse.

**Surtout pas un refus** : la carte a été jouée il y a trois tours, et on refuserait quoi, maintenant ? La mort ? Un refus est la réponse à une action qu'on vient de taper ; ici personne n'a rien tapé.

## 3. Et les deux forteresses de la 3.9

**La story 3.9 a laissé ça ici** : *« deux forteresses par plateau, posées à peu près au hasard à l'installation »*. C'est du tirage, donc c'est cette story.

Ce n'est pas le même usage que le reste — ce n'est pas un effet de carte, c'est **une case choisie en fabriquant le plateau**. Donc ça ne passe pas par les déclencheurs, et ça demande seulement que `setup` sache tirer.

**Ce qui est tranché le 2026-10-09 :**

- **une par moitié de plateau** — donc une pour chacun, jamais deux du même côté ;
- **près du camp de chaque joueur** ;
- **les deux camps les voient avant de déployer** — c'est ce que le moteur fait, et ⏳ la section du PRD sur le brouillard de guerre, qui le justifie, **attend confirmation** *(relecture du 2026-10-10)*.

⚠️ **Ce qui reste ouvert : la bande exacte où elle peut tomber.** *« Près des camps »* n'est pas un chiffre, et il en faut un pour coder. Trois lectures, et elles ne jouent pas pareil :

| La bande | Ce que ça donne |
|---|---|
| **dans le camp** *(rangées 1-2)* | un abri qu'on n'a pas à aller chercher : le héros s'y installe au tour 1 |
| **juste devant** *(rangée 3)* | il faut avancer d'une case pour l'atteindre, donc s'exposer un peu |
| **rangées 2 à 3** | les deux cas, au hasard, et la partie ne commence pas pareil |

**Je recommande la rangée 3** — et donc la rangée 6 pour le camp haut. Une forteresse doit se **mériter** d'un pas, sinon le premier tour est « je rentre dedans ».

**Et ça ne bloque pas le code** : le chiffre est un réglage *(ADR-04)*, donc on peut le coder avec une valeur et la changer en jouant.

> ✅ **Tranché le 2026-10-11 : le rang est TIRÉ AU SORT entre 3 et 4** — donc 6 ou 5 pour le camp haut. Une partie a parfois un abri presque donné, parfois un abri à conquérir.
>
> `rules.shelterRanks` vaut `[3, 4]` dans `packages/rules/default.json` : une **liste** de rangs, pas un intervalle, parce que `[2, 5]` est une paire parfaitement valable qu'un intervalle ne saurait pas dire. **Un rang est tiré, et il vaut pour les deux camps** *(arbitré le 2026-10-11)* : tirer séparément donnerait un abri proche à l'un et lointain à l'autre dans la même partie, et les deux camps sont des miroirs partout ailleurs. Rien d'autre dans le code ne connaît ces nombres — le rang du camp haut est calculé, `RANK_COUNT - rang`.

## Les mots de cette story

| Français | Ce que c'est | Anglais proposé |
|---|---|---|
| **déclencheur** | « quand ceci arrive, fais cela » — à quoi une carte réagit, et ce qu'elle fait | `Trigger` — `when` *(l'événement écouté)* · `does` *(les effets, ceux qui existent déjà)* |
| **râle d'agonie** | **un déclencheur dont l'événement est la mort d'une pièce.** Pas un mécanisme à part : c'est `when: 'killed'` | pas de mot à lui — c'est un `Trigger` |
| **le plafond, en dernier recours** | combien de vagues de réactions un coup peut déclencher. **Ce n'est plus ce qui arrête un enchaînement** — voir juste en dessous | `rules.cascadeCap`, **64** |
| **ce qui arrête vraiment un enchaînement** *(ajouté le 2026-10-10, [ADR-19](../Docs/architecture.md))* | une carte ne réagit pas, **dans un même coup**, à ce que sa propre réaction a provoqué | `Because` · `Caused` · `carrierId` · `alreadyCaused` · l'exception sur la carte : `Trigger.reactsToItsOwn` |
| **la graine** | ce dont le tirage part, et qui rend le rejeu identique | `seed` — rangée sur la partie *(ADR-18)* |
| **le compte des tirages** | combien ont déjà été faits, pour que deux relectures ne divergent pas | rangé sur la partie aussi |

✅ **Inscrits au glossaire** le 2026-10-09, avec les noms réellement employés : `Trigger` *(`when` · `within?` · `does`)*, `When` *(la liste fermée de quatre)*, `ITEM_TRIGGERS`, `FROM_EVENT`, `triggered` · `noSquareToPick` · `cascadeStopped`, `rules.cascadeCap`, `Draws` *(`seed` · `made`)*, `pick`, `rules.shelterRanks?`.

## Ce qui a été construit, et ce qui s'écarte du plan

| Le plan | Ce qui a été fait | Pourquoi |
|---|---|---|
| *« un modificateur qui lit passer les actions »* | **rien n'est rangé sur la partie.** Ce à quoi une pièce réagit est lu sur **sa carte** chaque fois ; ce qu'un objet écoute est une donnée du moteur, une par `ItemKind` | la même forme que les auras, les pouvoirs et la question du Chambellan — *relu chaque fois, écrit sur personne*. Une pièce meurt et ce à quoi elle réagissait s'arrête tout seul : il n'y a rien à nettoyer, donc rien à oublier de nettoyer. Un modificateur aurait voulu une date, et un déclencheur n'en a pas |
| un déclencheur porte « à qui » et « laquelle » | **son premier choix est le filtre** : `from: 'event'`, et les mots de `Target` font le reste — `whose: 'enemy'`, `role: 'minion'` | toute la règle du piège du Chasseur est passée **dans la carte**. Il n'y a plus une ligne de « sauf si c'est un héros » dans le moteur |
| *« la liste des événements qui déclenchent »* | quatre, **et un cinquième casse la compilation** | ce que la décision 1 demandait, tenu par un `switch` exhaustif et par un test écrit en clair |
| la graine | **le moteur ne la fabrique pas.** `scripts/match.ts` la tire de `node:crypto` et l'**écrit dans `match.json`** | le moteur n'importe rien, pas même `crypto` (ADR-01). Et sans l'écrire, un rejeu ne retirerait pas les mêmes cases — ce qui aurait vidé la 3.8.2 de sa promesse |
| *« une graine, et le compte des tirages »* | exactement deux nombres — **l'état du générateur n'est pas rangé** à côté, il est recalculé depuis la graine | deux nombres ne peuvent pas se contredire. C'est le piège que la story annonçait elle-même : *« le tirage qui se décale »* |

**Deux choses ont été ajoutées en codant, et elles n'étaient pas dans la story :**

- **`triggered` et `noSquareToPick` portent DEUX cases** — `square`, là où la chose est arrivée, et `at`, là où la pièce qui réagit se tient. Sans la seconde, l'écran ne peut pas allumer la pièce qui a réagi, et un test ne peut pas vérifier l'ordre ;
- **le validateur refuse un déclencheur sans aucun choix**. Chaque effet nomme un choix par son numéro : un déclencheur qui n'en a pas tendrait à son effet une case qui n'existe pas. Le moteur, lui, reste **silencieux** si on lui en donne un quand même.

## Ce qui n'est pas fait, et je le dis

- **Un déclencheur porté par un CAMP** n'existe pas. Les porteurs sont une **pièce** et un **objet de case**, et c'est tout. Aucune des quatre cartes n'en demande plus, mais une carte du genre *« à chaque mort, pioche une carte »* — sans pièce sur le plateau — demanderait une troisième sorte de porteur et donc une décision.
- **`turnBegan` ne se déclenche pas au tout premier tour.** Les déclencheurs partent dans `play`, la seule porte ; or la partie est créée avec le premier tour **déjà commencé** (`newMatch`). Le camp qui ouvre n'entend donc pas son propre premier début de tour. Le faire voudrait que `turn.ts` appelle les déclencheurs, et `turn.ts` est importé par ce qui les applique : la boucle d'imports est réelle, pas une excuse. Une pièce qui réagit `turnBegan` et qui est posée à l'installation perd donc **une** prise de main.
- **Un déclencheur peut casser la partie, dans un cas.** S'il **fait tenir de la portée** (`hold` + `range`) sur une unité qu'il a tirée au sort et qui n'atteint aucune case, l'effet répond `badChoice` — un refus, alors que personne n'a rien tapé. Le moteur s'arrête alors en nommant la carte. C'est déclaré comme non rattrapable dans `caught-first.test.ts`, avec sa raison : pour le voir venir, le validateur devrait savoir sur quoi un tirage va tomber. Aucune carte du dépôt ne le fait.
- **Les trois cartes du Druide ne sont pas écrites, et il leur manque trois mécaniques** — pas du temps. Elles sont nommées une par une dans « Comment on sait que c'est fini ». Ce qui a été livré : les deux mécaniques, **le piège du Chasseur repassé dessus** *(une vraie carte de `packages/cards/hunter.json`, qui joue sans une ligne de code à elle)*, et douze cartes d'essai écrites **en données** dans `triggers.test.ts` — huit portent un déclencheur — qui emploient les quatre choses qu'on peut écouter.

## Les pièges de cette story

- **Un déclencheur qui part deux fois.** Une unité meurt une fois ; si l'événement est lu à deux endroits, le spore pousse deux fois.
- **L'ordre des déclencheurs** quand deux pièces râlent sur la même mort. Il doit être **écrit**, pas dépendre de l'ordre d'une liste.
- **Le tirage qui se décale.** Si le compte des tirages n'est pas rangé dans la partie, deux relectures divergent et toute la promesse tombe.
- **Le déclencheur qui fait mourir pendant qu'on compte les morts.** Un spore qui pousse sur une case, un piège qui tue, une mort de plus — la borne de la cascade n'est pas une précaution, c'est la condition pour que ça termine.

## Les tests

- une mort fait partir un râle, **une seule fois** ;
- deux pièces qui râlent sur la même mort partent **dans l'ordre écrit** ;
- une cascade s'arrête à la borne ;
- une pièce téléportée hors du plateau **ne râle pas** *(selon ce qui est tranché)* ;
- **la même partie rejouée depuis ses actions donne la même partie**, tirages compris ;
- **deux graines différentes donnent deux tirages différents** sur la même position ;
- aucune case qui convienne : rien ne pousse, l'événement le dit ;
- `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

> ⛔ **Ce critère, écrit le 2026-10-03, n'était pas atteignable — et ce n'est pas une question de temps.** Mesuré à la relecture du 2026-10-10 : trois des quatre cartes demandent **trois mécaniques qui n'existent pas**, chacune réclamant une décision de conception. Ce qui suit remplace la phrase d'origine, qui disait *« les quatre cartes qui l'attendent se jouent pour de vrai »*.

**Le critère tenu :** *le Piège du Chasseur passe au mécanisme général*, une partie se rejoue à l'identique, et les quatre commandes passent. **C'est ce qui a été livré**, et le Piège est une vraie carte de `packages/cards/hunter.json` qui joue sans une ligne de code à elle.

**Ce que les trois cartes du Druide demandent en plus, carte par carte** *(`Docs/classes.md` — *Cycle* ligne 331, *Nécrose* ligne 378, *Vieille souche* ligne 382)* :

| La carte | Ce qu'elle dit | La mécanique qui manque |
|---|---|---|
| **Nécrose** `necrosis` | *« **Jusqu'à ton prochain tour**, chaque minion ennemi qui meurt fait pousser un spore à toi sur sa case »* | **un déclencheur porté par un camp, et daté.** C'est un sort : il ne pose aucune pièce, donc il n'y a rien sur le plateau pour écouter. Et *« jusqu'à ton prochain tour »* veut une date, comme un modificateur en porte une |
| **Vieille souche** `old-stump` | *« **Choisis une de tes créatures.** Chaque fois qu'une unité meurt — des deux camps — un spore pousse sur une case vide voisine d'elle. **Tant que la créature vit** »* | **un sort qui DONNE un déclencheur à une pièce déjà posée.** Aujourd'hui `triggers` est imprimé sur l'unité **qu'une carte pose** et relu sur sa carte : on ne peut pas en accrocher un en cours de partie. *(Le « tant que la créature vit », lui, serait gratuit : un déclencheur lu sur la pièce s'arrête avec elle.)* |
| **Cycle** `cycle` | *« Quand une de tes unités meurt, une créature pousse sur sa case **au début de ton prochain tour** »* | **une mort dont on se souvient.** Le déclencheur entend la mort maintenant et l'effet arrive un tour plus tard, sur **la case du cadavre** : il faut ranger quelque chose sur la partie. Or le choix de conception de cette story est que **rien n'est rangé** |

> ✅ **Tranché le 2026-10-10 : les trois cartes SORTENT du critère de fin de la 3.10**, et les trois mécaniques font **une seule story** — [3.15](./STORY-3.15-les-trois-cartes-du-druide.md). Pas une par carte : les trois posent les mêmes questions, et les décider séparément donnerait trois mécanismes là où il en faut probablement un.

## Ce qui n'est pas dedans

- **Les cartes elles-mêmes.** Cette story livre les deux mécaniques. ⚠️ **Et pour les trois cartes du Druide, il ne manque pas du temps : il manque trois mécaniques** — voir « Comment on sait que c'est fini » juste au-dessus. Cette ligne disait *« elles viennent au second palier »*, ce qui laissait croire le contraire *(relecture du 2026-10-10)*.
- **Les combos de râles** — déclencher un râle sans tuer la pièce, le déclencher deux fois, tout ramener d'un coup. Ils sont dans [`piste-rales-d-agonie.md`](../planning-artifacts/piste-rales-d-agonie.md), et le dernier demande la [pile des morts](../planning-artifacts/piste-pile-des-morts.md).
- **Tout autre usage du hasard** : ni pioche mélangée, ni dé. Une carte tire **seulement** quand demander au joueur coûterait un clic par tour.
