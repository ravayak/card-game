# Review — STORY 4.1.1 : La table de jeu sur une page

*Relu le 2026-10-25. **Seconde passe le 2026-10-25.***

## Statut : ✅ **DONE** — les onze défauts traités, vérifiés le 2026-10-25

Les onze constats de la première passe sont **tenus, vérifiés contre le code**, et chaque règle neuve est éprouvée en cassant sa ligne. Avant : 1971 tests, trois chemins morts dans `Docs/`, une dépendance non déclarée, deux tests de la story absents, un contournement de connexion trop large, et la ligne la plus fragile du paquet tenue par rien. Après : **1982 tests · 54 fichiers · 0 échec · 100 % (3463 · 2383 · 540 · 2965)**, et huit mutations que j'ai refaites moi-même donnent chacune le rouge nommé annoncé.

> Ce qui suit est le rapport de la **première** passe, puis celui de la **seconde**, puis celui de la **troisième**, chacun laissé tel quel.


## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le déménagement est réussi et la page marche vraiment : j'ai lancé un **build de production**, joué la partie entière jusqu'au mat par la route `/api/table`, et rejoué la même partie depuis le terminal — ce que le développeur dit lui-même n'avoir pas fait. Restent trois chemins périmés dans `Docs/` qui font tomber un critère de fin, une dépendance que `apps/web` emploie sans la déclarer, un test dont le titre dit le contraire de ce qu'il vérifie, deux tests annoncés par la story qui n'existent pas, et un contournement de connexion plus large que ce que son commentaire affirme.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1971 tests · 54 fichiers · 0 échec** — identique à l'annonce |
| `npm run coverage` | **100 %** — 3459 instructions · 2380 branches · 538 fonctions · 2962 lignes — identique à l'annonce |
| `npm run typecheck` | 0 erreur (y compris `typecheck:web`) |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | propre |
| `npm run check-cards` | aucun problème, 7 cartes |
| `npm run build` | compile ; `/table` et `/api/table` en **ƒ** (dynamiques) |
| `npm run show-board -- numbers` | identique à avant |
| `npm run match` · `npm run replay` (depuis la racine, `CARD_SIMULATION` vers un dossier temporaire) | identiques à avant |

**Les comptes de tests par fichier annoncés dans le compte rendu sont exacts**, pris avec `vitest --reporter=json` : `home.test.ts` 7 · `on-disk.test.ts` 13 · `match-command.test.ts` 14 · `show-board-command.test.ts` 4 · `measured.test.ts` 4 · `table.test.ts` 14 · `table-path.test.ts` 2 · `table-of-play.test.tsx` 13.

### Les mutations, rejouées une par une

| La ligne cassée | Annoncé | **Mesuré** | Verdict |
|---|---|---|---|
| `simulationHome()` n'est plus ancré sur le paquet (`?? '.'`) | 7 | **7** | ✅ exact, et les mêmes fichiers que ceux annoncés |
| le dossier détourné ne passe plus devant le paquet | 2 | **5** | la règle tient (mieux qu'annoncé) — le chiffre du compte rendu est faux |
| `named()` rend le chemin brut | 10 | **10** | ✅ exact, même ventilation |
| **`process.env.CARD_SIMULATION_PACKAGE` → `process.env[PACKAGE_VARIABLE]`** | *« aucun test ne le voit »* | **0 test rouge, et `tsc` compile** | ✅ le développeur dit vrai — voir le constat 3 |

### Ce que j'ai vérifié et que le compte rendu laisse en doute (son point 5)

`npm run build` puis `npm run start` sur le port 3137, avec `CARD_SIMULATION` vers un dossier temporaire **vide** :

- `GET /table` → **200**, la page rend, les positions commitées (`checkmate-in-the-corner`, `sample-game`) arrivent bien **du paquet** alors que le dossier détourné est vide ;
- la partie entière par `POST /api/table` : `start-from checkmate-in-the-corner`, puis les cinq lignes → `lower is checkmated — in check, nowhere to go` · `over — upper wins by checkmate` ;
- `replay --from <partie>` envoyé **depuis la page** → `replaying … — 5 moves` ;
- la même partie relue par le terminal : `npm run match -- <partie> show board` l'affiche, `npm run replay -- full <partie>` écrit `full-replay.log — 5 moves, 163 lines`.

**Donc `CARD_SIMULATION_PACKAGE` fait son travail dans un vrai paquet compilé.** Le serveur a été arrêté, le port 3137 est libre, et `packages/simulation/matches/` ne contient que la partie de l'utilisateur.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `match`, `replay`, `show-board` font exactement ce qu'ils faisaient, depuis la racine | ✅ | les trois lancées, sorties identiques |
| Il n'existe plus qu'un seul dossier de simulation, prouvé par un `find` | ✅ | `find . -maxdepth 2 -name matches -o -name simulation` → `./packages/simulation` et rien d'autre |
| On joue une partie entière dans le navigateur, du premier `consecrate` au mat, et `npm run replay` la revoit | ✅ | rejoué par moi en production, cinq lignes jusqu'à `over — upper wins by checkmate`, puis relue au terminal |
| `npm test`, `coverage`, les trois `typecheck`, `lint`, `build` passent ; couverture à 100 % | ✅ | tableau ci-dessus |
| `build-test-dev-commands.md` dit aux agents d'employer `CARD_SIMULATION`, et le lien symbolique a disparu | ✅ | la règle est réécrite, `ln -sfn` n'apparaît plus nulle part |
| `Docs/commandes/` dit que la page existe | ✅ | `Docs/commandes/table.md` écrit, ligne ajoutée au `README.md` |
| **et chaque chemin cité dans `Docs/` est le bon** | ❌ | trois chemins périmés — constat 1 |
| `HANDOVER-STORY-4.1.1.md` est écrit | ✅ | complet, et ses écarts sont déclarés sauf deux (constat 6) |
| `coverage-summary.json` montre les trois fichiers déplacés à leur nouveau chemin | ✅ | vérifié à la main : `packages/simulation/src/{saved-match,board-views,actions}.ts`, 100 % chacun — mais le test promis n'existe pas sous cette forme (constat 8) |
| `packages/engine` reste sans dépendance, son test non affaibli | ✅ | `git diff packages/engine/` vide, `typecheck:engine` à 0 |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `Docs/PRD.md:968` · `Docs/commandes/match.md:427` · `Docs/commandes/show-board.md:1378` | Trois chemins pointent sur des fichiers qui n'existent plus : `simulation/positions/sample-game.json`, `scripts/saved-match.ts`, `scripts/actions.ts`, `scripts/board-views.ts`. Le critère de fin dit *« chaque chemin cité dans `Docs/` est le bon »* | Le critère n'est pas tenu. Cinq mots à changer sur trois lignes — mais un document qui renvoie à un fichier disparu est exactement ce que la règle `doc-du-moteur.md` interdit |
| 2 | 🟠 majeur | `apps/web/package.json` | `lib/table.ts:30` importe `@card/simulation`, et le manifeste **ne le déclare pas**. Les trois paquets voisins (`@card/engine`, `@card/rules`, `@card/cards`) y sont, lui non ; `package-lock.json` confirme l'absence. Ça ne marche que par la remontée des espaces de travail npm | Une install dans un autre contexte, ou un `apps/web` publié seul, ne résout plus rien. Une ligne à ajouter |
| 3 | 🟠 majeur | `packages/simulation/src/home.ts:56,59` | Le point faible que le développeur signale est réel, **et il est tenable**. Mesuré : transformer `process.env.CARD_SIMULATION_PACKAGE` en `process.env[PACKAGE_VARIABLE]` laisse **0 test rouge** et `tsc` vert, et la page rendrait une 500 en production. Le compte rendu dit *« je n'ai pas trouvé comment tenir ça par un test sans lancer un vrai build »* — or le dépôt a déjà exactement ce patron : `apps/web/lib/__tests__/game.test.ts` lit `next.config.ts` **en texte** et exige `expect(config).toContain("'../../package.json'")`. Trois lignes du même genre sur `home.ts` feraient l'affaire. Aggravant : `PACKAGE_VARIABLE` est **exporté et lu par personne** — c'est précisément l'appât qui invite à la lecture par clé calculée | Une panne de production qu'aucune commande du dépôt ne voit, alors que le dépôt sait déjà s'en protéger |
| 4 | 🟠 majeur | `apps/web/lib/table-path.ts:22-23` · `__tests__/table-path.test.ts:12` | Le commentaire dit *« Vrai pour la page de la table et pour sa route — **et pour rien d'autre** »* et le test s'intitule *« are the table and its route, **and nothing more** »*. Les deux sont faux : `pathname.startsWith('/api/table')` prend tout ce qui commence par ces mots. **Mesuré contre le serveur de production** : `/api/tablecloth` → **404** (laissé passer), `/api/table-admin` → **404** (laissé passer), alors que `/api/other` → **307** (renvoyé vers la connexion). Aucun test ne tient cette largeur : la remplacer par `===` ne rougit rien | Aucun trou aujourd'hui — ces routes n'existent pas. Mais la première route `/api/table-…` écrite à l'Epic 5 passera sans session, en silence. `=== '/api/table'` suffirait, plus un cas dans le test |
| 5 | 🟠 majeur | `packages/simulation/src/on-disk.test.ts:180-186` | Le test s'appelle *« are nothing at all when there is no folder to read »* et son unique assertion dit **l'inverse** : `expect(positionsOnDisk()).toContain('checkmate-in-the-corner')`. C'est le doublon du test trois lignes plus haut, sous un titre qui ment | Un lecteur croit qu'une liste vide est éprouvée ; elle ne l'est pas, et ne peut pas l'être (le commentaire l'explique). Le titre doit dire ce que le test fait |
| 6 | 🟠 majeur | `apps/web/lib/__tests__/table.test.ts:7` | **Deux des dix tests listés par la story n'existent pas, et l'absence n'est pas déclarée.** (a) *« la page répond exactement comme la ligne de commande : la même suite de lignes, jouée par `answer()` dans les deux contextes, donne le même texte »* — aucun test du dépôt n'appelle `answer()` depuis `apps/web`, et pourtant l'en-tête du fichier affirme *« chaque test joue une suite de lignes et **compare à ce que `answer()` rend** pour la même suite »*. (b) *« une partie commencée au terminal s'ouvre dans la page, en sous-processus »* — aucun sous-processus dans les tests du web | Le fichier promet une comparaison qu'il ne fait pas. Les assertions qu'il porte (`toContain('refused endTurn by upper: …')`) sont justes, mais elles ne prouvent pas *« mot pour mot comme la commande »* |
| 7 | 🟡 mineur | compte rendu, tableau des mutations | La deuxième ligne annonce **2** tests rouges ; j'en mesure **5** (`match-command.test.ts`, `home.test.ts`, `on-disk.test.ts` ×2, `table.test.ts`) | La règle est mieux tenue qu'annoncé, mais un chiffre faux dans un compte rendu est un chiffre faux |
| 8 | 🟡 mineur | `scripts/measured.test.ts` | La story demandait un test où *« `coverage-summary.json` nomme les trois fichiers à leur nouveau chemin »*. Ce qui est écrit lit `vitest.config.ts` **en texte**. Le remplacement est justifié dans l'en-tête du test, mais il n'est **pas déclaré** dans la liste des écarts du compte rendu | J'ai fait la vérification à la main : les trois fichiers sont bien dans `coverage-summary.json`, à 100 %. Le choix est défendable ; c'est l'écart tu qui gêne |
| 9 | 🟡 mineur | `.claude/rules/build-test-dev-commands.md:30,34` · `.claude/rules/version-bump.md:61` | Trois chemins périmés dans les règles : `scripts/board-views.test.ts` et `scripts/saved-match.test.ts` cités comme preuves des points d'entrée (ce sont maintenant `scripts/match-command.test.ts` et `scripts/show-board-command.test.ts`), `scripts/board-views.ts` cité comme code mesuré, et un dossier `simulation/` à la racine qui n'existe plus dans la liste des dossiers qui ne bumpent pas | La règle du bump ne nomme plus le dossier de la simulation : la prochaine story devra deviner |
| 10 | 🟡 mineur | `apps/web/components/table-of-play.tsx:216` | La story demandait *« aucun nom d'action, de phase ni de camp écrit en clair dans le composant »*. L'invite de la ligne de saisie porte `lower consecrate:white · show board upper · at 3 upper endTurn` — deux camps, deux actions. Aucun test ne vérifie ce critère | C'est du texte d'aide, pas de la logique. Mais le critère, tel qu'il est écrit, est faux |
| 11 | 🟡 mineur | `packages/simulation/src/home.ts:109` (`named`) | Le piège de la story — *« les messages d'erreur ne doivent pas se mettre à cracher des chemins absolus »* — n'est pas tenu côté web. **Mesuré sur la page servie** : l'en-tête affiche `/tmp/…/simAyHH/matches` en entier, parce que le serveur Next tourne dans `apps/web` et que `named()` ne peut rien raccourcir | Déclaré franchement par le développeur (son doute 2). Lisibilité seulement |

## Ce qui est bien fait

- **Le déménagement est complet et mesuré.** Plus de `simulation/` ni de `matches/` à la racine, aucune copie laissée dans `scripts/`, et les trois fichiers déplacés sont dans `coverage-summary.json` à leur nouveau chemin, à 100 % — je l'ai lu, pas cru.
- **Les mutations annoncées se rejouent.** Deux des trois donnent le chiffre exact **et** la même ventilation par fichier. C'est rare.
- **L'isolation fonctionne pour de vrai.** J'ai joué une partie complète en production dans un dossier temporaire vide : rien n'est arrivé dans `packages/simulation/matches/`, et la partie de l'utilisateur du 2026-10-21 est intacte.
- **L'écart déclaré n°1 est le bon choix.** Lire le disque dans `on-disk.ts` plutôt que deux fois évite exactement la divergence que la décision de l'utilisateur interdit, et `answer(args, context)` n'a pas bougé : les tests lui donnent toujours leur propre contexte, et `contextOnDisk()` est éprouvé séparément. Les deux points d'entrée font 36 et 29 lignes, comme annoncé.
- **La page ne porte aucune règle de jeu.** Elle met un identifiant devant une ligne, l'envoie, affiche la réponse. Rien de plus — vérifié ligne par ligne.
- **`packages/engine` n'a pas été touché** et son test d'isolation non plus.

## Ce que je recommande

1. **Corriger les trois chemins de `Docs/`** (constat 1) — c'est ce qui bloque le critère de fin.
2. **Déclarer `@card/simulation` dans `apps/web/package.json`** (constat 2).
3. **Écrire le test qui tient `CARD_SIMULATION_PACKAGE`** sur le modèle de `apps/web/lib/__tests__/game.test.ts` : lire `home.ts` en texte et exiger la chaîne `process.env.CARD_SIMULATION_PACKAGE`. Et **retirer `PACKAGE_VARIABLE`**, que personne ne lit et qui invite à la faute (constat 3).
4. **Resserrer `isTheTable` en `pathname === '/api/table'`**, et ajouter `/api/tablecloth` au test qui dit « and nothing more » (constat 4).
5. **Renommer le test de `on-disk.test.ts:180`** pour qu'il dise ce qu'il vérifie, ou le supprimer comme doublon (constat 5).
6. **Écrire les deux tests manquants, ou déclarer leur absence** — et dans tous les cas corriger l'en-tête de `table.test.ts`, qui annonce une comparaison avec `answer()` qui n'y est pas (constat 6).
7. **Corriger le chiffre de la deuxième mutation** dans le compte rendu (5, pas 2), et y déclarer le remplacement du test de `coverage-summary.json` (constats 7 et 8).
8. Les constats 9 à 11 peuvent attendre, mais le 9 coûte deux minutes.

---

# Seconde passe — 2026-10-25

## Verdict : ❌ **PAS CLOSE** — dix constats tenus, le onzième rouvert

Dix des onze corrections sont **vérifiées contre le code**, mutation à l'appui, et le travail est bon : le bloquant est levé, les deux tests manquants existent et mordent, et le point que le développeur disait intenable est désormais tenu par un test nommé. **Le onzième est rouvert, et pas pour l'affichage** : la raison donnée pour l'écarter — *« il faudrait changer le dossier courant, ce que vitest ne permet pas dans ses workers »* — est **fausse, mesurée fausse**, et c'est la **seconde fois dans la même story** qu'un « aucun test ne pourrait tenir ça » est affirmé sans avoir été essayé.

## Les mesures, rejouées

| Commande | Annoncé | **Obtenu** |
|---|---|---|
| `npm test` | 1979 · 54 fichiers · 0 échec | **1979 · 54 · 0** ✅ |
| `npm run coverage` | 100 % — 3459 · 2380 · 538 · 2962 | **100 % — 3459 · 2380 · 538 · 2962** ✅ |
| `npm run typecheck` | 0 | **0** ✅ |
| `npm run typecheck:engine` | 0 | **0** ✅ |
| `npm run lint` | propre | **propre** ✅ |
| `npm run check-cards` | propre | **aucun problème, 7 cartes** ✅ |
| `npm run build` | compile, `/table` dynamique | **compile ; `/table` et `/api/table` en ƒ** ✅ |

Les quatre nombres de couverture sont **identiques au chiffre près**, et `coverage-summary.json` nomme toujours les trois fichiers déplacés à leur nouveau chemin, à 100 % — plus `apps/web/lib/table.ts` et `table-path.ts`, à 100 % eux aussi.

**Et j'ai cherché l'autre trace d'une mesure prise trop tôt** *(ce que le coordinateur demandait)* : tous les chiffres du compte rendu se rejouent, y compris les quatre nombres de couverture, les 1979 tests, et le **5** corrigé. Je n'ai trouvé aucune autre mesure périmée. Une seule section du compte rendu est restée en arrière — le point 5 de *« ce sur quoi je demande au relecteur d'insister »*, qui dit encore *« je n'ai pas vérifié la page dans un vrai `npm run build && npm run start` »*. C'est **littéralement vrai** (lui ne l'a pas fait ; moi si, aux deux passes), donc je ne le compte pas comme un défaut.

## Les onze constats, un par un

| # | Ce que j'ai vérifié **moi-même** | Tenu ? |
|---|---|---|
| 1 🔴 | `grep` sur tout `Docs/` pour `scripts/saved-match`, `scripts/board-views`, `scripts/actions.ts`, `simulation/positions`, `simulation/cards.json` hors du paquet → **aucune occurrence**. `Docs/PRD.md`, `Docs/commandes/match.md`, `Docs/commandes/show-board.md` sont modifiés | ✅ |
| 2 🟠 | `apps/web/package.json` déclare `"@card/simulation": "*"` à côté des trois autres, et `package-lock.json` le porte (`apps/web` → `@card/simulation: *`) | ✅ |
| 3 🟠 | **La faute refaite par moi**, en réintroduisant une constante et une clé calculée : **1 rouge, nommément** `home.test.ts :: the one line a compiled bundle depends on reads the variable written out in full, so Next can replace it`, et `tsc` reste **vert** — c'est donc bien un test qui s'en aperçoit, pas le compilateur. J'ai essayé **deux autres formes** : la clé entre crochets avec une chaîne littérale → **1 rouge, le même** ; le renommage de la variable dans `next.config.ts` → **1 rouge**, `…is the variable the application sets, under that very name`. Et `PACKAGE_VARIABLE` n'existe plus : plus aucune déclaration nulle part, seulement une mention dans un commentaire et dans la regex qui l'interdit | ✅ |
| 4 🟠 | `isTheTable` est passée à **deux égalités**. Mutation : `startsWith` remis → **1 rouge nommé**, `…do not include a path that merely begins with the same words`. Et **contre un serveur de production relancé** : `/api/tablecloth` → **307**, `/api/table-admin` → **307**, `/api/table/x` → **307**, `/table/x` → **307**, tandis que `/table` et `/api/table` répondent **200**. Les deux chemins qui passaient sont refoulés | ✅ |
| 5 🟠 | Le test s'appelle maintenant *« fall back to the package even when the diverted folder does not exist »*, et c'est exactement ce que son assertion vérifie. Son commentaire dit pourquoi la liste vide ne peut pas être éprouvée. Le titre ne ment plus | ✅ |
| 6 🟠 | **(a)** `table.test.ts:234` joue la **même suite de six lignes** par `play()` et par `answer()` et compare par **`expect(byPage).toEqual(byCommand)`** — une égalité sur six textes entiers, plateaux compris, le seul effacement étant l'identifiant de la partie. Ce n'est pas un `toContain` déguisé : **mutation faite par moi** — j'ai fait rendre à `play()` un texte qui diffère d'une ligne → **1 rouge nommé**, `…is the same text, line after line, for the whole sequence`. Le test se garde aussi du cas vide (il exige que le refus du moteur soit dans la suite). **(b)** `table.test.ts:280` lance bien un **vrai sous-processus** — `spawnSync('npx', ['tsx', …, 'scripts/match.ts', 'start-from', …])` —, la page liste la partie, puis la mène au mat. **Et l'en-tête du fichier est corrigé** : il n'annonce plus la comparaison ailleurs qu'à l'endroit où elle est | ✅ |
| 7 🟡 | Mutation 2 **rejouée par moi sur le code corrigé** : **5 rouges**, et les mêmes cinq fichiers que ceux que j'avais relevés. Le compte rendu dit 5 | ✅ |
| 8 🟡 | L'écart **6 bis** est écrit dans le compte rendu, avec sa raison | ✅ |
| 9 🟡 | `build-test-dev-commands.md` nomme `scripts/show-board-command.test.ts` et `scripts/match-command.test.ts`, dit `packages/simulation/src/` à la place de `scripts/board-views.ts`, et ajoute `apps/web/lib/` au seuil. `version-bump.md` dit `packages/simulation/` | ✅ |
| 10 🟡 | Les deux invites ne portent plus un mot du jeu, et **le critère est devenu un test** : la source du composant est lue commentaires retirés, et dix mots du moteur y sont interdits. Le test se garde même du piège de l'assertion vide (il exige que les deux invites existent toujours). **Mutation faite par moi** — `placeholder="lower consecrate:white"` remis → **1 rouge nommé** | ✅ |
| 11 🟡 | **Rouvert — voir ci-dessous** | ❌ |

## Le constat qui reste : la raison donnée est fausse, et je l'ai mesurée

Le développeur écarte le constat 11 ainsi :

> *« La seule parade serait une troisième branche dans `named()` […] et elle ne serait **atteignable par aucun test** : il faudrait changer le dossier courant, **ce que vitest ne permet pas dans ses workers**. »*

**J'ai posé la question à vitest, dans ce dépôt, avec sa configuration** — un test jetable qui appelle `process.chdir('/tmp')` et imprime ce qui se passe :

```
CHDIR WORKS | cwd became /tmp
```

`process.chdir()` **fonctionne** ici : vitest 4 lance ses fichiers dans des processus forkés, pas dans des *worker threads*, et la restriction invoquée n'existe pas. *(Le fichier d'essai a été supprimé ; il n'en reste rien dans l'arbre.)*

**Ce n'est pas l'affichage que je rouvre.** Le chemin absolu reste ce que j'ai dit à la première passe — *lisibilité seulement* —, et je ne demande toujours pas la troisième branche : décider que ça n'en vaut pas la peine serait une réponse parfaitement recevable.

**Ce que je rouvre, c'est la raison.** C'est la **deuxième fois dans cette même story** qu'un *« aucun test ne pourrait tenir ça »* est affirmé sans avoir été essayé — et la première fois, c'était le constat 3, dont le développeur écrit lui-même, deux paragraphes plus haut dans son compte rendu : *« Un doute honnête n'est pas une dispense. »* La leçon est juste ; elle n'a pas été appliquée à la ligne d'en dessous.

**Ce qu'il faut pour clore**, au choix et c'est tout :

- **écarter le constat sur un motif vrai** — *« c'est de l'affichage, ça ne vaut pas une branche de plus »* suffit, et je l'accepterai ; ou
- **écrire la troisième branche**, qui est testable : `process.chdir()` marche, et de toute façon un `named()` ancré sur la racine du paquet plutôt que sur le dossier courant se teste sans changer de dossier du tout.

## Ce que j'ai cherché en plus, et n'ai pas trouvé

*(Le coordinateur demandait ce que les corrections auraient pu casser ailleurs.)*

- **La boucle entière, rejouée en production** après les corrections : `npm run build`, `npm run start`, `start-from checkmate-in-the-corner` puis cinq lignes par `POST /api/table` → `over — upper wins by checkmate` ; `replay --from <partie>` **depuis la page** → `replaying … — 5 moves` ; et `npm run match -- <partie> show board` au terminal lit la même partie. Rien n'a régressé.
- **Aucune régression de mesure** : 1979 tests verts, 100 % aux quatre compteurs, trois `typecheck` à 0, `lint` et `check-cards` propres.
- **Le resserrement du proxy n'a rien fermé de trop** : `/table` et `/api/table` répondent 200 ; `/`, `/protected` et `/api/other` se comportent comme avant.
- **Un seul point faible résiduel, et je le signale sans le compter comme un défaut** : dans `home.test.ts`, l'assertion `expect(SOURCE).toContain('process.env.CARD_SIMULATION_PACKAGE')` est satisfaite **aussi par le commentaire** du fichier, qui cite la même chaîne. Mesuré : supprimer purement et simplement la lecture de l'environnement (en laissant le commentaire) laisse **0 test rouge**. Les deux formes que le constat 3 nommait — clé calculée par constante, clé calculée par littéral — sont, elles, bien attrapées, et le renommage côté application aussi. C'est une remarque pour plus tard, pas une réserve.

## Ce qui est bien fait, cette fois

- **Dix corrections sur onze, chacune vérifiable, et quatre mutations que j'ai refaites moi-même donnent exactement le rouge nommé annoncé.** Les chiffres du compte rendu ne sont plus à croire : ils se rejouent.
- **Le constat 3 est traité au-delà de ce que je demandais** : trois tests au lieu d'un, l'appât supprimé, et deux formes de la faute attrapées plutôt qu'une.
- **Le constat 10 est devenu un vrai garde-fou** — dix mots interdits dans la source du composant, et une assertion qui empêche le test de passer pour la mauvaise raison si quelqu'un supprimait les invites. C'est exactement la discipline que `build-test-dev-commands.md` réclame.
- **Le compte rendu ne cache rien** : l'erreur de mesure est reconnue avec sa cause, et le constat écarté est écrit en toutes lettres plutôt que disparu.

## Ce que je recommande

1. **Reprendre la raison du constat 11** — l'écarter pour ce qu'il est (de l'affichage), ou écrire la branche. Deux lignes dans le compte rendu suffisent pour la première option.
2. Quand ce sera fait, **la relecture repasse et clôt** : tout le reste est mérité.
3. *(Plus tard, pas pour cette story.)* Resserrer l'assertion de `home.test.ts` pour qu'elle lise la **ligne de code** et non le fichier entier, afin que le commentaire ne la satisfasse plus.

---

# Troisième passe — 2026-10-25

## Verdict : ✅ **CONFORME — la story est close**

Le constat 11 est corrigé plutôt qu'écarté, et la correction vaut mieux que ce que je demandais : `named()` a un second recours, son ordre est tenu par un test placé **là où les deux recours répondent différemment**, et la page imprime désormais le même chemin court que le terminal. Les dix autres constats tiennent toujours, les huit mutations que j'ai refaites moi-même donnent chacune le rouge nommé annoncé, et rien n'a régressé.

## Les mesures, rejouées une troisième fois

| Commande | Annoncé | **Obtenu** |
|---|---|---|
| `npm test` | 1982 · 54 fichiers · 0 échec | **1982 · 54 · 0** ✅ |
| `npm run coverage` | 100 % — 3463 · 2383 · 540 · 2965 | **100 % — 3463 · 2383 · 540 · 2965** ✅ |
| `npm run typecheck` | 0 | **0** ✅ |
| `npm run typecheck:engine` | 0 | **0** ✅ |
| `npm run lint` | propre | **propre** ✅ |
| `npm run check-cards` | propre | **aucun problème, 7 cartes** ✅ |
| `npm run build` | compile, `/table` et `/api/table` en ƒ | **compile ; les deux en ƒ** ✅ |

## Le constat 11, jugé sur la branche et non sur l'obéissance

`named()` s'écrit maintenant `under(process.cwd(), where) ?? under(theRepository(), where) ?? where` — le dossier courant, sinon le dépôt, sinon le chemin entier. **Les deux recours font ce qu'il dit**, et je l'ai mesuré de trois façons :

| Ce que j'ai fait | Résultat |
|---|---|
| **recours au dépôt retiré** | **1 rouge nommé** — `home.test.ts :: …is written from the repository when the command speaks from somewhere else inside it` |
| **les deux recours intervertis** | **1 rouge nommé** — `home.test.ts :: …prefers the folder the command was launched from, when both can answer` |
| `named()` rendu brut *(la règle d'origine de la story)* | **13 rouges**, contre 10 avant la correction — la règle est **mieux** tenue qu'elle ne l'était |

**Et son test est placé au bon endroit — c'est le point que j'avais à re-vérifier.** Il dit lui-même que son premier essai se plaçait hors du dépôt, là où un seul recours peut répondre, donc où l'ordre ne se voit pas. Le test livré fait `process.chdir(PACKAGE)` : des deux recours, le dossier courant rend `matches` et le dépôt rendrait `packages/simulation/matches`. **Les deux répondent, et leurs réponses diffèrent** — c'est exactement la forme qu'il faut, et l'interversion le rougit, ce qui le prouve.

**Vérifié contre un serveur de production** *(`npm run build && npm run start`, sans `CARD_SIMULATION`)* :

```
route : there is no match called no-such-match: look in packages/simulation/matches/
cli   : there is no match called no-such-match: look in packages/simulation/matches/
```

Mot pour mot. `/table` répond **200**, la page imprime `packages/simulation/matches`, et `grep -c '/home/ravayak'` sur le HTML servi rend **0**. Le piège de la story — *« les messages d'erreur ne doivent pas se mettre à cracher des chemins absolus »* — est tenu des deux côtés.

## Le trou qu'il a trouvé lui-même, et celui que j'avais signalé en passant

**L'ordre des deux recours n'était tenu par rien** dans sa première version du test. Il l'a vu en cherchant la mutation, l'a dit, et l'a réparé. C'est la bonne méthode, et c'est exactement ce que `build-test-dev-commands.md` demande : *« casser la ligne qui la tient, et relever combien de tests échouent »*.

**Le resserrement des trois assertions de texte** — la remarque que j'avais faite sans la compter comme une réserve. Les trois lisent maintenant la source **commentaires retirés**. Sa preuve est l'écart entre deux mutations identiques, et **je l'ai rejouée** :

| La même faute — la lecture de l'environnement supprimée | Rouges |
|---|---|
| avec le retrait des commentaires *(ce qui est livré)* | **1**, nommément `…reads the variable written out in full, so Next can replace it` |
| sans le retrait *(le test d'avant)* | **0** |

L'assertion se satisfaisait bien de la phrase de `home.ts` qui décrit la fragilité. Elle ne s'en satisfait plus.

**Et mon constat 3 tient toujours**, re-mesuré après le resserrement : clé calculée par une constante → **1 rouge nommé** ; clé calculée par un littéral entre crochets → **1 rouge nommé** ; renommage de la variable dans `next.config.ts` → **1 rouge nommé**, `…is the variable the application sets, under that very name`. La ligne est donc tenue contre **quatre** formes de la faute, là où elle n'en attrapait aucune il y a deux passes.

## Les dix autres constats, re-vérifiés après ces modifications

| # | Re-mesuré | |
|---|---|---|
| 1 🔴 | `grep` sur tout `Docs/` : aucun chemin mort | ✅ |
| 2 🟠 | `@card/simulation` déclaré dans `apps/web/package.json` | ✅ |
| 3 🟠 | quatre formes de la faute attrapées *(ci-dessus)* | ✅ |
| 4 🟠 | mutation `startsWith` → **1 rouge nommé** ; et contre le serveur de production : `/api/tablecloth`, `/api/table-admin`, `/api/table/x`, `/table/x` → **307**, `/table` et `/api/table` → **200** | ✅ |
| 5 🟠 | le test s'appelle *« fall back to the package even when the diverted folder does not exist »*, ce qu'il vérifie | ✅ |
| 6 🟠 | la comparaison reste un `toEqual` sur six textes entiers — mutation → **1 rouge nommé** ; et le sous-processus `spawnSync(… 'scripts/match.ts' …)` est toujours là | ✅ |
| 7 🟡 | — | ✅ |
| 8 🟡 | — | ✅ |
| 9 🟡 | aucun chemin mort dans les règles ; la seule occurrence de `simulation/` est la note datée qui dit qu'il est devenu `packages/simulation/` | ✅ |
| 10 🟡 | mutation *(un mot du jeu remis dans une invite)* → **1 rouge nommé** | ✅ |
| 11 🟡 | **corrigé** *(ci-dessus)* | ✅ |

## Rien n'est cassé ailleurs

- **La boucle entière, rejouée en production** dans un dossier temporaire : `start-from checkmate-in-the-corner`, cinq lignes par `POST /api/table` → `over — upper wins by checkmate` ; `replay --from <partie>` depuis la page → `replaying … — 5 moves` ; le terminal relit la même partie.
- **1982 tests verts**, 100 % aux quatre compteurs, trois `typecheck` à 0, `lint` et `check-cards` propres.
- **L'index**, vérifié par `git diff --cached --name-status` : **huit entrées, toutes `R100`** — les renommages déjà présents avant cette session. Rien de ce que le développeur a écrit n'est stagé, et son affirmation est exacte.
- **Propreté** : aucun serveur en marche, `packages/simulation/matches/` ne contient que la partie du 21 octobre, et les six fichiers que j'ai mutés sont restaurés à l'octet près *(`cmp` sur chacun)*.

## Ce que cette story laisse au projet

**Deux fois dans la même story, « aucun test ne pourrait tenir ça » s'est révélé faux** — une fois sur la lecture de la variable, une fois sur `named()`. Les deux fois, la parade existait et n'avait pas été essayée. C'est le seul enseignement durable de ces trois passes, et le développeur l'a formulé mieux que moi : *« une raison fausse se remplace mal par une raison vraie quand la chose était faisable depuis le début »*.

Sa proposition d'en faire une règle dans `story-workflow.md` — *la raison d'écarter un défaut se vérifie comme une mesure* — **ne m'appartient pas**, et elle n'était pas une condition de clôture. Je la trouve juste, et je la laisse à l'utilisateur.

## Ce que je recommande

Rien à faire. La story est close ; les trois fichiers portent ✅ **DONE** au 2026-10-25.
