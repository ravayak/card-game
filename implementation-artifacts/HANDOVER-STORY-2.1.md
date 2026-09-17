# Compte rendu de développement — STORY 2.1 : l'état de partie, les actions, le journal d'événements

*Rédigé le 2026-09-12, réécrit le 2026-09-13 après relecture.*
*Ce document dit ce que j'**affirme** avoir fait. Il est à confronter au code, pas à croire.*

## Statut : 🔨 **EN COURS** — les 11 défauts de la relecture traités, en attente de l'accord de l'utilisateur

## En une phrase

Le moteur a sa seule porte : `play(match, action) → { match, events }`. Une partie donnée n'est jamais modifiée, tout ce qui se passe est raconté, et un refus ne change rien — prouvé pour deux actions qui se distinguent sur le point qui compte, finir son tour et abandonner.

## Ce que j'ai livré

| Fichier | Rôle |
|---|---|
| `packages/engine/src/match/match.ts` | **Nouveau.** `Match` — plateau, camp au trait, numéro de tour, issue · `newMatch(board)` · `OPENING_SIDE`, `FIRST_TURN`, `RESIGNATION` |
| `packages/engine/src/match/action.ts` | **Nouveau.** `endTurn`, `resign`, et la liste `ACTIONS` |
| `packages/engine/src/match/event.ts` | **Nouveau.** Les cinq événements : `turnEnded`, `turnBegan`, `resigned`, `matchOver`, `refused` — et les **quatre raisons de refus**, des noms et non des phrases |
| `packages/engine/src/match/play.ts` | **Nouveau.** La fonction, 60 lignes. Elle vérifie le camp **avant** de répartir, pour les deux actions |
| `packages/engine/src/match/text.ts` | **Nouveau.** `renderMatch`, `renderEvents` |
| `packages/engine/src/match/index.ts` · `src/index.ts` | Le dossier réexporté, le paquet l'expose |
| `packages/engine/src/match/play.test.ts` · `text.test.ts` | **24 + 5 tests** — chaque valeur écrite **en clair**, jamais importée du module testé |
| `scripts/board-views.ts` · `board-views.test.ts` | L'affichage `play` · **+5 tests**, et la boucle générale sait qu'un affichage peut raconter au lieu de dessiner |
| `scripts/documented-errors.test.ts` | Le tableau passe de 25 à **26** lignes |
| `Docs/commandes.md` | L'affichage `play`, avec un refus du moteur montré comme ce qu'il est |
| `.claude/rules/language.md` | Douze mots au glossaire, et **`play` n'a plus qu'un sens** |
| `.claude/rules/build-test-dev-commands.md` | Quatorze affichages |
| `packages/engine/src/board/check.ts` | Son commentaire d'en-tête décrivait encore l'ancien mat — celui où l'on essaie les coups du défenseur. Réécrit |

**Quatre fichiers modifiés avant la story et que je n'avais pas déclarés** *(défaut 9 de la relecture)* :

| Fichier | Ce qui a changé, et pourquoi c'est ici |
|---|---|
| `Docs/PRD.md` §4.6 | **Nouvelle section « Ce qui termine une partie »**, avec l'abandon — la règle que `resign` applique. L'utilisateur a tranché que l'abandon devait exister quand j'ai proposé une seule action |
| `Docs/architecture.md` ADR-11 | **Réécrit.** Il décrivait encore le mat par essai des coups du défenseur, alors que le PRD §4.3 dit depuis le 2026-09-12 que le défenseur est passif. Découvert en ouvrant l'Epic 2, corrigé avant d'écrire la story |
| `planning-artifacts/EPIC-02` | La story 2.6 renommée en conséquence — *« Le mat, et la sanction en fin de tour »*, plus de recherche — et l'abandon ajouté à la fin de partie |
| `.claude/rules/parler-clair.md` | Le mot « tuyau » ajouté à la liste des mots interdits, l'utilisateur l'ayant relevé dans la première version de la story |

## Les mesures que j'annonce

**Prises en dernier, et comptées par vitest.**

| Commande | Ce que j'ai obtenu |
|---|---|
| `npm test` | 16 fichiers, **521 tests**, tous passants, en **2,1 s** |
| `npm run coverage` | **100 %** — instructions 651/651 · branches 324/324 · fonctions 138/138 · lignes 592/592 |
| `npm run typecheck` · `npm run typecheck:engine` | aucune erreur |
| Décompte par fichier | board-views 76 · board 57 · check 35 · control 23 · coverage 47 · geometry 44 · mate-positions 30 · movement 26 · notation 65 · square 14 · square-set 25 · text 13 · dependencies 2 · documented-errors 35 · **match/play 24 · match/text 5** = **521** |

## Le piège de la story, et ce qui le tient

La story disait : *« « immuable » est facile à croire et difficile à prouver — un test qui vérifie `after.toPlay === UPPER` passe aussi bien si `play` a modifié `before` sur place. »*

Ce qui le tient : **la partie d'avant est photographiée champ par champ avant l'appel** — position écrite en notation, camp au trait, tour, issue — et comparée à elle-même après. Pas une comparaison de référence, qui ne verrait rien : une comparaison de **valeurs**. Et sur un succès, la partie rendue **n'est pas** celle reçue ; sur un refus, elle **l'est**, à la référence près.

J'ai fait modifier `before` par `play` — `Object.assign` au lieu de `{ ...match }` : **5 tests rouges**.

## Le défaut que je refais — et qui est maintenant fermé pour ce dossier

Le relecteur a renommé les cinq noms d'événements et les raisons de refus en `'x'` : **516 tests verts**. Chaque `expect` importait la constante des deux côtés — le test comparait le code à lui-même. C'est le défaut trouvé aux stories 1.4 et 1.5, et je l'ai refait sur les valeurs mêmes que l'interface et le serveur liront demain.

Les tests écrivent maintenant chaque valeur **en clair** : `'turnEnded'`, `'refused'`, `'notYourTurn'`, `'resignation'`… Et quatre listes sont retenues mot pour mot — actions, événements, raisons de refus, raisons de fin — pour qu'une story qui en ajoute une doive revenir ici.

| Renommé en `'x'` | Avant | Après |
|---|---|---|
| l'événement `turnEnded` | vert | ✅ rouge, 3 |
| l'événement `refused` | vert | ✅ rouge, 8 |
| la raison `notYourTurn` | vert | ✅ rouge, 4 |
| la raison `matchIsOver` | vert | ✅ rouge, 3 |
| la raison `unknownAction` | vert | ✅ rouge, 3 |
| la raison `resignation` | vert | ✅ rouge, 6 |
| l'action `endTurn` | vert | ✅ rouge, 11 |
| `refused` retiré de la liste `EVENTS` | vert | ✅ rouge, 1 |

## Les treize lignes que j'ai cassées

| La ligne cassée | Verdict |
|---|---|
| **`play` modifie la partie reçue** au lieu d'en rendre une autre *(le piège)* | ✅ rouge, **5** |
| **un refus rend une nouvelle partie** au lieu de la même | ✅ rouge, 4 |
| l'événement `turnBegan` est oublié | ✅ rouge, 2 |
| les deux événements sortent dans l'autre ordre | ✅ rouge, 2 |
| le numéro de tour monte à chaque changement de trait | ✅ rouge, 3 |
| `endTurn` ne vérifie plus à qui est le trait | ✅ rouge, 2 |
| **`resign` se met à vérifier le trait** — les deux actions traitées pareil | ✅ rouge, 3 |
| une partie terminée accepte encore des actions | ✅ rouge, 1 |
| une action inconnue finit le tour au lieu d'être refusée | ✅ rouge, 1 |
| le gagnant de l'abandon est celui qui abandonne | ✅ rouge, 3 |
| **le camp inconnu n'est plus vérifié** *(trouvé par le relecteur)* | ✅ rouge, 1 |
| `play` dit `matchIsOver` quand ce n'est pas son tour | ✅ rouge, 2 |
| les mots d'un refus sont échangés dans l'affichage | ✅ rouge, 1 |

**Aucune ne survit.** Les lignes 6 et 7 sont la paire qui prouve que les deux actions sont **distinguées** : casser l'une ou l'autre rougit, dans les deux sens.

## Ce que j'ai vérifié moi-même, et comment

**L'exemple documenté, relancé** : `npm run show-board play upper resign "h5:hero@upper d4:pike@lower/cross:1"` donne exactement ce que `Docs/commandes.md` montre — et le camp du haut abandonne alors que ce n'est pas à lui de jouer, ce qui est accepté.

**Un refus du moteur, vu de la commande** : `play upper endTurn "h5:hero@upper"` sort en **code 0**, avec la ligne *« refused endTurn by upper: it is not upper to play »* et un état d'après identique à l'état d'avant. C'est ce que la story voulait dire par « un refus est une réponse, pas une erreur ».

**Le garde-fou des dépendances voit le nouveau dossier** : un `import { readFileSync } from 'node:fs'` glissé dans `play.ts` rend `dependencies.test.ts` rouge. Je l'ai fait, puis retiré.

## Mes écarts par rapport à la story

| Écart | Pourquoi |
|---|---|
| **`turnBegan` porte le numéro du tour** | La story donnait `{ type: 'turnBegan', side }`. Sans le numéro, le journal ne dit jamais quand le tour 2 commence, et l'affichage devait le recalculer. Un champ |
| **`over` est un `Outcome` — gagnant **et** raison — et pas seulement un camp** | La story disait « qui a gagné, ou personne ». La raison est écrite dans une liste, `OUTCOMES = [RESIGNATION]`, que la story 2.7 étendra avec le mat et la mort du héros. Sans elle, l'affichage ne pourrait pas dire *pourquoi* |
| **Le camp qui ouvre la partie est une constante nommée, `OPENING_SIDE = LOWER`** | Le PRD ne dit pas qui joue en premier. Sa partie type le fait — A est en d1, donc camp bas, et ouvre chaque tour. Une constante, un test qui la retient, et **ce n'est pas une règle** tant que le PRD ne l'a pas écrit |
| **La commande valide l'action avant le moteur** | `play lower dance "…"` est une **erreur** de la commande *(code 1, message documenté)* et non un `refused` du moteur. Le moteur, lui, refuse une action inconnue par un événement — c'est testé — mais depuis la ligne de commande, taper un mot qui n'existe pas est une faute de frappe, pas un coup |
| **`play` a changé de sens au glossaire** | Il y désignait « jouer une carte ». Il ne désigne plus que l'application d'une action ; jouer une carte sera `playCard`, une action parmi d'autres. L'utilisateur a choisi le nom, j'ai levé la collision |
| **La raison d'un refus est un nom, pas une phrase** *(après relecture)* | La story donnait `because: 'it is not upper to play'`. C'est devenu `because: 'notYourTurn'`, tiré d'une liste, comme la raison d'une fin de partie. La phrase est l'affaire de `text.ts` — et un jour de la langue du joueur. Deux champs du même nom avaient deux natures ; ils ont la même |
| **Un camp inconnu est refusé, pour les deux actions** *(après relecture)* | `{ type: 'resign', by: 'red' }` était **accepté** en JavaScript : `opposing('red')` rend `lower`, et le camp bas gagnait. Le type inconnu avait été pensé, le camp inconnu non. Vérifié avant la répartition, une seule fois pour toutes les actions |

## Les 11 défauts de la relecture, et ce que j'en ai fait

| # | Ce qui a été trouvé | Ce que j'ai fait |
|---|---|---|
| 1 🟠 | Les cinq noms d'événements n'étaient écrits en clair dans aucun test | **Corrigé** — voir la section ci-dessus. Renommer en `'x'` rougit partout |
| 2 🟠 | Les raisons de refus étaient reconstruites avec la fonction même que `play` appelle | **Corrigé.** Les raisons sont des noms écrits en clair dans les tests, et les mots qui vont avec sont vérifiés dans `text.test.ts`, tous les quatre |
| 3 🟡 | `EVENTS` n'était lu par rien | **Corrigé** : la liste est retenue mot pour mot, comme `ACTIONS`, `REFUSALS` et `OUTCOMES` |
| 4 🟡 | `REFUSED.because` était une phrase libre là où `Outcome.because` est typé | **Corrigé** : `Refusal`, une liste de quatre noms. La phrase vit dans `text.ts` |
| 5 🟡 | `resign` par un camp inconnu était accepté, `endTurn` le refusait | **Corrigé** : le camp est vérifié avant la répartition, pour toute action, avec la raison `unknownSide` |
| 6 🟡 | Un `as Action` inutile dans `board-views.ts` | **Retiré**, et l'import du type avec |
| 7 🟡 | Le tableau « Sur une action » coupait le tableau « Sur la case interrogée » | **Corrigé** : la ligne `escapes` est revenue sous son en-tête |
| 8 🟡 | Le récapitulatif des commandes ignorait `reach` et `play`, et « les quatre dernières » en comptait six | **Corrigé** : les deux lignes ajoutées, et la note dit *« toutes celles qui se terminent par `"<position>"` »* |
| 9 🟡 | Quatre fichiers modifiés non déclarés | **Corrigé** : le tableau au-dessus des mesures |
| 10 🟡 | Le commentaire d'en-tête de `check.ts` décrivait l'ancien mat | **Corrigé** — et **deux phrases de `Docs/commandes.md`** disaient la même chose, que la relecture n'avait pas vues : *« pour chercher un mat on essaie un par un tous les coups »* et *« le mat demandera d'essayer tous les coups du défenseur »*. Corrigées aussi |
| 11 🟡 | `Reason` et `Played` absents du glossaire ; la story appelait « refus » une erreur de la commande | **Corrigé** : les deux au glossaire, avec `Refusal`, et la story distingue l'**erreur** de la commande *(code 1)* du **refus** du moteur *(code 0, un événement)* |

## Ce sur quoi je demande au relecteur d'insister

1. **Qui joue en premier n'est pas une règle.** J'ai pris le camp du bas parce que la partie type du PRD §11 le fait, et je l'ai nommé pour que ça se change en une ligne. Mais **le numéro de tour en dépend** : il monte quand `OPENING_SIDE` reprend la main. Si un jour l'ouverture est tirée au sort, il faudra que le match **porte** son camp d'ouverture au lieu d'une constante.
2. **La photographie d'une partie passe par `renderPosition`.** Si un champ s'ajoute à `Match` sans être ajouté à `seen()` dans le test, le piège se rouvre pour ce champ-là. Rien ne l'empêche mécaniquement.
3. **`Match` n'est pas gelé.** `readonly` retient TypeScript, pas JavaScript. Un appelant en JavaScript pur peut écrire dans une partie. `Object.freeze` coûterait peu ; je ne l'ai pas fait, parce que le plateau de l'Epic 1 ne le fait pas non plus et que je ne voulais pas introduire une différence entre les deux.
4. **Le refus porte l'action entière**, pas seulement son type. C'est pratique pour le journal, mais le jour où une action portera une main de cartes, le journal la répétera.
5. **L'affichage `play` ne dessine pas la grille.** À cette story la position ne change jamais, donc la grille n'apporterait rien. À la 2.3, quand une unité bougera, il faudra sans doute un avant et un après dessinés.
6. **Rien ne vérifie que la story et le code disent la même chose** — les événements de l'exemple de la story sont recopiés à la main.

## Ce qui n'a pas été fait

- **Rien n'est stagé ni commité.**
- La story reste 🔨 **EN COURS** : aucune relecture n'a encore été faite.
- Hors périmètre comme prévu : **le tour et ce qu'il donne** *(2.2)* · **le déplacement et l'attaque** *(2.3)* · **le déploiement** *(2.4)* · **le mat et la sanction** *(2.6 — `over` existe, seul l'abandon le pose)* · **l'historique complet** d'une partie, que personne ne garde encore.
