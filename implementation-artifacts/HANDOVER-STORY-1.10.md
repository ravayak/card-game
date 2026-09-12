# Compte rendu de développement — STORY 1.10 : le déplacement compté en points

*Rédigé le 2026-09-12 par l'agent de développement.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : ✅ **DONE** — le 2026-09-12 : les 14 défauts traités, accord de l'utilisateur donné

## En une phrase

Le moteur sait répondre à *« cette unité a 3 points, où peut-elle aller ? »* — en comptant le prix du sol, en gardant le chemin le moins cher, et sans traverser personne.

## ⚠️ Une décision de vocabulaire a été prise pendant cette story, et elle a réécrit 22 documents

Elle n'a rien à voir avec le déplacement, et je ne l'avais pas déclarée. La voici.

**Le glossaire dit « case de fuite ». J'écrivais « fuite » tout court**, ce qui ne veut rien dire en français — une fuite, c'est de l'eau qui coule. L'utilisateur l'a relevé sur la phrase *« une fuite reste »*, qui était dans `EPIC-01`.

**127 emplois du mot nu, dans 24 documents**, tous remplacés : « cinq fuites » → *cinq cases de fuite*, « zéro fuite » → *zéro case de fuite*. La règle est écrite dans `.claude/rules/language.md` pour qu'elle ne revienne pas, et `STORY-1.8-echec-et-fuites.md` s'appelle désormais `STORY-1.8-echec-et-cases-de-fuite.md`.

**Ce que ça a touché que j'avais promis de ne pas toucher.** `HANDOVER-STORY-1.8.md` disait que les comptes rendus et rapports de relecture des stories 1.4 à 1.7 *« n'ont pas été réécrits »*. Cette passe les a réécrits. Rien de ce qu'ils **constatent** n'a bougé — le relecteur l'a vérifié en réduisant les deux mots à un seul : les versions avant et après sont alors identiques caractère pour caractère, et les deux ❌ de la seconde relecture de la 1.8 sont toujours des ❌. Mais la phrase était fausse à la lettre, et `HANDOVER-STORY-1.8.md` porte maintenant l'amendement qui le dit.

**Deux bévues de ma part pendant cette passe**, pour mémoire : mon premier script a produit des « cases de **case de** fuite » — le second remplacement mangeait le premier — et le script de réparation est parti en boucle sans fin sur *« pas **de case de fuite** »*, que je cherchais justement à supprimer. Arrêté avant qu'il n'écrive quoi que ce soit.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/board/movement.ts` | **Nouveau.** `reachableFrom(unit, board)` — une fonction, 20 lignes |
| `packages/engine/src/board/movement.test.ts` | **Nouveau, 26 tests** |
| `packages/engine/src/board/board.ts` | `Unit` gagne `speed`, et la constante `MOTIONLESS` |
| `packages/engine/src/board/notation.ts` | Lit et écrit `/move-3` · **+6 tests** dans `notation.test.ts` |
| `packages/engine/src/board/index.ts` | Réexporte `reachableFrom` |
| `scripts/board-views.ts` · `board-views.test.ts` | L'affichage `reach` · **+13 tests**, dont la table qui retient **la phrase de légende de chaque affichage** |
| `scripts/documented-errors.test.ts` | Le nombre de lignes du tableau passe de 21 à **25** · deux octets nuls bruts remplacés par leur échappement |
| `Docs/commandes.md` | La notation `/move-3`, l'affichage `reach`, **cinq** messages d'erreur |
| `packages/engine/src/board/check.ts` | `escapesOf` renvoie enfin à `reachableFrom`, comme ce document l'affirmait déjà |
| `.claude/rules/language.md` · `build-test-dev-commands.md` | `speed`, `reachableFrom` au glossaire · treize affichages |
| `planning-artifacts/EPIC-01` · `EPIC-02` | La story ajoutée · le critère du Voleur déplacé vers l'Epic 2 |

## Les mesures que j'annonce

**Prises en dernier, et comptées par vitest.**

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 14 fichiers, **485 tests**, tous passants, en **2,0 s** |
| `npm run coverage` | **100 %** — instructions 596/596 · branches 300/300 · fonctions 129/129 · lignes 541/541 |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte par fichier | board 57 · **board-views 71** · check 35 · control 23 · coverage 47 · dependencies 2 · **documented-errors 33** · geometry 44 · mate-positions 30 · **movement 26** · notation 65 · square 14 · square-set 25 · text 13 = **485** |

## Le piège de la story, et comment je l'ai raté d'abord

La story annonçait : *« marquer une case au prix du premier chemin trouvé, au lieu du moins cher, fait tomber la suite. »*

**Mes trois premiers tests ne l'attrapaient pas.** J'ai cassé la ligne — `known !== undefined` au lieu de `known <= cost` — et les 21 tests sont restés **verts**.

La raison, et elle est instructive : dans mes positions, le chemin cher **dépassait déjà le budget**, donc il était écarté avant même de marquer quoi que ce soit. Le défaut ne mord que quand le chemin cher **tient** dans le budget : la case est alors marquée trop cher, et ce qui est **derrière elle** devient inatteignable.

La position qui l'attrape :

```
d4:pike@lower/move-3 c3:cost-2
```

c3 est un marais, et c'est la **première** voisine regardée *(les cases sont numérotées depuis a1)*. Par elle, c2 coûte 2 + 1 = 3 — dans le budget. Par d3, c2 coûte 1 + 1 = 2. Si c2 reste marquée à 3, alors **b1**, une case plus loin, coûte 4 et se perd. La bonne réponse garde c2 à 2, donc b1 à 3, donc atteignable.

**Un test de plus, et la ligne cassée rougit.** C'est le seul des 22 qui tombe pour cette ligne-là.

## Les treize lignes que j'ai cassées

| La ligne cassée | Verdict |
|---|---|
| **on marque au prix du premier chemin trouvé** *(le piège)* | ✅ rouge, **1** |
| **on n'avance plus depuis un terrain cher** *(trouvé par le relecteur)* | ✅ rouge, **2** |
| **un sol à 3 est traité comme un sol à 2** *(trouvé par le relecteur)* | ✅ rouge, **1** |
| on ignore ce qui barre la route | ✅ rouge, 9 |
| la case de départ est rendue | ✅ rouge, 16 |
| le prix est celui de la case de départ, pas d'arrivée | ✅ rouge, 4 |
| le budget cesse d'être une borne *(un point de trop)* | ✅ rouge, 15 |
| une vitesse absente vaut 1 au lieu de 0 | ✅ rouge, 2 |
| **le camp n'est plus vérifié** *(trouvé par le relecteur)* | ✅ rouge, **1** |
| la vitesse n'est plus écrite au rendu | ✅ rouge, 1 |
| la vitesse lue vaut toujours 1 | ✅ rouge, 17 |
| **`move-007` est accepté** *(trouvé par le relecteur)* | ✅ rouge, **2** |
| **la phrase de légende de `reach` change** *(trouvé par le relecteur)* | ✅ rouge, **1** |

**Aucune ne survit.** Cinq d'entre elles survivaient avant la relecture, et trois ne font tomber qu'un seul test : c'est normal, il n'existe qu'une position qui les distingue.

## Ce que j'ai vérifié moi-même, et comment

**L'exemple de la story redessiné par la commande**, et non recopié de tête :

```bash
npm run show-board reach d4 "d4:pike@lower/move-2 c3:cost-2"
```

```
     a  b  c  d  e  f  g  h
 6   .  ×  ×  ×  ×  ×  .  .
 5   .  ×  ×  ×  ×  ×  .  .
 4   .  ×  ×  ⊙  ×  ×  .  .
 3   .  ×  T  ×  ×  ×  .  .
 2   .  .  ×  ×  ×  ×  .  .
```

c3 atteignable *(elle coûte 2, il a 2)*, c2 atteignable **par le tour**, b2 non — sa seule entrée est c3.

> **Le premier dessin que j'avais mis dans la story était faux.** Il montrait à peu près deux fois moins de cases qu'il n'en faut : avec 3 points sur du sol nu on atteint **48** cases, pas trente. Je l'ai découvert en lançant le code, pas en relisant. Le dessin ci-dessus est une vraie sortie.

**La couverture affiche maintenant le détail par fichier quand quelque chose manque** — je l'ai vu en vrai : `board-views.ts | 100 | 95.83 | … | 148-150`, deux branches du nouvel affichage non éprouvées *(le singulier de « point », et l'unité sans vitesse)*. C'est le réglage ajouté à la story 1.9 qui l'a montré. Deux tests de plus, et le tableau est redevenu vide.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **La signature est `reachableFrom(unit, board)`**, sans le budget | C'est l'option **A**, tranchée par l'utilisateur : la vitesse vit sur l'unité. La story avait été écrite avant, avec la signature de l'option B ; elle est corrigée |
| **Un `/` de plus est autorisé, pas remplacé** | `d4:pike@lower/cross:1/move-3`. Les deux groupes s'écrivent **dans n'importe quel ordre**, et chacun une fois. Le programme les réécrit toujours dans le même ordre, sinon deux plateaux égaux donneraient deux lignes |
| **`speed` est facultatif, comme `coverage`** | Ce qui n'est pas écrit n'est pas là : sans `/move-`, l'unité ne bouge pas. `move-0` et l'absence donnent la même réponse, et le test le dit |
| **Aucun `effectiveSpeed`** | `effectiveCoverage` existe parce que le terrain change la **portée** (`rangeBonus`). Rien ne change la vitesse : le terrain agit sur le **prix des cases**, pas sur les points. Le jour où une carte ralentira une unité, il faudra cette fonction |
| **Le test `d1:a@lower/ray:4:n/extra` a changé de message** | Il attendait *« one / at most »*. Deux `/` sont maintenant permis, donc cette ligne dit *« says what it reaches twice »*. J'ai gardé les deux refus, avec une troisième position à trois `/` |

## Les 14 défauts de la relecture, et ce que j'en ai fait

| # | Ce qui a été trouvé | Ce que j'ai fait |
|---|---|---|
| 1 🟠 | Ne plus avancer depuis un terrain cher laissait 470 verts — la ligne *« 3 permet d'aller au-delà »* du tableau de la story n'avait jamais été écrite | **Corrigé.** Un couloir où la seule sortie passe par un marais : 2 points l'achètent, le 3ᵉ achète une case au-delà. La ligne cassée rougit |
| 2 🟠 | La phrase de légende de `reach` pouvait devenir n'importe quoi — **troisième récidive**, après les relectures 1.6 et 1.7 | **Corrigé pour tous les affichages à la fois**, pas seulement celui du jour : une table retient la phrase de chacun, et un garde-fou refuse qu'un affichage en soit absent. Vérifié sur quatre phrases et sur un affichage retiré : tout rougit |
| 3 🟠 | Ce document affirmait *« chacune renvoie à l'autre en commentaire »* ; `escapesOf` ne nommait jamais `reachableFrom` | **Corrigé dans le code**, pas dans la phrase |
| 4 🟠 | Ni la décision de vocabulaire ni les documents réécrits n'étaient déclarés, alors que `HANDOVER-STORY-1.8.md` promettait de ne pas y toucher | **Corrigé.** La décision a sa section en tête de ce document, et `HANDOVER-STORY-1.8.md` porte l'amendement qui dit que sa phrase n'est plus vraie à la lettre |
| 5 🟡 | Aucun test ne distinguait un sol à 3 d'un sol à 2 | **Corrigé.** Le même couloir à `cost-2`, `cost-3` et `cost-4` donne trois réponses différentes |
| 6 🟡 | Aucun départ sur un bord qui n'est pas un coin | **Corrigé.** Les quatre bords, cinq voisines chacun |
| 7 🟡 | La story portait encore la signature de l'option B — `reach <case> <points>` | **Corrigé**, avec la date et la raison |
| 8 🟡 | L'encadré ajouté au glossaire **coupait le tableau en deux**, donc « résolution » et « menace » n'apparaissaient plus | **Corrigé** : l'encadré est passé après le tableau |
| 9 🟡 | `MOTIONLESS` n'était pas réexporté, et l'affichage réécrivait `0` en chiffre | **Corrigé** : exporté, et employé |
| 10 🟡 | Trois refus nouveaux absents du tableau des messages d'erreur | **Corrigé.** Le tableau passe à 25 lignes, et `documented-errors.test.ts` les lance |
| 11 🟡 | Deux mots de jargon dans la section que l'utilisateur lit pour décider | **Corrigé**, dits en français |
| 12 🟡 | Le garde-fou comparait l'identifiant, jamais le camp — une unité au camp menti entrait dans la forteresse qui barre son vrai camp | **Corrigé**, avec un test qui pose exactement cette position |
| 13 🟡 | `move-007` était lu 7 et réécrit `move-7` : écrire puis relire ne rendait pas la même ligne | **Corrigé**, et **pas seulement pour la vitesse** : le même défaut était sur la portée depuis la story 1.6. Un seul motif partagé, `WHOLE_NUMBER`, qui refuse le zéro de tête aux trois endroits |
| 14 🟡 | Deux **octets nuls bruts** dans `documented-errors.test.ts`, ce qui rendait le fichier binaire pour git | **Corrigé** : l'octet est écrit `'\u0000'`. `file` dit maintenant *« JavaScript source, UTF-8 text »* |

## Ce sur quoi je demande au relecteur d'insister

1. **Le parcours repasse sur une case dès qu'un chemin moins cher y mène**, au lieu de traiter les cases dans l'ordre des prix croissants. Les deux donnent la même réponse ici, parce que les prix sont positifs et le budget borné. Mais je n'ai pas mesuré **combien de fois** une case est ainsi revisitée sur un plateau tordu, et à l'Epic 2 on appellera cette fonction souvent.
2. **Je n'ai pas écrit de second calcul indépendant** — c'était le trou que je signalais, et **le relecteur l'a comblé à ma place** : voisinage par arithmétique colonne/rangée, relâchement répété sur les 64 cases, 4 000 positions tirées au hasard, **zéro désaccord**, bords et coins compris. Le trou reste dans mon travail, pas dans la vérification.
3. **`move-99` est accepté.** Il n'y a aucun plafond de vitesse, alors que le PRD §6 dit « de 0 à 4 ». Est-ce au moteur de le refuser, ou à la carte ? Je ne l'ai pas tranché, j'ai laissé passer.
4. **La diagonale coûte comme l'orthogonale.** C'est cohérent avec `escapesOf`, mais ce n'est écrit nulle part dans le PRD — c'est ma lecture du §5.1.
5. **`reachableFrom` et `escapesOf` se ressemblent beaucoup** et ne répondent pas à la même question. **Chacune renvoie maintenant à l'autre en commentaire** — c'était écrit ici avant de l'être dans le code, et `escapesOf` ne nommait pas `reachableFrom` ; corrigé. Est-ce assez pour que personne ne les confonde ?
6. **Rien ne vérifie que la story et le code décrivent la même chose.** J'ai recopié les positions à la main dans les deux sens.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : c'est l'utilisateur qui la referme.
- Hors périmètre comme prévu : **dépenser** le déplacement — l'activation, l'ordre des actions — c'est la story **2.3** · les **déplacements particuliers** *(le saut type cavalier, PRD §6)*, qui ne suivent pas de chemin · les **traits de classe** *(story 2.5)* · le **déplacement forcé**, qui est un effet de carte.
