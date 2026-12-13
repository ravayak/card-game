# Compte rendu — STORY 5.1, la partie vue par un camp

## Statut : ✅ **DONE** — le 2026-12-13

*Passé en DONE par l'agent de relecture, passe 2. Les douze brisures annoncées ici ont été rejouées, les deux neuves comprises, et les sept chiffres des mesures sont exacts à l'unité.*

*Les **sept** défauts de la passe 1 sont traités — trois majeurs, quatre mineurs. Le détail est en bas, « Les défauts de la passe 1 ». **Je ne touche à aucun statut** : c'est la relecture qui clôt.*

---

## En une phrase

Deux fonctions du moteur, `matchSeenBy(partie, camp)` et
`eventsSeenBy(événements, camp, par)`, qui rendent **ce qu'un camp a le droit de
savoir** : la main et la pioche d'en face deviennent deux nombres, les objets
cachés de l'autre sortent du plateau, la liste de cartes de l'adversaire reste
secrète, et **la graine n'est pas dans la vue du tout**.

---

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/engine/src/match/seen.ts` | **neuf** — les deux fonctions, les types `MatchSeen` et `SideSeen` |
| `packages/engine/src/match/seen.test.ts` | **neuf** — 28 assertions, une par règle de la story |
| `packages/engine/src/match/match.ts` | `Match.shown` — les cartes qui ont été jouées, et donc montrées |
| `packages/engine/src/match/turn.ts` | `shown: []` à la création de la partie |
| `packages/engine/src/match/spell.ts` | la carte jouée entre dans `shown`, une seule fois |
| `packages/engine/src/match/index.ts` | les deux fonctions et les deux types exportés |
| `scripts/documented-paths.test.ts` | le compte des fichiers source, 242 → **244** |
| `Docs/moteur/reference.md` | une section **1 bis**, « Ce qu'un camp a le droit de savoir » |
| `.claude/rules/language.md` | trois entrées de glossaire |
| `artifacts/stories/STORY-5.1-….md` | la story, et les six décisions de l'utilisateur |

---

## Les mesures annoncées — prises **après** la dernière modification

| Commande | Résultat |
|---|---|
| `npm run verify` | **92 fichiers, 2989 tests, 0 rouge** ; `typecheck`, `typecheck:engine`, `lint` à zéro |
| `npm run coverage` | **100 %** — 4798 instructions · 3376 branches · 886 fonctions · 4052 lignes |
| `npm run check-cards` | *no problem in 39 cards* |
| le fichier de test | **28 tests**, comptés avec le rapport JSON de vitest, jamais avec `grep` |

---

## Ce qui tient chaque règle — **mesuré en cassant la ligne**

Chaque ligne a été cassée une par une, la suite entière relancée, et les tests
qui échouent relevés **par leur nom**. Aucune règle n'est à zéro.

| La règle | Ce que j'ai cassé | Tests rouges |
|---|---|---|
| la main d'en face est un nombre | `facing = common(…)` → `mine(…)` | **4** |
| aucune pioche ne descend, la sienne comprise | une clé `deck` ajoutée à `common` | **3** |
| la graine n'est pas dans la vue | `draws` remis dans le type **et** dans l'objet | **1** *(et `tsc` reste muet — voir plus bas)* |
| un objet que l'autre camp cache sort du plateau | `item.side !== side` → `=== side` | **2** |
| le plateau de la vue est **plié** | `boardInForce(match)` → `match.board` | **1** |
| seules les cartes qu'un camp peut connaître | le filtre final retiré | **4** |
| ce que ces cartes **amènent** descend aussi | `withWhatTheyBring` non appelée | **2** |
| une carte jouée est retenue dans `shown` | l'ajout retiré de `playCard` | **1** |
| un refus ne part qu'à celui qui a joué | `by === side` → `true` | **1** |
| la carte piochée n'est pas dite à l'autre | `event.side === side` → `true` | **3** |
| **une carte jouée deux fois n'entre qu'une fois dans `shown`** *(passe 1, constat 1)* | l'ajout rendu inconditionnel dans `playCard` | **1** |
| **le filet du test regarde le plateau** *(passe 1, constat 2)* | `renderPosition(view.board)` retiré d'`everything()` | **1** |

⚠️ **Et une correction que cette mesure a imposée.** Le test du plateau plié
**ne tenait rien** à sa première écriture : il comparait la vue à
`boardInForce(match)` sur une position sans aucun modificateur, où le plateau
plié **est** le plateau imprimé. Zéro test rouge. Il a été récrit avec un
modificateur qui allonge la portée du garde — `cross:1` imprimé, `cross:2` plié
—, et il attrape la brisure.

---

## Les écarts par rapport à la story

| L'écart | La raison |
|---|---|
| **Le §3.1 de la story annonçait de rétrécir six lecteurs** du moteur par un `Pick<>`. Je ne l'ai pas fait | la vue porte **le plateau déjà plié**, donc le seul lecteur dont l'écran a besoin — `boardInForce` — est appelé là où la vue est fabriquée. Les cinq autres n'ont plus rien à accepter. La story a été récrite en conséquence, avec les trois options et celle qui a été prise |
| **Un cinquième événement est filtré**, `refused`, que la story n'avait pas vu | il porte **l'action refusée**, et une action de carte porte une carte de la main. D'où le troisième paramètre, `par` : un refus est la réponse à celui qui a envoyé l'action |
| **`eventSeenBy` est devenue `eventsSeenBy`**, sur une liste | c'est une liste que `play` rend, et le filtre **retire** des événements : un par un, l'appelant devrait écarter les `undefined` lui-même |
| **`seenBy` est un champ de plus**, que la story n'annonçait pas *(déclaré le 2026-12-13, passe 1, constat 6)* | sans lui, deux vues de la même partie ne se distinguent pas. Il était dans le code, dans `reference.md`, dans le glossaire et tenu par un test, mais il n'était écrit ni dans la table champ par champ de la story ni ici. Les deux sont corrigées |
| **Un `brings` écrit comme une FORME rend des cartes de la pioche d'en face** *(constat 7, écarté — et déclaré)* | une forme est résolue une fois, quand la pioche est donnée, et le résultat entre dans `match.cards` **sans marque** : rien ne dit plus pour quelle carte. Donc toutes les cartes de la partie qui répondent à la forme descendent. **Borné aujourd'hui** : la seule carte du dépôt qui porte un `brings` le fait par nom *(`packages/cards/awaken/3.json`)*, et un test le vérifie. Le jour où une carte écrira une forme, il faudra marquer les cartes tirées pour elle — la ligne du code le dit déjà, et la relecture est d'accord pour l'écarter |
| **La table des matières de `Docs/moteur/reference.md` était fausse** — « vingt-huit refus », « quarante événements » là où les titres disent trente et quarante-huit — et je l'ai corrigée en passant | une table des matières fausse envoie sur une ancre morte. Hors sujet de la story, mais dans le fichier que j'avais ouvert |

---

## Ce que j'ai vérifié moi-même, et comment

- **La carte qui ne laisse rien derrière elle.** J'ai joué un Éclair pour de
  vrai — `play(partie, { type: 'playCard', card: 'bolt', … })` — vérifié que la
  pièce visée a quitté le plateau, que `shown` vaut `['bolt']`, et que la vue du
  camp **d'en face** porte encore la carte `bolt`. C'est la seule raison d'être
  de `Match.shown`, et c'est le test qui la joue, pas une construction à la main.
- **Les deux camps, dans les deux sens.** `matchSeenBy(partie, UPPER)` est
  testée autant que celle du bas : la branche qui compose `sides` en dépend, et
  une seule des deux aurait laissé l'autre non mesurée.
- **La recherche du secret dans la vue entière.** Les identifiants de cartes et
  la graine ne sont pas cherchés là où on les attend : la vue est mise à plat en
  une seule chaîne, et le secret est cherché dedans. Un secret qui fuit ne fuit
  pas là où l'on regarde. ⚠️ **Et cette phrase promettait plus que le filet ne
  tenait**, jusqu'à la passe 1 *(constat 2)* : `JSON.stringify` écrit les
  `ReadonlyMap` d'un `Board` comme `{}`, donc le plateau n'était pas dans la
  chaîne du tout. Il y est maintenant, par `renderPosition`, et une assertion
  positive le vérifie — sans elle, une recherche qui ne trouve rien ne prouverait
  rien.
- **Le plateau rendu, et pas comparé objet à objet** : `renderPosition` des deux
  côtés, donc un plateau qui diffère par **ce qu'il porte** est vu.

---

## Ce sur quoi je demande à la relecture d'insister

1. **`Match.shown` est un champ de plus sur la partie.** Je l'ai justifié dans
   son propre commentaire — ce qui a été vu est de l'histoire, et une position
   n'en dit rien — mais c'est exactement le genre de champ que le dépôt refuse
   d'habitude *(« rien de ce qui peut se déduire n'est rangé »)*. **Est-ce qu'il
   se déduit ?** Je n'ai pas trouvé comment : une carte jouée qui ne pose rien ne
   laisse aucune trace, ni sur le plateau, ni dans les modificateurs.
   ✅ **La passe 1 l'a mesuré et tranché** : en retirant l'ajout, **un seul** test
   rougit sur 2989, celui de l'Éclair — le champ est justifié.
2. **La graine n'est tenue que par un test, et `tsc` reste muet.** En remettant
   `draws` dans le type **et** dans l'objet, le typecheck du moteur passe.
   ⚠️ **La raison que j'en donnais était fausse** — *« parce qu'il manque encore
   `shown` »* —, et la passe 1 l'a relevée *(constat 3)*. Mesuré le 2026-12-13 :
   ce qui refuse encore `play(vue)` est **`sides`**, dont un `SideSeen` n'est pas
   un `SideState`. Et les deux barrières sont **indépendantes** : une sonde de
   types a vérifié qu'une vue dont on corrige `sides` est **toujours** refusée,
   faute de `draws` et de `shown`. Donc la garantie ne tombe pas en remettant
   les deux — il faudrait aussi rendre sa pioche à `SideSeen`. **Les quatre
   textes qui donnaient la mauvaise raison sont corrigés.**
3. **Le `brings` écrit comme une forme.** Aucune carte du dépôt n'en porte : la
   seule, l'Éveil, nomme ses cartes. J'ai choisi de rendre **toutes** les cartes
   de la partie qui répondent à la forme, faute de savoir lesquelles ont été
   tirées pour elle *(une forme est résolue une fois, à la distribution, et le
   résultat entre dans `match.cards` sans marque)*. C'est une petite fuite, et
   elle est écrite dans le code. **Y a-t-il mieux sans champ de plus ?**
4. **Les cristaux de l'adversaire descendent en entier**, couleur par couleur. Je
   ne l'ai pas posé en question à l'utilisateur : le PRD §8.3 dit que la
   consécration se choisit *« aveugle, avant de piocher »*, ce qui parle du
   moment et non du secret, et rien nulle part ne dit qu'un camp ignore les
   cristaux de l'autre. **Si c'est faux, c'est une fuite de plus.**
5. **`byName`, le garde de type sur `brings`.** `Array.isArray` ne rétrécit pas
   un tableau `readonly`, donc la question est posée une fois, dans une fonction
   d'une ligne. C'est un transtypage déguisé, et je l'ai écrit comme tel.

---

## Ce qui n'a pas été fait

- **La salle Colyseus n'existe pas**, donc rien ne consomme encore ces deux
  fonctions : c'est la story 5.22. Elles sont exportées et mesurées, pas
  branchées. La story le disait dès le départ.
- **Le spectateur** — décision D : rien ici, il a sa story.
- **Les titres de `describe` et `it`** du dépôt restent en partie français : le
  manque déclaré de la story 4.11, pas touché ici.

---

## Les défauts de la passe 1 — ce que chacun a coûté

*Relecture du 2026-12-13, `artifacts/stories/REVIEW-STORY-5.1.md` : 0 bloquant,
3 majeurs, 4 mineurs. **Les sept sont traités**, aucun écarté sans sa raison.*

| # | Le défaut | Ce que j'ai fait |
|---|---|---|
| **1** 🟠 | **« Une carte montrée une seule fois » n'était tenue par rien** — l'ajout rendu inconditionnel dans `playCard` laissait **0 rouge sur 2989**, et le test qui portait le nom de la règle fabriquait `shown` à la main, là où `cardsSeenBy` filtre `match.cards` et ne peut pas produire de doublon | **le test joue la carte deux fois pour de vrai** : deux Éclairs en main, deux cibles ennemies, `consecrate` puis deux `playCard`, et `shown` vaut `['bolt']`. Les deux pièces quittent le plateau, donc les deux coups ont bien eu lieu. **Brisure remesurée : 1 rouge** |
| **2** 🟠 | **Le filet de recherche était aveugle au plateau** : `JSON.stringify` écrit les `ReadonlyMap` d'un `Board` comme `{}`, donc `flat.includes('king')` valait `false` et les trois recherches ne couvraient que `sides` et `cards` | **le plateau est imprimé à côté**, par `renderPosition`, qui dit chaque pièce, chaque terrain et chaque objet. Et le filet est **tenu** : une assertion positive vérifie que `king` est bien dans la chaîne — sans quoi une recherche qui ne trouve rien ne prouverait rien. **Brisure : 1 rouge.** La remarque de la relecture pour la 5.22 est écrite dans le commentaire : sérialiser une vue en JSON perd le plateau entier |
| **3** 🟠 | **La garantie du compilateur n'était pas celle qui était écrite**, dans quatre textes à la fois, et *« the test turns red »* était faux — vitest ne vérifie pas les types | **mesuré, puis récrit aux quatre endroits** *(`seen.ts`, `seen.test.ts`, `Docs/moteur/reference.md`, le glossaire)* : **deux barrières indépendantes**, chacune suffisante — `sides` ne porte plus de pioche, et `draws` et `shown` manquent —, donc retirer **un** mot de l'`Omit` ne fait rien compiler. Vérifié par une sonde de types jetable, dans les deux sens. Et ce qui s'en aperçoit est **`npm run typecheck`**, jamais `npm test` |
| **4** 🟡 | **« Quatre » événements là où il y en a cinq**, dans le titre de `reference.md` et dans une seule phrase du glossaire | **cinq**, aux deux endroits. *(La story garde « quatre » dans sa phrase d'introduction : sa table en liste quatre, et le cinquième est ajouté juste après, trouvé en relisant le code.)* |
| **5** 🟡 | **La story se contredisait** : `sides[son camp]` → « tout, sans retrait », contre sa propre décision A et contre le code | la ligne dit maintenant ce que le code fait — **sa main en entier, mais pas sa pioche** — et pourquoi elle a changé |
| **6** 🟡 | **`seenBy` était un écart non déclaré** | écrit dans la table champ par champ de la story **et** dans les écarts de ce compte rendu, avec sa raison |
| **7** 🟡 | **Un `brings` écrit comme une forme rend des cartes de la pioche d'en face** | **écarté, et la relecture est d'accord** : rien à faire tant qu'aucune carte n'écrit une forme, ce qu'un test vérifie. Déclaré dans les écarts ci-dessus, et déjà écrit dans le code |

⚠️ **Et une remarque de forme que j'accepte** : j'écris « assertions » là où je
compte des `it`. Il y a **28 tests** dans `seen.test.ts`, et davantage
d'assertions. Le mot est corrigé dans les mesures.
