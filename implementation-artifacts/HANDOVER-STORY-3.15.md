# Compte rendu — STORY 3.15 · Les trois cartes du Druide

## Statut : ✅ **DONE** — le 2026-10-19, après deux passes de relecture et ses treize constats

## En une phrase

**Une réaction qu'aucune pièce du plateau ne porte** : elle vit sur la partie, `watchers()` la lit à côté de celles qu'une carte imprime, et les trois cartes du Druide que la story 3.10 n'avait pas pu livrer — *Nécrose*, *Vieille souche*, *Cycle* — sont écrites en données et se jouent pour de vrai.

## Les fichiers livrés

### Le moteur

| Fichier | Ce qui y est fait |
|---|---|
| `packages/engine/src/cards/effect.ts` | l'effet **`watch`** — `trigger`, et `on` / `where` / `turns`. Quinzième mot de `DOES` |
| `packages/engine/src/match/match.ts` | le type **`Watch`** et **`Match.watching`**, la seconde liste que la partie range |
| `packages/engine/src/match/spell.ts` | la résolution de `watch` : la réaction est posée, `watchLaid` est dit |
| `packages/engine/src/match/triggers.ts` | **la seconde source** dans `watchers()` · `whereItActs()` · `knownAs()` · **`whereItHappened()`** et `Firing.asHeard` |
| `packages/engine/src/match/end-of-turn.ts` | **`watchesLetGo()`** — le balayage, après la lecture du mat |
| `packages/engine/src/match/play.ts` | il appelle ce balayage, après celui des modificateurs |
| `packages/engine/src/match/event.ts` | **`watchLaid`** et **`watchOver`** — les événements 47 et 48 |
| `packages/engine/src/match/text.ts` | leurs deux phrases, et le rendu de `triggered` corrigé *(voir plus bas)* |
| `packages/engine/src/cards/problems.ts` | ce que le validateur exige d'une carte qui pose une réaction |
| `packages/engine/src/match/index.ts`, `cards/index.ts` | ce que le paquet expose |

### Les données

| Fichier | Ce qui y est fait |
|---|---|
| `packages/cards/druid.json` | **`necrosis`** *(2 noir)*, **`old-stump`** *(4 noir)*, **`cycle`** *(3 blanc)* — et le fichier réordonné : le blanc dans l'ordre du document, puis le noir |
| `simulation/cards.json` | les trois ajoutées à la table de jeu |

### Les tests

| Fichier | Combien | Ce qu'ils couvrent |
|---|---|---|
| `packages/cards/classes.test.ts` | **50** *(+14)* | les trois cartes **lues dans `druid.json`** et jouées pour de vrai |
| `packages/engine/src/match/triggers.test.ts` | **55** *(+15)* | le mécanisme : les deux sources, les trois façons d'agir, le cadavre, les deux branches du garde-fou, le balayage, le tirage |
| `packages/engine/src/cards/problems.test.ts` | **87** *(+9)* | les trois formes que le validateur accepte, et les quatre refus |
| `packages/engine/src/match/caught-first.test.ts` | **32** *(+1)* | la troisième porte sur `nothing stands on` *(relecture, mineur 11)* |
| `packages/engine/src/match/spell.test.ts` | **122** *(+1)* | l'effet joué, et la liste des quinze |
| `packages/engine/src/match/text.test.ts` | **11** | les **trois** formes d'une réaction posée, et la quatrième ligne que nul ne peut jouer |
| `packages/engine/src/match/play.test.ts` | **24** | la liste des quarante-huit événements |

### La documentation

`Docs/moteur/reference.md` *(§5, §6 et les comptes de §8)* · `.claude/rules/language.md` *(huit entrées neuves au glossaire)* · `Docs/classes/druid.md` *(les trois cartes livrées, la durée de Cycle, et la lecture qu'il a fallu trancher)* · `implementation-artifacts/STORY-3.15-*.md` · `scripts/engine-reference.test.ts` *(les mots français de 47 et 48)*.

## Les mesures

Prises en dernier, sur l'arbre final.

| La commande | Ce qu'elle a répondu |
|---|---|
| `npm test` | **1836 tests, 43 fichiers, zéro échec** *(1797 à la fin de la 3.18 ; 1828 à la première relecture)* |
| `npm run coverage` | **100 %** sur les quatre — 3277 instructions · 2275 branches · 485 fonctions · 2816 lignes |
| `npm run typecheck` | zéro erreur |
| `npm run typecheck:engine` | zéro erreur |
| `npm run check-cards` | aucun problème — 17 communes · 6 Chasseur · 7 Mage · 1 Prêtre · **7 Druide** |

## Les quatre décisions de l'utilisateur

Les quatre sont écrites dans la story, sous un titre, avec leur date. Les trois premières portent **les mots que l'utilisateur a choisis** dans la question qui lui était posée le 2026-10-19 ; la quatrième est relayée mot pour mot par la relecture du même jour.

| La décision | Ce qui est codé |
|---|---|
| *« Une liste sur la partie »* | `Match.watching`, à côté de `Match.modifiers` |
| *« Non — deux sources, un seul lecteur »* | `watchers()` lit le plateau puis la partie, et rend une liste |
| *« Rien ne pousse, et c'est dit »* | `noSquareToPick`, et un test le joue |
| *« Cycle veille deux de tes tours, et reste à 3 cristaux blancs »* | `turns: 4` sur la carte, et deux tests |

## Les écarts par rapport à la story

**Trois**, tous des manques de la story, aucun un renoncement. Les trois sont écrits dans la story elle-même.

### 1. Il a fallu une **troisième** façon de dire d'où une réaction agit

La story décrivait deux formes : accrochée à une pièce *(Vieille souche)* et portée par le camp avec une date *(Nécrose)*. *Cycle* en demande une troisième : **retenue sur une case** — celle du cadavre, jusqu'au début du tour suivant.

Elle s'écrit `where` sur la carte, `at` sur la partie, et **elle exige `turns`** : une case ne quitte jamais le plateau, donc rien d'autre ne l'arrêterait.

*Cycle* est donc **une réaction qui en pose une autre** : la première, portée par le camp, réagit aux morts amies ; la seconde, retenue sur la case, réagit au début du tour. Aucun mécanisme de plus — `watch` est un effet comme un autre, et une réaction applique des effets.

### 2. À une mort, le premier choix doit voir le mort — **et rien dans le moteur ne le permettait**

C'est le vrai trou de la story, trouvé en écrivant *Nécrose*.

Le premier choix d'une réaction est son **filtre** *(3.10)*, et il est lu sur le plateau. À une mort le cadavre a déjà été retiré : `whose: enemy` et `role: minion` n'ont plus personne à regarder, le filtre ne rend aucune case, et la réaction ne part pas. **Aucune carte du jeu ne pouvait dire *« chaque minion ennemi qui meurt »***.

La règle posée : le premier choix est lu sur le plateau où se trouve **la pièce dont l'événement parle**. À une mort, le moteur remet donc le mort sur sa case, **pour ce seul choix**. Les cases choisies ensuite sont lues sur le vrai plateau — c'est ce qui laisse le spore pousser **sur le cadavre**. Et un garde-fou avec : si quelqu'un a pris la case entre-temps, le mort n'y est pas remis.

### 3. Le validateur a été assoupli une journée, puis remis

La première écriture refusait une réaction **sans date et sans pièce** — *« rien ne la lâcherait jamais »*. Je l'ai assouplie pour écrire *Cycle*, que `Docs/classes/druid.md` ne datait pas. **La relecture a joué la carte** : une créature par tour pendant douze tours, pour trois cristaux payés une fois.

La fiche de la carte a été corrigée, *Cycle* porte une date, et **le validateur refuse de nouveau cette forme**. La règle qui reste : *une réaction posée est accrochée à une pièce, ou elle porte une date.*

## Ce que la première relecture a trouvé, et ce que j'en ai fait

Treize constats. **Aucun écarté.**

| # | Le constat | Ce que j'ai fait |
|---|---|---|
| 1 🔴 | `until the end of hand-over undefined` imprimé dans le rejeu, sur une carte livrée | `howLongItWatches` lit **ce que l'événement porte** — la pièce, la date, ou ni l'une ni l'autre — et les trois formes sont épinglées dans `text.test.ts`. Et la forme fautive est **refusée par le validateur**, donc plus aucune carte ne peut la produire |
| 2 🟠 | un test qui promettait un héros mort et tuait un minion | Le titre dit maintenant ce qu'il prouve : *« lets go at its date »*. La règle `role: "minion"`, elle, a son test dans `triggers.test.ts` — voir la note ci-dessous |
| 3 🟠 | `whose: "friend"` de *Cycle*, tenu par rien | cas témoin ajouté : un **ennemi** meurt, rien ne pousse, et aucune mémoire n'est posée |
| 4 🟠 | la branche `watch.on` du garde-fou, tenue par rien | deux *Pousses* accrochées à deux pièces, chacune réagissant à ce que l'autre a provoqué. Les deux mutations du garde-fou font désormais échouer **des tests différents** |
| 5 🟠 | le critère *« une partie se rejoue à l'identique »*, tenu par rien et non déclaré | un test le joue avec **une carte réelle** qui tire au sort — *Vieille souche* —, même graine contre même graine, puis deux graines différentes |
| 6 🟡 | un commentaire plus affirmatif que la mesure | réécrit : *« la chaîne court une vague de plus »*, ce qui est ce qui a été mesuré |
| 7 🟡 | le rejeu nomme une pièce qui n'a rien fait, et sous **deux** formes | la phrase ne nomme plus de pièce : `lower reacts from d1 to killed on c4`. Ce qui reste ouvert — nommer la **carte** — demande d'élargir l'événement, et c'est une question pour l'utilisateur |
| 8 🟡 | dix lignes contre `parler-clair.md` | reprises, les quatre tournures que la règle interdit : une pièce qui aurait des oreilles, le mot qui compte les passages de main employé tout seul, le nom de code du plateau calculé employé tout seul, et *« sur le tir »* retiré du glossaire |
| 9 🟡 | deux commentaires portant une date au lieu d'un renvoi | les deux renvoient maintenant à la story ; et la story dit explicitement lesquels de ses titres sont les mots de l'utilisateur |
| 10 🟡 | quatre chiffres du compte rendu qui ne se reproduisaient pas | **toutes** les mesures de ce document ont été reprises, sur l'arbre final |
| 11 🟡 | une troisième porte sur `nothing stands on`, sans test et non déclarée | déclarée dans `caught-first.test.ts`, et **jouée** par un test : une carte que le validateur accepte, qui tue sa cible puis y accroche une réaction |
| 12 🟡 | deux cartes différentes appelées `cycle` | la carte d'essai de la 3.10 s'appelle `waking` ; le nom reste à la vraie carte |
| 13 🟡 | les dates écrites étaient en avance d'un jour | corrigées dans les trois fichiers de la story et dans le glossaire |

### Sur le `role: "minion"` de *Nécrose*, et pourquoi il ne se mesure pas sur la carte

Le retirer de `druid.json` ne fait toujours échouer aucun test, **et c'est exact** : avec les cartes de ce dépôt, **aucune mort de héros n'arrive jamais jusqu'à une réaction.** Un héros frappé meurt et la partie s'arrête *avant* que les réactions ne soient lues ; le poison fait de même ; et aucune carte livrée ne peut nommer un héros.

La règle du moteur, elle, est éprouvée : `triggers.test.ts`, *« does not hear a HERO die »*. Elle emploie une carte d'essai, `regicide`, qui tue le héros d'en face **par un effet de carte** — le seul chemin qui ne termine pas la partie sur le coup. Retirer `role` de la carte d'essai fait échouer ce test, nommément.

Le mot reste sur la carte parce que le document l'imprime. **Il est fidèle, pas mesurable.**

## Ce que j'ai vérifié moi-même, et comment

### Les mutations — dix-neuf lignes cassées, une par règle

Chaque ligne a été réécrite dans son fichier, les 1836 tests lancés, le nombre d'échecs relevé, puis le fichier **restitué depuis une copie gardée hors du dépôt**. Aucun de ces chiffres ne vient du compilateur : vitest ne vérifie pas les types.

| La ligne cassée | Tests qui s'en aperçoivent |
|---|---|
| `watchers()` ne lit plus la seconde source | **15** |
| une réaction portée par le camp n'agit de nulle part | **7** |
| une réaction posée ne reçoit jamais sa date | **7** |
| le cadavre n'est jamais remis sur sa case | **5** |
| le premier choix est tiré sur le vrai plateau | **5** |
| la date de fin est lue un cran trop tôt : la réaction lâche avant la fin du tour d'en face | **4** |
| le garde-fou ne reconnaît **aucune** réaction posée | **3** |
| une réaction dont la pièce est partie est gardée | **2** |
| le validateur accepte de nouveau une réaction que rien n'arrête | **2** |
| **le garde-fou ne distingue pas deux réactions accrochées** | **1** — le test que la relecture a demandé |
| le cadavre est remis **par-dessus** une pièce vivante | **1** |
| la case retenue est ignorée à la lecture | **1** |
| la case retenue n'est jamais écrite | **1** |
| **le bloquant revient** : deux formes de durée sur trois | **1** |
| la carte d'essai perd son `role: minion` | **1** |
| l'import circulaire de `effect.ts` revient | **26** |

Et les trois règles écrites **sur les cartes de données** :

| La règle retirée de `druid.json` | Tests |
|---|---|
| *Cycle* veille **deux** de tes tours *(ramené à un)* | **2** |
| *Cycle* ne réagit qu'à **tes** unités *(`whose: friend`)* | **1** |
| *Nécrose* ne réagit qu'aux **minions** *(`role: minion`)* | **0** — voir la note ci-dessus : aucune mort de héros n'arrive jamais jusqu'à une réaction, avec les cartes de ce dépôt |

### À la main, dans le terminal

`npm run match` : plateau posé, deux cristaux noirs gagnés, *Nécrose* jouée, le piquier tue l'orc sur c4 — et le spore pousse sur c4.

## Ce sur quoi je demande au relecteur d'insister

1. **La phrase du rejeu, ce qu'il en reste.** Elle ne ment plus — `lower reacts from d1 to killed on c4` au lieu de *« lower's piece on d1 »* —, mais elle ne dit toujours pas **quelle carte** a réagi, parce que l'événement `triggered` ne le porte pas. L'ajouter est une décision sur la forme de l'événement, et l'écran de l'Epic 4 en aura besoin pour surligner la carte qui part. **Laissé ouvert.**

2. **Le `role: "minion"` de *Nécrose*, qui ne se mesure pas.** J'affirme qu'aucune mort de héros n'atteint jamais une réaction avec les cartes livrées. C'est un raisonnement sur **quatre** chemins — le coup, la sanction, le poison, l'effet d'une carte — et non une mesure. Si l'un m'échappe, le mot redevient une règle tenue par rien.

3. **`turns: 4` sur *Cycle*.** Deux de tes tours, c'est quatre fois que la main change : ton tour, celui d'en face, ton tour suivant, celui d'en face encore. Le nombre est juste dans les deux sens, mais c'est un calcul, et deux tests seulement le tiennent.

4. **La créature de *Cycle*.** `cross:1` et vitesse 1 : les deux chiffres sont inventés, le document ne dit que *« une petite, qui occupe la case et ne tire pas »*.

5. **Deux fautes de ma part pendant la reprise**, réparées toutes les deux, mais à vérifier dans le `git diff` :
   - j'ai lancé `git checkout` sur `triggers.test.ts`, qui n'était pas commité : les quinze tests de la story y ont été effacés et je les ai **réécrits** de mémoire. Ce fichier mérite d'être relu comme s'il était neuf ;
   - un `find` trop large m'a fait écraser `packages/engine/src/board/text.ts` avec le contenu de `match/text.ts`. Il était commité et propre, donc restitué depuis `HEAD` — mais c'est à vérifier.

## Ce qui n'a pas été fait

- **Rien de la story n'est laissé de côté.**
- **Les trois autres cartes noires du Druide** — *Décomposition*, *Pourriture*, *Terreau*, *Ronces* — ne sont pas écrites : elles demandent d'autres mécaniques, et la story le dit.
