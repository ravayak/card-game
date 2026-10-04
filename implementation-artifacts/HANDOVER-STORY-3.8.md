# Compte rendu — STORY 3.8 · Les douze sorts du Chasseur et du Mage

## Statut : ✅ **DONE** — le 2026-10-04, relecture close et tous ses défauts traités

## En une phrase

Les douze sorts sont des données dans `packages/cards/`, chacun **joué** par un test ; Second souffle demande désormais sa direction au joueur ; et le plateau porte une **troisième** chose à côté des unités et du terrain — l'**objet de case**, avec le Piège qui se déclenche tout seul.

## Les mesures

Prises en dernier, après la dernière modification.

| Commande | Résultat |
|---|---|
| `npm test` | **1239 tests, 35 fichiers**, tous verts *(1182 avant la story · 1235 avant les corrections de relecture)* |
| `npm run coverage` | **100 %** — 2252/2252 instructions · 1533/1533 branches · 345/345 fonctions · 1941/1941 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0** — 16 cartes communes, 6 du Chasseur, 6 du Mage |

Comptés avec `npx vitest run --reporter=json`, jamais avec `grep`.

## Les fichiers livrés

### Les données

| Fichier | Son rôle |
|---|---|
| `packages/cards/hunter.json` | les 6 sorts du Chasseur — `push-back`, `snare`, `retreat`, `second-wind`, `hunters-eye`, `precision-shot` |
| `packages/cards/mage.json` | les 6 du Mage — `force-wall`, `frost-chains`, `dispel`, `swap`, `blink`, `bolt` |
| `packages/cards/classes.test.ts` | **19 tests** : les ids et les prix lus dans `Docs/classes.md`, le validateur, et **chacun des douze joué pour de vrai** |
| `packages/rules/default.json` · `default.test.ts` | **`blue` ajouté** aux couleurs *(sept cartes s'y paient)*, et **`maxRange: 4` retiré** — voir les écarts |

### L'objet de case

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/board/board.ts` | le type `Item` *(`does`, `side`)*, `ITEM_KINDS`, `KILLER`, et `itemAt` · `items()` · `withItem` · `withoutItem` — un quatrième habitant du constructeur, reporté par tous les `with*` |
| `packages/engine/src/match/items.ts` | **le seul endroit qui décide** : `sprang(board, case)` et `sprangOnAll` |
| `packages/engine/src/board/notation.ts` | `b3:killer@lower` — écrit entre le terrain et les unités, relu par son mot réservé |
| `packages/engine/src/cards/effect.ts` | l'effet **`lay`** — `{ does, where, item }` |
| `packages/engine/src/match/event.ts` · `text.ts` | les événements **`laid`** et **`sprung`**, et leurs phrases |
| `packages/engine/src/cards/problems.ts` | le mot d'un objet est **refusé comme id de carte** ; un objet inconnu dans un `lay` est refusé |

### Second souffle

| Fichier | Ce qui change |
|---|---|
| `packages/engine/src/cards/effect.ts` | l'effet `face` **perd sa direction imprimée** |
| `packages/engine/src/match/spell.ts` | elle vient de l'action ; une carte qui tourne un tireur en réclame une |
| `packages/engine/src/cards/problems.ts` | refusé : une direction écrite sur la carte · un **pouvoir** qui tourne un tireur · une carte qui voudrait **deux** directions |

### La commande et les documents

| Fichier | Son rôle |
|---|---|
| `scripts/check-cards.ts` · `scripts/card-report.ts` | la commande lit **plusieurs** fichiers de cartes, les trois par défaut — `reportFor` |
| `scripts/card-report.test.ts` | ses trois tests : le rapport à plusieurs fichiers, un fichier sans liste, et la commande lancée sans argument |
| `scripts/board-views.test.ts` | **l'objet de case dans la commande** : `occupied` l'écrit, et `play` en déclenche un |
| `Docs/commandes.md` | le paragraphe *« Une case peut aussi cacher un objet »* — `b3:killer@lower`, ce qu'il fait, où le voir, et la commande qui le déclenche |
| `.claude/rules/language.md` | le glossaire : l'objet de case, son nom, `lay`, `laid`, `sprung`, `hidesNothing`, et la direction qui ne s'imprime plus |

### La liste complète de l'arbre de travail

**La 3.8 n'est pas seule dans l'arbre, et la première version de ce compte rendu ne le disait pas.** Les fichiers ci-dessus sont le lot de la story. **Ce qui dort à côté, d'avant la story :** `Docs/classes.md` *(la réécriture des kits Prêtre et Druide, les 2026-10-02 et 03)* · `Docs/PRD.md` · `Docs/architecture.md` *(l'ADR-18, qui appartient à la 3.10)* · `Docs/babylon/README.md` *(conception 3D, du 2026-09-28)* · `.claude/rules/parler-clair.md` · `.claude/rules/build-test-dev-commands.md` · `planning-artifacts/EPIC-03-cartes.md` · `piste-classes-couleurs.md` · les deux pistes neuves · les stories **3.8.1**, **3.9** et **3.10** en ⏳ À VALIDER. **Rien de tout ça n'est à relire avec la 3.8.**

## Les écarts par rapport à la story

1. **La première question à trancher était périmée, et je ne l'ai pas vu en écrivant la story.** Elle demandait *« de quelle couleur sont le Chasseur et le Mage ? »* — les couleurs avaient été attribuées **carte par carte** les 2026-10-01 et 02, et `Docs/classes.md` les portait déjà. Corrigé dans la story.

2. **Conséquence non prévue : `packages/rules/default.json` a changé, et il portait déjà autre chose.**

   - **`blue` ajouté** : le fichier ne listait que `white`, `black`, `green`, et sept des douze cartes se paient en bleu — le validateur les refusait. Indispensable.
   - **`red` ajouté puis retiré** *(le 2026-10-04, à la relecture)* : rien ne l'exigeait, et une couleur qu'aucune carte n'emploie ne fait rien. Il reviendra avec la première carte rouge.
   - **`maxRange: 4` retiré, et ce compte rendu ne le disait pas.** C'est le défaut que la relecture a eu raison de relever. **Ce n'est pas une décision de cette story** : c'est l'arbitrage de l'utilisateur du **2026-10-02**, dans ses mots — *« L'armure totale est plafonnée à 2, La portée maximale d'un rayon est de 4 cases (PRD) ⇒ c'est totalement faux. Il faut corriger ça IMMÉDIATEMENT PARTOUT. »* Les deux renversements de plafond *(portée §4.1, armure §6.2)* sont écrits dans `Docs/PRD.md` depuis ce jour-là et dorment non commités. Ce qui manquait, c'était de le **dire ici**.

3. **Les questions 2 et 3 sont codées sur les recommandations de la story, sans arbitrage explicite.** Un piège se déclenche sur une unité **poussée** dessus, et un minion à soi ne le déclenche pas et le laisse en place. Un seul endroit décide — `items.ts` — donc basculer coûte une ligne.

4. **Il manquait un effet, et la story ne le nommait pas.** Elle décrivait le côté plateau *(`itemAt`, `withItem`, `withoutItem`)* mais aucune carte ne pouvait **poser** un objet : aucun des dix effets ne le faisait. D'où **`lay`**, le onzième.

5. **Le mot de l'objet a changé en cours de route.** Il s'appelait `kills` ; la commande imprimait *« kills kills pike on c3 »*. Renommé **`killer`** : un nom, pas un verbe, parce que le mot se lit dans la notation **et** dans une phrase.

6. **« Les dix façons d'arriver sur une case » : il y en a bien dix, et j'en avais compté neuf.** Les dix passent toutes par `items.ts` — la relecture l'a vérifié — mais deux n'étaient jouées par aucun test : **l'Escorte qui s'écarte** pour son héros en échec, et **le pas du Cavalier**, qui saute ce qui est en chemin. Les deux sont testées depuis le 2026-10-04, et l'en-tête d'`items.ts` les énumère maintenant une par une. La dixième, l'installation, ne peut rien déclencher : aucune carte ne pose d'objet avant le tour 1.

7. **`npm run check-cards` prend maintenant plusieurs fichiers**, et les trois par défaut. La story le supposait sans le dire.

8. **Le piège n'est pas repris par un mécanisme général**, et c'est la consigne ajoutée à la story le 2026-10-03 : un déclencheur cousu main, un seul événement, qui ne verrouille rien pour la 3.10.

## Ce que j'ai vérifié moi-même, et comment

- **J'ai lancé la commande pour de vrai** et lu sa sortie :

  ```
  npm run show-board -- play lower 'consecrate:white,move:c2:c3' \
    'c3:killer@upper e1:king@lower/move-1/hero c2:pike@lower/cross:1/move-2 e8:queen@upper/move-1/hero'
  ```

  → `lower moves pike from c2 to c3` · `upper's object on c3 springs, and is gone` · `killer kills pike on c3`.

- **J'ai lancé `npm run check-cards`** et vérifié le code de sortie à la main sur les trois fichiers, puis sur un seul.

- **Un doute levé en cours de route plutôt que signalé** : un objet survit-il à `boardInForce`, qui refait le plateau unité par unité ? J'ai écrit le test *avant* de savoir — il passe, et il reste *(`in-force.test.ts`)*. S'il avait échoué, un piège aurait disparu dès qu'un modificateur existait.

- **Deux trous que j'ai comblés plutôt que de les laisser au relecteur** : un héros **poussé** sur un piège *(et pas seulement marchant dessus)*, et le fait qu'un objet **ne ferme aucune case** — huit pièges autour d'un héros ne changent ni son échec, ni ses cases de fuite, ni l'acculé.

## Ce sur quoi je demande au relecteur d'insister

1. **L'ordre des deux déclenchements d'un `swapPlaces`.** Je déclenche sur `[b, a]` et j'ai écrit « l'ordre est écrit ». Il l'est, mais **le choix est arbitraire** — rien dans la conception ne dit lequel vient d'abord, et `b` avant `a` se lit mal. À trancher ou à justifier.

2. **`blue` et `red` dans les réglages par défaut.** C'est la modification la moins attendue de la story, et elle touche le fichier des chiffres du jeu. `red` n'a aucune carte.

3. **Le prix de `second-wind` et des onze autres est celui du document, non vérifié en jouant.** La story le dit : l'équilibrage n'est pas le moment. Mais j'ai écrit les douze coûts à la main dans le JSON, et le seul garde-fou est le test qui les relit dans `Docs/classes.md`.

4. **Un objet sous une unité est permis par le plateau.** `withItem` n'examine pas la case — c'est la carte qui demande une case vide. La notation l'écrit et le relit *(un test le dit)*. Est-ce que ça doit rester permis ?

5. **Le refus `noFacingGiven` dans l'effet `face`** est atteint par un chemin que le validateur refuse : un **pouvoir** qui tourne un tireur. Le test le joue exprès, à la manière de `caught-first.test.ts`. Est-ce la bonne façon de couvrir un garde-fou ?

6. **`items.ts` est entré dans `RESOLVING` de `caught-first.test.ts`** alors qu'il ne contient aucune erreur. C'est volontaire — pour qu'il n'en contienne jamais une en silence —, mais c'est un fichier de plus dans une liste qui garde des **erreurs**, et il n'en a pas.

## Ce qui n'a pas été fait

- **Cacher le piège.** Il est visible des deux camps *(acté le 2026-09-26)* ; le cacher demande au moteur de savoir dire ce qu'un camp voit.
- **La Reine**, dont le pouvoir n'existe toujours pas.
- **Un symbole sur la grille** pour un objet. La **position** le montre dans chacun des seize affichages, parce que `renderPosition` l'écrit ; aucune grille ne lui donne de symbole, ce qui aurait changé le sens de `occupied`.
- **Les kits du Prêtre et du Druide**, et le **terrain du plateau** *(story 3.9)*.
- **Équilibrer les douze.**

---

## Les corrections de la relecture — le 2026-10-04

Un bloquant, huit majeurs, sept mineurs. **Tous traités.** Les mesures après : **1239 tests**, 100 %, deux `typecheck` à 0, `check-cards` à 0.

| Le défaut | Ce qui a été fait |
|---|---|
| 🔴 **La moitié « commande » n'existait pas** | `Docs/commandes.md` porte le paragraphe de l'objet de case — `b3:killer@lower`, ce qu'il fait, où le voir, la commande qui le déclenche. Et `scripts/board-views.test.ts` **lance la commande** : `occupied` écrit l'objet, `play` en déclenche un, et la position d'après ne porte plus ni l'objet ni la pièce |
| 🟠 `maxRange: 4` retiré, non déclaré | Déclaré à l'écart n° 2, avec sa provenance : l'arbitrage de l'utilisateur du 2026-10-02, pas une décision de cette story |
| 🟠 Quatre chiffres de cartes tenus par rien | L'archer de l'Œil du chasseur **déménage de c4 à c2** — de c4 un rayon de trois butait sur la huitième rangée, donc +1 et +2 se lisaient pareil. Et les deux durées sont jouées jusqu'au bout : Dissipation rend ses cases **à la fin du tour**, les Chaînes de givre **à la fin du tour d'en face**. Plus le compte d'activations de Second souffle |
| 🟠 Deux mutations survivantes sur `lay` | Deux tests : une carte dont le `where` vise une **unité**, et une carte avec **une clé de trop** |
| 🟠 Le titre qui annonçait quatre couleurs | Il en annonce **trois**, ce que le test mesure |
| 🟠 `packages/cards/package.json` n'exportait que `generic.json` | Les trois fichiers y sont |
| 🟠 Le commentaire de l'échange disait l'inverse du code | Réécrit : l'ordre est **la case que `b` nomme, puis celle de `a`**, et il est dit pourquoi le choix ne change rien |
| 🟠 Deux des dix façons d'arriver non jouées | **L'Escorte qui s'écarte** et **le pas du Cavalier** ont chacun leur test, et l'en-tête d'`items.ts` énumère les dix |
| 🟠 La liste des fichiers livrés en omettait huit | Elle est complète, et dit ce qui **dort à côté** sans appartenir à la story |

### Les six décisions de jeu, tranchées

| | |
|---|---|
| **`red` sans aucune carte** | **Retiré.** Il reviendra avec la première carte rouge |
| **Le plafond de portée du PRD §4.1 renversé** | **L'arbitrage de l'utilisateur du 2026-10-02**, pas une décision de cette story. Il reste |
| **Le plafond d'armure du PRD §6.2 renversé** | Idem, même message, même jour. Il reste |
| **Un piège déclenché par une poussée** | **Gardé** — c'est la combinaison que le kit du Chasseur promet |
| **Son propre minion ne le déclenche pas** | **Gardé** |
| **Un second piège remplaçait le premier en silence** | **Corrigé** : un cristal dépensé pour rien est une faute. Le Piège exige désormais une case qui **ne cache rien** — une cinquième condition, `hidesNothing`. Elle est à part d'`empty`, qui ne doit **pas** regarder les objets : une créature invoquée sur un piège ennemi doit bien le déclencher |

### Les mutations rejouées — neuf, neuf tuées

Par copie de fichier, jamais par `git checkout`.

| La mutation | Tests rouges |
|---|---|
| Œil du chasseur `+2 → +1` | **1** |
| Œil du chasseur `+2 → +5` | **1** |
| Dissipation `1 prise → 9` | **1** |
| Chaînes de givre `2 prises → 9` | **1** |
| `lay` : le garde-fou du `where` retiré | **1** |
| `lay` : le garde-fou des clés retiré | **1** |
| Le `hidesNothing` du Piège retiré | **1** |
| La condition `hidesNothing` dit toujours oui | **1** |
| La position n'écrit plus les objets | **1** *(le test de la commande)* |
| Un objet ne se déclenche jamais | **9** |
| L'objet survit à son déclenchement | **1** *(le test de la commande)* |

### Les sept mineurs

Traités avec les majeurs : le compte des façons d'arriver dans `items.ts`, le glossaire qui gagne `hidesNothing`, le titre du test des couleurs, le commentaire de l'échange, l'export du paquet, et les deux chiffres du compte rendu *(1239 tests, 2252 instructions)*.
