# STORY 2.8 — La configuration injectée

*Epic : [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md) — sa dernière story.*
*Dépend de : toutes les précédentes — elle passe derrière chacune pour vérifier qu'aucun chiffre n'y est resté.*
*Écrite le 2026-09-21, complétée le 22 après discussion.*

## Statut : ✅ **DONE** — le 2026-09-22, sa relecture étant close

## Ce qu'elle fait, en une phrase

Tenir la promesse de l'ADR-04 : **aucun chiffre qui règle le jeu n'est écrit dans le moteur** — chacun vient des `Rules` qu'on lui donne ; **les chiffres du PRD vivent dans un seul fichier de données**, que la commande lit aujourd'hui et l'écran demain ; et **les réglages peuvent changer en cours de partie**, parce que le panneau de réglages de l'Epic 4 en aura besoin — *« changer « héros à 1 case » en « 2 cases » en cours de partie, sans recompiler »* (ADR-04).

## Un exemple, pour fixer les idées

Le fichier `packages/rules/default.json`, les chiffres du PRD et rien d'autre :

```json
{
  "colors": ["white", "black", "green"],
  "crystalCap": 10,
  "activationsPerTurn": 2,
  "drawPerTurn": 1,
  "heroSpeed": 1,
  "maxRange": 4,
  "homeZoneDepth": 2,
  "genericCrystals": 18,
  "handSize": 4,
  "drawAfterTurnsWithoutAttack": 50
}
```

`npm run show-board play …` et `npm run show-board setup …` jouent avec ce fichier. Demain l'écran de jeu le lira de la même façon, et son panneau de réglages en changera les valeurs.

Au tour 7 d'une partie, on trouve le héros trop lent dans les marais. L'écran appelle **`withRules(match, { ...match.rules, heroSpeed: 2 })`** : la partie continue où elle en était, les deux héros ont désormais deux points — `renderMatch` écrit `move-2` sur chacun — et un marais leur coûte une activation au lieu de deux ; les cristaux, les mains, les activations en cours n'ont pas bougé. *(Corrigé en codant : cette phrase disait « marchent de deux cases ». Non — le héros marche toujours d'une case, c'est la 2.3 ; sa vitesse dit ce qu'une case chère lui coûte. L'ADR-04 parle de « héros à 2 cases » avec les mots d'avant la 2.3.)* Le réglage `activationsPerTurn` passé à 3 au même moment ne donnera sa troisième activation qu'au tour suivant : celui en cours a déjà reçu les siennes.

Et ce qui règle **l'installation** — `genericCrystals`, `handSize`, `unitCap`, `maxRange`, `homeZoneDepth` — ne change rien en cours de partie : l'installation est passée.

## L'inventaire — chaque chiffre du moteur, et où il vit

C'est le cœur de la story : passer derrière les sept précédentes.

| Le chiffre | Où il est aujourd'hui | Ce qu'on en fait |
|---|---|---|
| les couleurs · le plafond de cristaux **10** · les activations par tour **2** · le stock gris **18** · la main de départ **4** · la vitesse du héros **1** · le plafond d'unités · la nulle à **50** | `Rules` | rien : déjà injectés |
| **1 carte piochée par tour** *(PRD §7.3)* | `turn.ts`, écrit dans le code | → **`rules.drawPerTurn`**. Le PRD §12 le range parmi les chiffres à caler — *« cartes piochées par tour »* |
| **la portée maximale des rayons, 4** *(PRD §4.1, ACTÉ ; §12 : « c'est le réglage qui décide si un héros mal gardé est puni tôt ou tard »)* | **nulle part** — le moteur ne l'applique pas : une carte `ray:6` passerait | → **`rules.maxRange`**, vérifié à l'installation : une carte dont la portée imprimée dépasse est refusée, comme une carte de couleur |
| 1 cristal gagné par tour | `turn.ts` | **reste** *(tranché le 2026-09-22)* : un cristal par tour par défaut — une couleur à choisir, une phase pour ça. **L'accélération viendra des cartes**, à l'Epic 3 : un effet qui donne un cristal de plus, y compris **au-delà de `crystalCap`** — comme Hearthstone le fait. Le moteur y est prêt : le plafond n'arrête que le gain du début de tour, rien n'empêche un camp d'en posséder plus |
| une activation par attaque · un coup d'armure par attaque · le héros frappe la case voisine | `activation.ts` | **restent** : ce sont des règles, pas des chiffres — *« une activation, une cible, une mort »* |
| **le camp sur 2 rangées** | `board.ts`, une constante | → **`rules.homeZoneDepth`** *(ajouté le 22)* : un camp de trois rangées change l'ouverture, et ça coûte une matinée |
| le plateau 8 × 8 · une case ordinaire coûte 1 | `board/` | **restent** *(tranché le 2026-09-22)* : les jeux de cases sont des nombres de 64 bits, un bit par case — un autre plateau, c'est réécrire l'Epic 1, pas un réglage. Et 1 est l'unité de mesure des coûts |
| le coût d'un marais, le bonus d'une colline, ce qui bloque | la position, en données | déjà injectés |
| le prix, la portée, la vitesse, l'armure d'une carte | la carte, en données | déjà injectés |
| le deck de 30 | nulle part | pas un réglage de partie : l'installation reçoit un deck tel quel. C'est une contrainte du constructeur de decks, Epic 3 ou 5 |

Après cette story, un `grep` des nombres dans `packages/engine/src` hors tests ne trouve plus que la géométrie, les indices, et les `+ 1` du comptage. *(Un test qui chercherait les nombres dans le code ne verrait pas ce qu'il faut voir : « piocher une carte » s'écrit `[top, ...rest]`, sans aucun `1`. L'inventaire se fait en lisant, et le relecteur le refait.)*

## Ce qu'on construit

**Trois réglages de plus dans `Rules`**, tous obligatoires et vérifiés par `assertRules` :

- **`drawPerTurn`** — combien de cartes on pioche au début de son tour ; zéro ou plus. `finishTurnStart` pioche autant : un événement `drew` **par carte**, et `deckEmpty` **une fois** si le deck s'épuise avant.
- **`maxRange`** — la portée la plus longue qu'une carte a le droit d'imprimer ; un ou plus. À l'installation, `setup` refuse une carte dont `unit.coverage.range` dépasse : *« lower buys archer, whose range 6 exceeds the 4 the rules allow »*. La colline garde son +1 par-dessus : le plafond porte sur ce qui est imprimé, le terrain reste le terrain.
- **`homeZoneDepth`** — sur combien de rangées s'étend le camp où l'on déploie ; de un à quatre — à cinq, les deux camps se chevaucheraient. `homeZone(side, depth)` remplace la constante ; `setup` s'en sert pour refuser une pose hors du camp, la commande `show-board homeZone` aussi.

**Changer les réglages en cours de partie : `withRules(match, rules)`.** Elle rend une nouvelle partie, avec les nouveaux réglages :

- elle passe par `assertRules` — des réglages injouables sont une erreur, pas un refus ;
- elle **refuse une liste de couleurs qui en perd une** qu'un cristal porte encore, disponible ou dépensé, dans l'un ou l'autre camp — sinon la partie ment sur ce qu'elle possède ;
- elle **réécrit la vitesse des deux héros** à `rules.heroSpeed` — c'est la seule valeur des règles que l'installation recopie sur une pièce ; sans ça, le réglage changerait sans que rien ne bouge ;
- tout le reste attend son moment : `activationsPerTurn` au prochain début de tour, `drawPerTurn` à la prochaine pioche, `crystalCap` au prochain gain — un camp qui en a plus que le nouveau plafond garde les siens et n'en gagne plus —, `drawAfterTurnsWithoutAttack` à la prochaine fin de tour plein.

Ce n'est **pas une action** : ce n'est pas un coup de la partie, c'est le bouton du panneau. `play` reste la seule porte pour jouer ; `withRules` est une porte pour régler, comme `newMatch` et `setup` sont des portes pour créer. L'écran garde trace de ce qu'il a changé, s'il le veut.

**Le fichier des réglages : `packages/rules/default.json`.** Un dossier de données, comme `packages/cards` le sera pour les cartes — un `package.json` (`@card/rules`, privé, sans dépendance) et le fichier. Le moteur ne le lit pas, il ne lit rien : c'est **la commande** qui l'importe, à la place de son `DEMO_RULES`, et l'écran fera pareil. TypeScript vérifie le fichier à la compilation (`resolveJsonModule` est déjà là) : une clé qui manque ou une valeur qui n'est pas un nombre, et `npm run typecheck` échoue.

**Ce que ça change dans ce qui existe :** les neuf objets `Rules` écrits en clair dans les tests et la commande reçoivent `drawPerTurn`, `maxRange` et `homeZoneDepth` ; `homeZone` prend la profondeur en argument ; `Docs/commandes.md` dit que la commande joue avec `packages/rules/default.json` ; `.claude/rules/project-structure-module-organization.md` connaît le dossier ; le PRD §8.1 note que **l'accélération des cristaux viendra des cartes et pourra dépasser le plafond** (à concevoir à l'Epic 3).

**Fermer l'Epic 2.** C'est sa dernière story : l'epic reçoit son statut ✅ DONE — **quand cette story l'est**, c'est-à-dire relue —, ses mesures, et **ce qu'il en est de son critère de fin** — *« la partie type du §11 se rejoue en test, du déploiement au mat »*. Le tour 12 est rejoué (2.6) ; le déploiement l'est (2.4) ; **les tours 1 à 11 ne peuvent pas l'être** : le tour 6 demande le Clignotement, une carte, et les cartes sont l'Epic 3. L'epic le dit, et l'Epic 3 hérite du critère. Les deux autres critères — la sanction, le mat lu à la fin du tour adverse, le §5.2 mat pour tous sauf le Voleur — sont tenus par des tests depuis les 2.5 et 2.6.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **`maxRange` se vérifie à l'installation, sur la portée imprimée** | Le PRD dit *« les rayons ont une portée maximale »* et en donne la raison : un tireur au fond de son camp ne doit pas tenir une colonne. Refuser la carte suffit. L'autre lecture — rogner la portée effective sur le plateau — obligerait à passer les règles à `controlOf`, `isInCheck`, `escapesOf`, tout l'Epic 1, et rendrait la colline inutile à un archer déjà au plafond. Si un jour le panneau baisse `maxRange` en cours de partie, les archers déjà posés gardent leur portée : comme `genericCrystals`, c'est un réglage d'installation |
| **`drawPerTurn` peut valoir zéro** | Un mode sans pioche est un réglage légitime pour observer le plateau seul ; rien ne casse |
| **Un cristal par tour n'est pas un réglage — l'accélération est une affaire de cartes** | Tranché le 2026-09-22. La consécration est *une* phase pour *un* cristal. Ce qui accélère, c'est un effet de carte, qui pourra passer au-dessus de `crystalCap` : le plafond borne le gain naturel, pas ce qu'on possède |
| **`withRules` n'est pas une action** | Une action a un camp qui la joue et passe par `play`. Régler la partie n'est le coup de personne — c'est l'ADR-04, pas le PRD §8 |
| **`withRules` réécrit la vitesse des héros** | C'est la seule règle recopiée sur le plateau à l'installation. Sans réécriture, l'exemple de l'ADR-04 ne marcherait pas |
| **Les couleurs ne peuvent que s'ajouter en cours de partie** | Retirer une couleur portée par un cristal laisserait une partie que `consecrate` refuserait de rejouer. Ajouter ne casse rien |
| **Le fichier vit dans `packages/rules/`, pas dans la commande ni dans le moteur** | Le moteur n'importe rien (ADR-02). La commande n'est qu'un lecteur parmi deux. Un dossier de données à côté des cartes, c'est la place que l'ADR-04 lui donne : *« un fichier de config injecté au moteur »* |
| **Le plateau 8 × 8 reste dans le code, le camp devient un réglage** | Tranché le 2026-09-22. Le plateau est le socle de l'Epic 1 — 64 bits, un par case ; le camp n'est qu'une constante lue à l'installation |

## Le piège de cette story

**Piocher trois cartes d'un deck qui n'en a que deux.** Deux `drew`, puis un seul `deckEmpty` — pas trois, pas zéro. Et un `drawPerTurn` à 0 : ni `drew` ni `deckEmpty`, la main ne bouge pas.

**La couleur retirée pendant la consécration.** Le cristal qui attend sa couleur n'en a pas encore : rien à vérifier sur lui. Mais si le joueur voulait la couleur retirée, `consecrate` répondra `unknownColor` — c'est le comportement voulu, et **deux tests le disent** : l'un règle la partie pendant la phase `consecrating` même, l'autre au tour suivant. *(Le premier a été écrit à la relecture : la story l'annonçait, le test d'origine ne le faisait qu'à côté.)*

**Réécrire la vitesse des héros sans toucher au reste de la pièce.** Le héros garde sa classe, son armure s'il en a, son orientation. Un test compare la pièce entière avant et après, à la vitesse près.

**Neuf objets `Rules` à compléter.** Trois clés obligatoires de plus, et `tsc` trouve chaque oubli — c'est précisément pourquoi elles sont obligatoires plutôt que facultatives.

**`homeZone` change de signature.** Ce qui s'en sert : `setup` et la commande ; ses tests de l'Epic 1 lui passent 2 en clair.

**Le fichier JSON et la commande.** `scripts/` compile avec `types: ["node"]` ; l'import d'un `.json` passe par `resolveJsonModule`, déjà activé. Le test qui lance la commande en sous-processus (`board-views.test.ts`) prouve que `tsx` le lit aussi.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **la pioche réglée** | `drawPerTurn: 2` : deux `drew` avec les deux cartes du dessus, dans l'ordre ; `drawPerTurn: 3` sur un deck de deux : deux `drew` puis un `deckEmpty` ; `drawPerTurn: 0` : aucun événement de pioche, la main intacte |
| **la portée plafonnée** | `maxRange: 4` : `setup` accepte `ray:4`, refuse `ray:5` avec le message qui nomme la carte, la portée et le plafond ; une carte sans portée (le Pavois) passe |
| **le camp réglé** | `homeZone(LOWER, 3)` = les rangées 1 à 3, `homeZone(UPPER, 3)` = 6 à 8 ; `setup` avec `homeZoneDepth: 3` accepte une pose en rangée 3 et la refuse en rangée 4 |
| **`assertRules`** | `drawPerTurn` négatif ou non entier refusé ; `maxRange` à 0 refusé ; `homeZoneDepth` à 0 et à 5 refusés ; les messages en clair |
| **`withRules` — la vitesse** | `heroSpeed` 1 → 2 : les deux héros portent `move-2`, le marais voisin coûte une activation au lieu de deux ; la pièce est inchangée pour tout le reste |
| **`withRules` — ce qui attend** | `activationsPerTurn` 2 → 3 pendant un tour : le camp au trait garde ce qu'il avait ; le camp suivant en reçoit 3. `crystalCap` 10 → 3 pour un camp qui en a 5 : il garde 5, ne gagne pas au tour suivant |
| **`withRules` — les couleurs** | ajouter `red` passe ; retirer `white` quand un camp a un cristal blanc, disponible ou dépensé, s'arrête sur une erreur qui nomme la couleur et le camp ; retirer une couleur que personne ne porte passe |
| **`withRules` — la partie d'avant ne bouge pas** | comme pour toute fonction du moteur |
| **le fichier** | `packages/rules/default.json` est **exactement** les chiffres du PRD, écrits en clair dans le test — pas importés d'une constante ; `assertRules` l'accepte |
| **la commande** | `play` et `setup` produisent la même sortie qu'avant avec le fichier à la place de `DEMO_RULES` — les tests existants ne changent pas d'un octet |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Écrire `1` à la place de `rules.drawPerTurn` fait tomber la suite.**
- **Ignorer `maxRange` à l'installation fait tomber la suite.**
- **Écrire `2` à la place de `rules.homeZoneDepth` fait tomber la suite.**
- **`withRules` qui oublie la vitesse des héros fait tomber la suite.**
- **`withRules` qui laisse retirer une couleur portée fait tomber la suite.**
- `DEMO_RULES` n'existe plus dans `scripts/board-views.ts` ; aucun chiffre du PRD n'y est écrit.
- `Docs/commandes.md` nomme le fichier ; le glossaire connaît `drawPerTurn`, `maxRange`, `homeZoneDepth`, `withRules`, `packages/rules/default.json`.
- **L'Epic 2 est ✅ DONE**, avec ses mesures et ce qu'il en est du §11.

## Ce qui n'est pas dedans

- **Le panneau de réglages** — l'écran, Epic 4. Ici on lui donne sa porte.
- **La lecture des cartes en JSON et leur vérification** — Epic 3. `maxRange` y sera vérifié une seconde fois, au moment où une carte est lue, pour dire la faute sur la carte plutôt qu'à l'installation.
- **Un journal des changements de réglages** — l'écran, s'il en veut un.
- **L'accélération des cristaux** — un effet de carte, Epic 3 ; le moteur la laisse passer au-dessus du plafond dès aujourd'hui.
- **Un autre plateau** — une story de l'ampleur de l'Epic 1, si un jour on la veut.

## Ce qui est tranché

**Le 2026-09-22, par l'utilisateur :** le plateau reste 8 × 8 ; un cristal par tour par défaut, l'accélération viendra des cartes et pourra dépasser le plafond ; le fichier vit dans `packages/rules/`. Le camp sur deux rangées devient un réglage, `homeZoneDepth`, parce qu'aucune raison ne le tenait fixe.

**`maxRange` se vérifie à l'installation** — proposé le 21, expliqué le 22 : le moteur regarde la portée écrite sur la carte au moment de l'acheter, et refuse ce qui dépasse. Il ne coupe pas les rayons sur le plateau.
