# Compte rendu — STORY 3.8.3 · Le déroulé complet d'une partie

## Statut : ✅ **DONE** — relu le 2026-10-06, **tous les défauts traités** le 2026-10-06

**Ce que la relecture a trouvé** : 0 bloquant, 1 majeur, 5 mineurs. **Tous traités**, aucun écarté. Le détail est en bas, section « Les corrections de la relecture ». Le relecteur a relancé les mesures et confirmé chacune ; il n'a trouvé **aucun écart** entre ce compte rendu et le code.

## En une phrase

`npm run replay -- full <partie>` écrit **toute la partie dans deux fichiers** : `full-replay.log`, un bloc par coup avec le plateau dessiné, et `full-replay.json`, les mêmes coups avec **les événements en objets** pour l'écran de jeu.

## Les mesures

Prises en dernier, sur un arbre vérifié propre — **après** l'incident de la référence poisonnée décrit plus bas.

| Commande | Résultat |
|---|---|
| `npm test` | **1452 tests, 38 fichiers**, tous verts — 1450 avant les corrections, 1429 avant la story |
| `npm run coverage` | **100 %** — 2655/2655 instructions · 1793/1793 branches · 409/409 fonctions · 2283/2283 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0** |

Par fichier de `scripts/` : `replay.test.ts` **50** *(30 avant la story)* · `saved-match.test.ts` 74 · `documented-errors.test.ts` **137** *(134 avant)* · `engine-reference.test.ts` 27 · `board-views.test.ts` 109 · `card-report.test.ts` 12.

### Les sept modifications jouées, sept tuées

Par copie de fichier, depuis une référence prise sur un arbre vert, la série lancée en arrière-plan d'un bout à l'autre.

| La modification | Tests rouges |
|---|---|
| les blocs sortent dans l'ordre inverse | **2** |
| le coup zéro manque | **5** |
| un bloc porte le plateau du coup suivant | **1** |
| le `.json` perd les objets des événements | **1** |
| le `.json` ne porte que les identifiants des cartes | **1** |
| `full` déplace le curseur | **2** |
| un seul des deux fichiers est écrit | **1** |

Et les deux fichiers touchés ont été comparés à la référence à la fin : **identiques**.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `scripts/saved-match.ts` | `fullReplay(saved, rules)` → `{ log, data }` · les types `FullMove` et `FullReplay` · `header` · `footer` · `stateOf` · le verbe `full` dans `replayAnswer` · `Replayed`, le type de ce qu'une ligne de `replay` produit |
| `scripts/replay.ts` | trois lignes de plus : il écrit les deux fichiers. Rien d'autre |
| `scripts/replay.test.ts` | **48 tests** — 21 de plus : le texte fabriqué, le fichier pour une machine, et la vraie commande en sous-processus |
| `packages/engine/src/match/text.ts` · `match/index.ts` | `renderOutcome` est **exporté** — voir l'écart n° 1 |
| `Docs/commandes.md` | la section `full`, les deux fichiers avec un échantillon recopié, la table des clés du JSON, et deux refus de plus |
| `Docs/moteur/simulation.md` | trois lignes : quand s'en servir, et le renvoi vers la table des clés |
| `.claude/rules/build-test-dev-commands.md` · `project-structure-module-organization.md` | six verbes au lieu de cinq, et les quatre fichiers d'un dossier de partie |
| `scripts/documented-errors.test.ts` | les deux comptes épinglés relevés : 56 phrases, 79 lignes |

## Les écarts par rapport à la story

1. **`renderOutcome` est devenu une fonction publique du moteur.** Le pied du `.log` dit `over — upper wins by checkmate, at move 5`, et cette formulation vivait dans une fonction privée de `packages/engine/src/match/text.ts`. Deux choix : la recopier dans `saved-match.ts`, ou l'exporter. **Je l'ai exportée** — une formulation, un seul endroit, sinon les deux dérivent. C'est un changement du moteur que la story ne prévoyait pas.

2. **`whatLineDid` rend deux morceaux de plus** — `said` *(les événements en phrases)* et `line`. Sans ça, `full` reformatait l'en-tête d'un coup de son côté, et deux formatages auraient dérivé. Les appels existants ne voient pas la différence.

3. **Le test « le texte d'un bloc est celui de `next` » n'est pas écrit comme la story le disait.** Elle demandait de comparer les deux chemins. Mais `full` et `next` appellent **les deux mêmes fonctions** : la comparaison serait une tautologie — du code comparé à lui-même, ce qui ne prouve rien. À la place, les blocs sont **épinglés sur des littéraux** : les six en-têtes écrits en clair, et trois phrases d'événements. Et un test vérifie que les deux fichiers portent les mêmes coups dans le même ordre.

4. **`howMany` est né d'un trou de couverture.** La formulation `1 move` / `n moves` était écrite quatre fois ; le singulier n'était couvert qu'à un endroit. Je l'ai mise en une fonction, et un test la prend au singulier.

5. **La story écrivait son échantillon en français** — `coup 0 — la position de départ`, `issue :`. C'est faux : **ce qu'un script affiche est en anglais** *(`.claude/rules/language.md`)*. Le fichier dit `move 0 — the position it started from` et `over — …, at move 5`. La story a été corrigée.

## Ce que j'ai vérifié moi-même, et comment

- **J'ai lancé la commande et lu le fichier** d'un bout à l'autre : 164 lignes, 8 blocs *(l'en-tête, le coup zéro, les cinq coups, le pied)*.
- **Les séparateurs ne se confondent pas avec le plateau** : `─` × 40 pour un coup, `═` × 72 pour l'en-tête et le pied. Un test compte **quatre** lignes de `═` — deux en haut, deux en bas.
- **Trois lignes vides étaient apparues** entre le séparateur et le plateau, parce que j'empilais les morceaux d'un bloc et les joignais sur une ligne vide. Vu en lisant le fichier, pas par un test. Chaque bloc se fabrique maintenant entier.
- **La position de chaque coup se redonne à `start`** et rend la même position — l'aller-retour prouve qu'elle est jouable, pas seulement imprimable.
- **Les événements sont épinglés sur des littéraux** écrits à la main, jamais comparés à ce que le moteur vient de rendre.

- **J'ai poisonné ma propre référence de mutations, et je m'en suis aperçu en relisant le fichier.** Une première série de mutations a été **tuée par le délai en laissant une mutation en place** — le plateau d'un bloc décalé d'un coup. J'ai ensuite pris ma copie de référence **sur ce fichier-là**, donc chaque « restauration » remettait la mutation, et une correction faite entre-temps *(le pied de page)* a été écrasée.

  Deux conséquences, toutes deux réparées : la mutation est partie, la correction est revenue, et **la série entière a été rejouée depuis une référence prise sur un arbre vérifié vert**. Les chiffres du tableau ci-dessous sont ceux de la seconde série.

  **Ce que ça m'apprend** : une copie de référence ne se prend pas « avant de commencer », elle se prend **après avoir vérifié que l'arbre est vert**, et une série de mutations se lance en arrière-plan dès le départ pour qu'un délai ne la coupe jamais au milieu.

## Ce sur quoi je demande au relecteur d'insister

1. ~~**Le nombre de lignes du `.log` est écrit en dur dans un test**~~ — **le relecteur a eu raison deux fois** : ce chiffre était **faux** *(164 annoncées, 163 réelles)*, et c'était de toute façon le mauvais filet. Il est corrigé, et le vrai filet est le test neuf sur le plateau du bloc zéro. *(Doute refermé le 2026-10-06.)*

2. **`moves[].sides` porte l'état d'un camp en entier**, y compris ce dont l'écran n'aura peut-être pas besoin. C'est le choix écrit dans la story — ne pas deviner ce dont l'écran a besoin avant que l'écran existe. Le fichier grossit d'autant.

3. **Le `.json` répète les définitions des cartes**, que `match.json` porte déjà. Donc deux fichiers du même dossier portent la même chose. C'est voulu *(l'écran charge un seul fichier)*, mais c'est de la place.

4. **`fullReplay` rejoue la partie depuis le début pour chaque coup**, parce qu'il passe par `whatLineDid`. Sur cinq coups c'est invisible ; sur deux cents ce serait quadratique. Je ne l'ai pas optimisé — il n'y a pas de partie longue aujourd'hui, et marcher en avant une seule fois voudrait dire reformater l'en-tête d'un coup ailleurs *(l'écart n° 2 à l'envers)*.

---

## Les corrections de la relecture — le 2026-10-06

**0 bloquant, 1 majeur, 5 mineurs. Tous traités, aucun écarté.**

| # | Ce qui n'allait pas | Ce qui a été fait |
|---|---|---|
| **majeur** | **Le plateau du bloc « move 0 » n'était vérifié par aucun test** — seul son titre l'était. Le relecteur lui a fait dessiner la position d'après le coup 4 : **0 test rouge**, couverture toujours à 100 %. C'était le piège n° 1 de la story | Un test épingle maintenant **trois** choses qui distinguent le départ de la fin : l'archer de `h1` regarde au **nord** *(et nulle part « facing w »)*, les deux camps n'ont **aucun cristal**, et on attend une couleur. Plus : aucun événement n'est dit, la partie n'est pas finie, et la position à recoller est bien celle du départ. **Mutation rejouée** : le bloc 0 dessinant la position d'après le coup 4 → **1 test rouge** |
| **1** | `164 lines` annoncées, **163** réelles : `split('\n').length` comptait le morceau vide d'après le dernier saut de ligne | `linesIn(text)` rend ce que `wc -l` rend. Vérifié côte à côte sur le vrai fichier : **163 et 163**. Les trois copies du faux chiffre sont corrigées — le test, `Docs/commandes.md`, `Docs/moteur/simulation.md` |
| **2** | **`1 moves`** au singulier : la seconde ligne du message ne passait pas par `howMany` | Elle y passe. Le test du singulier contrôle désormais **les deux moitiés** du message, et il prend le cas que la relecture a sorti : la partie que personne n'a jouée |
| **3** | `Docs/commandes.md` écrivait `3 played` là où le fichier dit `3 moves played` | Corrigé |
| **4** | Le refus de `full` sur un **journal abîmé**, listé par la story, n'était écrit pour aucun verbe `full` | Un test en sous-processus essaie **les deux** formes d'abîmé — pas du JSON, et du JSON qui n'est pas une partie —, vérifie le code **1**, la phrase lisible, l'absence de `Cannot read properties`, et qu'**aucun fichier neuf** n'est écrit |
| **5** | `JSON.parse(JSON.stringify(data))` comparé à `data` : un contrôle qui ne peut pas échouer | Retiré, et le commentaire dit **pourquoi** et où vit le vrai contrôle *(la commande en sous-processus, qui relit le fichier du disque)*. Ce qui reste de ce test est ce qu'il voulait dire : les deux fichiers nomment les mêmes coups, dans le même ordre, et le `.log` n'en nomme aucun que le `.json` ignore |

**Et une branche morte trouvée en recomptant.** Ma première écriture de `linesIn` était `(text.match(/\n/g) ?? []).length` : le `?? []` n'est atteignable que sur un texte sans aucun saut de ligne, ce que le `.log` n'est jamais. La couverture est tombée à 99,94 %. Réécrit sans branche — `split('\n').length - 1`.

## Ce qui n'a pas été fait

- **Écrire le déroulé au fil des coups.** Il se fabrique à la demande, depuis le journal — c'est ce qui garantit qu'il ne mente jamais.
- **Chercher dans le fichier.** C'est le travail de `grep`.
- **Un déroulé de plusieurs parties à la fois.**
