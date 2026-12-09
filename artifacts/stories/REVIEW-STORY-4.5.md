# Review — STORY 4.5 : Le texte des cartes

> **Ce lot a commencé sans story**, le 2026-12-07 : il partait d'une relecture de phrases françaises. La passe 1 en a fait un défaut bloquant — neuf décisions de jeu n'avaient nulle part où être vérifiées —, et `STORY-4.5-le-texte-des-cartes.md` a été écrite **après** le code. Ce fichier s'appelait `REVIEW-LOT-texte-des-cartes-2026-12-07.md` et portait *« (hors story) »* dans son titre jusqu'à la clôture, le 2026-12-08.
>
> **Il porte onze passes, à la suite, et chacune garde son propre statut.** Celui qui suit est le statut de **la story**, et il fait foi.

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-08, à la passe 11

*Relu le 2026-12-07. 16 fichiers, aucun commité. **Onze passes**, la dernière le 2026-12-08.*

> ⚠️ **Aucun statut n'a été posé par cette relecture**, et aucun n'avait à l'être : ce lot n'est pas une story. Les trois fichiers de la story 4.4 gardent les statuts qu'ils portaient (`STORY` ✅ DONE, `HANDOVER` ✅ DONE, `REVIEW` ✅ DONE), et **le lot n'en modifie aucun** — vérifié sur le `git diff` des deux fichiers de la 4.4, qui ne touche aucune ligne `## Statut`.

## Verdict : ❌ NON CONFORME

Le **lot A** (les trois mineurs de la passe 9) est juste, complet et mesuré : rien à y reprendre. Le **lot B** ne tient pas : la phrase écrite à la main du **Cycle** dit une chose fausse sur le moment où la carte écoute, celle de l'**Animation** peut mentir sans qu'aucun test ne s'en aperçoive — **je l'ai mesuré, zéro rouge** —, et la carte `awaken/2.json` a été **élargie sans aucune nécessité** : j'ai prouvé que la phrase ne dépend pas d'elle.

## Les mesures — **les miennes, prises après avoir lu le code**

Docker démarré, `npm run db:start` lancé, `.env.local` présent.

| Commande | Résultat obtenu | Ce que le compte rendu annonçait |
|---|---|---|
| `npm test` *(via `npx vitest run --reporter=json`)* | **2780** verts / 0 rouge · **87** fichiers de test | 2780 / 87 ✅ |
| `npm run coverage` | **100 %** — 4506 instructions · 3099 branches · 824 fonctions · 3810 lignes | identique au caractère ✅ |
| `npm run typecheck` | 0 erreur | ✅ |
| `npm run typecheck:engine` | 0 erreur | ✅ |
| `npm run lint` | 0 erreur | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:reset` puis `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 ✅ |
| `npm run write-card-seed` | le fichier réécrit est **identique octet pour octet** à celui du lot | — |
| la base après `db:reset` | **39** lignes `card` en `local`, **39** en `prod` · `awaken` v1 **et** v2 · **0** partie `local` non livrée | 39 ✅ |

**Les sept mesures du compte rendu sont exactes.** C'est la seule partie du lot B que je n'ai rien à reprendre.

> ⚠️ **Ce que j'ai fait à la base, et qu'il faut savoir** : la consigne me demandait de vérifier `db:reset`, donc je l'ai lancé — il **efface et rejoue toutes les migrations**. La table `match` ne portait aucune partie `local` non livrée après (0), ce qui est l'état que le compte rendu de la 4.4 décrivait avant. Je n'ai créé aucune partie, et je n'ai jamais tapé `--scope prod`.

---

## Constats bloquants

| # | Où | Ce que j'ai trouvé | Ce que j'ai mesuré pour le dire | Ce que ça coûte |
|---|---|---|---|---|
| **1** | `packages/card-text/src/languages/fr.ts:233-236` · `en.ts:202-208` | **La phrase de l'Animation peut mentir, et aucun test ne le voit.** J'ai mis `range: 3` dans `packages/cards/awaken/2.json`, **rejoué `npm run write-card-seed`**, et lanctoute la suite : **0 rouge sur 2780**. Les deux phrases continuent de dire *« jusqu'à portée 4 du héros »* / *« up to 4 away from your hero »*, et le dépôt est vert à 100 % de couverture | `npx vitest run` complet, mutation isolée : **FAILED 0**. *(Sans régénérer le seed, 2 rouges — mais ce sont les deux tests du seed, qui disent « la donnée a changé sans que le SQL suive », **pas** « la phrase mente ».)* | Le compte rendu affirme que le prix de `spellSays` *« est payé par un test qui épingle la forme de la carte en même temps que la phrase »*. **Pour l'Animation, ce test n'existe pas.** Le garde-fou annoncé ne couvre que le Cycle |
| **2** | `packages/card-text/src/languages/fr.ts:248-250` · `en.ts:217-222` | **La phrase du Cycle est fausse.** Elle dit *« Pendant vos deux prochains tours, quand une unité amie meurt »* / *« For your next two turns »*. Le Cycle veille **4 prises de main** (`cycle/1.json`, `turns: 4`), soit **vos deux tours ET les deux tours adverses** — et c'est pendant le tour adverse qu'une unité amie meurt le plus souvent. La phrase que le lot supprime, elle, était juste : *« Jusqu'à la fin du deuxième tour adverse »* | `packages/engine/src/match/triggers.ts:363` — **le seul filtre par camp porte sur `turnBegan`** : `event.type === TURN_BEGAN && event.side === carrier.side`. Un `killed` n'est filtré par aucun camp, donc la réaction part quel que soit le tour. Le test `classes.test.ts` « *HEARS NOTHING WHEN AN ENEMY DIES* » confirme que le seul filtre est `whose: 'friend'`, pas le tour | Le joueur croira que sa carte ne fait rien pendant le tour d'en face. C'est la règle de compréhension de la 4.1.6 retournée contre elle : la phrase est lisible **et fausse**, ce qui est pire qu'une phrase illisible |
| **3** | `packages/cards/awaken/2.json` *(fichier neuf)* | **La carte a été élargie sans que la phrase l'exige — je l'ai prouvé.** J'ai **retiré `awaken/2.json`** (la carte revient donc à v1, qui exige un bois) et relancé les tests de `packages/card-text` : **0 rouge**, et les deux feuilles commitées `cards.en.txt` / `cards.fr.txt` sont inchangées. La raison est dans `text.ts:152-158` : `spellSays` **remplace tout le sort**, donc le texte ne lit ni `must` ni `name` | `mv packages/cards/awaken/2.json … && npx vitest run packages/card-text` → **FAILED 0**. Fichier remis | Le compte rendu justifie `awaken/2.json` par *« la donnée était plus stricte que la conception »*. Ce n'est pas la question : **la donnée n'avait aucun besoin de bouger**. Ce qui a bougé, c'est le jeu — voir le constat 4 |
| **4** | `packages/cards/awaken/2.json` — le choix, `must`/`name` retirés | **Conséquence de jeu, non déclarée : on peut désormais brûler 6 cristaux blancs pour rien.** En v1, le choix exigeait `must: ["hasGround"], name: "wood"` : l'écran n'offrait que des cases portant un bois, et cliquer ailleurs donnait un **refus** (`badChoice`) — rien n'était dépensé. En v2 **toute** case à portée 4 est cliquable ; si ni elle ni ses voisines ne portent de bois, la **zone** rend vide et le moteur ne dit que `noSquareToTouch` | `packages/engine/src/match/spell.ts` — `CARD_PLAYED` et `CRYSTALS_SPENT` sont émis **lignes 147-148**, `NO_SQUARE_TO_TOUCH` **ligne 345**. Le glossaire le dit mot pour mot : *« les cristaux partaient, la carte aussi »* · *« Pas un refus »* | **C'est une décision de jeu**, et elle n'appartient pas au développeur. Rien ne la déclare — ni le compte rendu *(qui parle d'une donnée « plus stricte que la conception »)*, ni une story, ni `Docs/classes/druid.md`, qui n'a pas été touché et ne mentionne aucune version 2 |
| **5** | tout le lot B | **Aucune ligne du lot B n'est écrite dans une story.** Quatre décisions de jeu sont attribuées à l'utilisateur et datées du 2026-12-07 — la suppression de la phrase de portée, les deux phrases dictées de l'Animation, *« jusqu'à portée »*, la phrase du Cycle — et **toutes ne vivent que dans des commentaires de code** | `grep -rn "spellSays"` → **6 fichiers, tous du code**. `grep -rn "Illisible également\|pas à portée X\|strictement rien dire" Docs artifacts` → aucune trace, sauf une citation de 2026 sans rapport dans `REVIEW-STORY-3.17.md:209` | `story-workflow.md` l'interdit nommément : *« Toute phrase attribuée à l'utilisateur s'écrit dans la story ou dans `Docs/PRD.md`, avec sa date et ses mots à lui. **Un commentaire de code ne compte pas.** »* Et : *« une attribution invérifiable vaut une attribution fausse »*. Le relecteur suivant n'aura aucun moyen de distinguer ces quatre décisions de décisions inventées |
| **6** | `Docs/moteur/lire-une-carte.md` — **absent du lot** | **Le document de référence de ce sous-système mente en quatre endroits.** `language.md` le nomme comme *« le détail »* de la lecture d'une carte. (a) **ligne 177** donne `awaken: { … instead: { raise: '{where} s'anime.' } }` comme l'exemple d'`instead` — l'Animation **n'a plus d'`instead`** ; (b) **ligne 182** décrit ce que `raise` produit pour l'Animation : plus aucune carte ne le produit ; (c) **lignes 76-86** montrent deux cartes rendues, dont le **Cycle sur quatre lignes emboîtées** — il en fait **une** depuis ce lot — et la Vieille souche en *« à portée 4 »* ; (d) **`spellSays` n'y est écrit nulle part** | Lecture du fichier, confrontée à `cards.fr.txt` du lot. Les deux blocs d'exemple ne sont reproductibles par aucune exécution | `doc-du-moteur.md` : *« Aucun exemple écrit de tête »*, *« Les exemples touchés marchent encore »*, mise à jour **dans le même commit**. Et `language.md` : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »* — `spellSays` est un terme du domaine et **n'est ni dans `language.md` ni dans `lire-une-carte.md`** |

---

## Constats majeurs

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **7** | `packages/card-text/src/languages/fr.ts:110-111` | **La citation que le compte rendu dit avoir supprimée est toujours là.** Il écrit : *« J'ai supprimé une citation attribuée à l'utilisateur dans `text.ts` — il ne la reconnaît pas […] Vérifie qu'il n'en reste aucune trace »*. Elle survit **dans un fichier du même lot**, deux lignes au-dessus des modèles qu'elle était censée justifier : `// ⚠️ **Les mots de l'utilisateur**, le 2026-11-13 : *« "A une portée de 4 / cases ou de x cases dans une direction" est correct »*.` *(mon premier `grep` l'avait ratée : le commentaire coupe la phrase sur deux lignes)* | Le dépôt cite maintenant, comme autorité, une phrase que l'utilisateur ne reconnaît pas — **et** les six modèles qu'elle surplombe ne la suivent plus du tout, puisqu'ils ont été récrits en *« Frappe … »*. Le commentaire dit donc le contraire de la ligne qui le suit |
| **8** | `packages/card-text/cards.fr.txt` · `cards.en.txt` — Pavois, Banneret, Chambellan, Confesseur, Héraut, Fou du Roi | **Six cartes ont perdu l'information « cette pièce ne frappe rien », et rien ne la remplace.** `statsOf` n'imprime une étiquette `Portée …` que si `coverage` existe ; la phrase `reach.nothing` est supprimée. Un joueur lit désormais *« Pavois — Créature — 2 cristaux gris / Déplacement 1 · Armure 3 »* et **ne peut pas savoir** qu'il ne frappe rien. Le test qui tenait cette information a été supprimé avec son commentaire : *« Une créature sans portée imprimée le DIT depuis le 2026-11-13 : c'est une information, pas un silence. Six cartes du dépôt la portent. »* *(`text.test.ts`, lignes retirées)* | La décision de l'utilisateur, telle que le compte rendu la rapporte, est *« la portée redevient une étiquette »*. **Une étiquette absente n'est pas une étiquette.** Ces six cartes sont parmi les 31 que le développeur déclare n'avoir pas relues ; l'effet de bord n'est signalé nulle part |
| **9** | `packages/card-text/src/dictionary.ts:133-138` · `languages/fr.ts:118-123` · `en.ts:109-114` | **Douze modèles morts, récrits dans le même lot.** Plus rien n'appelle `say(pen, 'reach.*')` — `grep -rn "reach\." packages/card-text/src apps/web` ne rend que la liste `PHRASES` et un commentaire. Le compte rendu écrit *« Les modèles `reach.*` restent écrits »*, ce qui laisse croire qu'ils n'ont pas bougé : **les douze ont été réécrits** (*« A une portée de … »* → *« Frappe … »*, *« Has a reach of … »* → *« Strikes … »*) | C'est exactement le piège que le dépôt connaît : du code mort que **la couverture compte comme exécuté** parce que le test de complétude parcourt la liste. Douze phrases que personne ne peut lire, que rien n'éprouve, et dont le commentaire de `dictionary.ts:131-132` dit encore l'inverse de la décision du jour : *« **Ce qu'une portée VEUT DIRE**, une phrase par forme. L'étiquette « Portée rayon 4 » ne dit rien à qui n'a jamais joué (2026-11-13) »*. La justification donnée — *« le jour où un écran en redemanderait une »* — est une prédiction, pas un besoin |
| **10** | `packages/card-text/src/languages/fr.ts:67` · `en.ts:69` · `text.test.ts:622-631` | **Un cinquième changement, absent du tableau des quatre.** Le modèle `freed` est récrit dans les deux langues (*« n'est plus tenue par l'autre camp »* → *« devient accessible à votre héros …, même si l'ennemi la tient »*), et **son test a été remplacé** : `held({ does: 'freed' })` a disparu au profit d'un appel à sujet `square`, avec un commentaire qui déclare l'ancien test absurde. Le compte rendu du lot B annonce **quatre** changements et n'en dit rien | Le changement est bon sur le fond — `freed` se pose bien sur une case —, mais c'est **un écart non déclaré**, et il touche le Confesseur, une des 31 cartes non relues. La règle : *« Un écart tu, découvert par le relecteur, est un défaut majeur »* |
| **11** | `packages/card-text/src/every-card.test.ts:133-141` | **Le garde-fou du Cycle ne garde pas ce que son titre annonce.** Le test s'appelle *« is the only card of the repository whose reaction poses a reaction »*, mais il compte les **deux occurrences de la chaîne `"does":"watch"` dans le JSON sérialisé** des effets. Deux `watch` **côte à côte**, sans aucun emboîtement, le feraient échouer tout autant. Et il **ne relie rien à `spellSays`** : rien n'empêche une troisième carte d'écrire sa phrase à la main sans justification | Il fonctionne pour la mutation grossière — je l'ai cassé : en remplaçant la réaction interne par un `summon`, **1 rouge, nommément lui**. Mais il ne protège **aucun chiffre** de la phrase : la durée, la portée, l'armure et la forme du Cycle peuvent toutes bouger sans qu'il bronche *(constat 1, même démonstration sur l'Animation)*. `JSON.stringify` y est appelé deux fois sur la même valeur dans une seule expression |

---

## Constats mineurs

| # | Où | Ce que j'ai trouvé |
|---|---|---|
| **12** | `en.ts:205` | **Deux façons de dire une portée dans la langue de base.** La phrase dictée de l'Animation écrit *« up to 4 away from your hero »* ; les 20 autres cartes écrivent *« within 4 of your hero »* (`target.range`). `language.md` : *« un concept, un mot, jamais de synonyme »* — et `en` est la langue de base depuis le 2026-11-03 |
| **13** | `fr.ts:234` | **« du héros » au lieu de « de votre héros ».** Toutes les autres cartes françaises disent *« de votre héros »* ; la phrase dictée de l'Animation dit *« jusqu'à portée 4 du héros »*. Dans un jeu à deux camps, « le héros » ne dit pas lequel |
| **14** | `en.ts:206` | *« creatures of yours, 1 armour, striking their 4 neighbouring squares »* — *« creatures of yours »* et *« 1 armour »* (sans nom, là où l'étiquette dit *« Armour 1 »*) sont de l'anglais maladroit pour la langue de base. Et la phrase **répète l'étiquette** qui est juste au-dessus (`Portée croix 1 · Armure 1`) |
| **15** | `fr.ts:223-232` | **Le commentaire de l'Animation se contredit.** Son premier paragraphe explique le modèle qu'on abandonne et cite `Docs/classes/druid.md` comme source de la phrase ; le second dit que les deux phrases sont **dictées par l'utilisateur**. Les deux ne peuvent pas être la source |
| **16** | `fr.ts:230` vs `text.test.ts:53` vs le compte rendu | **Trois comptes pour le même fait.** `fr.ts` : *« après quatre formulations refusées »* · `text.test.ts` : *« après trois formulations refusées »* · le compte rendu : *« trois formulations successives refusées »*. Un des trois est faux, et aucun n'est vérifiable *(constat 5)* |
| **17** | `every-card.test.ts:69` | **Le filtre des mots interdits s'est rétréci.** `à portée 0` → `jusqu’à portée 0`. Il ne reste aucun modèle qui produise *« à portée 0 »* sans *« jusqu'à »*, donc il n'y a pas de fuite aujourd'hui ; mais le filtre ne rattraperait plus un retour en arrière sur `target.range` |
| **18** | `artifacts/stories/HANDOVER-STORY-4.4.md` | **Aucune mesure du lot B n'est consignée.** Le compte rendu ajoute la table de la passe 8 (mineur 40, correct), mais les mesures du lot B ne vivent que dans le message au relecteur. Les chiffres de la table de la passe 8 — 2779 verts, 4509·3101·823·3813 — **ne sont plus reproductibles** : l'arbre a bougé, et je mesure 2780 et 4506·3099·824·3810 |

---

## Les trois mineurs du lot A — **vérifiés un par un**

| | Ce qui était demandé | Tenu ? | Preuve |
|---|---|---|---|
| **40** | une table de mesures sous « La passe 8 », comme aux passes 6 et 7 | ✅ | `HANDOVER-STORY-4.4.md`, section « Les mesures de la passe 8 », sept lignes, dont le **2779** qui manquait |
| **41** | récrire la phrase du « 2 rouges » | ✅ | La phrase dit maintenant que la brisure changeait deux choses, donne la mesure de la passe 9 — **4 rouges sur 7** pour la fabrique mémorisée, **survit** pour le store paresseux — et sépare les deux preuves dans une table. Les deux chiffres sont **mot pour mot** ceux de `REVIEW-STORY-4.4.md:929-933`, donc l'attribution est bonne |
| **42** | supprimer « instantané » des six endroits | ✅ **six, et pas un septième** | `git grep "instantané" HEAD` rend **6** emplois au sens de la D8 : `Docs/architecture.md:595`, `HANDOVER:407`, `STORY:75`, `STORY:111`, `card-store-db.test.ts:108`, `card-store.ts:25`. Dans l'arbre de travail : **0**. Les trois restants n'ont aucun rapport — l'entrée de glossaire de `parler-clair.md:19`, un *« mourir instantanément »* d'une étude sur Hearthstone, et `Docs/TODO/cache-components.md:24`. `.claude/rules/language.md:359`, septième emplacement du constat 37, était déjà corrigé dans `HEAD` |

**Et aucun autre mot interdit n'est entré** : j'ai relu les 40 entrées de `parler-clair.md` contre les commentaires neufs du lot. *« Une brisure »*, employée trois fois dans le compte rendu pour « casser une ligne exprès », n'est pas dans la liste — mais c'est un nom abstrait inventé là où le dépôt écrit déjà *« casser la ligne »*. À surveiller, pas un constat.

## Ce qui est bien fait

- **Les sept mesures du compte rendu sont exactes**, au caractère près sur la couverture. C'est rare et ça se dit.
- **`npm run write-card-seed` est reproductible** : relancé, il réécrit le fichier **octet pour octet**. Les 39 versions × 2 environnements sont en base, `awaken` v1 **et** v2, et `db:test` passe à 120.
- **Le lot A est complet et honnête**, mineur 41 compris — le développeur y écrit noir sur blanc que sa propre mesure était mauvaise et pourquoi, et il reprend celle du relecteur sans l'arrondir.
- **Le faux test qu'il a signalé lui-même était bien un faux test**, et il l'a nommé correctement : l'assertion du Cycle était vraie, le titre faux. Ce qu'il a mis à la place *(la Vieille souche dans `card-text.test.tsx`)* mesure bien un retrait, cette fois pour de vrai.
- **La reprise de `freed`** est juste sur le fond : la phrase a maintenant une case pour sujet, ce que le glossaire exige. Seul son silence est en cause *(constat 10)*.

## Ce que je recommande, la plus grave d'abord

1. **Corriger la phrase du Cycle** *(bloquant 2)* : elle doit dire que la carte écoute aussi pendant les tours adverses. *« Jusqu'à la fin du deuxième tour adverse, quand une unité amie meurt… »* est juste, et c'est ce que le lot a supprimé.
2. **Rendre `awaken/2.json` à l'utilisateur** *(bloquants 3 et 4)* : la phrase ne dépend pas de ce fichier — c'est mesuré. Soit on le supprime et on écrit *« Choisissez une case qui contient un bois, jusqu'à portée 4 »*, soit on garde l'élargissement **et on le présente comme ce qu'il est** : on pourra désormais perdre 6 cristaux blancs sur une case nue. Ce choix-là n'est pas celui du développeur.
3. **Donner un garde-fou à chaque `spellSays`** *(bloquant 1)* : épingler, à côté de la phrase, **les chiffres de la carte que la phrase énonce** — la portée 4, l'armure 1, la forme croix 1 pour l'Animation ; la durée pour le Cycle. Un test qui ne tient que l'emboîtement laisse passer tout le reste, et je l'ai prouvé avec zéro rouge.
4. **Écrire le lot B dans une story** *(bloquant 5)*, avec les quatre décisions, leur date et les mots entiers de l'utilisateur. Quatre décisions de jeu ne peuvent pas vivre dans des commentaires.
5. **Mettre `Docs/moteur/lire-une-carte.md` à jour** *(bloquant 6)* : les deux blocs d'exemple rejoués, la section `instead` corrigée, `spellSays` documenté — et l'entrée de glossaire de `.claude/rules/language.md`.
6. **Retirer la citation survivante de `fr.ts:110-111`** *(majeur 7)*, et le commentaire de `dictionary.ts:131-132` qui affirme encore la décision du 2026-11-13.
7. **Trancher le cas des six cartes sans portée** *(majeur 8)* : soit une étiquette pour « ne frappe rien », soit la décision assumée de ne rien dire — mais pas un silence par effet de bord.
8. **Décider du sort des douze modèles `reach.*`** *(majeur 9)* : les supprimer, ou dire quel écran en a besoin et quand. Les récrire alors que rien ne les imprime ne vaut rien.
9. **Déclarer le changement de `freed`** *(majeur 10)*, et resserrer le test du Cycle *(majeur 11)*.
10. Les mineurs 12 à 18 dans le même passage : un concept, un mot — dans les deux langues.

---

# La passe 2 — le 2026-12-07

*Relu après les corrections annoncées. **Le lot est devenu la story 4.5**, écrite après le code, donc cette passe est aussi la relecture de cette story.*

## Statut : ❌ NON CONFORME — **2 bloquants, 3 majeurs, 6 mineurs**

> ⚠️ **Aucun statut n'a été modifié.** `STORY-4.5-le-texte-des-cartes.md` reste en l'état, et les trois fichiers de la story **4.4** gardent leur ✅ DONE — vérifié ligne à ligne : `git diff` sur `STORY-4.4-les-cartes-en-base.md` et `HANDOVER-STORY-4.4.md` ne touche **aucune** ligne `## Statut`.

**Les six bloquants de la passe 1 sont traités, cinq entièrement et un à moitié.** Mais trois choses que le compte rendu affirme ne se vérifient pas : le majeur 10 n'est **pas** déclaré là où le compte rendu dit qu'il l'est, le document de référence porte une table de **mesures fausses** que j'ai refaites, et les deux fichiers qui **définissent** `spellSays` disent qu'une seule carte s'en sert alors que deux le font.

## Les mesures — les miennes, prises après avoir lu le code

Docker démarré, `npm run db:start` lancé, `.env.local` présent.

| Commande | Résultat obtenu | Ce que le compte rendu annonçait |
|---|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | **2781** verts / 0 rouge · **87** fichiers | 2781 / 87 ✅ |
| `npm run coverage` | **100 %** — 4506 instructions · 3099 branches · 824 fonctions · 3810 lignes | identique au caractère ✅ |
| `npm run typecheck` | 0 erreur | ✅ |
| `npm run typecheck:engine` | 0 erreur | ✅ |
| `npm run lint` | 0 erreur | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run write-card-seed` | le fichier réécrit est **identique octet pour octet** à celui du lot | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 ✅ |
| `documented-paths` + `documented-errors` | **231** verts *(52 + 179, comptés sur le rapport JSON)* | 231 ✅ |
| la base | **39** cartes `local`, **39** `prod` · **0** partie `local` non livrée | 39 ✅ |

**Les dix mesures du compte rendu sont exactes.** Je n'ai créé aucune partie, et je n'ai jamais tapé `--scope prod`. L'arbre est rendu dans l'état où je l'ai trouvé : `git status --porcelain` donne les mêmes 17 modifiés et 3 neufs qu'à mon arrivée.

---

## Les dix-huit constats de la passe 1, un par un

| # | Tenu ? | Ce que j'ai mesuré |
|---|---|---|
| **1** 🔴 | ✅ **tenu** | J'ai refait les deux brisures moi-même, **en rejouant `write-card-seed`** : `range: 3` sur `awaken/2.json` → **1 rouge**, et c'est **nommément** `every-card.test.ts` *« keeps the hand-written sentences in step with the numbers on their card »* ; `turns: 2` sur `cycle/1.json` → **1 rouge, le même test**. J'avais 0 sur 2780 à la passe 1. ⚠️ **Mais le test ne tient que les chiffres** — voir le constat 22 |
| **2** 🔴 | ✅ **tenu, et la phrase neuve est juste** | Vérifié sur le moteur : `match/triggers.ts:363` ne filtre par camp que `TURN_BEGAN`, un `killed` ne l'est par aucun. `cycle/1.json` porte `turns: 4` sur la veille externe, soit quatre prises de main depuis votre tour = **vos deux tours et les deux tours adverses**, donc « jusqu'à la fin du deuxième tour adverse ». La veille interne porte `turns: 3` et `when: turnBegan`, filtré sur son camp, donc « au début de votre tour suivant ». Les **deux langues** le disent : FR *« Jusqu'à la fin du deuxième tour adverse, chaque fois qu'une unité amie meurt… »*, EN *« Until the end of the second opposing turn, whenever a friendly unit dies… »* |
| **3 · 4** 🔴 | ✅ **tenus** | L'utilisateur a tranché, et la décision est **retrouvable** : `STORY-4.5`, décision **D6**, qui donne les trois options présentées, sa réponse entière — *« Garder la version 2 »* —, la conséquence mesurée *(un clic raté coûte 6 cristaux blancs)* **et la règle qu'elle pose** : *« on choisit une case, pas un bois, et un clic qui ne lève rien est payé »*. `Docs/classes/druid.md:73` ne la contredit pas : il écrivait déjà *« Choisis une case »* |
| **5** 🔴 | ✅ **tenu** | `STORY-4.5-le-texte-des-cartes.md` existe, porte six décisions, chacune avec les mots de l'utilisateur et la règle qu'elle pose, et déclare elle-même être écrite après le code. ⚠️ **Une décision y manque** : celle de `freed` — constat 19 |
| **6** 🔴 | ⚠️ **à moitié tenu** | (a) et (b) ✅ : l'`instead` de l'Animation est retiré du document, et la ligne `raise` de sa table aussi. (c) ✅ **et j'ai confronté les deux blocs d'exemple aux fichiers engendrés** : `lire-une-carte.md:78-87` est identique, au caractère, à ce que `cards.fr.txt` porte pour la Vieille souche et le Cycle. (d) ✅ : `spellSays` a sa section *(`:191-207`)* et sa ligne au glossaire de `language.md:369`. **Mais** la table de mesures `:218-224` est maintenant fausse, et trois paragraphes de l'`instead` sont échoués sous le titre du `spellSays` — constat 20 |
| **7** 🟠 | ✅ **tenu** | Cherchée autrement que lui : par six fragments courts *(« A une portée de », « est correct », « 2026-11-13 », « portée de 4 », « tient les cases », « une seule ligne »)*, sur tout le dépôt, `.ts` `.tsx` `.md` `.json`. **Plus une trace dans le code.** Les seuls restes sont dans `artifacts/` : mon rapport de la passe 1, et `STORY-4.5:28`, qui cite la **formulation refusée** — pas l'attribution désavouée |
| **8** 🟠 | ✅ **tenu** | Posé à l'utilisateur, sa réponse est en **D2** avec la règle qu'elle pose : *« l'absence d'étiquette dit l'absence de portée »*. ⚠️ Une asymétrie qu'il n'a pas vue subsiste : la Nécrose et la Vieille souche portent le mot-clé **« Obstacle »**, le Pavois non — il imprime un déplacement et une armure, donc `keywordsOf` se taît. Je la signale sans en faire un constat : elle est dans le périmètre de sa réponse |
| **9** 🟠 | ✅ **tenu** | Les six `reach.*` sortent des **deux** langues et de `PHRASES` — `grep` sur `reach.ray|reach.cross|reach.star|reach.cone|reach.forwardDiagonals|reach.nothing` dans tout le dépôt ne rend **que** mon rapport de la passe 1. Le commentaire de `dictionary.ts` qui affirmait la décision du 2026-11-13 est parti avec eux. **Et le test de complétude ne les redemande pas** : `PHRASES` compte 56 entrées, et `npm test` est vert |
| **10** 🟠 | ❌ **PAS tenu** | `grep -n "freed\|accessible" artifacts/stories/STORY-4.5-le-texte-des-cartes.md` → **aucune ligne**. Le compte rendu écrit *« `freed` est déclaré — décision D3 de STORY-4.5 »* ; **D3 parle de « jusqu'à portée X » et ne mentionne pas `freed`** — constat 19 |
| **11** 🟠 | ✅ **tenu** | Cassé des deux façons que je lui avais demandées. **Deux `watch` côte à côte** *(un second effet `watch` copié sur la Nécrose, sans emboîtement)* : le garde-fou **reste vert**, seules les deux feuilles rougissent, ce qui est le résultat voulu. **Une troisième carte qui écrit sa phrase sans raison** *(`spellSays` posé sur l'Écorce dans les deux langues)* : **7 rouges**. Il lit bien la carte, plus un JSON sérialisé |
| **12 · 13 · 14** 🟡 | ✅ **tenus** | `en.ts` dit *« within 4 of your hero »*, comme les 20 autres cartes anglaises · `fr.ts` dit *« de votre héros »* · les chiffres de la créature ne sont plus répétés — `cards.fr.txt:11-13` porte l'étiquette `Portée croix 1 · Armure 1` et la phrase n'en reparle pas |
| **15** 🟡 | ✅ **tenu** | Le commentaire de l'Animation *(`fr.ts:209-214`)* ne donne plus qu'une source — les mots dictés — et renvoie à `STORY-4.5`. Plus de renvoi à `druid.md` comme source de la phrase |
| **16** 🟡 | ✅ **tenu, et c'est « trois » partout** | `grep -rn "formulations"` : `fr.ts:210` **trois**, `text.test.ts:54` **trois**, `STORY-4.5:23` **trois**, `HANDOVER:496` **trois**. Un seul chiffre, et il est vérifiable : les trois formulations et les trois refus sont dans la table de **D1** |
| **17** 🟡 | ✅ **tenu** | `every-card.test.ts:79` cherche de nouveau `portée 0` sans son « jusqu'à ». Et la régression qu'il doit voir est bien couverte : *« jusqu'à portée 0 »* contient *« portée 0 »* |
| **18** 🟡 | ✅ **tenu** | `HANDOVER-STORY-4.4.md:465-520` porte la section du lot, sa table des 18, ses mesures, et **en tête** la mise en garde que les chiffres de la passe 8 ne sont plus reproductibles |

**Quatorze tenus, trois mineurs tenus en bloc, un à moitié, un pas du tout.**

---

## Constats neufs — bloquants

| # | Où | Ce que j'ai trouvé | Ce que j'ai mesuré pour le dire | Ce que ça coûte |
|---|---|---|---|---|
| **19** | `artifacts/stories/STORY-4.5-le-texte-des-cartes.md` · `HANDOVER-STORY-4.4.md:493` | **Le majeur 10 n'est pas traité, et le compte rendu dit qu'il l'est.** Le changement de `freed` — la phrase récrite dans les deux langues *(« n'est plus tenue par l'autre camp » → « devient accessible à votre héros …, même si l'ennemi la tient »)* et **son test remplacé** dans `text.test.ts:622-631` — n'est déclaré **nulle part**. Le compte rendu l'attribue à la *« décision D3 de STORY-4.5 »* ; D3 est *« jusqu'à portée X, jamais à portée X »* et ne dit pas un mot de `freed` | `grep -n "freed\|accessible" artifacts/stories/STORY-4.5-le-texte-des-cartes.md` → **0 ligne**. Les six décisions de la story sont D1 portée-étiquette · D2 cartes sans portée · D3 « jusqu'à portée » · D4 `spellSays` · D5 les deux phrases de l'Animation · D6 `awaken/2.json`. Aucune n'est `freed` | `story-workflow.md` : *« Un écart tu, découvert par le relecteur, est un défaut majeur »* et *« Un défaut ne disparaît jamais en silence »*. Ici il ne disparaît pas en silence : **il disparaît sous une référence qui n'existe pas**, ce qui est pire — le relecteur suivant lira « D3 » et passera. C'est exactement la faute que la règle de la 4.1.1 décrit : *« une raison d'écartement est une affirmation comme une autre »*. La phrase neuve est **bonne**, et c'est tout ce qui sauve le fond : le Confesseur libère une case pour **votre héros**, et `board.freed(side)` porte bien le camp visé |
| **20** | `Docs/moteur/lire-une-carte.md:215-224` · `:209-213` | **Le document de référence porte une table de mesures fausse, et trois paragraphes échoués.** (a) `:221` annonce : *« l'effet ne lit plus la phrase de la carte → **3** rouges, dont « makes the Druid's woods awaken » »*. **J'ai refait la brisure : 1 rouge, et ce n'est pas ce test-là** — l'Animation n'a plus d'`instead`, donc le test nommé est **vert**. (b) `:215` titre *« Ce qui tient ces deux phrases »* et `:217` parle des *« deux phrases épinglées sur des littéraux »* d'`instead` : il n'en reste **qu'une**. (c) Trois paragraphes de la section `instead` — `:209` *« Le second n'était pas seulement mal dit »*, `:211` *« Les deux listes du moteur ne partagent aucun mot »*, `:213` *« Le modèle générique de `unground` »* — sont restés **sous le titre `## Et une carte peut écrire son sort en entier — CardName.spellSays »*. Et *« le second »* ne désigne plus rien : la table d'`instead` n'a plus qu'une ligne | Brisure 1, `text.ts:254`, le repli d'`instead` sur un effet retiré → **1 rouge** : *« the fr sheet committed beside this package… »*. `makes the Druid's woods awaken` **passe**. Brisure 2, `text.ts:432`, le même repli sur un changement → **3 rouges**, dont *« makes the Mage's wall lose the WALL »* : cette ligne de la table, elle, est juste. Fichier restauré | `doc-du-moteur.md` l'interdit nommément : *« Aucun exemple écrit de tête »*, *« Les exemples touchés marchent encore — donnés au moteur, pas relus »*, mise à jour **dans le même commit**. Les deux blocs d'exemple **ont bien été rejoués** *(constat 6c ci-dessus)*, et c'est la seule raison pour laquelle je ne fais pas de ce constat un reproche général : c'est la **table de mesures** et la structure des titres qui sont restées en arrière. Un lecteur qui casse cette ligne pour vérifier le document ne retrouvera pas son chiffre |

---

## Constats neufs — majeurs

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **21** | `packages/card-text/src/dictionary.ts:81` · `text.ts:153` | **Les deux fichiers qui définissent `spellSays` disent qu'une seule carte s'en sert. Deux s'en servent.** `dictionary.ts:81` : *« ⚠️ **Une seule carte en a besoin, et c'est pour une raison de forme** : le Cycle est une reaction qui pose une reaction »*. `text.ts:153` : *« Un seul carte en a besoin, le Cycle »*. L'Animation en porte une aussi, dans les deux langues, et c'est la **décision D5** du même jour | Le même lot écrit **« deux cartes »** trois fois ailleurs — `lire-une-carte.md:204`, `language.md:369`, `STORY-4.5` D4 — et **« une seule »** dans les deux endroits où un développeur va lire la définition du champ. C'est la forme exacte des mineurs 15 et 16 de la passe 1, corrigés ailleurs et réintroduits ici. Et le commentaire de `dictionary.ts:94-96` ne parle que du test de **forme** : il ne nomme pas celui des **chiffres**, qui est précisément celui qui paie le prix annoncé |
| **22** | `packages/card-text/src/every-card.test.ts:170-199` · `languages/fr.ts:216-217` · `en.ts:199-200` | **Le garde-fou ne tient que les chiffres ; tout le reste des deux phrases écrites à la main peut devenir faux.** Les deux phrases affirment aussi une **forme** *(« sur cette case et autour d'elle » = étoile 1)*, un **terrain** *(« les bois » = `name: wood`)*, une **occupation** *(« non occupés » = `must: empty`)*, un **camp** *(« une unité amie » = `whose: friend`)* et un **moment** *(« meurt » = `when: killed`, « au début de votre tour » = `turnBegan`)*. **Aucun n'est épinglé.** Mesuré, une mutation à la fois, sur `packages/card-text` : zone `star` → `cross` **0 rouge** · zone `range` 1 → 2 **0 rouge** · `must` sans `empty` **0 rouge** · `name` `wood` → `marsh` **0 rouge** · choix `from` `hero` → `self` **0 rouge** · Cycle `whose` `friend` → `enemy` **0 rouge** · Cycle `must` `empty` retiré **0 rouge** · Cycle `when` `killed` → `summoned` **0 rouge** · Cycle interne `turnBegan` → `entered` **0 rouge**. ⚠️ **Et sur la suite ENTIÈRE**, seed régénéré : `name` `wood` → `marsh` donne **3 rouges** dans `classes.test.ts`, `whose` → `enemy` **3 rouges**, `when` → `summoned` **2 rouges** — la donnée est donc tenue par les tests de jeu —, **mais `shape` `star` → `cross` donne 0 rouge sur 2781** | C'est le doute que le développeur formule lui-même, et il est fondé. Le titre du test — *« the numbers on their card »* — dit honnêtement ce qu'il couvre, et `STORY-4.5` D4 et `language.md:369` ne promettent pas plus que « les chiffres ». **Le défaut n'est donc pas une promesse trop forte, c'est un trou mesuré** : la forme de la zone de l'Animation peut passer de huit voisines à quatre sans qu'**aucun** test du dépôt ne bronche, et la phrase continuera de dire *« autour d'elle »*. Le remède est une ligne de plus dans le test des chiffres, où la forme, le terrain et le camp se lisent sur des littéraux |
| **23** | `packages/card-text/cards.fr.txt` · `cards.en.txt` — **les 38 cartes, lues en entier, dans les deux langues** | **J'ai jugé les 38 cartes dans chaque langue sur la règle de compréhension de la 4.1.6. Huit phrases françaises et neuf anglaises ne la passent pas** — la plupart d'avant ce lot, **cinq alourdies par D3**. Les voici : ⟨**Bois dur**, `fr:70` / `en:70`⟩ *« Une case libre jusqu'à portée 1 d'un minion ami jusqu'à portée 4 de votre héros devient un bois »* — **deux portées enchaînées**, illisible, et D3 a doublé la longueur du collage. ⟨**Clignotement**, `fr:27`⟩ *« une case libre que l'autre camp ne tient pas jusqu'à portée 3 de votre héros »* — « ne tient pas jusqu'à portée 3 » se lit comme *« ne tient pas jusqu'à une distance de 3 »* : **une régression de D3**, la négation et « jusqu'à » se percutent. ⟨**Retraite**, `fr:111`⟩ *« une case libre plus loin de chaque ennemi jusqu'à portée 2 de votre héros »*. ⟨**Bélier** `fr:108` et **Incendie** `fr:138`⟩ *« une case qui contient une forteresse jusqu'à portée 4 »* — la portée semble qualifier la forteresse. ⟨**Repousser**, `fr:105`⟩ *« Repoussez une unité ennemie jusqu'à portée 4 de votre héros **d'une case** »* — le complément de distance est rejeté après la portée. ⟨**Piège**, `fr:129` / `en:129`⟩ **27 mots avant le verbe « reçoit »**, et *« qui n'abrite personne »* / *« sheltering nobody »* est le mot du moteur *(`protectsNobody`)*. ⟨**Nécrose**, `fr:87` / `en:87`⟩ *« Un spore pousse sur une case **libre** où **se tient** ce minion »* — **une contradiction** : une case où quelqu'un se tient n'est pas libre. Le moteur veut dire « la case du mort, maintenant vide ». ⟨**Nécrose et Vieille souche en ANGLAIS**, `en:87` et `en:93`⟩ *« **Summon Necrosis** on a square… »* / *« **Summon Old Stump** on… »* — un verbe du code et un nom de carte donnés comme instruction, là où le français dit *« Un spore pousse… : il bloque le passage et ne bougera jamais »*. **L'anglais est la langue de base depuis le 2026-11-03**, et il est ici plus pauvre que sa traduction | La règle de la 4.1.6 vaut pour les 38 cartes, pas pour les trois que l'utilisateur a citées — et `language.md` dit que l'anglais est la **première** langue, pas la seconde. Aucune de ces phrases n'est un défaut d'implémentation : ce sont des **arbitrages de langue à poser à l'utilisateur**, comme les trois qu'il a tranchés aujourd'hui. Mais deux sont des **fautes** et pas des tournures : la contradiction de la Nécrose *(« une case libre où se tient ce minion »)*, dans les deux langues, et l'écart de richesse entre `en` et `fr` sur `summon`. ⚠️ **Et le lot a touché 17 de ces phrases sans les relire** : D3 a changé une incise dans 17 lignes des 38 cartes, et les cinq collisions ci-dessus sont ce que ça a produit |

---

## Constats neufs — mineurs

| # | Où | Ce que j'ai trouvé |
|---|---|---|
| **24** | `packages/card-text/src/text.test.ts:72-73` | **Un commentaire qui affirme l'inverse de la décision du jour.** L'assertion `'N'a aucune portée : …'` a bien été retirée, mais **les deux lignes de commentaire qui la justifiaient sont restées** : *« ⚠️ **Une créature sans portée imprimée le DIT** depuis le 2026-11-13 : c'est une information, pas un silence. Six cartes du dépôt la portent. »* C'est exactement ce que **D2** vient de défaire. Même forme que le majeur 7 de la passe 1, dans un fichier du même lot |
| **25** | `packages/card-text/src/every-card.test.ts:203-220` | **Le bloc de documentation d'`instead` décrit encore deux phrases, dont celle de l'Animation.** Il explique que `raise` ne sait dire que *« se lève en X »*, cite le refus du 2026-11-05, conclut *« D'où `CardName.instead`, et ces deux phrases épinglées sur des littéraux »* — et le `describe` qu'il surplombe s'appelle toujours *« the two cards that write their own sentence »*. L'Animation n'a plus d'`instead` : elle est dans ce `describe` par `spellSays`. Le commentaire est de plus **orphelin** depuis que le `said` qu'il précédait a déménagé en tête de fichier |
| **26** | `packages/card-text/src/dictionary.ts:77-96` · `text.ts:152-154` | **Les commentaires neufs sont écrits sans accents**, seuls de leur espèce dans des fichiers qui en portent partout ailleurs : *« dit a la main »*, *« une ligne par entree »*, *« au meme niveau »*, *« une reaction qui pose une reaction »*, *« d'emboitement »*, *« emboitees »*, *« l'utilisateur a releve »*, *« la Necrose »*, *« tres bien »*, *« une piece posee »*, *« il est paye »*, *« epingle »*, *« ecrite a la main »*, *« modeles »*. Et une faute d'accord : *« **Un seul** carte en a besoin »* |
| **27** | `STORY-4.5-le-texte-des-cartes.md:93-96` *(D5)* | **D5 déclare deux écarts à la dictée ; il y en a trois.** La dictée dit *« les bois **voisins** non occupés **autour de** cette case »* ; la phrase livrée dit *« les bois non occupés, **sur cette case et** autour d'elle »*. L'écart est **juste** — la zone est une étoile de portée 1 **centre compris**, donc la phrase est plus exacte que la dictée — mais il n'est pas déclaré, alors que les deux autres le sont, nommément |
| **28** | `apps/web/components/cards/__tests__/card-text.test.tsx:51-52` · `STORY-4.5:51-53` *(D2)* | **Deux citations coupées.** Le test cite *« Ca ne veut strictement rien dire »* — la phrase entière, qui est ailleurs dans le dépôt, continue par *« on est d'accord.. Personne n'est capable de comprendre ce que fait cette carte »*. Et la citation de D2 porte un `[…]` en son milieu. `parler-clair.md`, interdit n° 2 : *« Jamais une citation coupée. »* ⚠️ **Et deux citations neuves vivent dans le code** — `fr.ts:123` et `dictionary.ts:85` —, reproduites fidèlement dans la story, mais `story-workflow.md` demande que *« le code y renvoie, il ne la porte pas »*, ce que `fr.ts:209-214` fait très bien, lui |
| **29** | `artifacts/stories/` | **La story 4.5 n'a que deux fichiers sur trois, et son statut est un quatrième statut.** (a) Il n'y a **pas de `HANDOVER-STORY-4.5.md`** : le compte rendu de cette story vit dans `HANDOVER-STORY-4.4.md`, **un fichier déjà clos en ✅ DONE**, ce qui veut dire que le compte rendu d'une story ouverte est dans un document que personne ne doit plus modifier. Le contrôle que la règle impose en clôturant — `grep -H "^## Statut" artifacts/stories/*STORY-4.5*.md` — ne rend **qu'une ligne**, là où elle en exige trois. (b) Le statut est `🔨 **À RELIRE**` : **la table de `story-workflow.md` n'en connaît que trois**, ⏳ À VALIDER, 🔨 EN COURS, ✅ DONE. **Oui, c'est un défaut** — un vocabulaire inventé casse le seul contrôle automatique que le dépôt ait sur ses statuts, et ce contrôle est écrit en tête de la règle, en lettres capitales. L'état réel de la story est 🔨 **EN COURS** |

---

## Ce que j'ai cherché et n'ai pas trouvé

- **Un cinquième changement caché.** J'ai confronté l'arbre à `HEAD`, fichier par fichier, sur les 17 modifiés. Tout ce que j'y vois est déclaré soit dans `STORY-4.5`, soit dans la table des 18 du compte rendu, **sauf `freed`** *(constat 19)*. Les deux retouches de `card-store.ts`, `card-store-db.test.ts`, `Docs/architecture.md` et `STORY-4.4` sont le lot A de la passe 1, le mot « instantané » remplacé par ce qu'il voulait dire : rien de neuf.
- **Un mot du moteur qui aurait bougé.** Aucun fichier de `packages/engine` n'est touché, et `scripts/engine-reference.test.ts` est vert : les comptes de `Docs/moteur/reference.md` §8 n'avaient pas à changer. `spellSays` n'est pas un mot du moteur, c'est un champ d'une langue.
- **Un modèle `reach.*` encore demandé.** Ni écran, ni test, ni document *(constat 9)*.

## Ce qui est bien fait

- **Les dix mesures du compte rendu sont exactes**, au caractère près sur la couverture, et `write-card-seed` est reproductible octet pour octet. Deux passes de suite.
- **Le compte rendu dit lui-même que ses chiffres de la passe 8 ne sont plus reproductibles**, en tête de section. C'est rare et c'est la bonne façon de traiter un mineur 18.
- **La phrase du Cycle est vérifiée dans le moteur, pas devinée** : le développeur a lu `triggers.ts` avant de corriger, et il le dit. Sa phrase neuve est juste dans les deux langues.
- **Le garde-fou de la forme résiste aux deux brisures** que je lui avais demandées, et il porte sa raison écrite à côté de lui.
- **Les trois doutes qu'il demande d'examiner étaient les bons** — les 31 cartes, le périmètre du test des chiffres, les `reach.*`. Deux sur trois ont donné un constat *(22 et 23)*. Un compte rendu qui pointe ses propres trous fait gagner une passe.

## Ce que je recommande, la plus grave d'abord

1. **Déclarer `freed`** *(constat 19)* : une septième décision dans `STORY-4.5`, ou une section à part — le changement de phrase **et** le test remplacé. Et corriger la ligne 493 du compte rendu, qui renvoie à une décision qui ne le contient pas.
2. **Reprendre `Docs/moteur/lire-une-carte.md`** *(constat 20)* : refaire les deux brisures et écrire les chiffres obtenus *(j'ai mesuré 1 et 3)*, rendre les trois paragraphes d'`instead` à leur section, et récrire *« le second »*, qui ne désigne plus rien.
3. **Dire « deux cartes » là où la définition du champ se lit** *(constat 21)*, et nommer les **deux** tests qui paient son prix.
4. **Une ligne de plus dans le test des chiffres** *(constat 22)* : la forme de la zone, le terrain qu'elle nomme et le camp du Cycle, sur des littéraux. La forme passe aujourd'hui de huit voisines à quatre avec **0 rouge sur 2781**.
5. **Poser à l'utilisateur les huit phrases du constat 23**, en commençant par les deux qui sont fausses et non seulement lourdes : la contradiction de la Nécrose, et l'anglais qui dit *« Summon Necrosis »* là où le français explique ce qu'un spore fait.
6. Les mineurs 24 à 29 dans le même passage — et **mettre le statut de la story à 🔨 EN COURS**, ou écrire son `HANDOVER-STORY-4.5.md` et l'y laisser.

---

# La passe 3 — le 2026-12-07

*Relue après les corrections annoncées. La story 4.5 a maintenant ses trois fichiers.*

## Statut : ❌ NON CONFORME — **1 bloquant, 5 majeurs, 6 mineurs**

> ⚠️ **Aucun statut n'a été modifié.** Les trois fichiers de la story **4.4** gardent leur ✅ DONE — vérifié : `grep -H "^## Statut"` les rend inchangés. Les trois de la **4.5** restent en 🔨 **EN COURS**, parce qu'il reste des défauts.

**Les onze constats de la passe 2 sont traités, dix entièrement et un à moitié**, et le douzième — celui que le développeur déclare lui-même — est juste et bien traité. Mais le document de référence du sous-système, repris à la passe 1 *(bloquant 6)* puis à la passe 2 *(bloquant 20)*, **est redevenu faux par la décision D3 de cette passe-ci** ; une des trois fautes que D3 ter annonce corrigées ne l'est **que** dans la traduction, pas dans la langue de base ; et la moitié de la typographie que le développeur demande expressément de vérifier n'est tenue par **aucun** test sur 2782 — je l'ai prouvé, elle ne s'exécute jamais.

## Les mesures — les miennes, prises après avoir lu le code

Docker démarré, `npm run db:start` déjà actif, `.env.local` présent.

| Commande | Résultat obtenu | Ce que le compte rendu annonçait |
|---|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | **2782** verts / 0 rouge · **87** fichiers | 2782 / 87 ✅ |
| `npm run coverage` | **100 %** — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes | identique au caractère ✅ |
| `npm run typecheck` | 0 erreur | ✅ |
| `npm run typecheck:engine` | 0 erreur | ✅ |
| `npm run lint` | 0 erreur | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 ✅ |
| `documented-paths` + `documented-errors` | **231** verts *(52 + 179, comptés sur le rapport JSON)* | 231 ✅ |
| `vitest.config.ts` | **aucune modification** — `git diff` vide, donc **aucune exclusion neuve** | — |

**Les six mesures du compte rendu sont exactes, pour la troisième passe de suite.** Je n'ai créé aucune partie, je n'ai jamais tapé `--scope prod`, et je n'ai pas lancé `db:reset`.

---

## Les fichiers que j'ai écartés du périmètre, et pourquoi

Une autre session travaille dans le même arbre. J'ai regardé le diff de chacun des neuf fichiers signalés :

| Fichier | Ce que son diff contient | Verdict |
|---|---|---|
| `Docs/PRD.md` | deux lignes **ACTÉ** du 2026-12-07 sur le nombre d'exemplaires d'une carte dans un deck, et le deckbuilder sorti des exclusions du MVP | **hors périmètre** — rien sur le texte des cartes |
| `Docs/interface.md` | **deux lignes**, un renvoi vers `interface-attendus.md` | **hors périmètre** — j'ai vérifié qu'il ne parle pas des phrases d'une carte |
| `Docs/interface-attendus.md` *(neuf)* | la liste de ce que le joueur doit voir et faire | **hors périmètre** |
| `artifacts/README.md` · `EPIC-06` · `EPIC-07` · `etude-babylon-js.md` | une **renumérotation de stories** de l'Epic 5 | **hors périmètre** |
| `artifacts/epics/EPIC-05-ecran-de-jeu.md` | la maquette, les références d'interface, le deckbuilder | **hors périmètre** |
| **`apps/web/components/simulation/__tests__/screen.test.tsx`** | **une seule ligne** : la phrase du **Piège** passe de *« Une case libre dans votre camp, où aucun piège n'est déjà posé et qui n'abrite personne reçoit un piège… »* à *« Cette case reçoit un piège… »* | ⚠️ **DANS le périmètre de la 4.5** : c'est exactement D3 bis. **Non déclaré** — constat 34 |

### Les empreintes, à l'arrivée et au départ

| Fichier | md5 à l'arrivée | md5 au départ |
|---|---|---|
| `Docs/PRD.md` | `aee4fe5d…8ae4da` | **inchangé** |
| `Docs/interface.md` | `1a7d47cb…66a` | **inchangé** |
| `Docs/interface-attendus.md` | `1be4d1c47a083614c7e11832488359fc` | ⚠️ **`ed32b9c0508c5344d9401fb017adcbb5` — a changé** |
| `artifacts/README.md` | `707448bd…ed9d` | **inchangé** |
| `artifacts/epics/EPIC-05-ecran-de-jeu.md` | `a0550e39…3ca00` | ⚠️ **`3782dc8e56d4bd97f821c50a0a045324` — a changé** |
| `artifacts/epics/EPIC-06-…` | `360153ee…8dbc` | **inchangé** |
| `artifacts/epics/EPIC-07-comptes.md` | `e21cacb2…fa69e` | **inchangé** |
| `artifacts/etudes/etude-babylon-js.md` | `df86d794…7df80f` | ⚠️ **`103c344dc9902a7f65ba163ea17974bf` — a changé** |
| `apps/web/components/simulation/__tests__/screen.test.tsx` | `8e25b47c…7056` | **inchangé** |

⚠️ **Trois empreintes ont changé pendant ma relecture, et ce n'est pas moi.** Je n'ai ouvert aucun de ces fichiers en écriture. Pendant le même temps, `Docs/babylon/README.md` est apparu en modifié, `artifacts/etudes/etude-interface-duelyst.md` et `artifacts/etudes/references-ui/` en neufs, et **sept fichiers de `img/` en supprimés**. La session voisine travaille, et ce lot-là n'est pas jugé ici.

**Ce que j'ai touché, moi** : `packages/card-text/src/text.ts` et `packages/cards/awaken/2.json`, pour cinq brisures, **tous deux rendus octet pour octet** *(md5 confronté à ma copie de sauvegarde)*. Un fichier d'essai `probe.tmp.ts` a vécu trois secondes à la racine et a été supprimé — `git status` ne le voit pas.

---

## Les onze constats de la passe 2, un par un

| # | Tenu ? | Ce que j'ai mesuré |
|---|---|---|
| **19** 🔴 | ✅ **tenu** | `freed` a sa décision, **D4 bis** *(`STORY-4.5:119-134`)*, avec la phrase livrée, la raison *(contrôler une case veut dire une seule chose, PRD §4.1)* et la règle. **Et sa dernière affirmation est vraie** : `grep -rl '"freed"' packages/cards/` rend **un seul** fichier, `confessor/1.json` — donc récrire le modèle générique plutôt que donner une phrase à la carte est le bon choix. La ligne 493 du compte rendu, qui renvoyait à « D3 », a été récrite : l'entrée 19 du compte rendu dit maintenant *« Je l'avais annoncé décision D3, et D3 ne dit pas un mot de `freed` »* |
| **20** 🔴 | ⚠️ **à moitié tenu** | Les trois paragraphes échoués sont bien remontés dans la section `instead`, où `summon` a maintenant sa ligne — vérifié, `lire-une-carte.md:192-206`. **Mais j'ai rejoué les trois lignes de la table, une à une, et deux des trois chiffres sont encore faux** : ligne 1 annonce **3** rouges, je mesure **4** ; ligne 3 annonce **5**, je mesure **6**. Les tests **nommés** sont justes dans les trois cas. Détail au constat 31 |
| **21** 🟠 | ✅ **tenu** | `dictionary.ts:77-96` et `text.ts:152-155` disent **deux** cartes, et disent laquelle pour quelle raison — *« le Cycle est une réaction qui pose une réaction, et l'Animation empilait une phrase de vingt mots avant son verbe »*. ⚠️ Mais le même commentaire nomme **trois** tests là où trois documents en nomment **deux** — constat 35 |
| **22** 🟠 | ✅ **tenu, et j'ai refait sa pire mutation** | `shape: star → cross` sur `awaken/2.json`, **suite entière** : **3 rouges**, dont **nommément** `every-card.test.ts` *« keeps the hand-written sentences in step with the SHAPE and the words on their card »*. Les deux autres sont la paire habituelle du seed *(« la donnée a changé sans que le SQL suive »)*. Elle donnait 0 sur 2781. **J'ai aussi cherché un dixième trou** : ajouter `must: ['empty']` au choix de l'Animation — la phrase continuerait de dire *« Choisissez une case »* — donne **1 rouge** utile, `classes.test.ts` *« AWAKEN FINDS NOTHING, AND SAYS SO »*. La donnée est donc tenue, par un test de jeu à défaut du garde-fou |
| **23** 🟠 | ⚠️ **à moitié tenu** | Les deux fautes du français sont corrigées, l'anglais de `summon` aussi, et **les cinq collisions françaises ont bien disparu** — j'ai relu les 38 cartes dans les deux langues, détail ci-dessous. **Mais la troisième faute, `protectsNobody`, n'est corrigée qu'en français** : `en.ts:58` dit toujours *« sheltering nobody »*, le mot du moteur, dans la **langue de base**. Constat 32. Et les quatre mêmes collisions subsistent **en anglais**, que D3 déclare non concerné sans l'avoir vérifié — constat 33 |
| **24 · 25** 🟡 | ✅ **tenus** | `grep -rn "portée imprimée\|information, pas un silence"` sur `packages/`, `apps/`, `Docs/`, `.claude/` ne rend **rien** du sujet. Le `describe` s'appelle *« the cards that do not say it the way the engine would »*, et son bloc de documentation ne décrit plus que `unground` et `summon` |
| **26** 🟡 | ✅ **tenu** | Les commentaires neufs de `dictionary.ts:77-96`, `text.ts:152-155`, `fr.ts:119-126` et `en.ts` portent tous leurs accents. *« Un seul carte »* n'existe plus. *(Les sans-accents de `dictionary.ts:67-71`, `:222`, `:230` sont **antérieurs** au lot et hors de son diff.)* |
| **27** 🟡 | ✅ **tenu** | `STORY-4.5:163-172` déclare **trois** écarts à la dictée, dont *« à 4 cases ou moins » et non « jusqu'à portée 4 »*, avec sa raison : *« la dictée précédait D3 »* |
| **28** 🟡 | ✅ **tenu, pour la citation** | `card-text.test.tsx:51-54` porte la phrase **entière**, *« Ca ne veut strictement rien dire, on est d'accord.. Personne n'est capable de comprendre ce que fait cette carte »*, et `STORY-4.5` D2 n'a plus de `[…]`. ⚠️ **La seconde moitié du constat n'est pas traitée** et une citation coupée neuve est apparue — constat 37 |
| **29** 🟡 | ✅ **tenu** | `grep -H "^## Statut" artifacts/stories/*STORY-4.5*.md` rend **trois** lignes, les trois 🔨 **EN COURS**. `HANDOVER-STORY-4.4.md` ne garde que l'encadré *« Le lot du texte des cartes a quitté ce fichier »* et la mise en garde sur les chiffres de la passe 8 |
| **+1** 🟠 | ✅ **tenu, et sa raison se vérifie** | `target.range.of` sort des **deux** langues et de `PHRASES` — `grep -rn "target.range.of\|range\.of"` sur `packages/`, `apps/`, `Docs/`, `scripts/` ne rend **rien**. `PHRASES` compte **55** entrées *(56 à la passe 2)*, le test de complétude est vert, la couverture est revenue à 100 % et **aucune exclusion n'a été ajoutée** à `vitest.config.ts`. **Et il était bien inatteignable** : j'ai lu `fromSays` et les quatre `nouns` du français — les seules origines possibles sont *« votre héros »*, *« sa propre case »*, *« là où ça vient de se passer »*, *« cette case / cette unité / ce héros / ce minion »* et *« une case / une unité / un héros / un minion »* ; **aucune ne commence par une voyelle**, avec ou sans la règle du choix long. Rien n'est perdu |

**Dix tenus, deux à moitié.**

---

## Les 38 cartes, relues en entier dans les deux langues

J'ai lu `cards.fr.txt` et `cards.en.txt` ligne par ligne — **38 cartes × 2 langues = 76 lectures** — et jugé chacune sur la règle de la 4.1.6 : *un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul ?*

**Aucune carte n'est dégradée par ce lot.** Le diff des deux feuilles ne contient que des améliorations ou des neutralités. C'est à dire et je le dis.

### Les huit françaises du constat 23

| La carte | Où elle en est |
|---|---|
| **Bois dur** `fr:71-73` | ✅ **réparée** — deux phrases, *« Choisissez un minion ami, à 4 cases ou moins de votre héros. »* puis *« Une case libre, à 1 case ou moins de ce minion, devient un bois… »*. Les deux distances enchaînées ont disparu |
| **Clignotement** `fr:27` | ✅ **réparée** — *« une case libre que l'autre camp ne tient pas, à 3 cases ou moins de votre héros »*. La virgule sépare la négation de la distance, la régression de D3 est effacée |
| **Bélier** `fr:111` · **Incendie** `fr:143` | ✅ **réparées** — l'incise détache la distance de *« une forteresse »* / *« un bois »* |
| **Piège** `fr:132-134` | ✅ **réparée** — deux phrases, et *« qui n'abrite personne »* est devenu *« hors d'une forteresse »*. Les 27 mots avant le verbe sont tombés à onze |
| **Nécrose** `fr:90` | ✅ **réparée** — *« une case libre qu'occupait ce minion »*. La contradiction *libre* / *se tient* est levée par le passé |
| **Retraite** `fr:114` | ⚠️ **à moitié** — la collision de distance est réparée, mais *« une case libre plus loin de chaque ennemi »* ne dit pas **plus loin que quoi**. Le glossaire le sait — `awayFromEnemies` veut dire *« plus loin de chaque ennemi que la case quittée »* — et la phrase ne le dit pas. Constat 38 |
| **Repousser** `fr:108` | ⚠️ **à moitié** — *« Repoussez une unité ennemie, à 4 cases ou moins de votre héros, d'une case. »* Le complément de distance du verbe, *« d'une case »*, est rejeté **après** l'incise, à onze mots de *« Repoussez »*. Constat 38 |

### Les quatre anglaises du constat 23

| La carte | Où elle en est |
|---|---|
| **Hardwood** `en:71-73` | ✅ **réparée** — deux phrases, comme en français |
| **Necrosis** `en:90` · **Old Stump** `en:96` | ✅ **réparées** — *« A spore grows on … : it blocks the way and will never move. »* Plus de *« Summon Necrosis »* : ni verbe du code, ni nom de carte comme instruction |
| **Snare** `en:133` | ❌ **PAS réparée sur sa troisième faute** — *« sheltering nobody »* est toujours là. Constat 32 |

### Ce que ma lecture ajoute, et qui n'était pas dans le constat 23

**L'incise est française, et seulement française.** `en.ts:121` écrit `target.range` sans aucune virgule : `' within {range} of {from}'`. Donc **tout ce que la virgule répare en français reste cassé en anglais**, sur quatre cartes :

| La carte anglaise | Ce qu'elle dit | Ce qu'un joueur lit |
|---|---|---|
| **Blink** `en:27` | *« a square that is empty and **not held by the other camp within 3 of your hero** »* | « pas tenue jusqu'à une distance de 3 » — la négation avale la distance, exactement comme le français avant D3 |
| **Retreat** `en:114` | *« a square that is empty and **further from every enemy within 2 of your hero** »* | « plus loin de chaque ennemi qui se trouve à 2 cases ou moins » — le comparatif avale la distance |
| **Ram** `en:111` · **Wildfire** `en:143` | *« a square that is **carrying a fortress within 4 of your hero** »* | « une forteresse à 4 cases ou moins » — la distance qualifie le terrain, pas la case |

Trois cartes de plus se lisent mal dans les deux langues, et c'est **antérieur** au lot : **Futaie / Grove** *(`fr:66`, `en:66` — dix-sept mots avant le verbe)*, **Confesseur / Confessor** *(`fr:41`, `en:41` — une phrase à quatre propositions)* et **Cycle** *(une seule phrase de trente-deux mots, mais l'utilisateur l'a dictée, donc elle est acquise)*. Je les signale sans en faire un constat : rien dans ce lot ne les a touchées, et ce sont des arbitrages de langue à poser, pas des défauts.

---

## La règle du « choix long » — ce que j'ai cherché, et trouvé

La règle est bien **lue sur la donnée**, pas sur une liste de cartes écrite à la main *(`text.ts:240-253`)* : `spell.choices.some((other) => other.from === at) || (choice.must ?? []).length > 1`. Aucun identifiant de carte n'y figure.

**J'ai balayé les 38 cartes pour trouver un choix qui échappe à ses deux conditions** — un script qui lit les JSON et compte, pour chaque choix, ses conditions, son `name`, son `sight` et qui le prend pour origine. Cinq choix échappent :

| La carte | Ce que le choix porte | Est-ce un problème ? |
|---|---|---|
| **Bélier** · **Incendie** | **une** condition `hasGround` **plus** un `name` | **non** — les deux se fondent en une seule proposition, *« qui contient une forteresse »*, par le modèle `must.hasGround.named`. Le lecteur n'en voit qu'une |
| **Mur de force** · **Bois dur** *(choix n° 1)* · **Tour de guet** | une seule condition, pas d'origine | **non** — ces phrases se lisent |

**Donc je n'ai pas trouvé de troisième forme de longueur qui passe entre les mailles, et le doute du développeur est levé pour les 38 cartes d'aujourd'hui.** Un `name` **sans** `hasGround` serait le candidat le plus proche, et aucune carte n'en porte.

**Et j'ai cherché le défaut inverse** — un choix annoncé **et** répété par `forgotten`, donc une ligne en double. Il n'existe pas : `targetSays` inscrit le choix dans `scope.named` au moment où l'annonce l'écrit, donc `forgotten` le saute. Vérifié sur une carte d'essai fabriquée pour ça, deux lignes, pas trois.

---

## Constats neufs — bloquant

| # | Où | Ce que j'ai trouvé | Ce que j'ai mesuré pour le dire | Ce que ça coûte |
|---|---|---|---|---|
| **30** | `Docs/moteur/lire-une-carte.md:20` · `:80` · `:82` · `:122` | **Le document de référence du sous-système est redevenu faux, et par la décision de cette passe-ci.** D3 a remplacé *« à portée X »* par *« à N cases ou moins de X »* dans toutes les cartes. **Quatre phrases du document gardent la tournure abandonnée**, et deux d'entre elles sont le bloc d'exemple que la passe 2 avait confronté *« au caractère »* aux fichiers engendrés : `:80` *« Choisissez un minion ami **jusqu'à portée 4** de votre héros. »* et `:82` *« Une souche pousse sur une case libre **jusqu'à portée 1** de cette pièce »*. `:20` et `:122` portent la même tournure morte | Confronté ligne à ligne au fichier commité : `cards.fr.txt:94` dit *« Choisissez un minion ami, **à 4 cases ou moins** de votre héros. »* et `:96` *« une case libre, **à 1 case ou moins** de cette pièce »*. `grep -n "jusqu’à portée" packages/card-text/cards.fr.txt` rend **0** : **aucune carte du dépôt n'écrit plus cette tournure** | [`doc-du-moteur.md`](../../.claude/rules/doc-du-moteur.md) l'interdit nommément et trois fois : *« Aucun exemple écrit de tête »*, *« Les exemples touchés marchent encore — donnés au moteur, pas relus »*, et la mise à jour **dans le même commit**. ⚠️ **C'est la troisième passe de suite où ce fichier est pris en défaut** — bloquant 6, puis bloquant 20, puis celui-ci —, et c'est le seul endroit lisible de ce sous-système : `language.md` le nomme comme *« le détail »* de la lecture d'une carte. Un lecteur qui recopie `:80` dans un test le verra rougir |

---

## Constats neufs — majeurs

| # | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|
| **31** | `Docs/moteur/lire-une-carte.md:215-224` | **La table de mesures est encore fausse sur deux lignes de trois, et le compte rendu annonce qu'elle est « rejouée, ligne par ligne ».** J'ai refait les trois brisures sur la **suite entière** : ① *« un effet ne lit plus la phrase de sa carte »* — le document dit **3**, je mesure **4** *(le quatrième est `card-text.test.tsx` « rents each line in by its OWN depth »)* ; ② *« un changement… »* — **3** annoncés, **3** mesurés ✅ ; ③ *« une carte n'écrit plus tout son sort »* — **5** annoncés, **6** mesurés *(le sixième est `card-text.test.tsx` « writes the very same sentences, with the very same indents »)*. **Les trois tests nommés sont justes**, et c'est ce qui sauve le fond | Les deux chiffres bas ont la même cause : ils ont été pris sur `npx vitest run packages/card-text` seul, et écrits comme s'ils venaient de la suite. Le document ne dit pas sa portée. [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) : *« relever **combien** de tests échouent »*, et *« les mesures d'un compte rendu se prennent en dernier »*. Un lecteur qui refait la brisure pour vérifier le document ne retrouvera pas son chiffre — c'est mot pour mot le reproche de la passe 2, à un cran moins grave puisque aucun test vert n'est plus annoncé rouge |
| **32** | `packages/card-text/src/languages/en.ts:58` | **La troisième faute de D3 ter n'est corrigée qu'en français.** La story écrit, en D3 ter : *« **Piège** · « qui n'abrite personne » · c'est `protectsNobody`, le mot du moteur. La phrase dit « hors d'une forteresse » »*. Le français l'a fait — `fr.ts:59` dit *« hors d'une forteresse »*. **L'anglais dit toujours `'sheltering nobody'`**, et `cards.en.txt:133` l'imprime : *« Choose a square that is empty, in your own camp, with no trap on it yet and **sheltering nobody**. »* Or *« shelter »* **est** le mot du code — `board.sheltering()`, `rules.shelterRanks`, `shelterName`, tous au glossaire | Le compte rendu l'annonce traité : *« les deux fautes sont corrigées (D3 ter, avec une troisième que tu signalais) : … et `protectsNobody` qui sortait le mot du moteur dans la phrase du Piège »*. **C'est la moitié d'une correction présentée comme entière**, et la moitié qui manque est la **langue de base** — `language.md` : *« `en` est la première langue, `fr` en est une traduction »*, et *« il ne peut pas être plus pauvre que sa traduction »*, que la story elle-même écrit deux lignes plus haut. Rien ne le voit : le filtre des mots interdits de `every-card.test.ts:73` ne connaît ni `shelter` ni `protect` |
| **33** | `STORY-4.5:83-85` *(D3)* · `cards.en.txt:27` · `:111` · `:114` · `:143` | **D3 affirme que l'anglais n'a pas besoin de l'incise, et c'est faux sur quatre cartes.** Ses mots : *« **L'anglais n'est pas touché** : « within 4 of your hero » était déjà juste, et l'incise française n'a pas d'équivalent à y porter »*. Mais la collision que D3 répare n'est pas une affaire de langue, c'est un **ordre des mots** : une condition **niée** ou **comparative** suivie d'une distance se lit de travers dans les deux langues. *« a square that is empty and **not held by the other camp within 3 of your hero** »* *(Blink)*, *« **further from every enemy within 2 of your hero** »* *(Retreat)*, *« **carrying a fortress within 4 of your hero** »* *(Ram, Wildfire)* | **Ce n'est pas une décision de l'utilisateur** : il a tranché la tournure **française**, sur un exemple français. La phrase de D3 est un **jugement du développeur présenté dans une section de décisions**, et il n'a pas été essayé — [`story-workflow.md`](../../.claude/rules/story-workflow.md) : *« une raison d'écartement est une affirmation comme une autre, et le rapport n'en porte aucune qui n'ait été essayée »*. Le critère de fin de la story dit *« Les 38 cartes se lisent en français **et en anglais** »*, et quatre ne s'y lisent pas. ⚠️ **Et c'est la langue de base** |
| **34** | `apps/web/components/simulation/__tests__/screen.test.tsx:1367` · `HANDOVER-STORY-4.5.md` | **Un fichier du périmètre n'est déclaré nulle part, et le compte rendu n'a pas de liste de fichiers pour le rattraper.** La ligne attendue par ce test passe de la phrase longue du Piège à *« Cette case reçoit un piège qui tue le premier minion ennemi qui y entre. »* — **c'est D3 bis**, dans un fichier qu'aucune des trois passes n'a vu bouger. `grep -rn "screen.test\|components/simulation"` sur la story et le compte rendu rend **rien** | `story-workflow.md` : *« Un écart tu, découvert par le relecteur, est un défaut majeur »*. Le fond est **bon** — la phrase attendue est bien celle que le lecteur produit, et le test est vert —, c'est le **silence** qui est en cause. ⚠️ **Et c'est la troisième passe de suite qu'un changement caché est trouvé** : la 1 en a trouvé un *(`freed`)*, la 2 un *(la référence D3 inexistante)*, celle-ci celui-là. La cause est la même chaque fois : le compte rendu ne liste pas ses fichiers — constat 36 |
| **35** | `packages/card-text/src/text.ts:676-686` *(`sentence`)* · `STORY-4.5:83-85` | **La moitié de la typographie que le développeur demande de vérifier est tenue par ZÉRO test, et ne s'exécute jamais.** `sentence()` fait deux choses : `.replace(/,(\s*[.,;:])/gu, '$1')`, qui efface une virgule devant une ponctuation, et `.replace(/,$/u, '')`, qui efface une virgule **en fin de chaîne**. **La première est tenue par 8 tests** — je l'ai cassée, 8 rouges nommés, dont les deux feuilles commitées. **La seconde est tenue par rien : je l'ai supprimée, 0 rouge sur 2782.** Et j'ai mesuré pourquoi : j'ai posé un `throw` qui part si la chaîne finit vraiment par une virgule, et lancé la suite entière — **il ne part jamais**. La ligne est morte | **C'est exactement le défaut que le même lot vient de supprimer ailleurs** : `target.range.of` était *« une branche que rien ne pouvait atteindre »*, et le développeur l'a retirée en le déclarant. Celle-ci survit parce que la couverture ne peut pas la voir — un `.replace` qui ne trouve rien **s'exécute quand même**, donc v8 la compte à 100 % : *« une branche exécutée n'est pas une branche éprouvée »*. ⚠️ **Et la story décrit cette ligne morte comme le mécanisme** : *« La seconde virgule tombe quand la phrase s'arrête là : c'est de la typographie, elle vit dans `sentence()`, à un seul endroit »*. Ce qui tombe la virgule finale, en vrai, est la **première** `replace`, devant le point. Le développeur demande nommément de vérifier *« la virgule qui ferme l'incise »* : vérifié, elle n'est tenue par aucun test, et la phrase qui l'explique désigne la mauvaise ligne |
| **36** | `artifacts/stories/HANDOVER-STORY-4.5.md` | **Le compte rendu neuf n'a que trois des sept sections que la règle lui demande.** Il porte *« En une phrase »*, les mesures et *« ce sur quoi je demande d'insister »*. **Il manque** : **« Les fichiers livrés », avec le rôle de chacun** — celle qui aurait attrapé le constat 34 —, **« Les écarts par rapport à la story, chacun avec sa raison »**, **« Ce qui a été vérifié soi-même, et comment »**, et **« Ce qui n'a pas été fait, et pourquoi »** | `story-workflow.md` liste les sept *« dans cet ordre »* et dit de la sixième qu'elle est *« la section la plus utile du document »*. Les deux tables de défauts qui occupent le fichier répondent à la relecture, pas à ces questions : un lecteur ne peut pas savoir, de ce compte rendu, **quels fichiers le lot touche**. ⚠️ **Et il garde la structure d'un compte rendu de lot inséré dans un autre** : un titre de niveau 1 au milieu *(`# Le lot du texte des cartes`)*, et une section *« Les chiffres de la table de la passe 8 »* qui parle d'un fichier qui n'est plus celui-ci |

---

## Constats neufs — mineurs

| # | Où | Ce que j'ai trouvé |
|---|---|---|
| **37** | `HANDOVER-STORY-4.5.md:45` · `every-card.test.ts:121-124` · `card-text.test.tsx:51-54` | **Une citation coupée neuve, et deux citations qui vivent encore dans le code.** (a) La ligne 45 du compte rendu cite *« ca va de soi qu'elles n'aient pas de portée non ou pas ? **[…]** celles qui n'ont pas besoin… »* : la phrase entière est en D2, et le `[…]` que la passe 2 avait fait retirer là est réapparu ici. `parler-clair.md`, interdit n° 2 : *« Jamais une citation coupée. »* (b) La seconde moitié du constat 28 n'est pas traitée : `fr.ts` et `dictionary.ts` **renvoient** à la story maintenant, très bien, mais **deux fichiers de test portent encore la phrase entière** de l'utilisateur, là où `story-workflow.md` demande que *« le code y renvoie, il ne la porte pas »* |
| **38** | `cards.fr.txt:108` · `:114` · `fr.ts:56` | **Deux phrases françaises restent difficiles, et ce lot pouvait les finir.** (a) **Repousser** : *« Repoussez une unité ennemie, à 4 cases ou moins de votre héros, d'une case. »* — le complément du verbe est à onze mots de lui, derrière l'incise. (b) **Retraite** : *« une case libre plus loin de chaque ennemi »* ne dit **pas plus loin que quoi** ; le glossaire le sait — `awayFromEnemies` veut dire *« plus loin de chaque ennemi **que la case quittée** »* — et la phrase l'avale. Les deux étaient dans le constat 23 et n'ont reçu que la moitié du remède |
| **39** | `STORY-4.5:11` · `:16` · `:18` · `HANDOVER-STORY-4.5.md:17` · `:42` | **Quatre comptes pour le même fait, et aucun juste.** La story dit **« six décisions »** trois fois ; le compte rendu dit **« huit »** en tête et **« six »** à son entrée n° 5 ; le fichier porte **neuf** titres `### D` — D1, D2, D3, D3 bis, D3 ter, D4 bis, D4, D5, D6. *(Sept si l'on ne compte que celles que l'utilisateur a tranchées, D3 ter et D4 bis étant des corrections du développeur — mais alors il faut le dire.)* C'est la forme exacte du mineur 16 de la passe 1, corrigé puis réintroduit |
| **40** | `Docs/moteur/lire-une-carte.md:214` · `.claude/rules/language.md:369` · `STORY-4.5:151` vs `dictionary.ts:93` | **« Deux tests » dans trois documents, « trois » dans le code.** Le développeur a **ajouté** le troisième test à cette passe *(majeur 22)*, et `dictionary.ts:93` le dit : *« il est payé par **trois** tests de `every-card.test.ts` »*. Les trois documents disent **deux**, et n'en nomment que deux. J'ai vérifié que le troisième existe et qu'il paie : la mutation `shape: star → cross` le fait rougir, lui nommément |
| **41** | `fr.ts:154-155` · `:159` | **Deux tournures françaises pour une distance, et l'une est celle que D3 vient d'abandonner.** `target.range` dit *« à N cases ou moins de X »*, mais `zone.shape.square`, `zone.shape.unit` et `trigger.within` ont été récrits **dans le même lot** vers *« jusqu'à portée N »* — l'étape intermédiaire que l'utilisateur a ensuite refusée. `language.md` : *« un concept, un mot, jamais de synonyme »*. ⚠️ **Aucune des 38 cartes ne l'imprime aujourd'hui** — `grep -c "jusqu’à portée" cards.fr.txt` rend **0** —, donc rien ne mente au joueur : c'est une incohérence du dictionnaire, qui sortira le jour où une carte portera une zone en croix ou un déclencheur à portée |
| **42** | `packages/package.json` de la racine | **Rappel, pas constat de ce lot** : la version est à `0.36.0` et le lot change **ce que le joueur lit sur une carte** *(`packages/card-text`)* **et une règle de jeu** *(`packages/cards/awaken/2.json` : on peut désormais perdre 6 cristaux blancs sur un clic raté)*. [`version-bump.md`](../../.claude/rules/version-bump.md) exclut `scripts/`, `supabase/`, `packages/simulation/`, `Docs/` et `artifacts/` — pas ceux-là. Rien n'est commité, donc rien n'est en faute : à ne pas oublier au commit |

---

## Ce que j'ai cherché et n'ai pas trouvé

- **Une exclusion de couverture ajoutée en douce.** `git diff vitest.config.ts` est **vide**. Le retour à 100 % est obtenu par une suppression de code mort, pas par une exclusion.
- **Une information perdue avec `target.range.of`.** Lu `fromSays`, `targetSays` et les quatre `nouns` du français : aucune origine de distance ne commence par une voyelle, dans aucun chemin, avec ou sans la règle du choix long. Rien à regretter.
- **Une troisième forme de longueur** qui échapperait à la règle du choix annoncé : balayée sur les 38 cartes, les cinq choix qui échappent se lisent tous.
- **Une ligne en double** quand un choix est à la fois annoncé et oublié : impossible, l'annonce inscrit le choix dans `scope.named`.
- **Un mot du moteur qui aurait bougé.** Aucun fichier de `packages/engine` n'est touché, `scripts/engine-reference.test.ts` est vert *(34 tests)* : les comptes de `Docs/moteur/reference.md` §8 n'avaient pas à changer.
- **Un cinquième changement caché.** Confronté l'arbre à `HEAD` sur les vingt fichiers du périmètre : tout est déclaré, **sauf `screen.test.tsx`** *(constat 34)*.

## Ce qui est bien fait

- **Les six mesures du compte rendu sont exactes, troisième passe de suite**, et au caractère près sur la couverture.
- **Les 38 cartes françaises sont nettement meilleures qu'à la passe 2, et aucune n'est dégradée** : les cinq collisions ont disparu, les deux collages sont coupés, et les deux fautes françaises sont réparées. Le diff des deux feuilles ne contient pas une seule régression.
- **Le troisième garde-fou tient ce que son titre annonce** : la pire des neuf mutations de la passe 2 le fait rougir, lui nommément, et j'ai cherché un dixième trou sans le trouver.
- **Le défaut que le développeur déclare de lui-même est réel, bien diagnostiqué et bien traité** — et sa raison se vérifie, ce qui n'allait pas de soi.
- **D4 bis vérifie son propre fondement** : *« une seule carte pose ce changement »* est vrai, et je l'ai recompté sur `packages/cards/`.
- **La règle du choix long est lue sur la donnée**, sans aucun identifiant de carte dans le code. C'est la bonne façon de la poser.

## Ce que je recommande, la plus grave d'abord

1. **Reprendre `Docs/moteur/lire-une-carte.md`** *(bloquant 30, majeur 31)* : les quatre *« jusqu'à portée »* **recopiés des fichiers engendrés**, et les trois chiffres de la table **rejoués sur la suite entière** — j'ai mesuré 4, 3 et 6. Et dire sur quoi la mesure porte.
2. **Corriger `protectsNobody` en anglais** *(majeur 32)* : *« outside a fortress »*, ou ce que la langue veut, mais pas le mot du code. Et corriger l'entrée 23 du compte rendu, qui annonce une correction entière.
3. **Poser à l'utilisateur les quatre cartes anglaises** *(majeur 33)*, et récrire la phrase de D3 qui affirme que l'anglais n'est pas concerné. L'anglais est la langue de base.
4. **Supprimer `.replace(/,$/u, '')`, ou lui donner un test qui l'atteigne** *(majeur 35)* — j'ai prouvé qu'elle ne s'exécute jamais —, et récrire la phrase de D3 qui désigne la mauvaise ligne comme le mécanisme.
5. **Écrire les quatre sections manquantes du compte rendu** *(majeur 36)*, en commençant par **la liste des fichiers livrés** : c'est elle qui aurait attrapé `screen.test.tsx`, et c'est le troisième changement caché en trois passes.
6. **Déclarer `screen.test.tsx`** *(majeur 34)*.
7. Les mineurs 37 à 41 dans le même passage, et ne pas oublier le bump au commit *(42)*.

## Statut : ❌ NON CONFORME — **1 bloquant, 5 majeurs, 6 mineurs** *(constats 30 à 41, plus un rappel)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent en 🔨 **EN COURS**, et je n'ai touché aucun statut — ni les siens, ni les trois de la story 4.4, qui gardent leur ✅ DONE.

---

# La passe 4 — relue le 2026-12-08

> ⚠️ **Cette passe a été interrompue** : le processus de relecture a été fermé le
> 2026-12-07 au soir, au milieu d'une mesure. Elle a repris le 2026-12-08.
> **Tout ce qui avait été cassé a été rendu octet pour octet** — voir « Ce que
> j'ai cassé, et ce que j'ai rendu », plus bas.

## Les mesures, toutes reprises

| La commande | Ce que le compte rendu annonce | Ce que j'ai obtenu |
|---|---|---|
| `npm test` | **2782** verts / 0 rouge · **87** fichiers | **2782 verts / 0 rouge · 87 fichiers** ✅ |
| `npm run coverage` | 100 % — 4509 · 3105 · 826 · 3813 | **100 % — 4509 · 3105 · 826 · 3813** ✅ au chiffre près |
| `npm run typecheck` | 0 erreur | **0 erreur** ✅ |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** ✅ |
| `npm run lint` | 0 erreur | **0 erreur** ✅ |
| `npm run check-cards` | `no problem in 38 cards` | **`check-cards — no problem in 38 cards`** ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | **`Files=2, Tests=120, Result: PASS`** ✅ |
| `documented-paths` · `documented-errors` | **231** verts | **231 verts** ✅ |
| `git diff vitest.config.ts` | vide | **vide** ✅ |
| le seed des cartes | 39 versions, non relancé | **39 dossiers de carte, 39 fichiers de version, 78 lignes de seed** = 39 × 2 environnements ✅ |

⚠️ **Un premier `npm test` de cette passe a donné 38 rouges, et ce n'est PAS un
défaut du lot.** Les conteneurs Supabase venaient de redémarrer pendant la
course — `supabase_db_card-game` affichait *« Up 35 seconds »* —, et chaque rouge
disait `TypeError: fetch failed` depuis `match-store-db.ts:348`. C'est exactement
la signature que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md)
décrit. Relancé sur une pile saine : **2782 / 87, zéro rouge.**

**La justification des chiffres identiques à la passe 2 est juste.** Le compte
rendu écrit : *« aucun test ajouté ni retiré, et la ligne supprimée était déjà
comptée à 100 % »*. Vérifié sur la forme du code : le `.replace(/,$/u, '')`
supprimé était **un maillon d'une chaîne d'appels, dans une seule instruction**
*(`const tidy = said.replace(…)`)*, donc le retirer ne retire aucune
instruction, aucune branche, aucune fonction et aucune ligne. 4509 · 3105 · 826 ·
3813 **doivent** être inchangés, et ils le sont.

## Les douze défauts de la passe 3, un par un

| # | Tenu ? | La preuve que j'ai prise moi-même |
|---|---|---|
| **30** 🔴 | ✅ **tenu** | `grep` sur **les deux apostrophes** — `'` et `’` — dans `Docs/ packages/ apps/ .claude/` : **aucune occurrence de « jusqu'à portée » dans `Docs/moteur/lire-une-carte.md`**. Et les deux blocs d'exemple sont **octet pour octet** ceux de la feuille commitée : `diff <(sed -n '78,82p' Docs/moteur/lire-une-carte.md) <(sed -n '92,96p' cards.fr.txt)` → **identiques**, idem pour le Cycle *(`:84-86` contre `cards.fr.txt:43-45`)*. Les quatre occurrences qui restent dans le dépôt sont **des commentaires d'historique** de `fr.ts:127-129`, `:158` et `every-card.test.ts:75` — ils racontent la tournure abandonnée, ils ne l'écrivent pas sur une carte |
| **31** 🟠 | ✅ **tenu** | **Les trois lignes rejouées par moi, sur la suite entière** *(`npx vitest run --reporter=json`, 2782 tests)*, en restaurant `text.ts` entre chaque. `text.ts:271` → **4** rouges : les deux feuilles, `text.test.ts` *« reads Nécrose in English without piling two relatives »*, `card-text.test.tsx` *« rents each line in by its OWN depth »*. `text.ts:449` → **3** : les deux feuilles et *« makes the Mage's wall lose the WALL… »*. `spellSays` *(`text.ts:158`)* → **6** : les deux feuilles, *« says the Cycle in one sentence… »*, *« keeps the hand-written sentences in step with the numbers… »*, *« makes the Druid's woods awaken… »*, `card-text.test.tsx` *« writes the very same sentences… »*. **4 · 3 · 6, et chaque nom est le bon.** La table dit sa portée en tête |
| **32** 🟠 | ✅ **tenu** | `cards.en.txt:133` : *« … with no trap on it yet and outside a fortress. »* · `en.ts:58` : `protectsNobody: 'outside a fortress'`. **L'exemption des trois `sheltering nobody` est honnête** — voir le paragraphe qui suit ce tableau |
| **33** 🟠 | ✅ **tenu sur le fond**, et je réponds à sa question plus bas | `en.ts:127` porte `', within {range, plural, one {# square} other {# squares}} of {from},'`. Les quatre cartes sont réparées : `cards.en.txt:27` *« empty and not held by the other camp, within 3 squares of your hero »*, `:114` Retreat, `:111` Ram, `:143` Wildfire. La phrase de D3 qui disait *« l'anglais n'est pas touché »* est retirée et **déclarée fausse**, avec sa raison *(STORY-4.5, D3, dernier paragraphe)* |
| **34** 🟠 | ✅ **tenu** | `screen.test.tsx` a sa ligne dans « Les fichiers livrés », en gras, avec sa décision *(D3 bis)*. Et son diff est bien **une seule ligne** : `git diff --stat` → `1 insertion(+), 1 deletion(-)`, la phrase du Piège passant à *« Cette case reçoit un piège qui tue le premier minion ennemi qui y entre. »* |
| **35** 🟠 | ✅ **tenu** | `grep -n "replace" text.ts` → **un seul**, `.replace(/,(\s*[.,;:])/gu, '$1')`. Le commentaire de `sentence()` *(text.ts:674-686)* dit en toutes lettres *« c'est le POINT qui mange cette virgule, pas une règle de fin de chaîne »*, et renvoie à D3 quater. Les deux mesures qu'il annonce sont reproductibles : j'ai cassé l'autre `replace` et obtenu **8** rouges ; la ligne supprimée n'a laissé **aucun** rouge |
| **36** 🟠 | ✅ **tenu** | Les quatre sections sont là — « Les fichiers livrés », « Les écarts par rapport à la story », « Ce que j'ai vérifié moi-même, et comment », « Ce qui n'a pas été fait ». Le titre de niveau 1 du milieu a disparu : `grep -c "^# " HANDOVER-STORY-4.5.md` → **1** |
| **37** 🟡 | ✅ **tenu** | `grep -rn "strictement rien dire\|Illisible également\|VIRE MOI\|CA VEUT DIRE QUOI" packages/ apps/ Docs/ .claude/` → **une seule ligne**, `parler-clair.md:53`, qui est une **autre** citation, du 2026-10-17, antérieure au lot. Rien dans le code |
| **38** 🟡 | ⚠️ **tenu en français, PAS en anglais** — voir le constat **43** | `cards.fr.txt:108` ✅ *« Repoussez **d'une case** une unité ennemie, à 4 cases ou moins de votre héros. »* · `:114` ✅ *« plus loin de chaque ennemi **que la case quittée** »*, et `en.ts:55` porte bien son jumeau. **Mais `en.ts:42` est resté `'Push {who} back one square.'`** |
| **39** 🟡 | ✅ **tenu** | Le tableau en tête de STORY-4.5 écrit le compte **une fois**, en deux colonnes, et nomme qui a tranché : **sept** de l'utilisateur, **trois** du développeur, dix sections. Les dix titres existent dans le fichier |
| **40** 🟡 | ✅ **tenu** | *« trois »* dans `lire-une-carte.md:214`, `language.md:369` et STORY-4.5 §D4. Et les **trois tests existent**, nommément : `every-card.test.ts:136` *« says the Cycle in one sentence… »* et `:260` *« makes the Druid's woods awaken… »* pour les littéraux, `:180` pour **les chiffres**, `:212` pour **la forme et les mots** |
| **41** 🟡 | ✅ **tenu**, avec une réserve que je nomme au constat **44** | `fr.ts:160-166` et `en.ts:148-153` disent tous *« à N cases ou moins »* / *« within N square(s) »*. `grep -c` sur les deux apostrophes dans `cards.fr.txt` → **0** |
| **42** | ✅ **rien à faire** | `package.json` porte toujours `0.36.0`, et `git status` ne montre **aucun fichier stagé**. Le bump appartient au commit, qui n'a pas eu lieu |

### L'exemption des trois `sheltering nobody` est honnête — je la valide

Le compte rendu garde volontairement le mot du moteur à trois endroits. Je les ai
lus, un par un :

| Où | Ce que c'est | Mon verdict |
|---|---|---|
| `packages/engine/src/cards/problems.ts:896` | le message du **validateur de cartes** : *« its `where` needs a choice that asks for a square sheltering nobody »* | ✅ lu par celui qui **écrit** une carte, jamais par un joueur. `language.md` : *« ce qu'un script de développement affiche »* est en anglais |
| `packages/engine/src/cards/problems.test.ts:697` | le test qui épingle ce message | ✅ même raison |
| `packages/simulation/src/saved-match.ts:760` | la table qui imprime **une position dans un terminal** | ✅ `npm run match` est un outil de développement, et sa sortie est en anglais par la même règle |

**L'interdit de D3 ter porte sur le texte d'une carte, et il est tenu partout où
un joueur lit.** Les trois survivants ne sont pas une exemption de complaisance :
ce sont deux publics différents, et la règle les sépare explicitement.

## Les constats de la passe 4

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **43** | 🟠 majeur | `packages/card-text/src/languages/en.ts:207-209` · `fr.ts:230-231` · `cards.en.txt:11` et `:13` · `cards.fr.txt:11` et `:13` | **La phrase écrite à la main de l'Animation dit que ses arbres marchent, et la carte ne leur donne aucun déplacement.** Les deux langues écrivent *« se transforment en **arbres qui marchent** »* et *« turn into **walking** trees »*. Or l'unité que `awaken/2.json` imprime est `{"coverage":{"shape":"cross","range":1},"armor":1}` — **pas de clé `speed`**. Mesuré sur le moteur : un `move` de 0, donc **0 case**. ⚠️ **Et la carte se contredit sur deux lignes voisines** : `cards.fr.txt:11` affiche *« Portée croix 1 · Armure 1 »* — **aucune étiquette Déplacement** — et `:13` promet qu'ils marchent | **Une phrase de carte qui annonce au joueur une règle fausse**, dans la langue de base **et** dans sa traduction. C'est exactement le prix que `spellSays` était censé payer, et **les trois garde-fous ne le voient pas** : ils épinglent la zone, le terrain, les conditions, le choix et les deux moments du Cycle — **rien sur la créature que la carte pose**. ⚠️ **Et nommer la créature est une consigne de l'utilisateur**, D5 : *« se transforment en créature (précise quelle créature) »*. Il a demandé qu'on la précise ; le mot choisi est du développeur, et il est faux |
| **44** | 🟡 mineur | `en.ts:42` — `push: 'Push {who} back one square.'` | **Le défaut 38 n'a été corrigé qu'en français.** Le français a déplacé le complément devant la cible — `fr.ts:45` : `'Repoussez d’une case {who}.'` — précisément parce que *« le complément du verbe à onze mots de lui »*. **L'anglais n'a pas bougé**, donc `cards.en.txt:108` donne *« Push an enemy unit, within 4 squares of your hero, back one square. »* : le `back one square` reste à huit mots de son verbe, derrière l'incise que D3 quater vient d'ajouter | **C'est la quatrième fois que ce lot corrige une langue et oublie l'autre**, et la troisième fois que c'est **l'anglais** — la langue de base — qui garde la faute *(défauts 32, 33, puis celui-ci)*. La raison même de D3 quater est écrite dans `en.ts:121-126` : *« la collision n'est pas une affaire de langue, c'est un ordre des mots »*. Elle vaut ici mot pour mot |
| **45** | 🟡 mineur | `fr.ts:160-166` · `en.ts:148-153` | **Sur les six modèles récrits par le mineur 41, deux seulement sont tenus par un test.** Pinés : `zone.shape.square` **en français** *(`text.test.ts:378`, *« … et les cases en croix à 2 cases ou moins. »*)* et `trigger.within` **en français** *(`:113`, *« … est invoquée à 2 cases ou moins : »*)*. **Sans aucune assertion** : `zone.shape.unit` dans les **deux** langues, et `zone.shape.square` + `trigger.within` **en anglais** — `grep` sur *« in a cross within »*, *« and the squares in a »* ne rend rien hors du dictionnaire | ⚠️ **Ce n'est PAS le code mort des `reach.*`** : le chemin qui les choisit est vivant *(`text.ts:622`, `zone.shape.${touches}`)*, la couverture est à 100 %, et **je les ai rendus moi-même** pour vérifier le fond — *« chaque unité amie sur la case de ce minion et en croix à 2 cases ou moins »*, *« each friendly unit on the square that minion stands on and in a cross within 2 squares »*, *« within 3 squares »*. **Les six sont justes.** Ce qui manque est la preuve : à la question *« qu'est-ce qui tient cette phrase ? »*, la réponse pour quatre d'entre elles n'est pas le nom d'un test |

### Le détail du constat 43 — ce que j'ai mesuré

Donné au moteur, sur l'unité **telle que la carte l'imprime** :

```
d4:tree@lower/cross:1/armor-1 → speed: undefined · walks to 0 squares
d4:pike@lower/move-2          → speed: 2         · walks to 24 squares
```

`reachableFrom` lit `unit.speed ?? MOTIONLESS` *(`board/movement.ts:42`)* et
`MOTIONLESS` vaut **0** *(`board/board.ts:104`)*. Et c'est bien cette unité-là
que l'effet pose : `RAISE` appelle `summoned(card, square, side, …)` avec **la
carte elle-même** *(`match/spell.ts:461`)*, donc le `unit` d'`awaken/2.json`.

**Pourquoi aucun garde-fou ne pouvait le voir.** Les trois tests de
`every-card.test.ts` couvrent, pour l'Animation : `choices[0]` *(`what`, `from`,
`range`)*, et la zone *(`what`, `shape`, `range`, `name`, `must`)*. **Aucun ne
lit `card.unit`.** La phrase peut donc affirmer n'importe quoi de la créature
qu'elle pose — qu'elle marche, qu'elle tire, qu'elle porte dix armures — sans
qu'un seul test rougisse. C'est la **quatrième forme** du défaut de ce lot, après
le chiffre faux dans un document, la phrase qui ne se recalcule pas, et la ligne
qui ne s'exécute pas : **une phrase écrite à la main qui parle d'une partie de la
carte que ses garde-fous ne regardent pas.**

## Les deux points sur lesquels le développeur demande d'insister — mes réponses

### 1. D3 quater, prise sans reposer la question à l'utilisateur — **il a eu raison, et je ne demande pas de la reposer**

Sa question : *« D3 quater est un jugement de ma part sur la langue de base,
porté sans reposer la question à l'utilisateur — si tu penses que ça demandait sa
réponse, dis-le et je la poserai. »*

**Non, ça ne demandait pas sa réponse.** Trois raisons, et la troisième tranche :

1. **Ce qu'il a tranché, c'est l'ordre des mots, pas une langue.** Sa décision du
   2026-12-07 porte sur une collision : une condition niée suivie d'une distance
   se lit de travers. `cards.en.txt:27` portait **la même** collision, mot pour
   mot — *« not held by the other camp within 3 of your hero »*. Appliquer la même
   correction au même défaut n'est pas un second arbitrage.
2. **Le critère de fin de la story l'exigeait déjà** : *« les 38 cartes se lisent
   en français **et en anglais** »*. Laisser l'anglais cassé aurait été ne pas
   finir la story, pas respecter un périmètre.
3. **`story-workflow.md` interdit d'inventer une réponse, pas de corriger une
   faute.** Sa phrase est explicite : *« une correction évidente n'a pas besoin
   d'être une décision »*. Et le développeur n'a **rien** attribué à
   l'utilisateur : D3 quater est rangée dans la colonne *« Corrigée par le
   développeur »* du tableau en tête de la story, et son texte dit *« Ce n'est
   pas une décision de l'utilisateur »*. **C'est la forme juste** — le défaut des
   passes précédentes était l'inverse, des décisions du développeur présentées
   comme celles de l'utilisateur.

⚠️ **Mais une partie de D3 quater, elle, EST un choix de langue** — et il le dit
lui-même : ajouter le mot `square(s)` en anglais *(« within 3 **squares** »)* là
où *« within 3 »* se lisait déjà. Ce n'est pas une faute réparée, c'est une
tournure préférée. Je ne le compte pas comme un défaut : il est **déclaré comme
tel**, dans la section qu'il faut, et il va dans le sens de la règle *« la langue
de base ne doit pas être plus pauvre que sa traduction »*. S'il devait un jour
revenir à l'utilisateur, ce serait avec les deux autres arbitrages de langue
restants — Futaie et Confesseur —, pas tout seul.

**En revanche, le constat 43 ci-dessus EST de son ressort à lui** : nommer la
créature de l'Animation est une consigne explicite de l'utilisateur *(D5)*, et le
mot choisi dit une règle fausse. Ce n'est ni une tournure ni un choix de langue :
c'est une erreur de fait, à corriger, puis à lui montrer.

### 2. Les trois modèles qu'aucune carte n'imprime — **ce n'est pas du code mort, mais ce n'est pas tenu non plus**

Sa question : *« les trois modèles du mineur 41, aucune carte ne les imprime :
c'est le seul endroit du lot où une phrase n'a pas été lue dans une feuille. »*

**Deux réponses, et il faut les séparer.**

**Ce ne sont pas des `reach.*` déguisés.** La passe 2 a fait supprimer six
modèles `reach.*` et un `target.range.of` parce que **plus aucun code ne les
appelait** — pour le second, la couverture l'a même prouvé en tombant à 99,96 %.
Ici, c'est l'inverse : `text.ts:622` construit sa clé à l'exécution,
`zone.shape.${touches}`, et les deux valeurs de `touches` sont atteignables par
**une donnée de carte** quelconque. Supprimer ces modèles casserait le test de
complétude du dictionnaire, et à juste titre. **Il a eu raison de les récrire
plutôt que de les retirer.**

**Mais « aucune carte ne l'imprime » n'était pas la bonne mesure, et elle lui a
caché la moitié du problème.** La vraie question est *« qu'est-ce qui tient cette
phrase ? »*, et la réponse doit être le nom d'un test. Je l'ai posée aux **six**
modèles qu'il a récrits — trois français, trois anglais —, et **quatre n'ont
aucune réponse** *(constat 45)*. Deux le sont, et ils le sont par des tests qui
existaient déjà, pas par lui.

**Je les ai donc rendus moi-même**, en donnant des cartes au lecteur, et **le
fond est juste dans les six cas** — c'est ce qui garde ce constat en mineur
plutôt qu'en majeur. Ce qui reste à faire est un test par langue sur une zone en
croix et sur un déclencheur à portée : quatre assertions, et la question *« qui
tient ça ? »* aura un nom.

## Les cinq assertions du mineur 45 — chacune cassée séparément

| Le modèle cassé | Rouges | Le test, nommément |
|---|---|---|
| `en.ts` `zone.shape.square` | **1** | *« says a zone that is not the neighbours with its shape »* |
| `en.ts` `zone.shape.unit` | **1** | la même |
| `fr.ts` `zone.shape.unit` | **1** | la même |
| `fr.ts` `zone.shape.square` | **1** | la même |
| `en.ts` `trigger.within` | **1** | *« a creature’s labels indent what a piece printed to react does »* |
| `en.ts` `push` | **2** | *« the effects that only move pieces about each read as one imperative sentence »*, et la feuille anglaise |

**Les cinq tiennent, et une seule assertion suffit à chaque fois.** Le mineur 45
est tenu.

## Le filtre des mots interdits — il est vivant, et je l'ai prouvé dans le bon sens

**Retirer un mot de la liste ne fait rougir personne, et c'est dans la nature de
la chose** : le filtre est un **détecteur**, il ne tombe que s'il y a une faute à
trouver, et il n'y en a aucune aujourd'hui. Compter les rouges d'une liste
affaiblie ne prouve donc rien.

**Donc je l'ai cassé dans l'autre sens** : j'ai injecté un mot interdit dans un
modèle français — `kill: 'Tuez {what}.'` devenu `'Tuez la cible 1.'` — et lancé
la suite entière.

| Rouges | Dont, nommément |
|---|---|
| **12** *(2772 verts)* | **`every card, in fr never says a word of the code to a player`**, plus la feuille française et dix tests de `text.test.ts` |

**Le filtre part, nommément, sur un mot du code glissé dans une phrase de
carte.** Et ses six branches sont bien là —
`/cible \d|surveille|unité et sort|\bwatch\b|portée 0|within 0/iu` — six, comme
le compte rendu l'annonce.

## Le seed est reproductible

```
md5 avant   9140162850f3c76fe615eaec80e4fe7b
npm run write-card-seed   (branche main)
md5 après   9140162850f3c76fe615eaec80e4fe7b
git diff --stat   3 insertions(+), 1 deletion(-)   — le même diff qu'avant
```

**La commande rend le fichier au bit près.** Il n'est donc pas retouché à la
main, contrairement à ce que son en-tête interdit.

## Ce que j'ai cassé, et ce que j'ai rendu

Chaque brisure a été prise avec son empreinte avant, et confrontée après.

| Le fichier | Empreinte de départ | Rendu ? |
|---|---|---|
| `packages/card-text/src/text.ts` | `585cee0e14b9dd793a0e3d7577560fba` | ✅ `md5sum -c` : **Réussi**, après les **trois** brisures de la table de mesures |
| `packages/cards/awaken/2.json` | `cc178eda21c3e15d26faac4519936f0f` | ✅ `md5sum -c` : **Réussi**, après la mutation `shape: star → cross` |

**La suite est verte au moment où j'écris** : `npm test` → **2782 verts / 0 rouge,
87 fichiers**. Aucun autre fichier du dépôt n'a été modifié par moi, à
l'exception de **ce rapport**.

⚠️ **Deux fichiers jetables ont vécu à la racine du dépôt** — `probe.tmp.ts`,
pour donner des cartes au lecteur et interroger le moteur ; les chemins
`@card/*` ne se résolvent qu'à l'intérieur du dépôt. **Les deux sont
supprimés**, et `git status` ne les montre pas.

### Et les cinq parties que la course interrompue avait laissées

La course `vitest` fermée en pleine exécution n'a jamais joué son `afterAll`,
donc son ménage n'a pas eu lieu. La base en portait **cinq** : sans nom, non
marquées, nées entre `22:56:59` et `22:57:13` le 2026-12-07 — quatorze secondes,
la signature d'une suite de tests et non d'une personne qui joue.

```
DELETE 5
 remaining
-----------
         0
```

**Il ne reste aucune partie `local` non livrée.** Et `--scope prod` n'a jamais
été tapé.

## La session voisine

`Docs/PRD.md`, `Docs/interface*.md`, `Docs/babylon/`, `artifacts/README.md`,
`EPIC-05` à `EPIC-07`, les trois études d'interface, `artifacts/etudes/references-ui/`
et les sept suppressions sous `img/` ont bougé pendant la nuit : c'est l'autre
session de l'utilisateur. **Je ne les ai ni lus pour les juger, ni modifiés, ni
restaurés.**

## Deux remarques sans gravité, que je ne compte pas comme des défauts

- **`D4 bis` est écrite AVANT `D4`** dans STORY-4.5 *(`:221` contre `:238`)*. Un
  « bis » qui précède sa section mère se cherche deux fois. Le tableau en tête,
  lui, les donne dans le bon ordre.
- **Les quatre « jusqu'à portée » qui restent dans le code** *(`fr.ts:127`,
  `:129`, `:158`, `every-card.test.ts:75`)* sont des **commentaires
  d'historique** : ils racontent la tournure abandonnée au lieu de l'écrire sur
  une carte. C'est la bonne façon de garder la trace, et le `grep` du compte
  rendu, qui ne portait que sur `Docs/moteur/lire-une-carte.md`, était exact.

## Ce qui est bien fait

- **Les trois lignes de la table de mesures sont reproductibles au chiffre et au
  nom.** Je les ai rejouées sur la suite entière, en restaurant le fichier entre
  chaque : **4 · 3 · 6**, et les onze noms de tests rouges sont exactement ceux
  qu'elle écrit. Après deux tables fausses, celle-ci tient — et elle **dit sa
  portée**, ce qui était la cause des deux premières.
- **Les deux blocs d'exemple de `lire-une-carte.md` sont octet pour octet ceux de
  la feuille commitée.** `diff` ne rend rien. Après trois passes de défauts sur
  ce seul fichier, c'est la première où il est vrai.
- **Le troisième garde-fou mérite son existence.** J'ai rejoué la pire mutation
  moi-même, `shape: star → cross` sur `awaken/2.json` : elle donnait **0** rouge
  à la passe 2, elle en donne **un, nommément** — *« keeps the hand-written
  sentences in step with the SHAPE and the words on their card »*.
- **L'exemption des trois `sheltering nobody` est honnête**, et c'est rare : le
  développeur aurait pu les corriger pour faire disparaître un `grep`. Il a
  séparé les deux publics — le joueur et celui qui écrit une carte — et c'est
  ce que `language.md` demande.
- **D3 quater est rangée du bon côté.** Elle est déclarée comme une correction du
  développeur, pas comme un arbitrage de l'utilisateur, et le tableau en tête de
  la story dit qui a tranché quoi. C'est l'inverse exact du défaut de la passe 1.
- **La justification des chiffres inchangés est vraie**, et vérifiable sur la
  forme du code plutôt que sur une affirmation.

## Ce que je recommande, la plus grave d'abord

1. **Corriger la phrase de l'Animation dans les deux langues** *(constat 43)* :
   ces arbres ne marchent pas — mesuré, 0 case. Et **nommer la créature est une
   consigne de l'utilisateur** *(D5)*, donc le mot de remplacement lui est
   montré. ⚠️ **Puis étendre le troisième garde-fou à `card.unit`** : sans ça, la
   prochaine phrase écrite à la main pourra mentir sur la créature qu'elle pose,
   et aucun des trois tests ne le verra.
2. **Porter le défaut 38 en anglais** *(constat 44)* : `en.ts:42` est resté
   `'Push {who} back one square.'`, et c'est la troisième fois que la langue de
   base garde une faute que le français a perdue.
3. **Donner un test aux quatre modèles qui n'en ont pas** *(constat 45)* — une
   zone en croix et un déclencheur à portée, dans chaque langue. Quatre
   assertions. Le fond est juste, je l'ai vérifié en les rendant ; c'est la
   preuve qui manque.
4. Et le bump au commit, `0.36.0 → 0.37.0` *(rappel 42)*.

## Statut : ❌ NON CONFORME — **0 bloquant, 1 majeur, 2 mineurs** *(constats 43 à 45)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut — ni les siens, ni les trois de la story 4.4, qui
gardent leur ✅ DONE.

⚠️ **Les douze défauts de la passe 3 sont tous tenus**, et le bloquant est levé :
`Docs/moteur/lire-une-carte.md` est vrai pour la première fois en quatre passes.
Ce qui reste est **neuf** — une quatrième forme du même défaut de famille, que
les trois passes précédentes n'avaient pas pu voir parce qu'elles n'avaient pas
encore lu la carte que `spellSays` écrit **contre la créature qu'elle pose**.

---

# La passe 5

*Relu le 2026-12-08.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les trois constats de la passe 4 sont tenus, les trois arbitrages neufs de
l'utilisateur — D7, D8, D9 — sont livrés dans les deux langues, et **les neuf
mesures du compte rendu se reproduisent au chiffre près**. Ce qui ne tient pas
est, pour la cinquième passe de suite, **de la prose plus forte que la donnée** :
cinq endroits du dépôt affirment encore ce qui était vrai avant les arbitrages
du jour, et l'un d'eux — un commentaire de `text.ts` — **écrit noir sur blanc
l'exception que l'utilisateur a refusée**, en renvoyant à la décision qui dit le
contraire.

## Les mesures — les miennes, prises avant toute brisure

| Commande | Ce que le compte rendu annonce | Ce que j'ai obtenu |
|---|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | 2784 verts / 0 rouge · 87 fichiers | **2784 verts / 0 rouge · 87 fichiers** ✅ |
| `npm run coverage` | 100 % — 4509 · 3105 · 826 · 3813 | **100 % — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes** ✅ |
| `npm run typecheck` | 0 erreur | **0 erreur** ✅ |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** ✅ |
| `npm run lint` | 0 erreur | **0 erreur** ✅ |
| `npm run check-cards` | `no problem in 38 cards` | **`check-cards — no problem in 38 cards`** ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | **`Files=2, Tests=120, Result: PASS`** ✅ |
| `git diff vitest.config.ts` | vide | **vide** ✅ |
| `awaken/2.json` ligne 29 | `"shape": "cross"` | **`          "shape": "cross",`** ✅ |

**La base locale tournait** — `supabase_db_card-game` debout, `.env.local` en
place —, donc aucun des 38 tests de base n'est rouge pour une mauvaise raison.

## Les trois statuts — le compte rendu en annonce deux, il y en a trois

Le compte rendu écrit *« les deux fichiers de la 4.5 »*. Mesuré :

```
STORY-4.5-le-texte-des-cartes.md:## Statut : 🔨 EN COURS
HANDOVER-STORY-4.5.md:          ## Statut : 🔨 EN COURS
REVIEW-LOT-…-2026-12-07.md:     ## Statut : ❌ NON CONFORME (×4, une par passe)
```

Les trois existent et aucun ne porte ✅ DONE. Le compte de deux est une
inexactitude d'écriture, pas un défaut de livraison — je le note et je ne le
compte pas.

## Les trois constats de la passe 4 — tenus

### 43 — `awaken/2.json` porte la donnée que D7 décide, et la version 1 est intacte

```
awaken/2.json : "shape": "cross" · "speed": 1 · "armor": 5 · "white": 6
awaken/1.json : "shape": "star"  · pas de speed · "armor": 1 — git diff vide
```

**Une carte ne se modifie pas, on en écrit une version**, et c'est respecté : le
fichier de la version 1 n'a pas une ligne de différence, `star` comprise.

**La brisure, dans le sens où elle compte maintenant** — `cross → star`, suite
entière, 2784 tests :

| Ce que le compte rendu annonce | Ce que j'ai mesuré |
|---|---|
| **2** rouges nommés | **3** rouges nommés *(2781 verts)* |

Les trois : *« keeps the hand-written sentences in step with the SHAPE and the
words on their card »*, *« the SQL the card seed holds is the one file the
repository ships, and matches it line for line »*, et **un troisième que le
compte rendu ne nomme pas** — *« npm run write-card-seed writes the seed, under
the one name, and exactly what the repository ships »*. Le garde-fou part bien,
**nommément** ; c'est le compte qui est sous-estimé d'une unité, dans le compte
rendu **et** dans STORY-4.5 D7.

**Et les deux autres clés de la créature sont tenues elles aussi** :

| La brisure | Rouges, suite entière | Le garde-fou nommé |
|---|---|---|
| `speed: 1` retiré | **6** *(2778 verts)* | *« … in step with the CREATURE their card prints »* |
| `armor: 5 → 1` | **6** *(2778 verts)* | *« … in step with the CREATURE their card prints »* |

Les deux font rougir en plus les **deux feuilles commitées**, le **seed**, et
*« awaken stands up what the card prints: inert, FIVE tokens of armour, walking,
holding its four neighbours »*.

### 44 — la particule et la distance passent devant la cible, en anglais aussi

`en.ts:46` : `push: 'Push back by one square {who}.'` · `cards.en.txt:109` :
*« Push back by one square an enemy unit, within 4 squares of your hero. »* —
même ordre des mots que `cards.fr.txt:109`. Et l'incise de D3 quater est dans les
deux feuilles : Blink `:28`, Ram `:112`, Retreat `:115`, Snare `:134`
*(« outside a fortress », le mot du moteur parti de la langue de base)*.

### 45 — les cinq assertions neuves tiennent quelque chose

Les cinq sont écrites **sur des littéraux**, aux lignes 395, 398, 403, 406 et
122 de `text.test.ts`, plus 628 pour `push`. Chacune a été cassée séparément, et
les rouges sont relevés plus bas, avec les autres brisures.

## Le retrait du mot « zone » de la liste des mots interdits — ma réponse franche

**Le retrait était nécessaire, et je ne le compte pas comme un défaut.** Mais il
laisse **deux règles du dépôt qui disent le contraire**, et ça, c'en est un.

### Pourquoi il était nécessaire — mesuré, pas jugé

| La question | Ce que j'ai mesuré |
|---|---|
| **La phrase de l'utilisateur contient-elle le mot ?** | Oui, littéralement : *« sur cette case et la zone représentée »*, et il l'écrit deux fois — *« c'est un sort de zone !!! »* |
| **Une autre formulation l'évitait-elle ?** | Non sans désobéir : son patron **dicte la fin de la phrase**, mot pour mot, et D8 dit *« aucune exception »*. On pouvait changer le garde-fou ou changer **sa** phrase — il n'y avait pas de troisième porte |
| **Un modèle du dictionnaire peut-il encore écrire « zone » ?** | **Non.** `grep -n zone` sur `fr.ts` et `en.ts` : aucun des 180 modèles ne contient le mot. Le seul « zone » des 76 feuilles est celui de l'Animation — `cards.fr.txt:13` et `cards.en.txt:13`, les deux phrases écrites à la main |
| **Les six autres mots sont-ils encore là ?** | Oui : `/cible \d\|surveille\|unité et sort\|\bwatch\b\|portée 0\|within 0/iu`. Six branches, et `grep -iE` sur les deux feuilles n'en trouve **aucune** |

**Donc le garde-fou n'a rien perdu en pouvoir de détection** : il ne pouvait
attraper « zone » que dans la phrase de l'utilisateur, puisqu'aucun modèle ne
l'écrit. Le retirer n'ouvre aucune porte — **c'est le seul cas de ce lot où
« assouplir un garde-fou » n'est pas le défaut de la 4.1.1.**

### Ce qui reste un défaut : deux règles disent l'inverse

`zone` reste écrit **mot pour mot** comme un mot du code, à deux endroits, et les
deux **nomment le test qui ne l'interdit plus** comme leur preuve. Voir le
constat 47.

## Les deux modèles non récrits — ma réponse

**C'est un défaut, pas une retenue légitime, et je le compte mineur** *(constat
53)*.

Sa mesure est juste, et je l'ai refaite :

```
grep -rl '"zone"' packages/cards/  →  bark/1 · grove/1 · awaken/1 · awaken/2
bark/1   : unit   star  1   → zone.neighbours.unit
grove/1  : square star  1   → zone.neighbours.square
awaken/1 : square star  1   → (version non courante, non rendue)
awaken/2 : square cross 1   → zone.shape.square … s'il n'écrivait pas sa phrase
```

**Mais sa conclusion ne suit pas de sa mesure.** Le dépôt porte **déjà** une zone
non étoilée — `awaken/2`, une croix de 1 depuis D7 —, et la seule chose qui
l'empêche d'imprimer *« et les cases en croix à 1 case ou moins »* est son
`spellSays`. Le patron de l'utilisateur a **deux** branches, et sa seconde —
*« ou sur cette case et la zone représentée »* — ne désigne **que** ce cas-là. Le
dépôt en implémente une sur deux.

**Nous ne sommes donc pas dans le cas du mineur 45** *(six modèles qu'aucune
carte n'imprime, mais qu'une donnée peut atteindre)* : ici la donnée qui les
atteint **est dans le dépôt**, écrite aujourd'hui. Sa raison — *« les récrire
étendrait sa règle à un texte qu'il n'a pas vu »* — ne tient pas : il a dicté
cette branche de son patron en toutes lettres.

C'est **mineur** et non majeur parce que rien de ce qu'un joueur lit n'est faux
aujourd'hui, et parce que l'écart est déclaré deux fois — en D8 et dans le
critère de fin.

## L'écart déclaré sur `instead` — sa mesure se reproduit exactement

J'ai refait sa manipulation, **sans toucher à un fichier du dépôt** : un script
jetable à la racine qui construit une langue où l'Incendie porte un
`instead: { raze: 'Brûlez ce bois.' }` au lieu de son `spellSays`, et qui lit la
carte. Supprimé après *(`git status` propre)*.

```
--- l'Incendie, tel quel (spellSays) ---
Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros.
Brûlez ce bois.
--- avec instead sur raze ---
Brûlez ce bois.
--- le modèle générique ---
Détruisez le terrain d’une case qui contient un bois, à 4 cases ou moins de votre héros.
```

**Sa raison tient, mot pour mot** : `raze: 'Détruisez le terrain {vowel}{where}.'`
porte le choix **dans** sa phrase — `{where}` —, donc un `instead` qui remplace
ce modèle emporte la ligne du choix, et la carte tombe à une seule ligne où le
joueur ne sait plus où cliquer. Sa dictée en porte deux. `spellSays` était la
seule porte.

### Et le prix de `spellSays` est payé — les quatre clés de l'Incendie sont tenues

Chaque brisure a été jouée sur la **suite entière** *(2784 tests, 87 fichiers)*,
le fichier rendu **octet pour octet** entre chaque, et la suite est verte à la
fin.

| La brisure sur `wildfire/1.json` | Rouges | Le garde-fou, nommément |
|---|---|---|
| `range: 4 → 3` | **4** | *« … in step with the numbers on their card »* **et** *« … in step with the SHAPE and the words on their card »* |
| `must: ["hasGround"]` retiré | **6** | *« … in step with the SHAPE and the words on their card »* |
| `name: "wood"` retiré | **5** | *« … in step with the SHAPE and the words on their card »* |
| `does: "raze" → "kill"` | **7** | *« … in step with the SHAPE and the words on their card »* |

**Aucune des quatre ne passe en silence.** Les autres rouges sont le seed, le
validateur de cartes et `classes.test.ts` — et c'est sain : la donnée est tenue à
plusieurs endroits.

**Et l'Incendie est bien la troisième carte à écrire son sort à la main**, ce que
le test neuf épingle sur un littéral : `['awaken', 'cycle', 'wildfire']`, dans
les deux langues. **Mais le compte de « trois » n'est pas à jour partout** — voir
le constat 48.

## La cinquième forme du défaut de famille — ce qui est affirmé sans être tenu

**Les cinq passes de ce lot ont trouvé la même faute sous cinq visages**, et
voici le cinquième : *une décision du jour a changé la donnée, les tests ont
suivi, et la **prose** est restée à la veille — dans le code, dans deux règles du
dépôt, et dans le critère de fin de la story elle-même.*

Le signe qui le rend reconnaissable : **le développeur a vérifié les deux
feuilles commitées** — il le dit, et c'était la bonne leçon de la passe 4 — et
**rien d'autre**. Les feuilles ne portent pas de commentaires, donc cette
vérification ne pouvait pas voir ces cinq lignes.

## Constats neufs — majeurs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **46** | 🟠 | `packages/card-text/src/text.ts:605-608` | Le commentaire de `zoneSays` écrit : *« Voir STORY-4.5, décision **D8** — qui ne vaut que pour l'Animation, dont la phrase nomme déjà ce que l'effet touche. »* C'est **mot pour mot la seconde consigne fausse** que l'utilisateur a refusée — *« ca cible rien … LEs sorts de zone doivent préciser qu'ils sont des sorts de zone sur la carte »* —, et D8 s'intitule *« Tout sort de zone dit sa zone sur la carte. Aucune exception. »* Le commentaire **renvoie à une décision pour en affirmer le contraire**, et il cite au passage le refus de la *première* consigne, donc il se contredit en six lignes | Le prochain qui lira `zoneSays` lira l'exception comme actée, et la remettra. C'est la forme la plus durable du défaut : *« un défaut qui disparaît sous une référence »* — la leçon du bloquant 19 de ce même lot |
| **47** | 🟠 | `.claude/rules/language.md:366` · `Docs/moteur/lire-une-carte.md:26` | Les deux écrivent encore *« Aucun mot du code : `watch`, `zone`, `hold`, « cible 1 » n'existent pas pour le joueur »*, **et nomment comme preuve le test qui ne l'interdit plus** — *« never says a word of the code to a player »*. Le retrait du filtre est juste *(voir ma réponse franche ci-dessus)* ; ce sont les deux règles qui sont restées | Une **règle du dépôt** dit l'inverse de ce qui est livré, et s'appuie sur un test qui ne la tient plus. `language.md` exige lui-même qu'un terme du domaine entre au glossaire *« dans le même commit »* |
| **48** | 🟠 | `dictionary.ts:81` · `dictionary.ts:93` · `text.ts:153-154` · `every-card.test.ts:229` · `:297` · `STORY-4.5:257` · `:612` · `HANDOVER:41` | **Huit endroits disent « deux cartes » ou « trois tests » là où il y en a trois et quatre.** Le pire est `every-card.test.ts:229` — *« les deux phrases écrites à la main »* — écrit **trois lignes au-dessus des assertions de l'Incendie**, dans le fichier même qui épingle `['awaken','cycle','wildfire']`. Et `STORY-4.5` **se contredit** : *« **Trois** tests le paient »* en D4 ligne 257, *« les **quatre** garde-fous »* en D9 ligne 583 | C'est **le quatrième compte recopié à la main qui se refausse dans cette story**, et le test écrit cette passe pour l'empêcher tient la **donnée**, pas la prose autour. `lire-une-carte.md:227` et `:230` et `language.md:369`, eux, sont justes — donc le dépôt dit **deux chiffres différents** pour la même chose |

## Constats neufs — mineurs

| # | Gravité | Où | Ce que j'ai trouvé |
|---|---|---|---|
| **49** | 🟡 | `packages/cards/classes.test.ts` | **Modifié par ce lot et non déclaré.** Le diff est entièrement D7 — *« inert, FIVE tokens of armour, walking »*, `armor: 5`, `speed: 1`, et un commentaire qui cite l'utilisateur et renvoie à STORY-4.5 D7. Il n'apparaît **nulle part** dans « Les fichiers livrés », la section qui existe précisément pour ça *(majeurs 34 et 36)*. `grep classes.test` sur les deux fichiers de la story : **0**. **Quatrième fichier livré non déclaré en cinq passes** |
| **50** | 🟡 | `packages/card-text/src/text.ts:588-591` *(la ligne fausse est `:590`)* | Un commentaire — **antérieur au lot, rendu faux par lui** — affirme *« Une étoile de portée 1, ce sont les cases voisines … **toutes les zones des cartes d'aujourd'hui sont celle-là** »*. Depuis D7, `awaken/2` porte une **croix** de 1. *(Et ce commentaire est orphelin : deux blocs `/** */` empilés, le premier attaché à rien. Ça, c'est d'avant.)* |
| **51** | 🟡 | `STORY-4.5:413` · `HANDOVER:245` | La brisure `cross → star` est annoncée à **2 rouges nommés** ; mesurée sur la suite entière, elle en donne **3** — le troisième est *« npm run write-card-seed writes the seed, under the one name, and exactly what the repository ships »*, qui n'est pas nommé. Le garde-fou part bien ; c'est le chiffre qui est sous-compté |
| **52** | 🟡 | `fr.ts:148` *(`target.ground`)* vs `fr.ts:340` *(l’Incendie)* | **Un concept, deux mots, en français seulement.** La même condition du moteur — `hasGround` + `name` — se lit *« une case qui **porte** un bois »* sur l'Incendie *(le mot de l'utilisateur, écrit à la main)* et *« une case qui **contient** une forteresse »* sur le Bélier *(le modèle générique)*. L'**anglais dit « carrying » dans les deux**, et le glossaire de `language.md` écrit *« le sol **porte** du terrain »* pour `hasGround`. C'est le modèle générique qui est le mot isolé, pas celui de l'utilisateur |
| **53** | 🟡 | `fr.ts:160-163` · `en.ts:151-154` | `zone.shape.square` et `zone.shape.unit` ne suivent pas le patron de D8 — voir ma réponse plus haut. Écart **déclaré**, mais sa raison ne tient pas : le dépôt porte déjà une zone en croix |
| **54** | 🟡 | `cards.fr.txt:10-14` · `cards.en.txt:10-14` | **L'Animation ne dit plus aucune de ses deux conditions.** Sa carte se lit *« Choisissez une case … Animez vos bois … »* : elle ne dit ni qu'il faut **un bois** sur les cases animées, ni qu'elles doivent être **libres** — la zone exige `empty` **et** `hasGround`. Or **D6 fait payer un clic raté 6 cristaux blancs**, et c'est écrit dans la story. Un joueur ne peut donc apprendre les conditions **que de l'écran**, qui n'existe pas avant l'Epic 5. ⚠️ **Ce n'est pas une faute du développeur** : l'utilisateur a dicté cette phrase et a retiré lui-même le complément qui disait les conditions *(D7, D8)*. Je le lève pour qu'il soit tranché, pas pour qu'il soit corrigé seul |

## Les 38 cartes, relues en entier dans les deux langues

**76 lectures, et je n'en ai trouvé aucune dégradée.** Les trois cartes que ce
lot change :

| La carte | Ce qu'elle dit | Mon jugement |
|---|---|---|
| **Incendie** *(`wildfire`)* | *« Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros. / Brûlez ce bois. »* · *« Choose a square carrying a wood… / Burn that wood. »* | **Claire**, dans les deux langues. Deux phrases, deux verbes à l'impératif, la cible dans la phrase. Le *« ce bois »* reprend la ligne du choix comme *« cette unité »* ailleurs |
| **Piège** *(`snare`)* | *« … et hors d'une forteresse. / Cette case reçoit un piège qui tue le premier minion ennemi qui y entre. »* | **Claire.** Le mot du moteur *« qui n'abrite personne »* a bien quitté les **deux** langues — `cards.en.txt:134` dit *« outside a fortress »* |
| **Animation** *(`awaken`)* | *« Choisissez une case… / Animez vos bois sur cette case et la zone représentée. / Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer. »* | **Lisible, et incomplète** — elle ne dit aucune de ses deux conditions. Voir le constat 54 : c'est un arbitrage à reposer à l'utilisateur, pas une faute |

**Et l'Écorce et la Futaie redonnent bien leurs lignes d'origine**, dans les deux
langues. Vérifié sur le `git diff` des deux feuilles, où **leurs lignes
n'apparaissent pas** — donc elles n'ont pas bougé d'un caractère :

```
cards.fr.txt:22  Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines.
cards.fr.txt:67  Chaque case libre parmi la case de ce minion et ses voisines devient un bois qui arrête les tirs.
cards.en.txt:22  Give an armour token to each friendly unit on that square and on its neighbours.
cards.en.txt:67  Each square that is empty among the square that minion stands on and its neighbours becomes a wood that stops shots.
```

Les **six modèles** supprimés puis remis sont là eux aussi — `zone.each`,
`zone.centre.square`, `zone.centre.unit`, `zone.neighbours.square`,
`zone.neighbours.unit` dans les deux langues, et `PHRASES` les liste.

## Le seed, et la base

| Ce qui a été vérifié | Résultat |
|---|---|
| `awaken` v2, environnement `local` | `"unit":{"coverage":{"shape":"cross","range":1},"speed":1,"armor":5}` · zone `"shape":"cross"` ✅ |
| `awaken` v2, environnement `prod` | la même ligne, mot pour mot ✅ |
| `awaken` **v1** | `"shape":"star"`, `"armor":1`, et son choix garde `must:["hasGround"]` et `name:"wood"` — **intacte dans les deux environnements** ✅ |
| l'en-tête | `-- 38 cartes, 39 versions × 2 environnements.` ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` ✅ |

## L'entrée du §12 du PRD — la seule chose que je juge dans ce fichier

**Elle est vraie, elle cite l'utilisateur sans le déformer, et elle laisse ouvert
ce qui l'est.** Les deux citations sont entières, la décision est nommée — *« la
faiblesse est écrite sur la créature, pas sur le sort qui frappe »* —, la piste
écartée est dite avec sa raison, et quatre choses sont déclarées non tranchées.

**J'ai vérifié sa seule affirmation technique** : *« l'Incendie … brûle le bois
avant qu'il soit animé. Une fois les arbres levés, le terrain a disparu »*. C'est
exact — `raise` émet `razed` **puis** `summoned` sur la même case *(glossaire de
`language.md`)*, donc après l'Animation il n'y a plus de bois à brûler.

⚠️ **Une imprécision sans gravité, que je ne compte pas** : *« un coup retire
**un** jeton d'armure »* est le cas général, pas la règle entière — le coup d'un
minion béni du Prêtre en retire **deux** *(`blowTakes`, 3.18)*. Le raisonnement
du paragraphe n'en dépend pas.

## Ce que j'ai cassé, et ce que j'ai rendu

**Treize brisures, toutes jouées sur la suite entière**, et chaque fichier rendu
**octet pour octet** entre deux. La méthode : une copie du fichier avant, la
mutation, `npx vitest run --reporter=json`, la copie remise, `cmp` pour vérifier.

| Empreinte | Avant la première brisure | Après la dernière |
|---|---|---|
| `packages/cards/awaken/2.json` | `4e2b6670e3b14a1045439a803fc5fa78` | **la même** |
| `packages/cards/wildfire/1.json` | *(git diff vide)* | **git diff vide** |
| `packages/card-text/src/languages/fr.ts` | `687aa7988a449fb56d6a878dad6b0ae3` | **la même** |
| `packages/card-text/src/languages/en.ts` | `9091fda8b88aeacbfbfbc1a02ad7a819` | **la même** |
| `packages/card-text/src/text.ts` | `2d41292c4ed357b56d79cb1392964796` | **la même** |
| `packages/card-text/src/every-card.test.ts` | `06b762fffde5cb48caaa6326dc8eb5cc` | **la même** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `9140162850f3c76fe615eaec80e4fe7b` | **la même** |

**Je n'ai modifié qu'un seul fichier du dépôt : ce rapport.**

## Ce qui est bien fait

- **Les neuf mesures du compte rendu se reproduisent au chiffre près.** C'est la
  première passe de ce lot où je n'ai rien à redresser dans la table des
  mesures : 2784 / 0 / 87, 100 % sur 4509 · 3105 · 826 · 3813, et 120 PASS.
- **L'écart sur `instead` est la bonne façon d'écarter une consigne** : il l'a
  **essayée**, il a **lu** ce que la carte disait, il a écrit la mesure, et sa
  raison se reproduit. C'est exactement ce que `story-workflow.md` demande —
  *« l'essai passe avant le motif »* —, et c'est l'inverse des deux écartements
  de la 4.1.1.
- **Le prix de `spellSays` est réellement payé pour la carte neuve.** Les quatre
  clés de l'Incendie — portée, `hasGround`, `name: wood`, l'effet `raze` — sont
  tenues, et aucune ne passe en silence.
- **Le test qui tient les deux listes a trouvé une faute plus ancienne que le
  lot**, à la minute où il a été écrit. C'est le seul garde-fou de ce lot qui
  **ne pouvait pas être écrit vert**, et c'est pour ça qu'il valait la peine.
- **`awaken/1.json` est intacte**, dans son fichier **et** dans les deux
  environnements du seed. La règle *« une carte ne se modifie pas »* est tenue.
- **Les deux consignes fausses qu'il a reçues sont déclarées comme telles**, avec
  les mots de l'utilisateur et la leçon qu'il en tire. Le paragraphe « Deux
  fausses routes que j'ai prises » est le plus utile des deux fichiers.

## Ce que je recommande, la plus grave d'abord

1. **Récrire le commentaire de `zoneSays`** *(46)*. Il doit dire la règle de D8
   — *tout sort de zone dit sa zone, sans exception* — et **pourquoi l'Écorce et
   la Futaie gardent leur géométrie** *(leur zone est l'étoile de 1, donc
   « ses voisines » est juste)*. La phrase *« qui ne vaut que pour l'Animation »*
   doit disparaître : c'est la consigne que l'utilisateur a refusée.
2. **Corriger les deux règles qui interdisent encore `zone`** *(47)* :
   `.claude/rules/language.md:366` et `Docs/moteur/lire-une-carte.md:26`. Elles
   doivent dire que **`zone` est devenu un mot du joueur le 2026-12-08**, avec
   ses mots, et que le filtre ne le cherche plus. Les six autres restent.
3. **Faire tenir le compte de `spellSays` par ce qui ne peut pas mentir** *(48)*.
   Huit lignes de prose le recopient à la main, le test neuf tient la donnée, et
   les deux ne peuvent pas se synchroniser tout seuls. Le moins coûteux :
   **ne plus écrire le nombre**, et renvoyer au test et à sa liste —
   *« les cartes que `names every card that writes its own sentence` épingle »*.
   Un nombre qu'on n'écrit pas ne se refausse pas. ⚠️ **Et `STORY-4.5:257` et
   `:612` en font partie** : la story se contredit elle-même, et c'est son
   critère de fin qui est faux.
4. **Déclarer `packages/cards/classes.test.ts`** dans « Les fichiers livrés »
   *(49)*.
5. **Corriger les deux chiffres et les deux commentaires qui ont vieilli** :
   `text.ts:590` *(50)* et les *« 2 rouges »* de `STORY-4.5:413` et
   `HANDOVER:245`, qui sont **3** *(51)*.
6. **Poser à l'utilisateur les deux questions de langue qui restent** : le mot de
   `target.ground` — *« contient »* ou *« porte »*, son mot à lui *(52)* — et la
   seconde branche de son patron de zone *(53)*.
7. **Lui poser la question du constat 54** : l'Animation ne dit plus qu'il faut
   un bois, ni qu'il faut la case libre, et un clic raté coûte six cristaux.
8. **Et le bump au commit**, `0.36.0 → 0.37.0` *(rappel 42)*.

## La session voisine, et ce que je n'ai pas jugé

Écartés du périmètre, lus pour aucun jugement : `Docs/interface.md`,
`Docs/interface-attendus.md`, `Docs/babylon/`, `artifacts/README.md`,
`EPIC-05-ecran-de-jeu.md`, `EPIC-06-messagerie-et-adversaires.md`,
`EPIC-07-comptes.md`, `artifacts/etudes/etude-babylon-js.md`,
`etude-interface-duelyst.md`, `etude-interface-hearthstone.md`,
`artifacts/etudes/references-ui/`, les suppressions sous `img/`. **Je n'ai touché
à aucun d'eux.**

⚠️ **Et `Docs/architecture.md` est à cheval sur trois lots**, ce que le compte
rendu dit à moitié. Il l'annonce entièrement comme *« la correction de la passe 9
de la story 4.4 »* : **c'est vrai d'une de ses deux parties seulement.** La
seconde — la réouverture d'ADR-06 sur les figurines en 2D ou en 3D, et sa ligne
de journal au 2026-12-07 — appartient à la **session voisine**. Je ne la juge
pas ; je note que l'attribution du compte rendu est inexacte, sans la compter
comme un défaut de ce lot.

⚠️ **Un serveur Next écoute sur le port 3000**, démarré à 12 h 07, **avant ma
session**. Il n'est pas de moi, je ne l'ai pas arrêté.

**Aucune partie laissée en base** : `select count(*) from public.match where
scope='local' and not shipped` rend **0**, et je n'ai jamais tapé `--scope prod`.
La suite est **verte** à la fin de mon passage — 2784 verts, 0 rouge, 87
fichiers, mesuré après la dernière restauration.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 3 majeurs, 6 mineurs** *(constats 46 à 54)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut.

**Ce qui tient** : les trois constats de la passe 4, les trois arbitrages neufs
de l'utilisateur dans les deux langues, les neuf mesures au chiffre près, les
quatre clés de l'Incendie et les trois de l'Animation éprouvées par brisure, les
cinq assertions du mineur 45, le seed reproductible, et `awaken/1.json` intacte.

**Ce qui ne tient pas** : rien dans le code livré — **tout est dans la prose
autour**. Un commentaire qui affirme l'exception que l'utilisateur a refusée, deux
règles du dépôt qui interdisent encore un mot qu'il a adopté, et un compte
recopié à la main dans huit endroits dont le critère de fin de la story. C'est la
**cinquième** forme d'une seule faute, et la seule qui reste.

⚠️ **Le retrait du mot « zone » de la liste des mots interdits n'en fait pas
partie** : il était nécessaire, le filtre n'a rien perdu, et je l'ai mesuré dans
les deux sens. Ce n'est **pas** le défaut de la 4.1.1.

---

# La passe 6

*Relu le 2026-12-08.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Les neuf défauts de la passe 5 sont tenus, les deux arbitrages neufs de
l'utilisateur — **D11** et le plancher d'armure — sont dans la donnée au
caractère près, les deux `cross` d'`awaken/2.json` sont restés chacun à sa
place, et les **huit** mesures du compte rendu se reproduisent sans un chiffre à
redresser. Ce qui ne tient pas est, pour la **sixième** passe de suite, de la
prose plus forte que la donnée — et cette fois **c'est la correction de la
passe 5 elle-même qui s'est refaussée**, au même endroit, parce que D11 a changé
la valeur sous elle quelques heures plus tard.

## Les mesures, toutes reprises

| Commande | Ce que le compte rendu annonce | Ce que j'ai obtenu |
|---|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | 2784 verts / 0 rouge · 87 fichiers | **2784 verts / 0 rouge · 87 fichiers** ✅ |
| `npm run coverage` | 100 % — 4509 · 3105 · 826 · 3813 | **100 % — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes** ✅ |
| `npm run typecheck` | 0 erreur | **0 erreur** ✅ |
| `npm run typecheck:engine` | 0 erreur | **0 erreur** ✅ |
| `npm run lint` | 0 erreur | **0 erreur** ✅ |
| `npm run check-cards` | `no problem in 38 cards` | **`check-cards — no problem in 38 cards`** ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | **`Files=2, Tests=120, Result: PASS`** ✅ |
| `git diff --stat vitest.config.ts` | vide | **vide** ✅ |

**La base locale tournait** — `supabase_db_card-game` debout, `.env.local` en
place —, donc aucun des 38 tests de base n'est rouge pour une mauvaise raison.
**Aucune partie laissée** : `select count(*) from public.match where
scope='local' and not shipped` rend **0**, et je n'ai jamais tapé `--scope prod`.
**Aucun serveur lancé.**

### Le seed est reproductible, et il porte les bons chiffres

| Ce qui a été vérifié | Résultat |
|---|---|
| `npm run write-card-seed` relancé depuis `main` | **empreinte inchangée** — `737fad54d2b97e47f764917b6ff5b804` avant et après |
| `"armor":3` dans le fichier | **4** — l'Animation v2 et le Pavois, dans les deux environnements ✅ |
| `"armor":1` | **2** — `awaken/1`, intacte ✅ |
| l'en-tête | `-- 38 cartes, 39 versions × 2 environnements.` ✅ |

## 1 — Les deux `cross` d'`awaken/2.json` : chacun à sa place

| Ligne | Ce que le compte rendu annonce | Ce que j'ai lu |
|---|---|---|
| **9** — `unit.coverage.shape`, la **portée d'un arbre** | `"shape": "cross"` | **`      "shape": "cross",`** ✅ — inchangée, c'est bien l'étiquette *« Portée croix 1 »* |
| **13** — `unit.armor` | `"armor": 3` | **`    "armor": 3`** ✅ |
| **29** — `spell.effects[0].zone.shape`, la **zone du sort** | `"shape": "star"` | **`          "shape": "star",`** ✅ |
| `cost` | 6 blancs | **`"white": 6`** ✅ — inchangé |

**`awaken/1.json` est intacte** : `git diff --stat` **vide**, `armor: 1`,
aucun `speed`, et son choix garde `must: ["hasGround"]` et `name: "wood"`. La
règle *« une carte ne se modifie pas, on en écrit une version »* est tenue.

⚠️ **Et j'ai vérifié que les deux `cross` sont tenus SÉPARÉMENT**, par deux
garde-fous différents — c'est ce qui empêche de corriger l'un en cassant
l'autre sans le voir :

| La brisure, suite entière | Rouges | Qui part |
|---|---|---|
| ligne **29** `star → cross` *(la zone)* | **3** | *« … in step with the SHAPE and the words on their card »*, les deux tests du seed |
| ligne **9** `cross → star` *(la portée)* | **6** | *« … in step with the CREATURE their card prints »*, *« awaken stands up what the card prints: inert, THREE tokens of armour… »*, les deux feuilles, les deux tests du seed |

**Le garde-fou épingle donc l'état d'AUJOURD'HUI**, pas une valeur d'hier.

## 2 — La phrase de l'Animation est bien retombée dans le cas général

Lu sur les **deux feuilles commitées**, pas sur les modèles :

```
cards.fr.txt:10  Animation (awaken) — Créature — 6 cristaux blancs
cards.fr.txt:11    Portée croix 1 · Déplacement 1 · Armure 3
cards.fr.txt:12    Choisissez une case, à 4 cases ou moins de votre héros.
cards.fr.txt:13    Animez vos bois sur cette case et ses voisines.
cards.fr.txt:14    Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.

cards.en.txt:13    Bring your woods to life on that square and on its neighbours.
```

*« sur cette case et ses voisines »* — la **première** branche de son patron,
comme l'Écorce et la Futaie. La formule spéciale *« la zone représentée »* a
quitté les deux feuilles. ✅

**Et l'Écorce et la Futaie redonnent leurs lignes d'origine**, mesuré contre
`HEAD` plutôt que relu : la **seule** différence sur les quatre lignes des deux
cartes, dans les deux langues, est l'incise de distance de **D3**, qui touche
les 38 cartes.

```
HEAD : Choisissez une case à portée 4 de votre héros.
ici  : Choisissez une case, à 4 cases ou moins de votre héros.
```

La ligne de l'effet — celle qui dit la géométrie — est **identique au caractère**
dans les quatre cas.

## 3 — Le garde-fou, cassé dans les deux sens

| La brisure sur `awaken/2.json` | Ce que le compte rendu annonce | Ce que j'ai mesuré |
|---|---|---|
| `armor: 3 → 5` | **6** rouges nommés | **6** *(2778 verts)* ✅ |
| la clé `armor` **retirée** | les **mêmes 6** | **les mêmes 6** ✅ |

Les six, à l'identique dans les deux sens :

```
the SQL the card seed holds is the one file the repository ships, and matches it line for line
npm run write-card-seed writes the seed, under the one name, and exactly what the repository ships
awaken stands up what the card prints: inert, THREE tokens of armour, walking, holding its four neighbours
the en sheet committed beside this package is what the reader produces today, card for card
the fr sheet committed beside this package is what the reader produces today, card for card
keeps the hand-written sentences in step with the CREATURE their card prints
```

**Le compte rendu est exact sur les deux brisures**, et c'est la première fois
dans ce lot qu'un compte de rouges se reproduit sans correction.

## 4 — Sa mesure du prix : les cinq chiffres tiennent, **la conclusion ne suit pas**

J'ai appliqué moi-même la formule du §6.3 — `2 × (cases contrôlées) + 2 ×
(portée max) + 3 × (déplacement) + effets − faiblesses` — aux **20 fichiers du
dépôt qui impriment une créature** *(19 cartes distinctes, `awaken` en portant
deux versions)*. Ses cinq chiffres sortent exactement :

| La carte | Sa portée | Cases tenues | Déplacement | La formule | Son armure | Son prix |
|---|---|---|---|---|---|---|
| **un arbre** *(`awaken/2`)* | croix 1 | 4 | 1 | **13** ✅ | **3** | — |
| **Cycle** | croix 1 | 4 | 1 | **13** ✅ | 0 | **3 blancs** ✅ |
| **Pavois** | — | 0 | 1 | **3** ✅ | **3** | **2 gris** ✅ |
| **Bouffon** | — | 0 | 1 | **3** ✅ | 0 | **2 gris** ✅ |
| **Cavalier** *(le plus cher du dépôt)* | étoile 1 | 8 | 3 | **27** ✅ | 0 | 4 gris ✅ |

**Et son « un arbre vaut le Cycle, plus de l'armure » est juste** : les deux
corps sont identiques clé par clé — `coverage: { shape: cross, range: 1 }` et
`speed: 1` —, l'arbre ajoutant `armor: 3` et rien d'autre.

### Mais la conclusion qu'il en tire n'est pas soutenue par cette mesure

Il écrit : *« l'armure 3 ne coûte presque rien dans le dépôt — le Pavois et le
Bouffon ont le **même corps et le même prix**, l'un avec trois jetons et l'autre
sans »*, et il en déduit *« un arbre ≈ 3 cristaux »*. **Trois choses font
tomber ce raisonnement, et je les ai mesurées :**

| Ce qu'il affirme | Ce que la donnée dit |
|---|---|
| le Bouffon est *« le corps du Pavois, sans armure »* | **faux.** `jester/1.json` imprime `gives: { crystalsIfHeroStayed: 1 }` — **un cristal de plus par tour** où le héros n'a pas bougé. La formule du §6.3 porte un terme **`+ effets`**, et celui du Bouffon n'est pas nul. La paire ne mesure donc pas *« armure 3 ≈ 0 »* : elle mesure *« armure 3 ≈ un cristal par tour »* |
| *« le même prix »* prouverait que l'armure est gratuite | **la comparaison n'est pas contrôlée.** **Six** cartes du dépôt sont à la formule **3** — Banneret, Chambellan, Confesseur, Héraut, Bouffon, Pavois — et elles coûtent **2, 2, 2, 3, 3 et 4** cristaux gris. À formule égale, l'écart de prix est **entièrement** porté par le terme des effets, pas par l'armure |
| *« dans la grille actuelle »* | **la grille contient deux observations d'armure imprimée, et l'une est la carte jugée.** Le Pavois *(3)* et l'Animation *(1 puis 3)* : hors de la carte en cause, il reste **un seul point**. Une grille à un point ne donne pas un prix |

**Et la conclusion joue contre lui.** Lue correctement, sa propre paire donne
*armure 3 ≈ un cristal par tour*, donc un arbre **≈ 4** et non ≈ 3, donc neuf
arbres **≈ 36** et non ≈ 27 : la carte est **plus** sous-payée que son calcul ne
le dit, pas moins.

**Son verdict pratique survit quand même — « 6 tient » —, mais pas pour la
raison qu'il écrit.** Ce qui le tient est le **montage**, qu'il mesure
justement : il faut du bois autour de la case, une Futaie *(4 verts)* ou un Bois
dur *(1 blanc)* un tour plus tôt, une activation par tour, et l'adversaire qui
joue entre les deux. Le cas réaliste reste **1 à 2 arbres**, et c'est ce cas qui
fixe le prix. **Le « quasi gratuite dans la grille actuelle » est à retirer** :
c'est une mesure juste suivie d'une conclusion qui ne la suit pas — exactement
la forme du mineur 53 de la passe 5.

### Ses deux affirmations sur le moteur — une tient, l'autre est mal dite

| Ce qu'il affirme | Ce que j'ai mesuré |
|---|---|
| *« les arbres arrivent **inertes** »* | **vrai.** `match/spell.ts:466`, cas `RAISE` : chaque arbre levé entre dans `camp.inert` à la ligne même où il se pose ✅ |
| *« le Druide **détruit son propre couvert** — chaque bois levé est un bois **qui n'arrête plus les tirs** »* | **vrai sur le fond, faux sur les mots** — voir le constat 61 |

Mesuré sur le moteur, un bois sur `d4` puis un arbre à sa place :

```
AVANT  (bois sur d4)        cover = [ 'd4' ]   occupé = [ 'e1', 'd8' ]
APRÈS  (arbre, bois parti)  cover = [ ]        occupé = [ 'e1', 'd4', 'd8' ]
```

**La case perd son ABRI** — l'arbre qui s'y tient est désormais touchable, et
c'est bien un coût réel pour le Druide. **Mais elle arrête toujours les
rayons** : `sightMask` compte **toute unité**, donc l'arbre remplace le bois
comme obstacle. `parler-clair.md` sépare les deux mots exprès — *« un abri »*
pour `cover`, *« bloquer les rayons »* pour `blocksSight`, *« unités
comprises »*. La phrase mélange les deux.

## 5 — Les neuf défauts de la passe 5, un par un

| # | Tenu ? | Ce que j'ai vérifié |
|---|---|---|
| **46** 🟠 le commentaire de `zoneSays` | ✅ | `text.ts:598-617` dit maintenant *« TOUT sort de zone dit sa zone sur la carte, sans exception »*, avec les mots de l'utilisateur, les **deux** refus qu'il a opposés, et la règle des deux branches. La phrase *« qui ne vaut que pour l'Animation »* a disparu |
| **47** 🟠 les deux règles qui interdisaient `zone` | ✅ | `.claude/rules/language.md:366` et `Docs/moteur/lire-une-carte.md:26` disent tous deux que *« zone » en est sorti le 2026-12-08*, avec ses deux citations, et que **les six autres** restent cherchés |
| **48** 🟠 le compte des garde-fous | ⚠️ **à moitié** | Les **sept** sont réellement là et correctement nommés *(je les ai confrontés aux `it(` du fichier, un par un)*, et les sept autres endroits ne portent plus de nombre — `text.ts:154` dit *« le compte ne s'écrit plus ici »*, `language.md:369` dit *« plusieurs »*, STORY-4.5 D4 dit *« Plusieurs garde-fous le paient »*. **Mais la phrase écrite pour empêcher ce compte de se refausser affirme une mesure qui ne se reproduit pas** — constat 59 |
| **49** 🟡 `classes.test.ts` déclaré | ✅ | `HANDOVER:42`, avec son rôle et ce que D7 y a changé |
| **50** 🟡 le commentaire de `text.ts:590` | ❌ **refaussé** | Corrigé pour D7, et **faux de nouveau** depuis D11 — constat 55 |
| **51** 🟡 trois rouges nommés | ✅ | `lire-une-carte.md:249-252` nomme les trois, et `HANDOVER:343` aussi. Je mesure **3**, les mêmes trois |
| **52** 🟡 « porte » partout | ✅ | `fr.ts:148` dit `'qui porte {name}'`, `fr.ts:61` dit `'qui porte du terrain'`, et **`grep "contient" cards.fr.txt` rend 0**. `cards.fr.txt:112` : *« une case qui porte une forteresse »* |
| **53** 🟡 les deux modèles | ✅ **et le bon choix** | `fr.ts:170-171` et `en.ts:155-156` disent *« et la zone représentée »* / *« and the zone shown »*, **gardés**, et **quatre assertions** les tiennent sur des littéraux dans les deux langues *(`text.test.ts:402, 405, 410, 413`)*. Sa mesure neuve est juste, je l'ai refaite : les **quatre** fichiers à zone du dépôt — `bark/1`, `grove/1`, `awaken/1`, `awaken/2` — portent tous **`star 1`**, donc on est bien dans le cas du mineur 45, chemin vivant et aucune donnée qui l'atteint. **Garder ET récrire est juste** : le chemin est construit à l'exécution, la règle est celle de l'utilisateur, et un test l'épingle |
| **54** — écarté | ✅ | **D10** porte ses mots entiers — *« je ne suis pas d'accord, c'est un sort de zone … S'il y a au moins un bois dans la zone ca l'active! »* —, la date, et la phrase *« il ne se rouvre pas »*. C'est écrit comme **sa** décision, pas comme un avis de développeur. **Je ne le rouvre pas** |

## 6 — La sixième forme du défaut de famille

**Ce qui est affirmé sans être tenu, cette fois, c'est la correction de la
passe 5 elle-même.** Le signe est net : **trois** des cinq constats ci-dessous
portent sur des lignes **récrites hier**, et les trois ont été rendues fausses
par D11 quelques heures plus tard. Le défaut n'est plus *« j'ai oublié de
relire »* — c'est *« j'ai relu, j'ai corrigé, et la décision suivante a changé
la valeur sous ma correction sans que rien ne me le dise »*.

**Et la cause est mesurable** : aucune de ces cinq lignes n'est tenue par un
test. Les feuilles, la donnée, les phrases et le seed le sont — et c'est pour ça
que tout le code est juste à chaque passe. La prose, non.

## Constats neufs — majeurs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **55** | 🟠 | `packages/card-text/src/text.ts:592-597` | Le commentaire dit : *« ⚠️ Ce n'est plus la seule forme du dépôt (2026-12-08) : `awaken/2.json` porte une **croix** de 1 depuis que l'utilisateur a rétréci sa zone pour tenir son prix (D7). »* **Mesuré** : les **quatre** fichiers à zone du dépôt portent `star 1`, `awaken/2` compris. ⚠️ **C'est le constat 50, refaussé au même endroit** — et pire que ça : la formulation **d'avant le lot**, *« toutes les zones des cartes d'aujourd'hui sont celle-là »*, serait **vraie** aujourd'hui. La correction a rendu faux un commentaire qui était juste. Et il **contredit `fr.ts:165-166`**, dans le même paquet, qui dit *« les trois zones du dépôt sont des étoiles de 1 »* | Deux commentaires du même paquet disent le contraire l'un de l'autre sur la même donnée. Le prochain qui lira `zoneSays` croira qu'une carte du dépôt a besoin de la seconde branche, et personne ne pourra départager sans ouvrir les quatre JSON |
| **56** | 🟠 | `artifacts/stories/STORY-4.5:500-508` | **D8 n'est pas marquée révisée, et son tableau dit trois choses fausses.** Il écrit *« **Animation** (`awaken/2`) · **croix** de 1 — quatre voisines sur huit · « Animez vos bois **sur cette case et la zone représentée** » — **récrite** »*, puis *« L'Animation est le seul cas où « ses voisines » serait faux »*. Les trois sont fausses depuis D11 : la zone est `star`, la carte dit *« ses voisines »*, et **plus aucune** carte n'est dans le second cas. ⚠️ **D7 porte un renvoi « RÉVISÉE LE MÊME JOUR — voir D11 » ; D8 n'en porte aucun** — mesuré : `grep "D11\|RÉVIS"` sur toute la section D8 rend **0** | **C'est le défaut que la consigne redoutait** : la story empile trois valeurs sans dire, à l'endroit où on va les chercher, laquelle vaut. D8 est la décision qui dit *ce que la phrase écrit* : on y lira l'ancienne réponse, présentée comme la bonne |
| **57** | 🟠 | `artifacts/stories/STORY-4.5:762-773` | **Le critère de fin est faux deux fois.** (a) *« ✅ Le prix de l'Animation est tranché (D7) … l'utilisateur a choisi de **rétrécir la zone** à la croix de 1 »* — il est revenu à l'étoile *(D11)*, et le prix est resté une question qu'il a tranchée autrement, en posant un plancher d'armure. (b) *« ⚠️ Ce qui n'en fait pas partie : récrire `zone.shape.square` et `zone.shape.unit` … je ne les ai pas touchés »* — **ils l'ont été**, c'est le constat 53 traité, et quatre assertions les tiennent | Le critère de fin est **la seule section qu'un relecteur lit pour juger « fini »**. Il décrit une livraison qui n'est pas celle livrée : un écart déclaré comme non fait et un arbitrage attribué à l'envers |
| **58** | 🟠 | `STORY-4.5:658` · `HANDOVER:346` | *« **v2 reste distincte de v1** — **mesuré clé par clé**, trois différences : `unit.armor` **(1 → 5)**, `unit.speed` (absent → 1) et `spell.choices[0]` »*, et le compte rendu ajoute *« Je l'ai mesuré plutôt que de le croire »*. **Mesuré** : `unit.armor` va de **1 à 3**. Le **nombre** de différences est juste, la **valeur** est celle d'hier. ⚠️ Et la phrase est **dans D11**, six lignes sous le tableau de D11 qui écrit `unit.armor … **3**` : la décision se contredit elle-même | Une mesure annoncée comme fraîche et prise avant l'arbitrage. C'est exactement ce que `build-test-dev-commands.md` appelle *« une mesure faite une fois n'est pas un test »*, et elle est signée *« je l'ai mesuré »* |
| **59** | 🟠 | `Docs/moteur/lire-une-carte.md:234` · `HANDOVER:320` · `HANDOVER:41` | *« **sept** garde-fous de `every-card.test.ts`, et le compte est **mesuré** — `awk` sur les `it(` du fichier, pas une main qui recompte. »* **Mesuré** : `awk '/it\(/{n++}'` sur ce fichier rend **18**, `grep -c "it('"` rend **18**, et vitest y compte **24** tests. Le **7** est une sélection à la main parmi les 18 — ce que la phrase dit précisément ne pas être. ⚠️ **Et la méthode nommée est celle que les règles du dépôt interdisent** : *« Compter les tests avec vitest, jamais avec `grep` »*, parce qu'elle rate les tests engendrés dans une boucle — il y en a **six** ici *(24 − 18)*. **La liste des sept est juste** : je l'ai confrontée aux `it(` un par un, les sept existent et sont bien nommés | La phrase écrite **pour que ce compte cesse de se refausser** porte une affirmation de mesure que personne ne peut reproduire. Un lecteur qui refait l'`awk` trouve 18 et conclut que le tableau en oublie onze |
| **60** | 🟠 | `Docs/PRD.md`, §12, l'entrée sur les créatures sensibles au feu | **La seule chose que je juge dans ce fichier, et elle est fausse sur un chiffre.** Elle écrit : *« ses arbres deviennent des créatures qui marchent, frappent, et portent **cinq jetons d'armure** — donc **cinq coups** à encaisser avant de mourir »*. La donnée dit **3** depuis que l'utilisateur a posé son plancher. La **citation** de l'utilisateur *(« il faut leur donner 5 points d'armure »)* est de l'histoire légitime ; c'est la prose autour qui annonce 5 comme la valeur **d'aujourd'hui**, deux fois. ⚠️ **Cette entrée a été écrite par la session de relecture**, donc le défaut est de mon côté de la table | Le PRD est où vivent les **règles de jeu décidées**. Un chiffre faux y est plus durable que partout ailleurs : la story 4.6 part de cette entrée, et le prix d'une faiblesse s'y calculera sur le nombre de jetons. **Je ne corrige rien dans ce fichier** — la session voisine l'édite — je le constate |

## Constats neufs — mineurs

| # | Gravité | Où | Ce que j'ai trouvé |
|---|---|---|---|
| **61** | 🟡 | `STORY-4.5:714-715` · `HANDOVER:398-399` | *« le Druide **détruit son propre couvert** … chaque bois levé est un bois **qui n'arrête plus les tirs** »*. **Le fond tient, les mots sont faux.** Mesuré : après `raise`, la case quitte `cover()` — l'arbre y est touchable, et c'est bien le coût réel — mais elle **arrête toujours les rayons**, parce qu'elle est **occupée** et que `sightMask` compte toute unité. `parler-clair.md` et le glossaire séparent les deux mots exprès : *« un abri »* pour `cover`, *« bloquer les rayons — unités comprises »* pour `blocksSight`. La phrase juste est *« un bois qui n'abrite plus personne »* |
| **62** | 🟡 | `HANDOVER:41` · `:320` · `:335` | *« **sept**, mesurés, nommés un par un dans `Docs/moteur/lire-une-carte.md`, **qui est le seul endroit où ce compte est écrit** »* — et la phrase **écrit le nombre dans la même ligne**, puis deux fois de plus. Le remède de la passe 5 était *« ne plus écrire le nombre »* ; il en reste **trois** copies, dont une qui affirme qu'il n'y en a qu'une |

## Ce que je n'ai pas trouvé — et que j'ai cherché

| Ce que j'ai cherché | Résultat |
|---|---|
| le nom de fichier mort de la story 4.6 | `grep -rn "la-force-d-un-coup" artifacts/ Docs/ .claude/ packages/ apps/` → **0**. Les **deux** renvois — `STORY-4.5:741` et `HANDOVER:372` — pointent sur `STORY-4.6-les-degats-et-la-carte-de-l-arbre.md`, **qui existe** |
| du code de la story 4.6 | **rien.** `git diff --stat packages/engine` **vide** · pas de `packages/cards/tree/` · `packages/cards/awaken/` ne porte que `1.json` et `2.json` · aucun `BlowKind`, aucune nature de coup, aucune faiblesse — les seuls *« blow »* et *« damage »* du moteur sont de la prose de commentaire antérieure au lot |
| le statut de la story 4.6 | `## Statut : ⏳ **À VALIDER** — écrite le 2026-12-08, rien n'est codé`. **Je ne l'ai ni jugée ni touchée** |
| un nombre de garde-fous survivant ailleurs | `grep` sur `packages/`, `apps/`, `Docs/`, `.claude/` et les deux fichiers de la story : le **7** n'apparaît que dans `lire-une-carte.md:234` *(l'endroit voulu)* et trois fois dans le compte rendu *(constat 62)*. `dictionary.ts`, `text.ts` et `language.md` ne portent plus de nombre ✅ |
| un mot du moteur revenu dans une phrase de carte | `grep -iE "cible [0-9]|surveille|unité et sort|\bwatch\b|portée 0|within 0"` sur les deux feuilles → **0**. Et *« zone »* n'apparaît que dans la phrase dictée de l'Animation… **non** : il en a disparu avec D11, donc **les 76 feuilles ne portent plus le mot du tout** |
| une phrase dégradée parmi les 38 cartes | **76 lectures, aucune.** Les trois cartes que D9, D11 et le plancher touchent — Incendie, Animation, Piège — se lisent dans les deux langues, deux phrases, verbe à l'impératif, cible dans la phrase |

## Ce que j'ai cassé, et ce que j'ai rendu

**Quatre brisures, toutes jouées sur la suite entière** *(2784 tests, 87
fichiers)*, le fichier rendu depuis une copie entre chaque, et l'empreinte
confrontée après.

| Le fichier | Avant la première brisure | Après la dernière |
|---|---|---|
| `packages/cards/awaken/2.json` | `7266466b2e7ff06dd13875c56c376138` | **la même** |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | `737fad54d2b97e47f764917b6ff5b804` | **la même** *(après un `write-card-seed` de contrôle)* |

**La suite est verte à la fin de mon passage** : 2784 verts / 0 rouge / 87
fichiers, mesuré après la dernière restauration. **Je n'ai modifié qu'un seul
fichier du dépôt : ce rapport.**

## Ce qui est bien fait

- **Les deux `cross` d'`awaken/2.json` sont restés chacun à sa place**, et ce
  n'était pas acquis : la carte a bougé trois fois en un jour, et les deux mots
  sont à vingt lignes l'un de l'autre. J'ai cassé les deux séparément — chacun
  fait rougir son propre garde-fou.
- **Les huit mesures se reproduisent sans un chiffre à redresser**, et **les deux
  brisures de l'armure donnent exactement les six rouges annoncés, nommément**.
  C'est la première fois dans ce lot qu'un compte de rouges du compte rendu est
  juste du premier coup.
- **Les cinq chiffres de sa mesure du prix sont exacts**, y compris le Cavalier à
  27 et le fait qu'un arbre est le corps du Cycle clé pour clé. Le travail de
  mesure est bon ; c'est la phrase qui le conclut qui dépasse.
- **Il a refusé son propre chiffre de 9 sans le défendre**, et il a écrit
  l'argument de l'utilisateur **contre le sien**, en le nommant comme tel. Peu de
  comptes rendus font ça.
- **Le mineur 53 est traité du bon côté** : il a mesuré de nouveau après D11,
  trouvé que sa mesure avait changé, l'a **dit**, et a quand même récrit les deux
  modèles parce que la règle est celle de l'utilisateur. Garder **et** récrire
  est le bon choix, et quatre assertions le tiennent.
- **D10 est écrite comme la décision de l'utilisateur**, avec ses mots entiers et
  la phrase *« il ne se rouvre pas »*. Un constat écarté par l'utilisateur ne se
  distingue plus d'un constat corrigé, et c'est ce qu'il faut.
- **Le seed est reproductible à l'empreinte**, et `awaken/1.json` est intacte
  dans son fichier **et** dans les deux environnements.

## Ce que je recommande, la plus grave d'abord

1. **Récrire le commentaire de `text.ts:592-597`** *(55)*. Les **quatre**
   fichiers à zone du dépôt portent `star 1`. La forme juste est celle que
   `fr.ts:165-166` écrit déjà : *« mesuré : les trois zones du dépôt sont des
   étoiles de 1 »*. Et puisque la valeur a bougé trois fois en un jour, **ce
   commentaire ne devrait plus nommer de forme** : il doit renvoyer à `fr.ts`,
   qui est déjà juste, ou ne rien affirmer du dépôt.
2. **Marquer D8 révisée, comme D7 l'est** *(56)*. Son tableau doit dire la forme
   livrée — étoile de 1, *« sur cette case et ses voisines »* — et son
   paragraphe *« le seul cas où « ses voisines » serait faux »* doit dire
   qu'**aucune carte n'est dans ce cas aujourd'hui**. La règle des deux branches
   ne bouge pas : c'est la **ligne de l'Animation** dans le tableau qui est
   périmée.
3. **Récrire le critère de fin** *(57)*, aux deux endroits. L'arbitrage du prix
   est *« la zone reste complète, l'armure tombe à 3, le prix reste à 6 »*, et
   les deux modèles de zone **ont** été récrits.
4. **Corriger `(1 → 5)` en `(1 → 3)`** aux deux endroits *(58)*, et **refaire la
   mesure** avant de la réécrire : la phrase est signée *« je l'ai mesuré »*.
5. **Retirer l'affirmation d'`awk`** de `lire-une-carte.md:234` *(59)*. Le
   tableau des sept est juste et suffit ; **le mieux est de ne pas écrire le
   nombre du tout** — le tableau se compte en le lisant. Et si un compte doit
   être mesuré, c'est avec `vitest --reporter=json`, comme la règle du dépôt
   l'exige : `awk` rate les six tests engendrés en boucle de ce fichier.
6. **Corriger l'entrée du §12 du PRD** *(60)* : les arbres portent **trois**
   jetons, pas cinq. ⚠️ **À faire par qui a le droit d'écrire dans ce fichier** —
   la session voisine l'édite, et la story 4.6 part de cette entrée.
7. **Dire *« un bois qui n'abrite plus personne »*** au lieu de *« qui n'arrête
   plus les tirs »* *(61)*, et **retirer la conclusion *« l'armure 3 est quasi
   gratuite dans la grille actuelle »*** : la paire Pavois / Bouffon ne la
   soutient pas — le Bouffon porte une aura à un cristal par tour. Le verdict
   *« 6 tient »* se garde, sur le montage, qui est mesuré.
8. **Réduire le compte des sept à une seule écriture** *(62)*, y compris dans la
   phrase qui affirme qu'il n'y en a qu'une.
9. **Et le bump au commit**, `0.36.0 → 0.37.0` *(rappel 42)*.

## La session voisine, et ce que je n'ai pas jugé

Écartés du périmètre, et **je n'ai touché à aucun d'eux** : `Docs/interface.md`,
`Docs/interface-attendus.md`, `Docs/babylon/`, `artifacts/README.md`,
`EPIC-05-ecran-de-jeu.md`, `EPIC-06-messagerie-et-adversaires.md`,
`EPIC-07-comptes.md`, `artifacts/etudes/etude-babylon-js.md`,
`etude-interface-duelyst.md`, `etude-interface-hearthstone.md`,
`artifacts/etudes/references-ui/`, les suppressions sous `img/`, et
**`artifacts/stories/STORY-4.6-*`**, que je n'ai ni jugée ni modifiée.

De `Docs/PRD.md` je n'ai jugé **que** l'entrée du §12 sur les créatures
sensibles au feu, comme demandé, et **je n'y ai rien écrit**.

**Aucun serveur lancé.** Celui qui écoute sur le port 3000 n'est pas de moi, et
je ne l'ai pas arrêté.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 6 majeurs, 2 mineurs** *(constats 55 à 62)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut — ni les siens, ni le ⏳ À VALIDER de la story 4.6,
ni les trois ✅ DONE de la story 4.4.

**Ce qui tient** : les neuf défauts de la passe 5 — huit entièrement, un à
moitié —, les deux arbitrages neufs de l'utilisateur dans la donnée et dans les
deux feuilles, les deux `cross` chacun à sa place et chacun tenu par son propre
garde-fou, les huit mesures au chiffre près, les six rouges des deux brisures de
l'armure, les cinq chiffres de sa mesure du prix, le seed reproductible à
l'empreinte, et `awaken/1.json` intacte.

**Ce qui ne tient pas** : **rien dans le code livré, rien dans la donnée** — tout
est de nouveau dans la prose, et **trois des six majeurs portent sur des lignes
récrites à la passe 5**, que D11 a rendues fausses quelques heures plus tard. Un
commentaire qui dit une croix là où la donnée dit une étoile et qui contredit son
propre paquet ; D8 non marquée révisée là où D7 l'est ; un critère de fin faux
deux fois ; une mesure signée *« je l'ai mesuré »* qui donne l'armure d'hier ;
une affirmation d'`awk` qui rend 18 au lieu de 7 ; et un chiffre faux dans le
PRD, écrit par la relecture elle-même.

⚠️ **Et une réponse franche sur la question posée** : **non, la story ne dit pas
sans ambiguïté quelle valeur fait foi.** D7 porte son renvoi de révision, D11
porte les valeurs livrées — mais **D8**, le critère de fin et le paragraphe
*« mesuré clé par clé »* de D11 affirment tous trois les valeurs dépassées, sans
marqueur. Un lecteur qui ouvre la story à la décision qui le concerne y lit la
veille, présentée comme aujourd'hui. **C'est le défaut que la consigne redoutait**,
et il ne se répare pas en ajoutant une décision de plus : il se répare en
**datant chaque tableau** et en ne laissant **aucune valeur de jeu sans son
marqueur de révision**.

---

# La passe 7

*Relu le 2026-12-08. Septième passe. Les six précédentes sont au-dessus, intactes.*

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Le remède tient : la table des valeurs qui fait foi est juste sur ses six
lignes, les cinq encadrés de révision existent, aucune décision n'est effacée, et
les onze mesures annoncées se reproduisent au chiffre près.** Mais la famille
n'est pas finie : **deux commentaires du code disent encore que les arbres
encaissent cinq coups** là où la carte imprime 3 — dont un à deux lignes de son
propre titre qui dit *THREE* —, et **deux autres renvoient à la décision D2 pour
des mots qui sont en D4**.

## Les mesures — toutes reprises moi-même

| La commande | Ce qu'il annonce | Ce que j'obtiens |
|---|---|---|
| `npx vitest run --reporter=json` | **2784** verts / 0 rouge / **87** fichiers | **2784** verts · **0** rouge · **87** fichiers ✅ |
| `npm run coverage` | 100 % — 4509 · 3105 · 826 · 3813 | **100 %** — 4509/4509 · 3105/3105 · 826/826 · 3813/3813 ✅ |
| `npm run typecheck` | 0 erreur | **0** ✅ |
| `npm run typecheck:engine` | 0 erreur | **0** ✅ |
| `npm run lint` | 0 erreur | **0** ✅ |
| `npm run check-cards` | 38 cartes, aucun problème | `no problem in 38 cards` ✅ |
| `npm run db:test` | 120 PASS | `Files=2, Tests=120, Result: PASS` ✅ |
| `git diff --stat vitest.config.ts` | vide | **vide** ✅ |
| empreinte du seed | `737fad54…` | `737fad54d2b97e47f764917b6ff5b804` ✅ |
| `every-card.test.ts`, compté avec vitest | **24** | **24** (`assertionResults`) ✅ — `grep -c "it("` rend **18**, le compte interdit ✅ |
| parties laissées en base *(`scope='local'`, non livrées)* | 0 | **0** ✅ |

## 1 — Le remède : la table des valeurs, ligne par ligne contre la donnée

**`packages/cards/awaken/2.json`, lu tel quel**, et les deux feuilles commitées :

| La ligne de la table | Ce que la donnée dit | |
|---|---|---|
| `zone.shape` · `range` = `star` 1 | `"zone":{"what":"square","shape":"star","range":1,…}` | ✅ |
| `unit.armor` = **3** | `"armor":3` | ✅ |
| `unit.speed` = 1 | `"speed":1` | ✅ |
| `unit.coverage` = `cross` 1 | `"coverage":{"shape":"cross","range":1}` | ✅ |
| `cost` = 6 blancs | `"cost":{"white":6}` | ✅ |
| sa phrase = *« … sur cette case et ses voisines »* | `cards.fr.txt:13` *« Animez vos bois sur cette case et ses voisines. »* · `cards.en.txt:13` *« … on that square and on its neighbours. »* | ✅ |

**Les six lignes sont exactes.** Le seed les porte aussi — `'awaken', 2` y écrit
`"speed":1,"armor":3` et `"shape":"star"`, dans les deux environnements, et
`awaken/1.json` est intacte à `armor: 1` sans `speed`.

**Les cinq encadrés existent**, chacun sous son titre : D5, D6, D7, D8, D11.
Quatre renvoient nommément à la table du critère de fin ; D8 renvoie à son propre
tableau, qui porte sa date — c'est bien ce que le compte rendu annonce.

**Aucune décision n'est effacée** : la croix de D7 et son tableau *(story:426-431)*,
l'armure 5 *(story:368, 413)* et les 9 cristaux proposés *(story:423, 829)*
restent lisibles, marqués comme essayés.

## 2 — La story se lit-elle, maintenant ? **Oui.**

Je l'ai ouverte aux quatre endroits, sans rien lire d'autre :

| J'ouvre à… | Ce que j'apprends dans les deux premières lignes |
|---|---|
| **D5** | *« la phrase a été récrite deux fois depuis — D8 …, D11 … la table du critère de fin le redit »* → je sais que je ne lis pas la vérité d'aujourd'hui, et où elle est |
| **D7** | l'encadré nomme **les deux valeurs** qui ont bougé — *« la zone (croix → étoile) et l'armure (5 → 3) »* — et dit *« ce qui fait foi est la table du critère de fin »* |
| **D8** | la **règle** n'a pas bougé, *« ce que les cartes en disent, oui »*, et son tableau porte *« état du 2026-12-08, après D11 »* |
| **le critère de fin** | la table, avec pour chaque valeur **la dernière décision qui l'a fixée** |

**C'est le bon remède, et il marche** : un lecteur n'a plus besoin de lire les
douze décisions pour savoir ce qui fait foi. Deux réserves, et une seule est un
défaut : le titre de la table dit **quatre** là où elle porte **six** lignes
*(constat 67)* ; et `story:413` écrit encore *« ce que chacun porte : armor 5 »*
au présent — à 85 lignes sous l'encadré qui annonce précisément ce changement,
donc je ne le compte pas.

## 3 — Les sept constats de la passe 6, un par un

| # | Ce que j'ai mesuré | |
|---|---|---|
| **55** | `text.ts:595-604` dit que **l'étoile de 1 est la seule forme de zone du dépôt**, nomme les **quatre** fichiers, et dit que la ligne a affirmé le contraire une journée. Mesuré : `grep -rl '"zone"' packages/cards/` rend `awaken/1`, `awaken/2`, `bark/1`, `grove/1`, **toutes en `star 1`**, et aucune zone sur un `summon` ni sur un `raze` *(elles sont sur `raise`, `armor`, `ground`)* | ✅ |
| **56** | D8 porte son encadré, son tableau porte sa date, et ses trois lignes disent l'état livré | ✅ |
| **57** | critère de fin récrit, les deux erreurs nommées dans une parenthèse *(story:847-849)* | ✅ |
| **58** | `(1 → 3)` dans la story *(690)* **et** dans le compte rendu *(346)* ; plus aucun `(1 → 5)` | ✅ |
| **59** | voir §4 ci-dessous | ✅ |
| **59 bis** | voir §5 ci-dessous | ✅ |
| **61** | *« son abri »*. **Vérifié sur le moteur** : `board.ts:709` — *« What stops a ray: every unit, plus the terrain that blocks sight »* —, donc la case où un arbre se tient **arrête toujours les rayons** ; et `coverMask` *(board.ts:699-707)* ne retient que le terrain à `blocksSight`, donc raser le bois retire bien **l'abri** et rien d'autre. Les deux mots sont employés juste | ✅ |
| **62** | le compte des sept n'est plus écrit dans le compte rendu ; `lire-une-carte.md` est le seul endroit qui le porte | ✅ |

### ⚠️ Le *« trois ou quatre »* que la consigne me demandait de trancher — **rien n'est faux**

`text.ts:595` dit *« les **quatre fichiers** à zone »* ; `fr.ts:166` et
`text.test.ts:398` disent *« les **trois zones** du dépôt »*. **Les deux comptes
sont justes et nomment ce qu'ils comptent** : il y a **quatre fichiers** portant
une zone et **trois cartes** — `awaken` en a deux versions. La story le réconcilie
elle-même, mesure à l'appui : *« rend quatre fichiers, trois cartes »* *(story:519)*.
Et la chose affirmée — *toutes en étoile de 1* — est vraie dans les deux lectures.
**Je ne compte pas de constat.**

## 4 — Le 59 : le compte des garde-fous. **Tenu, et vérifiable.**

- **Le compte de 24 est juste** : `assertionResults` rend **24** ; `grep -c "it("`
  rend **18** *(six tests sont engendrés par deux `describe.each` de langue)*.
- **`awk` et `grep` ont disparu de toute phrase qui annonce un compte.** Les
  seules occurrences restantes sont `lire-une-carte.md:238-241`, qui les nomme
  pour les **interdire**, et des `grep` de vérification cités dans le compte rendu.
- **Le critère de sélection est écrit et il est vérifiable** : *« tout test de ce
  fichier qui nomme l'une des trois cartes, ou la clé `spellSays`, est dans la
  table »*. **Je l'ai appliqué par programme** aux dix-sept `it(` du fichier : il
  rend **exactement les sept** que la table nomme, ni plus ni moins. Les dix
  autres ne nomment ni `awaken`, ni `cycle`, ni `wildfire`, ni `spellSays`.

## 5 — Le prix : les trois chiffres refaits avec la formule du §6.3

`Prix = 2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement) + effets − faiblesses`

| Ce qu'il écrit | Ce que je calcule sur la donnée |
|---|---|
| un arbre vaut **13** | `cross 1` = 4 cases · portée 1 · déplacement 1 → 2×4 + 2×1 + 3×1 = **13** ✅ |
| le **Cycle** vaut 13, sans armure, pour **3 blancs** | `cycle/1.json` : `cross 1`, `speed 1`, pas d'`armor`, `{"white":3}` → **13** ✅ |
| **Pavois** 3 / armure 3 / **2 gris** | `pavise/1.json` : pas de portée, `speed 1`, `armor 3`, `{"generic":2}` → **3** ✅ |
| **Bouffon** 3 / 0 / **2 gris**, et il porte `crystalsIfHeroStayed: 1` | `jester/1.json` → **3**, `gives:{crystalsIfHeroStayed:1}` ✅ |
| **Cavalier** 27, 4 gris | `rider/1.json` : `star 1` = 8 cases, portée 1, déplacement 3 → **27** ✅ |
| **six** cartes à la formule 3 coûtent **2, 2, 2, 3, 3, 4** gris | banneret 3 · chamberlain 2 · confessor 3 · herald 4 · jester 2 · pavise 2 → **{2,2,2,3,3,4}** ✅ exact |
| **deux** créatures à armure imprimée | `awaken` et `pavise` ✅ *(trois fichiers : `awaken/1` est l'ancienne version de la même carte)* |
| **19 créatures** du dépôt | 20 fichiers portent une clé `unit`, **19 identifiants distincts** ✅ |
| un arbre ≈ **4** · neuf arbres ≈ **36** · sans préparation **4 à 8** | 9 × 4 = **36** ✅ · 1 à 2 arbres × 4 = **4 à 8** ✅ |

**La phrase retirée l'est de partout** : `grep -rn "quasi gratuite\|presque rien"`
sur le dépôt ne rend rien dans les fichiers du lot. Et le verdict *« 6 tient »*
s'appuie désormais sur **le montage seul** — le prix total 4 verts + 6 blancs sur
deux tours, l'inertie à l'arrivée, l'abri détruit — avec la phrase explicite
*« mon verdict tient sur le montage, pas sur l'armure »* *(story:766-769)*.
**Conforme.**

## 6 — La septième forme du défaut de famille : **la FAMILLE, cherchée et mesurée**

La consigne demandait de ne pas corriger une phrase mais de chercher **toutes**
celles qui affirment une valeur de jeu. Je l'ai fait par balayage sur les douze
fichiers du lot : zone, armure, vitesse, portée, prix, nombre de cartes, nombre
de zones, nombre de garde-fous, nombre de versions.

**Son compte était « sept, dans quatre fichiers ». Mesuré, il en reste trois,
dans quatre fichiers** — et les trois sont de la même espèce exactement : une
valeur fixée par D11 qui n'a pas été reprise là où D7 l'avait écrite.

| Ce que j'ai balayé | Résultat |
|---|---|
| `38 cartes` *(8 endroits)* | 38 cartes, 39 versions ✅ partout |
| `trois cartes` à `spellSays` | `cycle`, `awaken`, `wildfire` dans les **deux** langues ✅ |
| `trois cartes` à `instead` | `force-wall`, `necrosis`, `old-stump` dans les **deux** langues ✅ |
| les six mots interdits du filtre | `cible \d`, `surveille`, `unité et sort`, `watch`, `portée 0`, `within 0` → **six** ✅ |
| `croix` dans les commentaires du lot | **toutes** marquées historiques *(« a porté une croix de 1 quelques heures »)* ✅ |
| `Portée croix 1 · Déplacement 1` dans `lire-une-carte.md` | les deux blocs d'exemple sont **identiques au caractère** à `cards.fr.txt:93-97` et `:44-46` ✅ |
| les chiffres de l'Incendie | `wildfire/1.json` : `{"red":1}`, portée 4, `hasGround`, `name: wood`, `raze` ✅ les deux feuilles suivent |
| la phrase du Piège dans `screen.test.tsx` | une ligne, identique à `cards.fr.txt:135` ✅ |
| **`cinq` / `five` / `armure 5`** | **deux commentaires faux** → constats **63** et **64** |
| les renvois aux décisions | **deux renvois à D2 pour des mots qui sont en D4** → constat **65** |
| la table de mesures de `lire-une-carte.md` | **une ligne périmée de deux rouges** → constat **66** |

### Les mesures non datées — ce que la recherche a donné

Sa leçon *« une mesure a une date »* est **appliquée** : les tables du compte
rendu sont rangées sous *« les mesures prises à la fin de la passe N »*, les
mesures de prix portent *« mesuré le 2026-12-08 »*, le tableau de D8 porte
*« état du 2026-12-08, après D11 »*, et celui de `lire-une-carte.md` porte
*« mesuré le 2026-12-07 »* **et** la taille de la suite de ce jour-là.
**Je n'ai trouvé aucune mesure de valeur de jeu non datée.** La seule mesure
périmée est datée — c'est pourquoi le constat 66 est mineur et non majeur.

## Constats neufs — majeurs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **63** | 🟠 majeur | `packages/cards/classes.test.ts:566-568` | Le commentaire dit : *« Trois chiffres, et deux ont changé le 2026-12-08 : les arbres marchent d'une case et encaissent **cinq** coups, non plus un. »* **La carte imprime `armor: 3`.** Et la contradiction est **dans le même test** : son titre dit *« THREE tokens of armour »*, son assertion dit `toBe(3)` neuf lignes plus bas, et un second commentaire dit *« Trois jetons, et c'est son plancher »*. ⚠️ **Le compte rendu affirme ce fichier remis en phase** *(passe 5, ligne 368 : « `classes.test.ts` épingle 3 jetons … son titre disait FIVE tokens, il dit THREE »)* : le titre et l'assertion l'ont été, **le commentaire non** | C'est **exactement** le défaut que la passe 6 a nommé six fois. Un lecteur du test lit la valeur d'hier à deux lignes de la valeur d'aujourd'hui, et rien ne dit laquelle fait foi |
| **64** | 🟠 majeur | `packages/card-text/src/languages/fr.ts:239-240` | *« C'est la **carte** qui a changé, pas la phrase — les arbres marchent d'une case et **encaissent cinq coups** »*, écrit au présent, sans marqueur de révision. Le **même bloc de commentaire** porte un marqueur D7→D11 complet et soigné pour **la zone** *(lignes 262-268)* — *« elle a porté une croix de 1 quelques heures … L'utilisateur est revenu à l'étoile »* — et **aucun** pour l'armure | La prose du lot garde la valeur que D11 a révisée, dans le fichier même où la phrase de la carte est écrite. `en.ts` est propre : la faute est dans une langue sur deux, ce qui est la forme que la passe 4 avait déjà relevée *(mineur 44)* |
| **65** | 🟠 majeur | `packages/card-text/src/every-card.test.ts:130` · `apps/web/components/cards/__tests__/card-text.test.tsx:52` | Les deux disent, du refus du Cycle par l'utilisateur : *« ses mots sont dans STORY-4.5, décision **D2** »*. **D2 est « Les cartes sans portée n'en disent rien »** et ne dit pas un mot du Cycle. Les mots cherchés — *« Ca ne veut strictement rien dire … Personne n'est capable de comprendre ce que fait cette carte »* — sont en **D4** *(story:244-251)*. Le renvoi a été posé par le mineur 37(b) de la passe 3, en retirant les citations du code | **La même faute que le bloquant 19 de la passe 2**, et le rapport de cette passe-là en donne la raison : *« un défaut qui disparaît sous une référence qui n'existe pas est pire qu'un défaut tu, parce que le relecteur suivant lit la référence et passe »*. Ici la référence existe et dit autre chose : celui qui va vérifier l'attribution ne la trouve pas, et `story-workflow.md` exige précisément qu'une phrase attribuée à l'utilisateur soit **retrouvable** |

## Constats neufs — mineurs

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **66** | 🟡 mineur | `Docs/moteur/lire-une-carte.md:271` *(3ᵉ ligne de la table « Ce qui tient ces phrases »)* | La ligne annonce **6** rouges pour la brisure *« une carte n'écrit plus tout son sort (`spellSays`, `text.ts:160`) »*. **Mesuré aujourd'hui, suite entière : 8** — les six nommés, **plus** *« … in step with the CREATURE their card prints »* et *« … in step with the SHAPE and the words on their card »*, les **deux garde-fous que ce lot a ajoutés** aux passes 4 et 5. Les deux autres lignes se reproduisent **exactement** : **4** et **3**, aux noms près. ⚠️ **Atténuant** : la table porte sa date *(« mesuré le 2026-12-07 »)* et la taille de la suite de ce jour *(« 2782 tests »)*, qui est aujourd'hui 2784 | Un document de référence qui sous-compte de deux les garde-fous de la ligne qui compte le plus — celle du champ qui *« peut mentir »*. Sa propre leçon le demande : *« une mesure se reprend quand la donnée bouge »*, et la donnée a bougé **dans ce lot**, après la mesure |
| **67** | 🟡 mineur | `artifacts/stories/STORY-4.5-…md:816` · `HANDOVER-STORY-4.5.md:464` | *« Les **quatre** valeurs de l'Animation — ce qui fait foi »* titre une table de **six** lignes *(zone, armure, vitesse, portée, prix, phrase)*, deux lignes au-dessus d'un encadré qui dit *« **Six** valeurs de jeu ont changé dans la journée »* | Un compte faux dans le titre du seul tableau qui fait foi, dans un lot dont la famille de défauts est justement « un nombre qui ne correspond pas à ce qu'il y a ». Aucune valeur de jeu n'est fausse pour autant |

## Ce que je n'ai pas compté comme défaut, et pourquoi

| Ce que j'ai vu | Pourquoi je ne le compte pas |
|---|---|
| `STORY-4.5:413` — *« ce que chacun porte : `armor:5` »*, au présent | la section D7 porte, **en tête**, un encadré qui nomme ce changement précis *(« l'armure (5 → 3) »)* et désigne la table qui fait foi. Effacer la mesure d'alors effacerait la raison du prix proposé |
| `HANDOVER:181, 182, 184` — `armor: 5` sans marqueur | ce sont les entrées de la **passe 4**, sous leur titre de passe, dans un journal daté ; la passe 5 écrit *« l'armure de l'arbre tombe de 5 à 3 »*. Un journal dit ce qui s'est passé ce jour-là |
| `fr.ts:166` · `text.test.ts:398` — *« les trois zones du dépôt »* | trois **cartes**, quatre **fichiers** : les deux comptes sont justes et nomment ce qu'ils comptent ; la chose affirmée est vraie dans les deux lectures |
| `every-card.test.ts:318` — *« à la passe 3, `star → cross` ne faisait rougir aucun des **2783** tests »* | le compte rendu place cette mesure à la **passe 2**, sur 2781-2782 tests. Imprécision d'historique dans un commentaire, sur aucune valeur de jeu — je le signale sans le compter |
| `packages/simulation/src/card-store.ts` · `card-store-db.test.ts` · `Docs/architecture.md` | le compte rendu les déclare hors lot *(correction de la passe 9 de la story 4.4)*. Le diff de `card-store.ts` est une **reformulation** qui retire le mot *« instantané »*, interdit par `parler-clair.md`, et elle est juste |

## Ce que j'ai cassé, et ce que j'ai rendu

**Un seul fichier touché, trois brisures, rendu octet pour octet.**

| | |
|---|---|
| empreinte avant | `packages/card-text/src/text.ts` → `b3be39bd71c09f489f7c01299be66d7c` |
| brisure 1 | `spellSays` ignoré → **8** rouges nommés *(la table en annonce 6)* |
| brisure 2 | `instead` retiré d'un **effet** → **4** rouges, aux noms exacts de la table |
| brisure 3 | `instead` retiré d'un **changement** → **3** rouges, aux noms exacts de la table |
| empreinte après restauration | `b3be39bd71c09f489f7c01299be66d7c` — **identique** ✅ |
| la suite, après | **2784 verts / 0 rouge**, et la couverture à **100 %** |

**Aucune partie créée, aucune partie laissée** : `select count(*) from public.match
where scope='local' and not shipped` rend **0**. **`--scope prod` n'a jamais été
tapé**, aucun serveur n'a été démarré, et je n'ai modifié aucun fichier du dépôt
hors ce rapport.

## Ce qui est bien fait

- **Le remède demandé est le bon, et il est appliqué.** Une table unique, six
  lignes, chacune avec sa valeur **et** la décision qui l'a fixée, toutes les six
  exactes contre la donnée. Les quatre portes d'entrée de la story — D5, D6, D7,
  D8 — envoient le lecteur vers elle en deux lignes.
- **Le 59 est traité à la racine, pas en surface.** Il ne s'est pas contenté de
  retirer le mot `awk` : il a écrit un **critère de sélection vérifiable**, et
  celui-ci rend exactement les sept annoncés quand on l'applique par programme.
  C'est la différence entre corriger une phrase et rendre une affirmation
  mesurable.
- **Les douze mesures se reproduisent au chiffre près**, empreinte du seed
  comprise, et deux des trois lignes de la table de brisures redonnent leurs
  rouges aux noms exacts.
- **Les neuf chiffres du prix sont tous justes**, y compris les trois que la
  passe 6 avait fait refaire — `{2,2,2,3,3,4}` à formule égale, 19 créatures,
  deux cartes à armure imprimée — et la conclusion ne s'appuie plus sur la paire
  qui ne mesurait rien.
- **Le 61 est corrigé avec le bon mot du glossaire**, et le moteur le confirme à
  la ligne : une unité arrête les rayons, un terrain `blocksSight` donne l'abri.

## Ce que je recommande, la plus grave d'abord

1. **Constat 63** — `classes.test.ts:567` : *« encaissent cinq coups »* → **trois**.
   Et relire le commentaire **entier** : sa première phrase annonce *« deux ont
   changé »*, ce qui est vrai de D7 mais pas de l'état livré.
2. **Constat 64** — `fr.ts:240` : *« encaissent cinq coups »* → **trois**, avec le
   marqueur D11 que le même bloc donne déjà à la zone.
3. **Constat 65** — `every-card.test.ts:130` et `card-text.test.tsx:52` :
   **D2 → D4**.
4. **Constat 66** — rejouer la troisième ligne de la table de
   `Docs/moteur/lire-une-carte.md` et écrire **8**, avec les deux noms qui
   manquent, ou dire que la mesure du 12-07 n'a pas été reprise.
5. **Constat 67** — *« les quatre valeurs »* → **six**, dans la story et dans le
   compte rendu.
6. **Et une seule chose à retenir, qui vaut plus que les cinq lignes ci-dessus** :
   les cinq constats sont **le même geste manquant**. La valeur `armor` est
   passée de 5 à 3 ; la story, les feuilles, la donnée, le seed, les deux
   garde-fous et le titre du test ont suivi ; **deux commentaires non**. Avant de
   rendre la main, la question à poser n'est pas *« ai-je corrigé les lignes
   nommées ? »* mais *« quelles lignes du dépôt écrivent le chiffre 5 ? »* —
   `grep -rn "cinq\|five" <les fichiers du lot>` rend la réponse en une seconde,
   et c'est ce `grep` qui manque à chaque passe depuis la cinquième.

## La session voisine, et ce que je n'ai pas jugé

Je n'ai ouvert, mesuré ni modifié aucun des fichiers déclarés hors périmètre :
`Docs/interface.md`, `Docs/interface-attendus.md`, `Docs/babylon/`,
`artifacts/README.md`, `EPIC-05` à `EPIC-07`, `etude-babylon-js.md`, les deux
études d'interface, `references-ui/`, les suppressions sous `img/`,
**`Docs/PRD.md` en entier** *(je n'ai lu que son §6.3, pour refaire la formule du
prix, et je n'y ai rien jugé ni rien écrit)*, et
`STORY-4.6-les-degats-et-la-carte-de-l-arbre.md`, qui garde son ⏳ À VALIDER.

Les trois fichiers de la story **4.4** gardent leurs ✅ DONE.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 3 majeurs, 2 mineurs** *(constats 63 à 67)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut.

**Ce qui tient** : le remède demandé — la table des six valeurs, juste sur ses six
lignes contre la donnée, le seed et les deux feuilles ; les cinq encadrés de
révision ; aucune décision effacée ; les sept constats de la passe 6, les sept ;
le compte des garde-fous rendu **vérifiable** par un critère que j'ai appliqué
moi-même ; les neuf chiffres du prix ; les douze mesures au chiffre près ;
`text.ts` rendu octet pour octet et la suite verte.

**Ce qui ne tient pas** : **rien dans la donnée, rien dans le code exécuté, rien
dans ce qu'un joueur lit** — les cinq constats sont dans des **commentaires** et
dans deux titres. Mais ils sont la **septième** apparition de la même faute, et
cette fois elle est plus nette que jamais : deux commentaires disent *cinq* à
deux lignes d'un titre qui dit *THREE* et d'une assertion qui dit `3`, et deux
autres renvoient à une décision qui ne porte pas les mots annoncés. **Le remède
de structure est bon ; c'est le balayage qui manque encore**, et il tient en un
`grep`.

---

# La passe 8 — *relue le 2026-12-08*

> ⚠️ **Les sept passes ci-dessus sont conservées telles quelles.** Celle-ci
> s'ajoute, et la ligne `## Statut` qui la termine est celle qui fait foi.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les cinq constats de la passe 7 sont traités, et je l'ai vérifié un par un, pas
sur parole.** Mais le **balayage** que le compte rendu présente comme exhaustif
ne l'est pas : j'ai refait le mien et il sort **trois** lignes de plus, dont une
que le compte rendu **affirme avoir supprimée** alors qu'elle est toujours là.

## Les mesures — les miennes, prises après avoir lu le code

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **2784** verts / 0 rouge · **87** fichiers · exit 0 | 2784 / 87 | ✅ |
| `npm run coverage` | **100 %** — **4509** instructions · **3105** branches · **826** fonctions · **3813** lignes | identique | ✅ |
| `npm run typecheck` | 0 erreur *(racine **et** `apps/web`)* | 0 | ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 | ✅ |
| `npm run lint` | 0 erreur | 0 | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | 38 cartes | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 PASS | ✅ |
| `md5sum` du seed des cartes | **`737fad54d2b97e47f764917b6ff5b804`** | identique | ✅ |
| `git diff --stat vitest.config.ts` | **vide** | vide | ✅ |
| `git diff --cached` | **vide** — rien n'est stagé | vide | ✅ |
| parties laissées en base *(`scope='local'`, non livrées)* | **0** | 0 | ✅ |

**La donnée, lue dans le fichier** — `packages/cards/awaken/2.json` :
ligne **9** `"shape": "cross"` *(la **portée** d'un arbre)*, ligne **13**
`"armor": 3`, ligne **29** `"shape": "star"` *(la **zone** du sort)*, et
`"cost": { "white": 6 }`. Les trois valeurs annoncées sont les trois valeurs
écrites.

**Et elles sont les mêmes partout où elles sont recopiées** :

| Où | Ce que j'y ai lu |
|---|---|
| `cards.fr.txt:10-14` | *« 6 cristaux blancs »* · *« Portée croix 1 · Déplacement 1 · **Armure 3** »* · *« Animez vos bois **sur cette case et ses voisines**. »* |
| `cards.en.txt:10-14` | *« 6 white crystals »* · *« Reach cross 1 · Speed 1 · **Armour 3** »* · *« Bring your woods to life on that square and **on its neighbours**. »* |
| le seed, les **deux** environnements | `"armor":3` · `"shape":"star"` dans la zone · `"shape":"cross"` dans `coverage` · en-tête *« 38 cartes, 39 versions × 2 environnements »* |
| `every-card.test.ts:337` | le garde-fou de la forme épingle **`shape: 'star'`** |

## Les cinq constats de la passe 7 — vérifiés un par un

| # | Ce que j'ai vérifié, et comment | Verdict |
|---|---|---|
| **63** | `packages/cards/classes.test.ts:573-576` — le commentaire dit *« Ce commentaire a dit « cinq coups » jusqu'au 2026-12-08 »*, et dit **pourquoi** : *« D7 avait posé 5, D11 l'a ramenée à 3, et j'avais corrigé le titre et l'assertion sans relire le commentaire »*. Le titre dit `THREE`, l'assertion `toBe(3)` *(:584)*, et le second commentaire *(:582-584)* dit *« Trois jetons, et c'est son plancher »* | ✅ traité |
| **64** | `packages/card-text/src/languages/fr.ts` — plus aucune ligne n'affirme cinq jetons. `en.ts` était déjà propre | ✅ traité |
| **65** | `every-card.test.ts:130-134` et `card-text.test.tsx:52` renvoient à **D4**, citent ses mots, et disent ce que D2 est. **J'ai vérifié les deux références dans la story** : `STORY-4.5:244` est bien *« D4 — Une carte peut écrire son sort à la main »* et porte la citation *« Ca ne veut strictement rien dire … Personne n'est capable de comprendre ce que fait cette carte »* *(:251)* ; `STORY-4.5:77` est bien *« D2 — Les cartes sans portée n'en disent rien »*, qui n'en dit pas un mot. **La référence porte ce qu'on lui prête** | ✅ traité |
| **66** | **Refait moi-même, les trois lignes de la table, sur la suite entière** — voir le tableau ci-dessous | ✅ traité |
| **67** | `STORY-4.5:826` titre *« Les **six** valeurs de l'Animation »* et la table porte **six** lignes ; `HANDOVER:464` dit *« une table des **six** valeurs »*. Plus aucun « quatre » | ✅ traité |

### Le 66 refait : j'ai cassé les trois lignes et compté nommément

`npx vitest run --reporter=json`, suite entière, **2784** tests. `text.ts`
sauvegardé *(`md5 b3be39bd71c09f489f7c01299be66d7c`)* et **rendu octet pour
octet après chaque brisure** — même empreinte, vérifiée trois fois.

| La ligne cassée | Annoncé | **Mesuré** | Les rouges nommés |
|---|---|---|---|
| un **effet** ne lit plus la phrase de sa carte | **4** | **4** | les **deux** feuilles · `text.test.ts` *« reads Nécrose in English without piling two relatives »* · `card-text.test.tsx` *« rents each line in by its OWN depth »* |
| un **changement** ne lit plus la phrase de sa carte | **3** | **3** | les **deux** feuilles · *« makes the Mage's wall lose the WALL, not “its terrain” »* |
| une carte n'écrit plus **tout son sort** *(`spellSays`)* | **8** | **8** | *« says the Cycle in one sentence… »* · *« … in step with the numbers on their card »* · *« … in step with the **CREATURE** their card prints »* · *« … in step with the **SHAPE** and the words on their card »* · *« makes the Druid's woods awaken, in both languages »* · `card-text.test.tsx` *« writes the very same sentences, with the very same indents »* · les **deux** feuilles |

**Les trois chiffres et les quinze noms sont exacts.** La correction du 66 — 6 → 8,
avec les deux garde-fous arrivés aux passes 4 et 5 — est juste.

### Et la brisure de la forme, dans le sens où elle compte aujourd'hui

`awaken/2.json` ligne 29, `star → cross`, suite entière : **3 rouges**, et ce sont
**exactement** les trois que `Docs/moteur/lire-une-carte.md:259-263` et
`HANDOVER:343` nomment —
*« … in step with the SHAPE and the words on their card »*,
*« … is the one file the repository ships, and matches it line for line »*,
*« npm run write-card-seed writes the seed, under the one name, and exactly what
the repository ships »*.
`awaken/2.json` rendu octet pour octet *(`md5 7266466b2e7ff06dd13875c56c376138`
avant et après)*.

### Le marqueur de D7 — ses trois lignes, contre la donnée

`STORY-4.5:440-444` porte la table demandée, et ses trois lignes sont justes :

| La ligne de D7 | Ce que le marqueur annonce livré | Ce que j'ai lu dans le fichier |
|---|---|---|
| `zone.shape` — « `cross` » | **`star`** | `awaken/2.json:29` → `"star"` ✅ |
| l'armure — « 5, inchangée » | **3** | `awaken/2.json:13` → `3` ✅ |
| le prix — « 6, inchangé » | **6** | `"cost": { "white": 6 }` ✅ |

**Et D7 reste lisible comme décision dépassée, pas effacée** : son encadré de
titre *(:326-331)* dit que deux de ses trois valeurs ont changé dans la journée,
et le corps garde ce qui a été essayé. C'est exactement ce que la règle des
stories demande.

## Mon propre balayage — **mesuré**, et il sort trois lignes de plus

**Fichiers listés depuis `git status`, pas depuis la liste du compte rendu** : les
20 fichiers du lot 4.5, les sept fichiers de la session voisine écartés.
**Motifs élargis** par rapport aux siens : le sien cherchait `armor: 5` **avec
une espace**, et la donnée s'écrit `"armor":5` **sans** — c'est ce qui lui a fait
rater une ligne.

| Ce que j'ai cherché | Ce que j'ai trouvé |
|---|---|
| `cinq` · `five` · `FIVE` | **aucune** ligne fausse. Les 34 occurrences parlent d'autre chose *(le compte des garde-fous, cinq modèles de D3, cinq collisions, `/cross:1` dans des positions de test)* ou **portent leur marqueur** |
| `armor.{0,4}5` · `armure.{0,4}5` · `"armor":5` | **une ligne fausse et non marquée : `HANDOVER:182`** *(constat 69)* |
| `9 cristaux` · `neuf cristaux` | **aucune** : les quatre occurrences disent toutes que la proposition a été **refusée** |
| `croix` · `cross` hors étiquette | **une ligne fausse et non marquée : `HANDOVER:246`** *(constat 68)* |
| `zone représentée` · `zone shown` appliqué à l'Animation | **une ligne fausse et non marquée : `HANDOVER:248`** *(constat 70)* |
| `5 arbres` · `cinq arbres` · `armure à 2` | **aucune** ligne fausse |
| les lignes que le compte rendu dit **« datées »** | **les six le sont, et leur date est juste** — `HANDOVER:42`, `:181`, `:184`, `:247`, `:353`, `:357`. Toutes portent le **2026-12-08**, qui est bien le jour de D7 et de D11 |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **68** | 🟠 majeur | `artifacts/stories/HANDOVER-STORY-4.5.md:246` **et** `:332` | La ligne 246 dit *« Le garde-fou de la forme … **épingle désormais** `shape: 'cross'`. Cassé dans l'autre sens — `cross → star` — et mesuré : **2 rouges nommés** »*. **Trois choses y sont fausses** : le garde-fou épingle `star` *(`every-card.test.ts:337`, lu)* ; la brisure donne **3** rouges, pas 2 — c'est le **constat 51 de la passe 5**, que la relecture avait déjà mesuré ; et il n'en nomme que deux. **Et la ligne 332 affirme que cette phrase a été supprimée** : *« `cross → star` → 2 rouges nommés \| **la phrase est supprimée** »*. Le constat 51 nommait **deux** endroits, `STORY-4.5:413` et `HANDOVER:245` ; **le premier est bien corrigé** *(`grep 'rouge'` sur la story : plus aucune trace)*, **le second ne l'est pas**, et le compte rendu affirme les deux | **Un défaut qui disparaît sous une affirmation de correction.** C'est mot pour mot la famille du bloquant 19 et du constat 65 : le relecteur suivant lit *« la phrase est supprimée »* et passe. Et le chiffre faux est celui qu'une passe de relecture avait déjà mesuré juste |
| **69** | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.5.md:182` | *« le fichier relu : `awaken` v2 y **porte maintenant** `"speed":1,"armor":5`, dans les deux environnements »* — **sans marqueur**, au présent. Le seed porte `"armor":3` *(lu, les deux environnements)*. Ses deux voisines immédiates dans la même table, `:181` et `:184`, portent chacune un marqueur D11 explicite ; celle-ci est la seule des trois à ne pas en avoir. **Le balayage du compte rendu ne l'a pas vue** : il cherchait `armor: 5`, avec une espace | Un lecteur qui cherche ce que le seed contient tombe sur la valeur de la veille, affirmée au présent, entre deux lignes qui disent l'inverse |
| **70** | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.5.md:248` | *« **La phrase de l'Animation, dans les deux langues** : « Animez vos bois **sur cette case et la zone représentée**. … » · « Bring your woods to life **on that square and in the zone shown**. » »* — **sans marqueur**. Les deux feuilles commitées disent *« et ses voisines »* et *« on its neighbours »* *(lu, `cards.fr.txt:13`, `cards.en.txt:13`)*. Le balayage a bien daté `:247`, juste au-dessus, qui **décrit** la zone en croix — et a laissé `:248`, qui **donne la phrase elle-même**, c'est-à-dire la ligne qu'un lecteur recopierait | C'est la ligne la plus citable du lot : elle annonce « la phrase livrée » et donne celle d'avant-hier |

## Ce qui est bien fait

- **Les cinq constats de la passe 7 sont traités pour de bon**, et deux d'entre
  eux mieux que demandé : le 63 et le 64 ne se contentent pas de corriger le
  chiffre, ils **disent pourquoi il était faux**, ce qui empêche la huitième
  récidive au même endroit.
- **Le 65 est la correction la plus solide du lot** : les deux renvois citent les
  mots de D4 au lieu de demander qu'on les croie, et j'ai pu vérifier la
  référence **sans lui faire confiance**.
- **Le 66 a été remesuré au lieu d'être rajusté** : 6 → 8, avec la raison exacte
  *(deux garde-fous arrivés après la mesure du 12-07)*. J'ai refait les trois
  brisures : **4, 3, 8**, et les quinze noms sont exacts.
- **La donnée, le seed, les deux feuilles, le garde-fou et la table des six
  valeurs disent tous la même chose.** Cinq recopies de six valeurs, aucune
  divergence — c'est ce que les passes 5 et 6 reprochaient, et c'est réglé.
- **Douze mesures reproduites au chiffre près**, pour la quatrième passe de
  suite, empreinte du seed comprise.
- **Rien dans le code exécuté, rien dans la donnée, rien dans ce qu'un joueur
  lit n'est en défaut.** Les trois constats ci-dessus sont dans **un seul
  fichier**, le compte rendu, et dans ses journaux de passes anciennes.

## Ce que je recommande

1. **Corriger `HANDOVER:246`** *(constat 68)* : écrire **3 rouges** et nommer les
   trois, dire que le garde-fou épinglait `cross` **ce jour-là** et épingle
   `star` aujourd'hui — **ou** supprimer la phrase, ce que la ligne 332 affirme
   déjà. Et **corriger la ligne 332**, qui ne doit pas déclarer faite une
   correction à moitié faite.
2. **Dater `HANDOVER:182` et `HANDOVER:248`** *(constats 69 et 70)*, comme leurs
   voisines `:181`, `:184` et `:247` le sont déjà.
3. **Refaire le balayage avec les motifs de la donnée, pas ceux de la prose.**
   `armor: 5` rate `"armor":5`. Le motif juste est `armor.{0,4}5`, et la question
   à poser à chaque ligne retenue n'est pas *« parle-t-elle de cinq ? »* mais
   *« affirme-t-elle au présent une valeur que D11 a révisée ? »*.

**Rien d'autre.** Je n'ai cherché aucun autre défaut, et je n'en ai inventé
aucun : la donnée, le code, les tests et ce qu'un joueur lit sont justes, et je
le dis comme une mesure.

## Ce que je n'ai pas touché

**Je n'ai corrigé aucun fichier du projet** — seul ce rapport est écrit. **Rien
n'est stagé, rien n'est commité** *(`git diff --cached` vide)*.

`text.ts` et `awaken/2.json` ont été cassés quatre fois au total et **rendus
octet pour octet** : empreintes `b3be39bd71c09f489f7c01299be66d7c` et
`7266466b2e7ff06dd13875c56c376138` avant et après, confrontées. **La suite est
verte**, 2784 / 2784, revérifiée par `npm run coverage` à la fin.

**Aucune partie laissée en base** *(`select count(*) … scope='local' and not
shipped` → **0**)*, **jamais `--scope prod`**, **aucun serveur démarré**.

Je n'ai ouvert, mesuré ni jugé aucun fichier de la session voisine :
`Docs/interface.md`, `Docs/interface-attendus.md`, `Docs/babylon/`,
`artifacts/README.md`, `EPIC-05` à `EPIC-07`, `etude-babylon-js.md`, les deux
études d'interface, `references-ui/`, les suppressions sous `img/`, et
`Docs/PRD.md`. `STORY-4.6-les-degats-et-la-carte-de-l-arbre.md` garde son
⏳ À VALIDER. Les trois fichiers de la story **4.4** gardent leurs ✅ DONE.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 1 majeur, 2 mineurs** *(constats 68 à 70)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut.

**Pourquoi je ne clos pas, alors que tout le reste tient.** Le code, la donnée,
le seed, les deux feuilles et les cinq passes de corrections sont bons, et je le
dis sans réserve : **douze mesures reproduites, quatre brisures refaites, les
cinq constats de la passe 7 traités**. Mais le compte rendu **affirme avoir
supprimé une phrase qui est toujours là** *(constat 68)*, et cette phrase porte un
chiffre qu'une passe antérieure avait déjà mesuré faux. Une correction déclarée
faite et non faite est le seul défaut que je ne peux pas laisser passer : c'est
celui qui se referme sur lui-même, et le projet l'a déjà payé deux fois — bloquant
19, constat 65.

**Et le balayage, qui est le vrai remède, a marché.** Il a sorti quatre lignes
que personne n'avait vues. Il en a raté trois parce que ses motifs étaient ceux
de la prose et non ceux de la donnée. **Trois lignes dans un seul fichier, et la
story est close** — il n'y a rien d'autre.

---

# La passe 9 — *relue le 2026-12-08*

> ⚠️ **Les huit passes ci-dessus sont conservées telles quelles.** Celle-ci
> s'ajoute, et la ligne `## Statut` qui la termine est celle qui fait foi.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les trois constats de la passe 8 sont traités, et les deux lignes que le
développeur a trouvées seul le sont aussi — vérifié un par un contre la donnée et
les feuilles, pas sur parole.** Mais le balayage des **références à une décision**,
que la consigne me demandait de faire et que personne n'avait fait, sort **deux**
défauts de plus de la même famille : une phrase que la passe 6 avait fait corriger
**à un seul de ses deux endroits**, et un commentaire du **code** qui attribue à
**D8** le contraire de ce que D8 dit.

## Les mesures — toutes reprises moi-même, après avoir lu le code

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **2784** verts / 0 rouge · **87** fichiers · exit 0 | 2784 / 87 | ✅ |
| `npm run coverage` | **100 %** — **4509** instructions · **3105** branches · **826** fonctions · **3813** lignes | identique | ✅ |
| `npm run typecheck` | 0 erreur *(racine **et** `apps/web`)* | 0 | ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 | ✅ |
| `npm run lint` | 0 erreur | 0 | ✅ |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | 38 cartes | ✅ |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | 120 PASS | ✅ |
| `md5sum` du seed des cartes | **`737fad54d2b97e47f764917b6ff5b804`** | identique | ✅ |
| `git diff --stat vitest.config.ts` | **vide** | vide | ✅ |
| `git diff --cached` | **vide** | vide | ✅ |
| parties laissées en base *(`scope='local'`, non livrées)* | **0** | 0 | ✅ |
| `every-card.test.ts`, tests comptés **avec vitest** | **24** *(`assertionResults`)* | 24 | ✅ |

**Douze mesures reproduites au chiffre près, pour la cinquième passe de suite.**

**La donnée, relue dans le fichier** — `packages/cards/awaken/2.json` : ligne 9
`"shape": "cross"` *(la **portée** d'un arbre)*, ligne 12 `"speed": 1`, ligne 13
`"armor": 3`, ligne 29 `"shape": "star"` *(la **zone** du sort)*,
`"cost": { "white": 6 }`.

| Où la même valeur est recopiée | Ce que j'y ai lu |
|---|---|
| `cards.fr.txt:10-14` | *« 6 cristaux blancs »* · *« Portée croix 1 · Déplacement 1 · **Armure 3** »* · *« Animez vos bois **sur cette case et ses voisines**. »* |
| `cards.en.txt:10-14` | *« 6 white crystals »* · *« Reach cross 1 · Speed 1 · **Armour 3** »* · *« Bring your woods to life **on that square and on its neighbours**. »* |
| le seed, **les deux** environnements *(:27 et :66)* | `"speed":1,"armor":3` · `"zone":{…"shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"}` |
| `every-card.test.ts:276` · `:337` | `{ coverage: { shape: 'cross', range: 1 }, speed: 1, armor: 3 }` · `{ what: 'square', shape: 'star', range: 1 }` |

## 1 — ⚠️ **Le balayage de CHAQUE référence à une décision — mesuré**

**C'était la tâche principale de cette passe.** J'ai listé toutes les occurrences
de `D1`…`D12`, `D3 bis/ter/quater`, `D4 bis` et de « décision » suivi d'un
numéro, **puis ouvert la décision citée et lu ce qu'elle dit**, une par une.

| Où | Occurrences | **Fausses** |
|---|---|---|
| `STORY-4.5-le-texte-des-cartes.md` | **91** | **0** référence fausse *(mais une section fausse qui en contient une — constat 71)* |
| `HANDOVER-STORY-4.5.md` | **105** | **0** |
| le **code** et les deux documents du lot *(`language.md`, `lire-une-carte.md`, `card-text.test.tsx`, `dictionary.ts`, `every-card.test.ts`, `en.ts`, `fr.ts`, `text.test.ts`, `text.ts`, `classes.test.ts`, `card-store-db.test.ts`)* | **52** | **1** — `every-card.test.ts:286`, **constat 72** |
| ce rapport, passes 1 à 8 *(archives signées, non jugées)* | 192 | — |
| **Total examiné hors archives** | **248** | **1** |

**Et chaque numéro cité existe.** C'était la forme exacte du bloquant 19 : je
l'ai cherchée et ne l'ai pas trouvée. Les seize sections de la story — D1, D2,
D3, D3 bis, D3 ter, D3 quater, D4, D4 bis, D5, D6, D7, D8, D9, D10, D11, D12 —
couvrent **tous** les renvois. **Deux `D8` ne sont pas celui de cette story** et
ne sont pas des fautes : `.claude/rules/language.md:359` et
`card-store-db.test.ts:111` renvoient au **D8 de la story 4.4** *(« le store
reste synchrone »)*, qui existe et que cette story-là cite à ses lignes 27, 33,
75 et 111. Les deux lignes nomment leur contexte *(« 4.4 », « story 4.4 »)*.

### Les renvois que j'ai contrôlés un par un, et ce que porte la décision citée

| Le renvoi | La décision citée porte-t-elle ce qu'on lui prête ? |
|---|---|
| `card-text.test.tsx:52` · `every-card.test.ts:130-133` → **D4** | ✅ D4 *(story:244)* est *« Une carte peut écrire son sort à la main »* et porte la citation *« Ca ne veut strictement rien dire … Personne n'est capable de comprendre ce que fait cette carte »* *(:251)*. La parenthèse *« et non D2 »* est juste : D2 *(:77)* n'en dit pas un mot. **C'est le majeur 65, et il tient** |
| `every-card.test.ts:76` → **D8** | ✅ D8 porte la sous-section *« le mot « zone » sort de la liste des mots interdits »* *(:552-559)* et *« les six autres mots restent interdits »* |
| `every-card.test.ts:81` → **D3** | ✅ D3 est bien la décision qui a remplacé *« à portée X »*, et c'est ce que le filtre avait suivi |
| `every-card.test.ts:270` → **D5** | ✅ D5 *(:290)* : *« les chiffres de la créature ne sont pas répétés — ils sont déjà sur l'étiquette »* |
| `every-card.test.ts:275` · `classes.test.ts:584` → **D11** | ✅ D11 *(:720)* porte mot pour mot *« Un arbre doit être solide donc 3 armure minimum »* |
| `every-card.test.ts:286` → **D8** | ❌ **D8 dit l'inverse — constat 72** |
| `every-card.test.ts:308-317` → **D8** et **D11** | ✅ D8 fait dépendre la fin de la phrase de la forme *(:509-511)* ; D11 porte *« retire la forme de la croix finalement … on réhaussera le prix de la carte s'il le faut »* *(:678-679)* |
| `en.ts:45` · `:130` · `text.ts:715` → **D3 quater** | ✅ D3 quater *(:163)* est bien « l'incise vaut pour l'anglais, et une ligne était morte », et son (b) porte la suppression de `.replace(/,$/u, '')` |
| `en.ts:151` · `fr.ts:158` · `text.test.ts:391` · `text.ts:616-624` → **D8** | ✅ les deux branches du patron sont écrites en D8, avec ses mots |
| `fr.ts:163` → **D3** et **D8** | ✅ *« jusqu'à portée N »* est refusé par D3, *« les cases en croix à 2 cases ou moins »* par le patron de D8 |
| `fr.ts:232-234` → **D5** et **D7** | ✅ la dictée est en D5, la réécriture en D7 |
| `fr.ts:253` → **D8** | ✅ la zone dite **et** le pluriel : *« Anime vos bois … »* est dans la citation de D8 *(:519)*, et D7 le redit *(:396)* |
| `fr.ts:337` · `en.ts:283` · `dictionary.ts:86` → **D9** | ✅ D9 *(:594)* porte *« Détruisez ce bois. => Brulez ce bois. »* |
| `text.ts:599` → **mineur 53 de la passe 5** | ✅ le constat 53 *(rapport:980)* porte bien sur `zone.shape.square` et `zone.shape.unit` |
| `lire-une-carte.md:26` → **D8** · `:258` → **D7 puis D11** | ✅ |
| `classes.test.ts:571-575` → **D7** pour la marche, **D11** pour l'armure | ✅ et le commentaire dit **pourquoi** le chiffre a été faux |

## 2 — Les cinq lignes qu'il annonce avoir corrigées — vérifiées contre la donnée

| # | Ce que j'ai lu | Verdict |
|---|---|---|
| **68** | `HANDOVER:246` dit *« Le garde-fou de la forme est retourné, **à ce moment-là** sur `shape: 'cross'`. ⚠️ **RÉVISÉ PAR D11 l'après-midi** : il épingle **`star`** … la brisure se mesure dans l'autre sens — **`star → cross`, 3 rouges nommés** »*, **et les trois noms sont les bons** — ce sont exactement les trois que j'ai mesurés à la passe 8. Et `HANDOVER:332` ne déclare plus la suppression faite : *« ⚠️ **Et pas ici — cette case affirmait une suppression qui n'avait pas eu lieu** … Les deux sont corrigées »* | ✅ les **deux** lignes |
| **69** | `HANDOVER:182` : *« `awaken` v2 y **portait alors** `"speed":1,"armor":5` … ⚠️ **RÉVISÉ PAR D11** : le seed porte `"armor":3` depuis l'après-midi »*. Marqueur posé, verbe au passé, et le seed porte bien `"armor":3` dans les **deux** environnements *(lu, :27 et :66)* | ✅ |
| **70** | `HANDOVER:248` : *« telle qu'elle partait **ce matin-là** … ⚠️ **RÉVISÉE PAR D11** … *« … sur cette case et **ses voisines** »* · *« … on that square and **on its neighbours** »*, ce que les deux feuilles portent »*. Confronté aux feuilles : `cards.fr.txt:13` et `cards.en.txt:13` disent exactement ça | ✅ |
| **la 1ʳᵉ qu'il a trouvée seul** | `STORY-4.5:394` — le tableau des écarts de D7 dit maintenant *« **retiré ce jour-là**, puis **remis sous une autre forme** … ⚠️ **D8 dit l'inverse de ce que cette case a annoncé pendant une journée** … **tout sort de zone dit sa zone sur la carte**. Ce qu'il refusait était le détail des conditions, pas la zone »*. **C'est la bonne correction**, et elle nomme la faute | ✅ |
| **la 2ᵈᵉ** | `STORY-4.5:399-406` — la phrase anglaise porte sa zone : *« Bring your woods to life **on that square and on its neighbours**. »*, **identique à `cards.en.txt:13`**, et la parenthèse date l'ancien état | ✅ |
| **`"armor":5` daté dans le tableau du prix de D7** | `STORY-4.5:418` : `{…"armor":5}` — ⚠️ **`"armor":3` depuis D11** | ✅ |

## 3 — Son balayage refait — **le mien sort deux lignes de plus**

**Fichiers listés depuis `git status`, pas depuis sa liste** : les **21** fichiers
du lot 4.5 ; les sept fichiers et les sept images de la session voisine écartés.
*(Note : `packages/cards/wildfire/1.json`, que la consigne cite comme fichier du
lot, n'est **pas** modifié — `git status` est vide dessus, et c'est juste : D9 ne
change que du texte.)*

| Son motif | Ce qu'il annonce | **Ce que j'ai trouvé** |
|---|---|---|
| `armor.{0,4}5` · `armure.{0,4}5` · `Armure 5` | 5 lignes, toutes justes | **élargi à `armor.{0,6}5`, `"armor":5`, `cinq jetons`, `five tokens`, `5 jetons` : aucune ligne fausse.** Les sept retenues sont soit dans un tableau « avant / après » de D7 ou de D11, soit sous un marqueur explicite, soit au passé *(« le prix que cinq jetons entraînaient »)* |
| `cross` · `croix` hors étiquette | **aucune fausse** | ❌ **une fausse, et c'est son motif qui l'a trouvée : `STORY-4.5:589`** — *« disent encore « et les cases en croix à 2 cases ou moins » »*. **Constat 71.** Son balayage a donc rendu un verdict faux sur sa propre ligne |
| `zone représentée` · `zone shown` sur l'Animation | deux fausses, corrigées | ✅ les deux corrigées *(STORY:394, STORY:404)*. **Mais une troisième occurrence appliquée au dictionnaire est fausse** : `STORY-4.5:590`, même constat 71 |
| `5 arbres` · `cinq arbres` · `armure à 2` | aucune | ✅ aucune. J'ai ajouté `lève 5`, `five trees` : rien |
| **ce que son balayage n'a pas cherché** | — | ❌ **`shape":"cross"` dans une phrase qui parle du SEED** → `HANDOVER:251`, **constat 73** |
| **ni les comptes de décisions** | — | ❌ **trois sentences de résumé portent trois nombres différents, et aucun n'est celui du tableau** → **constat 74** |

**Les deux règles qu'il tire de la passe 8 sont justes** — un motif se construit
lâche, et une valeur se dit aussi bien par une donnée que par une phrase. **Mais
il les a appliquées à la lettre et pas à l'esprit** : il a cherché les
**valeurs** et non les **affirmations**. Les quatre lignes ci-dessus sont toutes
des affirmations au présent sur un état qui a changé.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **71** | 🟠 majeur | `artifacts/stories/STORY-4.5-le-texte-des-cartes.md:584-592` | **Le majeur 57 de la passe 6 est corrigé à UN de ses DEUX endroits.** Ce paragraphe de D8 dit, **au présent** : *« La seule carte à zone non étoilée est l'Animation »* · *« `zone.shape.square` et `zone.shape.unit` … **disent encore** « et les cases en croix à 2 cases ou moins » »* · *« **je ne les ai pas touchés** : les récrire étendrait sa règle à un texte qu'il n'a pas vu »*. **Les trois sont faux**, mesuré : `fr.ts:170-171` disent *« et la zone représentée »*, `en.ts:155-156` *« and the zone shown »* ; les **quatre** fichiers à zone du dépôt portent `star 1`, donc **aucune** carte n'a de zone non étoilée. **Et le même fichier dit l'inverse deux fois** : `:544-546` *« Aucune carte du dépôt n'emploie la seconde »* et `:855-859` *« ✅ Et `zone.shape.square` et `zone.shape.unit` **sont récrits** »*, suivi *(:861-863)* de la parenthèse qui déclare la faute réparée — *« Les deux étaient faux — majeur 57 de la passe 6 »*. `HANDOVER:325` **et** `HANDOVER:450` affirment eux aussi qu'ils sont récrits | **Exactement le majeur 68 de la passe 8, une passe plus tard, dans l'autre fichier** : une correction déclarée faite et faite à moitié. Un relecteur qui cherche *« ces deux modèles suivent-ils le patron de l'utilisateur ? »* tombe sur la section de D8 — l'endroit où il est légitime de regarder — et y lit *« je ne les ai pas touchés »*, c'est-à-dire un écart ouvert qui n'existe pas |
| **72** | 🟠 majeur | `packages/card-text/src/every-card.test.ts:286` | **La quatrième attribution fausse de la famille, et la première dans le CODE.** Le commentaire dit : *« Le complément qui décrivait la zone est parti — **décision D8**. »* **D8 dit le contraire** : *« Tout sort de zone dit sa zone sur la carte. Aucune exception. »* *(story:499)*, et c'est D8 qui a **remis** ce complément — *« remis sous une autre forme : « sur cette case et ses voisines » »* *(story:394)*. La phrase livrée **porte** ce complément, et le garde-fou d'à côté l'épingle : `:340`, `toContain('sur cette case et ses voisines')`. ⚠️ **C'est mot pour mot la ligne que le développeur vient de corriger dans la story** *(sa 1ʳᵉ trouvaille de la passe 8 : « le complément de zone est retiré — une zone se montre, elle ne se décrit pas », attribuée à D8)* : il l'a corrigée dans `STORY-4.5` et **laissée dans le code**. Ce qui est parti est le **détail des conditions**, et c'est D7 qui le dit | **La forme la plus coûteuse de la famille** : un commentaire de test est ce qu'on lit avant de toucher à l'assertion d'à côté. Celui-ci envoie le lecteur vers D8 pour y trouver l'autorisation de **retirer** la zone, alors que D8 l'**exige** — c'est la consigne que l'utilisateur a refusée deux fois *(« c'est un sort de zone !!! »*, *« ca cible rien »)*, et qui a déjà coûté le majeur 46 |
| **73** | 🟡 mineur | `artifacts/stories/HANDOVER-STORY-4.5.md:251` | *« **Le seed repart.** `npm run write-card-seed` depuis `main`, fichier relu : `awaken` v2 **porte** `"shape":"cross"` dans les **deux** environnements »* — **au présent, sans marqueur**. Le seed porte `"shape":"star"` dans la zone, les deux environnements *(lu, :27 et :66)*. **C'est la seule des cinq lignes de ce bloc daté à ne pas porter son marqueur** : `:245`, `:246`, `:247` et `:248` en portent chacune un, et `:347`, plus bas, dit l'état juste. Son propre balayage de `cross` a conclu *« aucune fausse »* | Rigoureusement le mineur 69, déplacé de trois lignes : une valeur de la veille affirmée au présent entre des voisines qui disent l'inverse. Et la question qu'il s'est lui-même écrite à la passe 8 — *« affirme-t-elle au présent une valeur que D11 a révisée ? »* — répond **oui** sur cette ligne |
| **74** | 🟡 mineur | `STORY-4.5:15-16` · `HANDOVER:17` · `HANDOVER:64` | **Le compte des décisions est faux une quatrième fois, en trois nombres différents.** Le tableau de la story *(:27-44)* dit **treize** tranchées par l'utilisateur et **trois** par le développeur, soit **seize** sections — et l'encadré juste au-dessus explique qu'il est écrit là *« une fois, en entier »* précisément parce qu'il *« a été faux trois fois »*. Pourtant : `STORY-4.5:16` dit *« **huit** décisions en sont sorties — dont **deux** qui changent la même carte »* ; `HANDOVER:17` dit *« **sept** décisions … dont **une** qui change une carte »* ; `HANDOVER:64` dit *« Trois décisions **sur dix** sont les miennes »*. **Aucun des trois nombres n'est seize, ni treize, ni douze**, et *« deux qui changent la même carte »* est faux aussi : **trois** décisions changent `awaken` — D6 *(la version 2)*, D7 *(`speed`, `armor`)* et D11 *(la zone, `armor`)*. `HANDOVER:170` décrit en plus le tableau comme disant *« sept de l'utilisateur, trois de moi »* | Les deux « En une phrase » sont la première chose qu'on lit dans chaque fichier, et elles contredisent le tableau qui existe **pour** les remplacer. `HANDOVER:17` renvoie honnêtement au tableau — et donne quand même un nombre qui n'y figure pas |

**Et rien d'autre.** La donnée, le seed, les deux feuilles, les garde-fous, les
38 cartes dans les deux langues, les douze mesures : tout est juste, et je le dis
comme une mesure, pas comme une politesse.

## Ce que j'ai cherché et n'ai pas trouvé

- **un renvoi vers une décision qui n'existe pas** — la forme du bloquant 19 :
  **aucun** sur 248 occurrences.
- **une valeur de jeu fausse** quelque part dans le lot : aucune. `armor`,
  `speed`, `coverage`, `zone.shape`, `cost` disent la même chose dans la carte,
  le seed *(deux environnements)*, les deux feuilles, les deux garde-fous et la
  table du critère de fin — **six recopies, aucune divergence**.
- **un garde-fou qui ne tient rien** : les **sept** de
  `lire-une-carte.md:238-249` existent tous dans le fichier, nommés au titre près
  *(vérifié sur les 24 `assertionResults` rendus par vitest)*, et le compte de
  **24** se reproduit.
- **une liste de cartes fausse** : `instead` → `force-wall`, `necrosis`,
  `old-stump` ; `spellSays` → `cycle`, `awaken`, `wildfire`. **Trois et trois,
  dans les deux langues**, et c'est ce que `language.md:368-369` et
  `lire-une-carte.md:197-227` disent.
- **un exemple de document qui ne serait pas celui des feuilles** :
  `lire-une-carte.md:77-87` est identique à `cards.fr.txt:93-97` et `:44-46`,
  comparé ligne à ligne.
- **le « trois ou quatre » et le « quatre formulations refusées »** : rien à
  trancher. Le premier a été réglé à la passe 7 ; le second *(`fr.ts:231`)* porte
  sur un nombre que la story n'écrit nulle part, donc rien ne le contredit.

## Ce qui est bien fait

- **Les cinq lignes annoncées sont vraiment corrigées**, et deux le sont mieux que
  demandé : `STORY:394` et `HANDOVER:332` **nomment la faute** au lieu de
  l'effacer, ce qui est ce qui empêche la récidive au même endroit.
- **Le développeur a trouvé seul la troisième attribution fausse**, celle que
  huit passes de relecture avaient laissée passer. C'est la première fois dans ce
  lot qu'il trouve un défaut de cette famille avant moi, et c'est le bon signe.
- **Les deux règles de balayage qu'il tire de la passe 8 sont justes**, et je les
  ai employées telles quelles — c'est le motif `cross`/`croix`, le sien, qui a
  sorti le constat 71.
- **Cinquième passe d'affilée où les douze mesures se reproduisent au chiffre
  près**, empreinte du seed comprise.
- **Rien dans la donnée, rien dans le code exécuté, rien dans ce qu'un joueur lit
  n'est en défaut.** Les quatre constats sont dans **deux** fichiers de prose et
  **un commentaire**.

## Ce que je recommande, la plus grave d'abord

1. **Récrire `STORY-4.5:584-592`** *(constat 71)* sur l'état livré : les deux
   modèles **sont** récrits, **aucune** carte du dépôt n'a de zone non étoilée, et
   l'écart qui restait pour l'utilisateur **n'existe plus**. Et dire que la
   correction du majeur 57 n'avait touché qu'un de ses deux endroits.
2. **Récrire le commentaire de `every-card.test.ts:286`** *(constat 72)* : ce qui
   est parti est le **détail des conditions** *(« là où personne ne se tient »)*,
   et c'est **D7** ; **D8 exige** que la zone soit dite, et la phrase livrée la
   dit — l'assertion de `:340` l'épingle.
3. **Dater `HANDOVER:251`** *(constat 73)* comme ses quatre voisines.
4. **Faire pointer les deux « En une phrase » sur le tableau au lieu d'écrire un
   nombre** *(constat 74)*, et corriger `HANDOVER:64` — *« trois sur seize »* — et
   `HANDOVER:170`.
5. **Pour la prochaine passe, un balayage de plus, et il tient en une question** :
   pour chaque phrase qui nomme une décision, **ouvrir la décision et la lire**.
   C'est ce qui a sorti les deux majeurs de cette passe, et ce que les motifs sur
   les valeurs ne peuvent pas trouver — `every-card.test.ts:286` ne contient ni
   chiffre, ni `cross`, ni `armor`.

## Ce que j'ai cassé, et ce que j'ai rendu

**Je n'ai cassé aucune ligne et modifié aucun fichier du projet** — seul ce
rapport est écrit. Il n'y avait rien à casser : les trois brisures de la table de
mesures et celle de la forme ont été refaites par moi à la passe 8, nommément, et
les douze mesures se reproduisent à l'identique.

**La suite est verte** — 2784 / 2784, 87 fichiers, et `npm run coverage` à 100 %
sur les quatre colonnes. **Rien n'est stagé, rien n'est commité**
*(`git diff --cached` vide)*. **Aucune partie laissée en base**
*(`select count(*) … scope='local' and not shipped` → **0**)*, **jamais
`--scope prod`**, **aucun serveur démarré**.

## La session voisine, et ce que je n'ai pas jugé

Je n'ai ouvert, mesuré ni jugé aucun fichier de la session voisine :
`Docs/interface.md`, `Docs/interface-attendus.md`, `Docs/babylon/`,
`artifacts/README.md`, `EPIC-05` à `EPIC-07`, `etude-babylon-js.md`,
`etude-interface-duelyst.md`, `etude-interface-hearthstone.md`,
`artifacts/etudes/references-ui/`, les sept suppressions sous `img/`, et
`Docs/PRD.md` — dont je n'ai lu que le §6.3, pour la formule du prix, sans rien y
juger ni y écrire. `STORY-4.6-les-degats-et-la-carte-de-l-arbre.md` garde son
⏳ **À VALIDER**. Les trois fichiers de la story **4.4** gardent leurs ✅ DONE.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 2 majeurs, 2 mineurs** *(constats 71 à 74)*

**La story 4.5 n'est pas close.** Ses trois fichiers restent 🔨 **EN COURS**, et
je n'ai touché aucun statut.

**Pourquoi je ne clos pas, alors que le code est bon depuis six passes.** Je
confirme sans réserve ce que la passe 8 disait : la donnée, le seed, les deux
feuilles, les sept garde-fous et les 38 cartes dans les deux langues sont justes,
et **douze mesures se reproduisent au chiffre près pour la cinquième fois**. Mais
la consigne de cette passe était de balayer **chaque référence à une décision**,
et ce balayage sort deux défauts que huit passes n'avaient pas vus : un
commentaire du **code** qui attribue à **D8** le contraire de ce que D8 dit
*(constat 72 — la **quatrième** apparition de cette famille, après le bloquant 19,
le majeur 65 et la trouvaille du développeur)*, et une section de la story où le
majeur 57 **n'a été corrigé qu'à un de ses deux endroits** *(constat 71 — la même
faute que le majeur 68, une passe plus tard)*.

**Les deux se corrigent en quatre phrases, et il n'y a rien d'autre.** Le
balayage par motif est au bout de ce qu'il peut trouver ; celui qui reste est
celui-ci : **ouvrir la décision citée et la lire.** Il m'a pris une heure et il a
sorti les deux.

---

# La passe 10 — relu le 2026-12-08

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le code, la donnée et ce qu'un joueur lit sont **justes** : les douze mesures se
reproduisent au chiffre près, les quatre constats de la passe 9 sont corrigés, et
j'ai lu **moi-même les 54 occurrences** de renvoi du code et des deux documents —
**aucune n'est fausse**. Il reste **une** chose, et une seule : le tableau par
lequel le compte rendu prouve qu'il a lu ces renvois porte **quatre nombres ou
attributions qui ne se reproduisent pas**, dont une attribution **fausse**.

## Les mesures — toutes reprises moi-même

| Commande | Résultat obtenu | Annoncé | |
|---|---|---|---|
| `npm test` | **2784** verts / **0** rouge / **87** fichiers | 2784 / 0 / 87 | ✅ |
| `npm run coverage` | **100 %** — `4509/4509` · `3105/3105` · `826/826` · `3813/3813` | idem | ✅ |
| `npm run typecheck` | 0 erreur | 0 | ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 | ✅ |
| `npm run lint` | 0 | 0 | ✅ |
| `npm run check-cards` | `no problem in 38 cards` | 38 | ✅ |
| `npm run db:test` | `Files=2, Tests=120 … Result: PASS` | 120 PASS | ✅ |
| `md5sum` du seed | `737fad54d2b97e47f764917b6ff5b804` | idem | ✅ |
| `git diff --stat vitest.config.ts` | vide | vide | ✅ |
| `git diff --cached` | vide | vide | ✅ |
| `awaken/2.json` | l. 9 `"cross"` *(la portée)* · l. 13 `"armor": 3` · l. 29 `"star"` *(la zone)* | idem | ✅ |
| les comptes de tests | pris avec **vitest** *(`--reporter=json`)*, jamais avec `grep` | — | ✅ |

**Les douze mesures tombent au chiffre près.** C'est la cinquième passe de suite.

## 1 — ⚠️ Le compte des renvois : **les deux nombres sont justes**, et l'écart est une convention

La consigne me demandait de trancher entre **52** *(passe 9)* et **43** *(le
compte rendu)*. **Les deux sont justes, sous deux conventions différentes**, et
je les ai refaits avec le même motif — `\bD(1[0-2]|[1-9])( (bis|ter|quater))?\b`
— sur les fichiers du lot :

| Ma mesure | Le nombre |
|---|---|
| **occurrences** de renvoi dans le code et les deux documents | **54** |
| dont renvois au **D8 de la story 4.4**, hors sujet *(`language.md:359`, `card-store-db.test.ts:111`)* | **2** |
| **donc renvois aux décisions de la story 4.5** | **52** — ✅ **le nombre de la passe 9 est exact** |
| **lignes** portant au moins un renvoi, sur les **11** fichiers concernés | **44** |
| les mêmes, sur les **10** fichiers que le compte rendu liste | **43** — ✅ **son nombre est exact aussi** |

**L'écart de neuf n'est donc pas neuf renvois non lus** : c'est 54 occurrences
contre 44 lignes, plus **un fichier absent de son tableau**. Dix lignes portent
deux renvois — par exemple `fr.ts:240` *(« 5 sous D7, ramenés à 3 par D11 »)* et
`classes.test.ts:571` *(« D7 pour la marche, D11 pour l'armure »)*.

### Les 54, lues une par une — contre le **titre** et le **corps** de la décision citée

Je ne me suis pas fié au balayage : j'ai ouvert les seize sections et confronté
chaque renvoi à ce qu'elles portent. **Aucun n'est faux.**

| Où | Lignes | Occurrences | Faux |
|---|---|---|---|
| `packages/card-text/src/every-card.test.ts` | 11 | 14 | **0** |
| `packages/card-text/src/languages/fr.ts` | 9 | 11 | **0** |
| `packages/card-text/src/languages/en.ts` | 7 | 8 | **0** |
| `packages/card-text/src/text.ts` | 5 | 6 | **0** |
| `packages/card-text/src/dictionary.ts` | 1 | 1 | **0** |
| `packages/card-text/src/text.test.ts` | 1 | 1 | **0** |
| `packages/cards/classes.test.ts` | 4 | 5 | **0** |
| `Docs/moteur/lire-une-carte.md` | 2 | 3 | **0** |
| `.claude/rules/language.md` | 2 | 2 | **0** — mais **une seule** est celle de la 4.4 *(constat 75a)* |
| `apps/web/components/cards/__tests__/card-text.test.tsx` | 1 | 2 | **0** |
| `packages/simulation/src/card-store-db.test.ts` | 1 | 1 | **0** — D8 de la **4.4**, et sa ligne 106 nomme « story 4.4 » |
| **total** | **44** | **54** | **0** |

**Les six renvois que j'ai contrôlés en ouvrant la section**, parce que le titre
ne suffisait pas à les juger :

| Le renvoi | Ce que j'ai lu |
|---|---|
| `every-card.test.ts:270` → **D5** | ✅ **D5 le dit** — son tableau *(story:290)* : *« les chiffres de la créature ne sont pas répétés — ils sont déjà sur l'étiquette, juste au-dessus »*. C'est le renvoi que la consigne me demandait de vérifier |
| `every-card.test.ts:275` → **D11** | ✅ D11 *(story:709)* porte mot pour mot *« Un arbre doit être solide donc 3 armure minimum »* |
| `every-card.test.ts:343` → **D7** *(« le prix que D7 lui avait fixé »)* | ✅ **juste** : D7 *(story:416-445)* est bien la section où le prix est tranché — *« Ma proposition était de monter le prix à 9 cristaux blancs. Il a choisi la troisième sortie : rétrécir la zone »*, et sa table porte *« le prix | 6 | 6, inchangé »*. Remettre `cross` rend bien ce marché-là |
| `text.ts:715` · `en.ts:45` · `:130` → **D3 quater** | ✅ son (b) *(story:215-232)* porte la suppression de `.replace(/,$/u, '')`, et le fichier ne porte plus que `.replace(/,(\s*[.,;:])/gu, '$1')` — **vérifié dans le code** |
| `dictionary.ts:86` · `fr.ts:337` · `en.ts:283` → **D9** | ✅ D9 *(story:617)* porte *« Détruisez ce bois. => Brulez ce bois. »* |
| `language.md:366` → **D8** | ⚠️ **c'est bien le D8 de la story 4.5**, sa ligne l'écrit : *« toute carte à zone devant dire sa zone (STORY-4.5, D8) »*. Le compte rendu le classe en 4.4 — **constat 75a** |

## 2 — Les quatre constats de la passe 9, vérifiés contre la donnée

| # | Ce que j'ai vérifié, et comment | Verdict |
|---|---|---|
| **71** | Le paragraphe de D8 *(story:584-601)* fait **trois** affirmations, et je les ai mesurées toutes les trois. **(1)** les deux modèles disent la **seconde** branche : `fr.ts:170-171` → *« et la zone représentée »*, `en.ts:155-156` → *« and the zone shown »* / *« in the zone shown »* — **lu** ; **(2)** **quatre** assertions les tiennent : `text.test.ts:402`, `:405`, `:410`, `:413` — **comptées**, et une cinquième épingle la première branche juste à côté ; **(3)** **aucune carte ne les atteint** : les **quatre** fichiers à zone — `bark/1`, `grove/1`, `awaken/1`, `awaken/2` — sont **tous** en `shape: star, range: 1`, lu clé par clé en JSON. L'encadré qui dit ce que le paragraphe affirmait avant est en place | ✅ **les trois** |
| **72** | `every-card.test.ts:286-293` dit maintenant *« la phrase DIT sa zone — décision D8 : tout sort de zone dit sa zone sur la carte, aucune exception »*, et la parenthèse date l'erreur. **J'ai relu D8** *(story:495, titre : « Tout sort de zone dit sur la carte qu'il est un sort de zone »)* : le renvoi dit désormais la même chose que la décision | ✅ |
| **73** | `HANDOVER:251` est au passé et marqué : *« `awaken` v2 y portait **alors** `"shape":"cross"` … ⚠️ RÉVISÉ PAR D11 : le seed porte `"shape":"star"` pour v2 aussi »*. **Mesuré dans le seed** : `awaken` apparaît en v1 ×2 et v2 ×2 *(deux environnements)*, avec `shape":"star"` ×4 *(les zones)* et `shape":"cross"` ×4 *(les portées)*, `armor":1` ×2 *(v1)* et `armor":3` ×2 *(v2)*. L'en-tête dit **39 versions** | ✅ |
| **74** | **J'ai compté les sections moi-même** : D1, D2, D3, D3 bis, D3 ter, D3 quater, D4, D4 bis, D5, D6, D7, D8, D9, D10, D11, D12 = **seize**. La colonne « utilisateur » en porte **treize**, la colonne « développeur » **trois** *(D3 ter, D3 quater, D4 bis)*. **Trois** décisions changent `awaken` — D6, D7, D11 — et les trois le font vraiment *(D6 le choix, D7 vitesse+armure, D11 zone+armure)*. Balayé `(treize|seize|…) (décisions|sections)` sur tout le lot : **aucun autre endroit ne porte un nombre**, et `HANDOVER:66` *(« Trois des seize sections sont les miennes »)* est juste | ✅ |

## 3 — Ce qui compte le plus : la donnée et ce qu'un joueur lit

**C'est là que j'ai cherché en premier, et tout est juste.**

Les **six valeurs** de la table du critère de fin *(story:856-863)*, confrontées
à `packages/cards/awaken/2.json` :

| Ce que la story affirme | Le fichier | |
|---|---|---|
| zone `star` 1 | l. 29-30 `"shape": "star"`, `"range": 1` | ✅ |
| `unit.armor` **3** | l. 13 `"armor": 3` | ✅ |
| `unit.speed` **1** | l. 12 `"speed": 1` | ✅ |
| `unit.coverage` `cross` 1 | l. 9-10 `"shape": "cross"`, `"range": 1` | ✅ |
| `cost` **6 blancs** | l. 4-6 `"white": 6` | ✅ |
| sa phrase | `cards.fr.txt:13` | ✅ |

Et les **trois cartes à zone** disent exactement ce que la table de D8 leur
prête, **au caractère près**, dans les deux feuilles commitées :

| La carte | Ce que la feuille porte |
|---|---|
| **Animation** | `cards.fr.txt:13` *« Animez vos bois sur cette case et ses voisines. »* · `cards.en.txt:13` *« Bring your woods to life on that square and on its neighbours. »* |
| **Écorce** | `cards.fr.txt:22` *« Donnez un jeton d’armure à chaque unité amie sur cette case et sur ses voisines. »* |
| **Futaie** | `cards.fr.txt:67` *« Chaque case libre parmi la case de ce minion et ses voisines devient un bois qui arrête les tirs. »* |

Le bloc de cinq lignes que D7 annonce *(story:390-396)* est celui de
`cards.fr.txt:10-14`, **ligne pour ligne**.

**Et la claim « v2 est une version distincte de v1 » est mesurable, donc je l'ai
mesurée** : un diff clé par clé rend `unit.armor` *(1 → 3)*, `unit.speed`
*(absent → 1)*, et `spell.choices[0].must[0]` + `.name` qui disparaissent —
c'est-à-dire les **trois** différences que D11 décrit, la troisième étant le
choix dont les deux sous-clés sont nommées dans la phrase. ✅ `awaken/1.json`
est intacte.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| **75** | 🟡 mineur | `HANDOVER-STORY-4.5.md:615-626` | **Le tableau qui prouve la lecture des renvois porte quatre nombres ou attributions qui ne se reproduisent pas** — détail ci-dessous. Sa **conclusion est vraie** *(0 renvoi faux)*, je l'ai vérifiée seul ; c'est le tableau qui est faux, pas ce qu'il conclut | le tableau est là pour qu'un lecteur n'ait pas à refaire le balayage. Faux, il l'oblige à le refaire — et c'est ce que cette passe a fait |

### Le 75, en quatre parties

| | La ligne | Ce qu'elle dit | Ce que j'ai mesuré |
|---|---|---|---|
| **a** | **`:624`** | *« `.claude/rules/language.md` \| 2 \| 0 **(les deux sont le D8 de la story 4.4, et leur contexte le nomme)** »* | ❌ **FAUX**. `language.md:359` est bien le D8 de la 4.4 *(« le store reste synchrone »)*. **`language.md:366` est le D8 de la story 4.5**, et sa ligne l'écrit noir sur blanc : *« toute carte à zone devant dire sa zone **(STORY-4.5, D8)** »*. Donc « les deux » est faux, et « leur contexte le nomme » est faux pour cette ligne-là — son contexte nomme la **4.5**. ⚠️ C'est faux **sous les deux lectures possibles** : les deux renvois de `language.md` ne sont pas ceux de la 4.4, et les deux renvois à la 4.4 ne sont pas tous les deux dans `language.md` |
| **b** | le tableau entier | onze fichiers portent des renvois ; le tableau en liste **dix** | ❌ **`packages/simulation/src/card-store-db.test.ts` est absent**, alors que le compte rendu le liste parmi les fichiers du lot. C'est **le second** renvoi au D8 de la 4.4 — celui que la passe 9 avait nommé *(rapport:2080)* — et c'est exactement le renvoi que (a) a égaré. Son absence est ce qui fait **43** au lieu de **44** |
| **c** | **`:620`** et **`:625`** | *« `packages/card-text/src/` (six fichiers) \| 28 »*, puis *« `dictionary.ts` · `text.test.ts` \| 6 »* | ❌ **les deux lignes se recouvrent** : `dictionary.ts` et `text.test.ts` **sont** deux des six fichiers de `packages/card-text/src/`. Et le **6** ne se reproduit pas : ces deux fichiers portent **1 ligne / 1 occurrence chacun**, soit **2**, pas 6. *(La somme 28 + 6 = 34 est, elle, exactement mon compte de lignes pour les six fichiers — donc le total tient, c'est la répartition et l'étiquette « six fichiers » qui sont fausses.)* |
| **d** | **`:616`** | *« il avait déjà lu **les 205** de la story et du compte rendu »* | ❌ **ce nombre ne se reproduit nulle part**. La passe 9, qu'il cite, a mesuré **91** *(story)* + **105** *(compte rendu)* = **196** *(rapport:2070-2071)*. Et aujourd'hui, après les corrections de la passe 9, je mesure **94** + **121** = **215**. Ni 196, ni 215 : **205** |

⚠️ **Et c'est la cinquième fois que cette famille revient** — bloquant 19, majeur
65, majeur 72, et maintenant 75a : *une référence qui ne porte pas ce qu'on lui
prête*. Le compte rendu le dit lui-même, deux lignes plus bas *(`:638`)* :
*« Un renvoi qui dit le contraire de ce qu'il cite est le seul défaut qui se
referme sur lui-même : le lecteur suivant lit la référence et passe. »* **La
phrase est juste, et c'est le paragraphe qui la porte qui en souffre.**

## Ce que je n'ai **pas** compté comme défaut, et pourquoi

La consigne était claire : *une phrase perfectible n'est pas un défaut*. Voici ce
que j'ai vu, pesé, et écarté.

| Ce que j'ai vu | Pourquoi ce n'est pas un défaut |
|---|---|
| `HANDOVER:20` : *« Le compte ne s'écrit pas ici »*, dans une phrase qui écrit « treize », « trois » et « seize » | la consigne du constat 74 **demandait** ces trois nombres dans les deux « En une phrase », avec un renvoi à la story. Les nombres sont **justes**, le renvoi est là, et « le compte » se lit comme « le détail de qui a tranché quoi ». Tournure, pas fausseté |
| `every-card.test.ts:343` : *« rend la carte au prix que D7 lui avait fixé »* | **vérifié en ouvrant D7** : c'est bien la section où le prix est arbitré, en tenant 6 cristaux par une zone en croix. La phrase est dense, elle n'est pas fausse |
| `text.test.ts:398` : *« les trois zones sont des étoiles de 1 »*, là où la story dit *« quatre fichiers, trois cartes »* | **les deux sont vrais** : trois cartes, quatre fichiers, parce qu'`awaken` en a deux versions. Le commentaire compte les cartes, la story compte les deux |
| D11 décrit *« trois différences »* là où un diff de feuilles en rend **quatre** | la troisième est `spell.choices[0]`, et la phrase **nomme ses deux sous-clés** — *« v1 exige `hasGround` et `name: wood` »*. Description fidèle, autre granularité |
| le rapport s'appelle `REVIEW-LOT-…` et non `REVIEW-STORY-4.5.md`, donc le `grep` de contrôle de [`story-workflow.md`](../../.claude/rules/story-workflow.md) ne rend que **deux** lignes au lieu de trois | **c'est le chemin que la consigne m'a donné**, et ce rapport a neuf passes signées dessus. Je le signale pour qu'on ne le prenne pas pour un statut manquant, pas comme un défaut du lot |

## Ce que j'ai cherché et n'ai pas trouvé

- **Un renvoi faux dans le code** : zéro sur 54, chacun ouvert. C'était la seule
  chose que la consigne désignait comme pouvant cacher un défaut.
- **Un chiffre de la story démenti par la donnée** : les six valeurs de
  l'Animation, le prix, la zone, les quatre fichiers à zone, les 39 versions du
  seed — tous mesurés, tous justes.
- **Une phrase de carte qui ne serait pas celle que la story annonce** : les
  trois cartes à zone et le bloc de cinq lignes de l'Animation sont au caractère
  près ceux des feuilles commitées.
- **Un mot du code dans une phrase de joueur** : la suite est verte, et le test
  qui l'épingle *(« never says a word of the code to a player »)* tourne.
- **Une mesure annoncée et non obtenue** : aucune. Douze sur douze.

## Ce qui est bien fait

**La donnée, les tests et ce qu'un joueur lit forment un bloc cohérent**, et
c'est vrai depuis six passes. Trois choses méritent d'être dites :

- **Le garde-fou de la forme** *(`every-card.test.ts:330`)* épingle la zone
  **et** la phrase dans le même test, avec la raison écrite au-dessus : mettre
  `cross` casse les deux ensemble. C'est la bonne façon de tenir une règle neuve.
- **Les quatre assertions de `text.test.ts:385`** gardent vivants deux modèles
  qu'aucune carte n'atteint, et le commentaire dit *« ce test est tout ce qui
  tient ces deux modèles »* — c'est exact, et c'est dit.
- **Le passé et les marqueurs de révision.** Les sections D5, D6, D7 portent
  chacune un encadré qui renvoie à la décision qui les a révisées, et la table du
  critère de fin dit ce qui fait foi. Une story écrite après le code aurait pu
  mentir à chaque ligne ; celle-ci dit où regarder.

## Ce que je recommande

1. **Corriger le 75, et c'est tout** — quatre retouches dans un seul tableau,
   `HANDOVER-STORY-4.5.md:615-626` :
   - `:624` → dire que **`language.md:359`** est le D8 de la **4.4** et que
     **`:366`** est celui de la **4.5** ;
   - ajouter la ligne **`packages/simulation/src/card-store-db.test.ts` — 1 — 0**,
     le second renvoi à la 4.4, et passer le total à **44** ;
   - `:620` / `:625` → ne plus recouvrir : soit les six fichiers d'un bloc
     *(34 lignes)*, soit un par ligne ;
   - `:616` → **196**, le nombre que la passe 9 a mesuré, ou dire qu'il a changé
     depuis.
2. **Rien d'autre.** Le code, la donnée, les feuilles, les tests et les douze
   mesures sont bons, et je n'ai pas de second constat à proposer.

## Ce que j'ai cassé, et ce que j'ai rendu

**Rien.** Cette passe n'a eu besoin d'aucune brisure : tout ce qu'elle devait
vérifier se lit — des renvois, des nombres, et de la donnée JSON. Les
`md5sum` des fichiers du lot sont inchangés, `git diff --stat vitest.config.ts`
est vide, `git diff --cached` est vide, et la suite est **verte, 2784 sur 2784**.

**Aucune partie créée en base**, aucun `--scope prod`, aucun serveur démarré. Le
seul fichier que j'ai modifié est ce rapport.

## La session voisine, et ce que je n'ai pas jugé

Écartés du périmètre, comme la consigne le demande, et **ni lus ni touchés** :
`Docs/interface.md` · `Docs/interface-attendus.md` · `Docs/babylon/` ·
`artifacts/README.md` · `EPIC-05`, `EPIC-06`, `EPIC-07` ·
`etude-babylon-js.md` · `etude-interface-duelyst.md` ·
`etude-interface-hearthstone.md` · `artifacts/etudes/references-ui/` · les
suppressions sous `img/` · `Docs/PRD.md` *(je n'y ai rien écrit)* ·
`STORY-4.6-*`, qui garde son ⏳ À VALIDER.

## Statut : ⚠️ CONFORME AVEC RÉSERVES — **0 bloquant, 0 majeur, 1 mineur** *(constat 75)*

**Les trois fichiers restent 🔨 EN COURS.** Je ne clos pas, et je dis exactement
pourquoi : il reste **une** phrase fausse — `HANDOVER:624` attribue à la story
4.4 un renvoi qui porte `(STORY-4.5, D8)` — plus trois nombres du même tableau
qui ne se reproduisent pas. C'est le cinquième retour de la famille qui a coûté
quatre constats à ce lot, et le corriger est l'affaire de quatre lignes dans un
seul tableau.

**Tout le reste est bon, et je le dis sans réserve** : les douze mesures tombent
au chiffre près pour la cinquième passe, les quatre constats de la passe 9 sont
corrigés et vérifiés contre la donnée, et **les 54 renvois du code et des deux
documents sont justes, lus un par un.** Rien dans le code exécuté, rien dans la
donnée, rien dans ce qu'un joueur lit n'est faux.

---

# La passe 11 — la clôture

*Relu le 2026-12-08.*

## Statut : ✅ **DONE** — tous les défauts traités, les trois fichiers clos le 2026-12-08

Le mineur 75 — les quatre points faux du tableau de preuve du compte rendu — est
corrigé, et **je l'ai recompté moi-même à la commande** au lieu de le relire.
Les douze mesures tombent au chiffre près pour la **sixième** passe consécutive.
**0 bloquant, 0 majeur, 0 mineur.**

⚠️ **Deux précisions sur ce fichier, parce qu'il a changé de nom aujourd'hui.**

| | |
|---|---|
| **son nom** | il s'appelait `REVIEW-LOT-texte-des-cartes-2026-12-07.md`, parce que ce lot a commencé **sans story**. Je l'ai renommé **`REVIEW-STORY-4.5.md`** à la clôture, comme [`story-workflow.md`](../../.claude/rules/story-workflow.md) l'impose — c'est ce qui fait que son `grep` de contrôle rend enfin **trois** lignes au lieu de deux. **Aucun renvoi ne pointait vers l'ancien nom** : les mentions du dépôt sont du texte brut, jamais un lien |
| **la note d'ouverture** | *« Aucun statut n'a été posé par cette relecture »*, juste sous le titre, **décrit les passes 1 à 10** : ce lot n'était alors pas une story. C'est la **passe 11** qui pose les trois statuts, la story 4.5 existant depuis le 2026-12-07. Les dix passes précédentes ne sont pas retouchées |

## Les mesures — les douze, reprises en entier

**Je les ai toutes reprises**, alors qu'il n'annonçait avoir repris que les deux
premières : c'est la dernière passe, et ce sont ces chiffres qui vont au compte
rendu de clôture.

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **2784** passés / **0** rouge · **87** fichiers | identique |
| `npm run coverage` | **100 %** — `4509/4509` lignes de code, `3105/3105` branches, `826/826` fonctions, `3813/3813` lignes | identique |
| `npm run typecheck` | 0 erreur | identique |
| `npm run typecheck:engine` | 0 erreur | identique |
| `npm run lint` | 0 erreur, 0 avertissement | identique |
| `npm run check-cards` | `check-cards — no problem in 38 cards` | identique |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` | identique |
| empreinte du seed des cartes | **`737fad54d2b97e47f764917b6ff5b804`** | inchangée |
| `git diff --stat vitest.config.ts` | **vide** — aucune exclusion ajoutée | identique |
| `git diff --cached` | **vide** — rien de staged | identique |
| `packages/cards/awaken/2.json` | ligne 9 `"shape": "cross"` *(la portée)*, ligne 13 `"armor": 3`, ligne 29 `"shape": "star"` *(la zone)* | identique |
| parties laissées en base | **0** — `select count(*) from public.match where scope='local' and not shipped` | — |

*(`npm run db:test` a été lancé **sans** `db:reset` : l'utilisateur travaille en
parallèle sur ce dépôt, et effacer la base locale aurait emporté ses parties.
Les 120 tests pgTAP passent sur la base en place.)*

## Le constat 75 — ses quatre points, vérifiés un par un

| Le point | Ce que j'ai fait | Verdict |
|---|---|---|
| **(a)** `language.md:366` est le D8 de la **4.5** | ouvert les deux lignes. **`:359`** écrit *« le store reste synchrone *(D8)* »* et parle de `cardsOpened` — c'est bien la **4.4**. **`:366`** écrit *« toute carte à zone devant dire sa zone **(STORY-4.5, D8)** »* — la ligne **nomme sa story elle-même**. Et `language.md` ne porte **que deux** `D8` en tout, ce qui ferme la question | ✅ juste |
| **(b)** `card-store-db.test.ts` est entré au tableau | il y est, ligne par ligne, avec **1** renvoi et **0** faux. Sa ligne **111** écrit *« C'est la décision D8 : la fabrique lit la table **une fois** »* — le D8 de la **4.4**, comme annoncé. Avec lui, le total fait bien **44** et non 43 | ✅ juste |
| **(c)** les catégories ne se recouvrent plus — **12 + 8 + 7 + 5 + 1 + 1 = 34** | **l'addition est juste**, et j'ai **remesuré les six comptes un par un** : `every-card.test.ts` **12**, `fr.ts` **8**, `en.ts` **7**, `text.ts` **5**, `dictionary.ts` **1**, `text.test.ts` **1**. Les cinq autres fichiers donnent `classes.test.ts` **4**, `lire-une-carte.md` **2**, `language.md` **2**, `card-text.test.tsx` **1**, `card-store-db.test.ts` **1** = **10**. **34 + 10 = 44**, les **11** fichiers du tableau | ✅ juste |
| **(d)** le nombre de renvois de la story et du compte rendu ne s'écrit plus | cherché `205`, `196` et `215` dans tout le compte rendu : **trois lignes**, et les trois sont la **narration datée** de pourquoi ce nombre ne s'écrit pas — *« **196** à la passe 9, **215** à la passe 10 »*. **Aucune affirmation au présent n'a survécu** | ✅ juste |

### Et j'ai refait sa mesure des 54 occurrences, que rien ne m'obligeait à refaire

C'est le tableau qui avait été faux cinq fois : je ne l'ai pas cru sur parole.

| Ce qu'il annonce | Ce que j'ai mesuré |
|---|---|
| **44** lignes portant un renvoi, sur **11** fichiers | **44** |
| **54** occurrences | **54** |
| **10** lignes à deux renvois | **10**, et **les dix numéros de ligne tombent exactement** sur sa liste : `fr.ts:163`, `:234`, `:240`, `every-card.test.ts:292`, `:321`, `en.ts:221`, `classes.test.ts:571`, `text.ts:604`, `lire-une-carte.md:258`, `card-text.test.tsx:52` |
| **2** renvois au D8 de la **4.4** | **2** — `language.md:359` et `card-store-db.test.ts:111`, les deux ouverts |
| donc **52** vers la 4.5 | `54 − 2 = 52` |

**44 + 10 = 54** : les deux nombres se recollent, ce qui est précisément ce que
l'ancien tableau ne permettait pas de vérifier.

*(Un balayage du dépôt entier trouve **quatre** fichiers de plus qui portent un
renvoi — `card-store-db.ts`, `saved-match.ts`, `saved-match.test.ts` et
`20261206120000_card.sql`. **Aucun n'appartient à ce lot** : ils ne sont pas
modifiés dans l'arbre et leurs renvois sont ceux des stories 4.3 et 4.4. Le
tableau annonce les renvois **des fichiers du lot**, et il les annonce tous.)*

## Le renommage du rapport — son annonce vérifiée

Il annonçait **une** mention de l'ancien nom dans son compte rendu, *« écrite
abrégée, donc invisible à une recherche sur le nom entier »*, et corrigée.

| Ce que j'ai cherché | Ce que j'ai trouvé |
|---|---|
| `grep -rn "REVIEW-LOT"` sur `artifacts/ Docs/ .claude/ packages/ apps/ scripts/` | **cinq lignes dans le compte rendu** — `HANDOVER:53`, `:709`, `:722`, `:723`, `:724` — et **aucune ailleurs dans le dépôt, hors ce rapport**. *(Le nombre de mentions **de ce rapport-ci** ne s'écrit pas : il monte à chaque ligne que j'écris sur le sujet, et c'est la leçon du point (d).)* |
| celle qu'il annonce avoir corrigée | **`HANDOVER:53`**, la ligne des fichiers livrés : elle nomme maintenant **`REVIEW-STORY-4.5.md`** en gras, et explique en une phrase pourquoi le lien est mort jusqu'à la clôture |
| les quatre autres | **la section qu'il vient d'écrire** pour raconter cette correction *(`:709`–`:724`)*, qui doit nommer l'ancien nom pour dire ce qu'elle a cherché. **Ce n'est pas un renvoi, c'est un récit** |
| un **lien** vers l'ancien fichier | **aucun**. Le motif `](` suivi du vieux nom ne trouve, dans tout le dépôt, **que les deux lignes de ce rapport qui citent le motif lui-même** — aucun fichier ne porte de lien. Le renommage ne casse donc rien |

**Je n'ai pas compté `HANDOVER:53` comme un défaut après mon renommage**, et je
dis pourquoi : sa phrase est *« le rapport porte encore l'ancien nom […] **le
relecteur le renommera à la clôture** — ce lien est donc mort jusque-là, et
c'est voulu »*. Elle **annonce elle-même** sa propre péremption, à la date où
elle a été écrite, et un compte rendu est le récit d'une journée. Je ne touche
pas à un fichier du développeur pour une phrase qui s'est datée toute seule.

## Les quatre non-défauts, laissés fermés

`HANDOVER:20` · `every-card.test.ts:343` · `text.test.ts:398` · les « trois
différences » de D11. La passe 10 les a pesés et écartés : **ce sont des
tournures, pas des erreurs.** Je ne les rouvre pas, et je n'en ai cherché aucun
autre à leur place.

## Constats

**Aucun.** 0 bloquant, 0 majeur, 0 mineur.

Et je dis ce que j'ai vérifié pour pouvoir l'écrire : les **quatre** points du
constat 75 ouverts un par un dans les fichiers qu'ils nomment, les **six**
comptes du tableau remesurés à la commande et leur addition refaite, les **54**
occurrences et les **10** lignes doubles recomptées, les **deux** renvois à la
story 4.4 ouverts et lus, les **douze** mesures reprises en entier, et le vieux
nom du rapport balayé sur six dossiers.

## Les trois statuts

```
$ grep -H "^## Statut" artifacts/stories/*STORY-4.5*.md
artifacts/stories/STORY-4.5-le-texte-des-cartes.md:## Statut : ✅ **DONE** — écrite le 2026-12-07 **après** le code, close le 2026-12-08
artifacts/stories/HANDOVER-STORY-4.5.md:## Statut : ✅ **DONE** — livré le 2026-12-07, clos le 2026-12-08 après **onze** passes de relecture
artifacts/stories/REVIEW-STORY-4.5.md:## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-08, à la passe 11
artifacts/stories/REVIEW-STORY-4.5.md:## Statut : ❌ NON CONFORME — **2 bloquants, 3 majeurs, 6 mineurs**
… (neuf lignes de plus, une par passe précédente)
artifacts/stories/REVIEW-STORY-4.5.md:## Statut : ✅ **DONE** — tous les défauts traités, les trois fichiers clos le 2026-12-08
```

⚠️ **Ce `grep` rend quatorze lignes, et non trois** — je l'écris parce que la règle
en attend trois, et qu'on pourrait prendre le chiffre pour une faute. **Ce sont
bien trois fichiers** : `REVIEW-STORY-4.5.md` porte **onze** lignes de statut de
plus, **une par passe**, parce que chaque passe a signé son verdict. Le geste qui
répond à la règle est donc de lire **le premier statut de chaque fichier** :

```
$ for f in artifacts/stories/*STORY-4.5*.md; do echo "$f:$(grep -m1 '^## Statut' $f)"; done
artifacts/stories/STORY-4.5-le-texte-des-cartes.md:## Statut : ✅ **DONE** — écrite le 2026-12-07 **après** le code, close le 2026-12-08
artifacts/stories/HANDOVER-STORY-4.5.md:## Statut : ✅ **DONE** — livré le 2026-12-07, clos le 2026-12-08 après **onze** passes de relecture
artifacts/stories/REVIEW-STORY-4.5.md:## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-08, à la passe 11
```

**Trois fichiers, trois ✅ DONE.** C'est la première fois que ce `grep` trouve le
rapport : jusqu'à aujourd'hui il portait un nom de lot.

⚠️ **`STORY-4.6-*` garde son ⏳ À VALIDER**, et les trois fichiers de la story
4.4 gardent leurs ✅ DONE. Je n'y ai pas touché.

## Le bilan des onze passes

**Ce lot est parti d'une relecture de phrases françaises par l'utilisateur et a
rendu un sous-système de texte juste.** Les onze passes ont trouvé **75
constats** — et la leçon n'est pas leur nombre, c'est **ce qui les a trouvés**,
qui n'a presque jamais été ce qu'on attendait.

| Ce qui a trouvé les défauts | Ce qu'il a trouvé |
|---|---|
| **lire la phrase en se mettant à la place d'un joueur** | les vrais défauts du lot : une phrase du Mur de force **fausse** *(le moteur remet ce que le mur recouvrait)*, un sort d'Incendie illisible, des cartes à zone qui ne disaient pas leur zone |
| **confronter un renvoi au corps de la décision qu'il cite** | **cinq** constats de la même famille, dont un bloquant. Un renvoi qui dit le contraire de ce qu'il cite est le seul défaut qui se referme sur lui-même : le lecteur suivant lit la référence et passe |
| **recompter un tableau à la commande au lieu de le relire** | les quatre derniers points, et le pire des deux mondes : **une preuve fausse sous une conclusion vraie**. Le tableau par lequel le développeur démontrait sa relecture comptait deux fichiers deux fois et attribuait un renvoi à la mauvaise story — alors que sa conclusion, *« zéro renvoi faux »*, était juste |
| **chercher la racine d'un nom, pas le nom entier** | la dernière mention du vieux nom de ce rapport, écrite abrégée et invisible autrement |
| **les douze mesures** | **rien, six passes de suite** — et c'est leur utilité : elles ont prouvé que les corrections de prose ne cassaient rien, 2784 tests et 100 % de couverture à chaque passe |

**Ce qu'aucun garde-fou du dépôt ne pouvait voir**, et c'est à retenir pour la
suite : la couverture, les lignes cassées et le compilateur vérifient que **le
code fait ce que le code dit**. Ils ne peuvent rien dire d'une phrase française
fausse sur une carte, ni d'un renvoi qui cite une décision qu'il contredit, ni
d'un tableau de nombres rédigé au lieu d'être mesuré. **Les trois demandent de
lire — et les 75 constats de ce lot viennent de là.**

**La story 4.5 est terminée.**
