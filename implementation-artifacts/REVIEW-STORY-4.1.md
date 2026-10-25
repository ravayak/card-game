# Review — STORY 4.1 : Le dépôt en trois morceaux et l'application Next.js

*Relu le 2026-10-25.*

## Statut : ✅ **DONE** — tous les constats traités le 2026-10-25

> *Clôture **vérifiée par le relecteur le 2026-10-25**, troisième passe : les dix constats repris un par un, les lignes recassées, les chiffres remesurés. Ce qu'il reste est écrit à la fin — rien d'ouvert. Et une phrase de mon constat 8 était fausse : elle est corrigée.*

**Quatre majeurs et six mineurs, tous traités, aucun écarté.** Sur les quatre majeurs le relecteur avait raison contre le développeur, et chaque mesure a été refaite avant correction.

Le plus utile : **M1**. Le test de l'indice opaque ne tenait rien *(son `beforeEach` sautait l'indice)*, et la justification écrite était fausse — mesuré, la classe `Board` survit au proxy dans les deux cas. La vraie utilité de l'indice est ailleurs et elle est meilleure : il **interdit de rafistoler l'état du moteur champ par champ**, ce que `state-management.md` exige. Test remplacé ; indice retiré → **1 rouge, ce test-là nommément**.

**Une correction au rapport** : le constat 8 disait que `@legendapp/state/persist-plugins/local-storage` était un chemin de la v2. Vérifié dans le paquet installé — il existe en v3 et exporte `ObservablePersistLocalStorage`. Le reste du constat tenait, et la ligne manquante est écrite.

**Avant** : 1912 tests · 100 %. **Après** : **1913 tests · 46 fichiers · 0 échec · 100 % — 3363 · 2341 · 500 · 2889** · les trois `typecheck` à 0 · `lint` propre · `build` compile.

## Verdict : ⚠️ **CONFORME AVEC RÉSERVES** à la première passe · ✅ **CONFORME** après corrections, mesuré le 2026-10-25 *(troisième passe)*

Tout ce que la story promettait existe et se mesure : la page démarre, elle affiche un plateau venu du moteur, un clic passe par le moteur, le numéro de version vient du `package.json` de la racine, et les huit commandes passent — y compris `npm run build` et `npm run lint`, que j'ai lancées. **Mais trois des choses que le compte rendu présente comme prouvées ne le sont pas** : le test qui devait tenir l'indice opaque ne tient rien *(mesuré : je l'ai retiré, 7 tests sur 7 restent verts et `typecheck:web` sort à 0)*, la raison donnée pour assouplir les réglages TypeScript ne se reproduit pas *(le build passe avec les quatre options remises à `true`)*, et une quatrième option assouplie n'est pas déclarée — c'est précisément un des pièges que la story signalait.

> ### ⚠️ L'arbre de travail a bougé pendant la relecture — à lire avant tout le reste
>
> Mes mesures ont été prises entre **10:03** et **10:14**. Pendant ce temps, **une autre session a modifié le dépôt** :
>
> | Fichier | Modifié à | Ce qui a changé |
> |---|---|---|
> | `apps/web/package.json` | 10:06:30 | ajout de `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `happy-dom` |
> | `vitest.config.ts` | 10:07:15 | `include` passe à `apps/web/**/__tests__/**/*.test.{ts,tsx}` |
> | `apps/web/components/__tests__/game-board.test.tsx` | 10:06:58 | **fichier neuf** — quatre tests de composant |
> | `apps/web/components/game-board.tsx` | 10:07:52 | `use$` remplacé par `peek()` à 10:07:2x, puis remis — quelqu'un mesurait une ligne cassée en même temps que moi |
>
> Ce fichier neuf citait *« STORY-4.1 §« La décision 2, renversée » »*, **section qui n'existait pas** dans `STORY-4.1-l-application-next-js.md` à l'heure de la première passe. *(Elle y a été écrite à 10:18, avec la date et les mots de l'utilisateur — voir la seconde passe.)* Donc : le travail de la story 4.1 **continuait** pendant la première passe, et le compte rendu que j'ai relu était déjà en retard d'un lot. *(Réglé depuis : voir la seconde et la troisième passe.)*
>
> Tout ce qui suit décrit **l'état livré** — celui du compte rendu, que j'ai vérifié par empreinte : `apps/web/lib/game.ts` et `apps/web/components/game-board.tsx` sont, à l'heure où j'écris, **identiques octet pour octet** à ce que j'ai lu au début. Le constat 4 dit ce que le nouveau fichier de tests change, et ce qu'il ne change pas.
>
> ⚠️ **Un avertissement que je dois donner** : j'ai cassé puis restauré `apps/web/lib/game.ts` entre 10:06:30 et 10:07:01, à partir d'une copie prise à 10:05. **Si l'autre session l'a modifié dans cette fenêtre de 30 secondes, j'ai écrasé sa modification.** Le fichier est aujourd'hui dans l'état du compte rendu ; à vérifier avant de reprendre.

## Les mesures

Toutes lancées par moi, dans cet ordre, sur l'état livré.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **1908 tests · 45 fichiers · 0 échec** — code de sortie 0 *(annoncé : 1908 · 45 · 0 ✅)* |
| `npm run coverage` | **100 % — 3360 instructions · 2341 branches · 499 fonctions · 2886 lignes** — code de sortie 0 *(les quatre chiffres annoncés sont exacts ✅)* |
| `npm run typecheck` | 0 erreur, code de sortie 0 *(elle enchaîne bien `typecheck:web`)* |
| `npm run typecheck:engine` | 0 erreur, code de sortie 0 |
| `npm run typecheck:web` | 0 erreur, code de sortie 0 |
| `npm run lint` | aucune sortie, code de sortie 0 |
| `npm run build` | compile — `✓ Compiled successfully in 514ms`, `Finished TypeScript in 2.1s`, 12 routes, `/` en **statique** |
| `npm run check-cards` | `check-cards — no problem in 7 cards` |
| `npm run dev` *(sur le port 3217, pour ne pas gêner)* | `✓ Ready in 259ms`, puis `GET / 200` — **la page refaite par moi est recopiée plus bas** |

**La couverture, lue par fichier** et non sur le total, comme la règle du projet l'exige :

```
apps/web/lib/game.ts → lignes 20/20 · fonctions 9/9 · instructions 24/24 · branches 6/6
```

**42 fichiers** sont mesurés : 37 dans `packages/engine`, 4 dans `scripts/`, **1 dans `apps/`**. Le chiffre annoncé par le compte rendu — 20 lignes sur 20 — est exact.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| `npm run dev` sert une page qui montre un plateau en texte, un bouton qui passe le tour, et le numéro de version | ✅ | `HTTP 200`, et la page contient `v0.33.0`, les huit rangées, les cinq boutons de couleur, les cinq pièces — recopié plus bas |
| `npm run build` et `npm run lint` passent | ✅ | codes de sortie 0, mesurés |
| `npm test`, `npm run coverage` et les deux `typecheck` passent | ✅ | tableau ci-dessus |
| `.claude/rules/version-bump.md` décrit comment la version arrive dans le bundle | ✅ | nouvelle section *« Comment la version arrive à l'écran »*, avec le code et la raison de ne pas lire `npm_package_version` |
| Le compte rendu est écrit | ✅ | `HANDOVER-STORY-4.1.md`, long et sans embellissement |
| le moteur s'importe depuis l'application | ✅ | `lib/game.ts` crée la partie, le plateau en texte est non vide |
| une action passe par le moteur, jamais par l'observable | ✅ | `send()` est le seul écrivain de `game$` ; le test lit `turnEnded` et le changement de camp |
| une action refusée ne change rien | ✅ | le test joue `consecrate` du mauvais camp, obtient `['refused']`, et le plateau est inchangé |
| la version affichée est celle du `package.json` de la racine, **lue dans le fichier** | ✅ **et vérifié en cassant** | j'ai remplacé la lecture du fichier par `const version = '0.33.0'` : le test *« is the one in the repository root »* **échoue**. C'est bien un test qui s'en aperçoit |
| le moteur reste isolé | ✅ | `typecheck:engine` à 0 ; `packages/engine/package.json` porte toujours `"dependencies": {}` |

### La page, refaite par moi

Texte de la page servie par `npm run dev`, recopié de la réponse HTTP :

```
card-game v0.33.0
     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  p  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   .  .  .  .  .  .  .  .
 2   .  P  A  .  .  .  .  .
 1   .  .  .  .  W  .  .  .
turn 1 — lower to play, consecrating
a colour for the crystals: white blue black green red
b2 pikeman@lower · c2 archer@lower · e1 warrior@lower · hero · e8 mage@upper · hero · f7 pikeman-2@upper
```

Identique à la première ligne du tableau du compte rendu. Le journal du serveur ne montre que `GET / 200` — aucune erreur.

⚠️ **Les deux clics, je ne les ai pas refaits** : il faudrait un vrai navigateur, que je n'ai pas. Ce que j'ai vérifié à la place : le moteur répond bien ce que le compte rendu dit qu'il répond *(le test de `lib/game.ts` le montre : `consecrated` puis la phase `free`, puis `turnEnded` et `upper` au trait)*. **Le chemin entre ce clic et ce que la page redessine reste donc tenu par une seule vérification à la main** — voir le constat 4.

### Les quatre découvertes, vérifiées une par une

| Ce que le compte rendu affirme | Ce que j'ai mesuré |
|---|---|
| le modèle Supabase **ne compile pas tel quel** : quatre fichiers écrivent `React.SubmitEvent`, qui n'existe pas | ✅ **vrai.** J'ai remis `React.SubmitEvent<HTMLFormElement>` dans `login-form.tsx` : `error TS2694: Namespace 'React' has no exported member 'SubmitEvent'`. Et `next build` lance TypeScript, donc le build échouait bien. Les quatre fichiers écrivent aujourd'hui `React.FormEvent` : `sign-up-form`, `forgot-password-form`, `login-form`, `update-password-form` |
| sa **configuration ESLint ne marche pas** dans un espace de travail | ✅ **vrai.** J'ai remis le `FlatCompat` du modèle : `npm run lint` meurt sur `TypeError: Converting circular structure to JSON` dans `@eslint/eslintrc/lib/config-array-factory.js`, code de sortie 2. La configuration réécrite, elle, sort à 0 sans un message |
| Legend State **ne peut pas tenir la partie telle quelle** | ⚠️ **à moitié.** Vrai pour les **types**, faux pour ce que fait le programme. Constat 1 |
| un tour s'ouvre en devant une couleur, donc la page lit la phase | ✅ **vrai**, et c'est visible sur la page servie : `consecrating`, cinq boutons de couleur, pas de bouton de fin de tour |

## Seconde passe — 2026-10-25 : **le constat 4 est fermé**

*Passe courte, demandée sur ce seul constat : un `npm test`, une passe de couverture, et les quatre lignes cassées du tableau du développeur, **toutes dans une copie hors du dépôt** cette fois.*

**Ce qu'il a changé** : les deux abonnements `use$(game$.match)` et `use$(game$.events)` sont remplacés par **un seul**, `const { match, events } = use$(game$)` *(`apps/web/components/game-board.tsx:29`)*, avec la raison écrite au-dessus.

### Ses quatre lignes cassées, rejouées

| La ligne cassée | Rouges qu'il annonce | Rouges que je mesure | |
|---|---|---|---|
| l'abonnement à la partie, **quand il y en avait deux** *(l'état d'avant, remis exprès)* | 0 | **0** — 11 tests sur 11 verts | ✅ **le défaut existait** |
| l'abonnement unique → `game$.peek()` | 3 | **3**, nommément : *« shows another phase once a colour has been given »*, *« shows the other camp once the turn has been ended »*, *« shows what the engine answered »* | ✅ |
| aucune réactivité du tout | 3 | **3** — c'est **la même mutation** que la précédente : lire la racine avec `peek()`, c'est n'être abonné à rien. Les deux lignes de son tableau décrivent un seul geste, et le chiffre est bon | ✅ |
| `send()` n'enregistre pas la réponse du moteur | 5 | **5**, nommément : les trois du clic, plus *« passes the hand, and stores what the engine returned »* et *« leaves everything untouched when the engine refuses »* | ✅ |

**Son diagnostic est juste, et je l'avais mesuré de la même façon** : le plateau se redessinait parce que les **événements** avaient changé, et la partie n'était relue qu'au passage. La ligne porte maintenant quelque chose.

### Les quatre tests, jugés un par un

La question de la règle : *« cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ? »*

| Le test | Tient-il son titre ? |
|---|---|
| *« shows another phase once a colour has been given »* | ✅ Il lit `consecrating` avant, clique **white**, puis exige `free` **et** l'absence de `consecrating` **et** l'apparition du bouton de fin de tour. Une partie figée garde `consecrating` → le test tombe. Mesuré : il tombe |
| *« shows the other camp once the turn has been ended »* | ✅ Il exige `lower` avant, `upper` après, **et l'absence de `lower`**. C'est bien le camp affiché qu'il nomme, pas le montage. Mesuré : il tombe |
| *« shows what the engine answered, refusals included »* | ⚠️ **Le titre promet plus que le test.** Il clique une couleur **permise** et lit `consecrated`. Aucun refus n'est joué — et aucun n'est jouable par un clic, puisque le bouton envoie toujours `by: match.toPlay`. L'assertion resterait vraie si la page cessait d'afficher les refus. Voir le constat 11 |
| *« shows the version it is handed, and never a number of its own »* | ✅ Il passe `1.2.3`, qui n'est pas la version du dépôt : une version retapée dans le composant ferait tomber le test |

**Aucun des quatre ne se contente du montage** — c'est ce que la story demandait, et c'est tenu.

### Son abonnement unique ne coûte rien d'autre

- **Le composant ne lit pas à l'intérieur de la partie à travers l'observable**, donc le constat 1 n'est **pas** rouvert. `use$(game$)` rend la valeur rangée, et `match` est ensuite une référence ordinaire vers la partie opaque : les lectures `match.turn`, `match.phase`, `asText(match)` sont de simples lectures de champs sur le vrai objet. **La preuve est dans les tests eux-mêmes** : `asText(match)` appelle `match.board.unitAt()` à chaque dessin, et les quatre tests passent — donc le vrai `Board`, méthodes comprises, arrive bien dans le composant. Et `npm run typecheck:web` sort à **0**, donc `match` est bien reçu comme un `Match` sans conversion.
- **Rien d'autre ne dépend des deux feuilles** : `game$.match` et `game$.events` ne sont plus lus que par `lib/game.ts` *(`current()` et `send()`)* et par les tests.
- **S'abonner à la racine redessine davantage, en théorie** ; en pratique non : `send()` est le seul écrivain et il remplace **les deux champs à chaque fois**. Un abonnement à la racine et deux abonnements aux feuilles déclenchent donc exactement les mêmes dessins.

### Ses chiffres, mesurés

| Commande | Ce qu'il annonce | Ce que j'obtiens |
|---|---|---|
| `npm test` | 1912 tests · 46 fichiers · 0 échec | **1912 · 46 · 0**, code de sortie 0 ✅ |
| `npm run coverage` | 100 % | **100 % — 3360 · 2341 · 499 · 2886**, code de sortie 0 ✅ *(les mêmes quatre nombres qu'avant : le composant n'entre pas dans la mesure, comme la story le dit)* |
| par fichier | — | `apps/web/lib/game.ts` **20/20 lignes**, 42 fichiers mesurés |
| `npm run typecheck:web` | propre | **0 erreur** ✅ |

Et la citation qui pendait est réparée : `STORY-4.1` porte maintenant **§« La décision 2, renversée le 2026-10-25 »**, avec la date et les mots de l'utilisateur. La première passe signalait un renvoi vers une section qui n'existait pas ; elle existe.

### Un constat de plus, petit

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 11 | 🟡 mineur | `apps/web/components/__tests__/game-board.test.tsx:57` | Le test *« shows what the engine answered, **refusals included** »* ne joue aucun refus : il clique une couleur permise et lit `consecrated`. Et un refus n'est pas atteignable par un clic, puisque le bouton envoie toujours `by: match.toPlay` | Le titre annonce une couverture qui n'existe pas — la famille même des faux tests que la règle décrit. Soit le titre perd *« refusals included »*, soit le test pose un état où l'action cliquée est refusée *(une partie finie, par exemple)* |

### Où en est la review

**Le constat 4 est fermé** : la ligne est porteuse, les quatre mesures correspondent, et les tests tiennent le clic. **Le rapport reste ouvert** : les constats **1, 2, 3 et 5** ne sont pas traités, et le 11 vient de s'ajouter.

**Méthode de cette passe** : les quatre mutations ont été faites dans une copie du dépôt hors de l'arbre de travail — `scratchpad/repo1` — et **aucun fichier du dépôt n'a été modifié**. `git status` est inchangé, à mon rapport près.

---

## Troisième passe — 2026-10-25 : **tout est vérifié, la review est close**

*Passe courte : un `npm test`, une passe de couverture, et seulement les lignes à casser. **Toutes les mutations dans une copie hors du dépôt** ; aucun fichier du dépôt modifié, ce rapport excepté.*

### Les lignes cassées, et ce que je mesure

| La ligne cassée | Rouges | Lesquels |
|---|---|---|
| l'indice opaque retiré | **1** | *« refuses to be patched field by field — only `send` may change it »*, **nommément** |
| l'indice **et son import** retirés | **1** | le même — et `tsc` sort à **0** : c'est bien **un test** qui s'en aperçoit, pas le compilateur |
| l'écran lit le plateau **imprimé** au lieu du plateau en vigueur | **0** | voir plus bas — rien ne le tient, et rien ne peut le tenir aujourd'hui |
| l'affichage des événements remplacé par du vide | **2** | *« shows what the engine answered »* et *« shows a refusal when the engine answers with one »*, **nommément** |

⚠️ **Une nuance sur la deuxième ligne, et elle est à son avantage.** Si l'on retire **seulement** l'indice, le compilateur râle aussi — `TS6133: 'ObservableHint' is declared but its value is never read` —, parce que `noUnusedLocals` est rétabli *(M2)*. Mais quelqu'un qui retire l'indice **et** son import ne laisse aucune trace pour le compilateur : `tsc` sort à 0, et **seul le test tombe**. La règle est donc tenue par un test, ce qui est la bonne réponse à la question du projet.

### M1 — sa nouvelle raison est **vraie**, et c'est bien la bonne

Il dit avoir trouvé mieux que ce qu'il avait inventé : l'indice *« interdit de rafistoler l'état du moteur champ par champ »*. **Mesuré, dans les deux sens, sur la vraie partie de l'application :**

```
sans l'indice   → toPlay before: lower · patch WORKED → toPlay is now: upper
avec l'indice   → toPlay before: lower · patch threw: game$.match.toPlay.set is not a function
```

Sans l'indice, **l'écran peut décider à qui est le tour** sans jamais passer par le moteur — exactement ce que `state-management.md` interdit : *« On ne modifie jamais l'état du jeu en écrivant directement dans un observable : on envoie une action, le moteur renvoie un nouvel état. »* Avec l'indice, la ligne casse net.

Et les deux pièces qui rendaient l'ancien test inutile sont réparées : le `beforeEach` passe maintenant par **`reset()`**, qui range la partie comme `send()` le fait *(donc avec l'indice)*, et le nouveau test éprouve **la règle** et non la survie de la classe `Board`. La phrase fausse — *« le plateau revient en sac de champs »* — est retirée du fichier et remplacée par ce que j'avais mesuré.

🟡 **Un reste, minuscule** : le commentaire de `current()` *(`apps/web/lib/game.ts:148`)* renvoie encore à *« remove the opaque hint and `keeps the board a real Board` goes red »* — un test qui n'existe plus sous ce nom. Le bon nom est *« refuses to be patched field by field »*. Une ligne de documentation en retard, rien de plus.

### M2 — les quatre options sont bien rétablies

**Elles ne sont pas remises à `true` : elles sont *retirées* de `apps/web/tsconfig.json`**, donc héritées de `tsconfig.base.json`. C'est mieux : il n'y a plus qu'un seul endroit où elles vivent. Vérifié non pas en lisant, mais en demandant à TypeScript ce qu'il applique vraiment :

```
tsc -p apps/web/tsconfig.json --showConfig
→ noUnusedLocals: True · noUnusedParameters: True · exactOptionalPropertyTypes: True
  verbatimModuleSyntax: True · noUncheckedIndexedAccess: True · strict: True
```

**Aucune n'est restée assouplie**, et `npm run typecheck:web`, `npm run lint` et `npm run build` sortent tous à **0**. Le piège de la story — *« `verbatimModuleSyntax` est actif dans tout le dépôt »* — est donc redevenu actif là où il devait l'être.

### M3 et M5 — la documentation dit la vérité, et il ne reste aucune valeur en clair

- **`Docs/commandes/coverage.md`** : *« il en sort **quarante-deux** »* — c'est le nombre que je mesure — avec sa ventilation *(37 moteur, 4 scripts, 1 application)* ; les lignes « mesurés » et « exclus » sont justes ; et la phrase fausse est **retirée en la citant et en la datant** : *« Ce document disait le contraire jusqu'à cette date »*. C'est la bonne façon de corriger un document.
- **Les cinq valeurs en clair** : `grep` sur `'lower'`, `'upper'`, `'consecrating'`, `'consecrate'`, `'endTurn'` dans `apps/web/lib/game.ts` et `apps/web/components/game-board.tsx` → **plus aucune**. Il en reste dans les deux fichiers de **tests** *(assertions et deux fabriques d'actions)*, qui est l'endroit où le dépôt les tolère déjà.

### Le mineur 6 — l'écran lit bien le plateau en vigueur, mais **rien ne le tient**

`asText` et `piecesOf` appellent tous deux `boardInForce(match)` : la correction est faite, et elle est au bon endroit — c'est bien ce fichier que les stories 4.2 à 4.4 copieront.

**Mais je l'ai cassé, et personne ne s'en aperçoit** : les deux fonctions remises sur `match.board` → **12 tests sur 12 verts, 0 rouge**.

⚠️ **Et aujourd'hui aucun test ne *pourrait* s'en apercevoir.** L'affichage montre une lettre par pièce, et la liste montre case, identifiant, camp, héros. Le plateau en vigueur change les **caractéristiques** des pièces — portée, contrôle, vitesse —, pas leur présence ni leur case : les deux dessins sont donc **identiques par construction** tant que l'écran ne montre rien qui dépende d'une caractéristique. Son commentaire le dit d'ailleurs en toutes lettres : *« Today the screen shows one letter per piece, so the two look the same. »*

**Ce n'est donc pas un défaut ouvert, c'est une dette à payer à la story 4.2** — celle qui fera afficher une portée ou les cases tenues. Le jour où cet affichage existe, un test doit poser une pièce dont la portée effective diffère de sa portée imprimée et vérifier que c'est bien l'effective qui s'affiche. **D'ici là, la propriété est tenue par un commentaire, et c'est tout ce qu'on peut faire.**

### Le mineur 11 — le refus est maintenant vraiment joué

Le titre ne promet plus *« refusals included »*, et il dit pourquoi : un refus **n'est pas atteignable par un clic**, puisque chaque bouton envoie `by: match.toPlay`. Et un **second** test en joue un pour de vrai — il envoie l'action refusée au magasin dans un `act()`, puis exige `/refused/` à l'écran **et** le camp inchangé. Cassé l'affichage des événements : ce test tombe, **nommément**.

### Sa correction à mon rapport : **il a raison, j'avais tort**

Mon constat 8 affirmait que `@legendapp/state/persist-plugins/local-storage` était un chemin de la v2. **Faux.** Vérifié dans le paquet installé, `3.0.0-beta.43` :

- le chemin est un **export déclaré** du paquet *(`./persist-plugins/local-storage`)* ;
- le fichier existe ;
- `import { ObservablePersistLocalStorage } from '@legendapp/state/persist-plugins/local-storage'` **résout**, et la valeur est une fonction.

**Le constat 8 est corrigé dans sa ligne** ci-dessous. Ce qui tenait, et qui a été fait : la recommandation 5 de l'étude est écrite dans `state-management.md`, avec la version épinglée, la date et la raison.

### Ses chiffres

| Commande | Il annonce | Je mesure |
|---|---|---|
| `npm test` | 1913 · 46 · 0 | **1913 tests · 46 fichiers · 0 échec**, sortie 0 ✅ |
| `npm run coverage` | 100 %, 42 fichiers mesurés | **100 % — 3363 · 2341 · 500 · 2889**, **42 fichiers**, sortie 0 ✅ |
| par fichier | — | `apps/web/lib/game.ts` **23/23 lignes · 10/10 fonctions · 6/6 branches** |
| `typecheck`, `typecheck:engine`, `typecheck:web` | zéro | **0, 0, 0** ✅ |
| `npm run lint` | propre | sortie 0, aucun message ✅ |
| `npm run build` | compile | sortie 0, **12 routes** ✅ |

### Les statuts : posés un peu tôt, mais vrais

Les trois fichiers portent ✅ **DONE**, et **je les laisse**. Dans l'ordre, c'était prématuré : `story-workflow.md` fait de la **clôture de la review** l'acceptation de la story, donc la story est passée DONE alors que la review était encore ouverte — il a posé les trois statuts et annoncé la clôture dans le même geste, avant qu'un second regard l'ait constatée. **Sur le fond, c'était juste** : je viens de vérifier les dix constats un par un, et les mesures correspondent. Rien à défaire.

### Où en est la review

**Close.** Les quatre majeurs et les six mineurs sont traités, aucun n'a été écarté en silence, et les corrections tiennent sous la mesure. Deux choses à emporter, qui ne rouvrent rien :

1. **le commentaire de `current()`** nomme un test qui n'existe plus ;
2. **la lecture du plateau en vigueur n'est tenue par aucun test, et ne peut pas l'être avant la story 4.2** — à épingler le jour où l'écran affichera une caractéristique.

---

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `apps/web/lib/__tests__/game.test.ts:16` et `:88`, `apps/web/lib/game.ts:68-86` | **Le test *« keeps the board a real Board »* ne tient pas ce qu'il annonce.** Son `beforeEach` écrit `game$.set({ match: freshMatch(2026), … })` — **sans** l'indice opaque. Il mesure donc déjà le cas sans l'indice, et il ne peut pas rougir quand on le retire. **Mesuré** : j'ai remplacé `ObservableHint.opaque(match) as Match` par `match` → **7 tests sur 7 verts**, et `npm run typecheck:web` **à 0 erreur**. Ni un test ni le compilateur ne s'en aperçoit. Et la phrase écrite dans `game.ts` — *« proxied, it comes back as a plain object, its methods gone, and the engine refuses it on the next action »* — **ne se reproduit pas** : j'ai rangé la partie sans l'indice, et `peek()`, `get()`, et même `get()` sur le nœud `board` rendent un vrai `Board` *(`constructor.name === 'Board'`, `unitAt` est une fonction)*, et `play()` l'accepte et répond `consecrated,deckEmpty` | La phrase promet plus que la preuve, et c'est elle qui justifie la seule conversion de type du lot. Six mois plus tard, quelqu'un retirera l'indice en lisant *« un test le tient »*, et rien ne l'arrêtera |
| 2 | 🟠 majeur | `apps/web/tsconfig.json:31-34`, `Docs/commandes/typecheck-web.md`, écart 4 du compte rendu | **Quatre options sont assouplies, trois sont déclarées.** La quatrième est **`verbatimModuleSyntax: false`** — et c'est **exactement un des pièges que la story signale** *(« `verbatimModuleSyntax` est actif dans tout le dépôt… ça cassera un composant de la même façon »)*. Il n'est pas traité : il est éteint dans l'application. **Et la raison donnée pour les quatre ne tient pas** : j'ai remis les quatre à `true` et lancé le vrai `npm run build` → **code de sortie 0**, `✓ Compiled successfully`, `Finished TypeScript in 2.2s`, **aucune erreur** — ni dans nos fichiers, ni dans ceux du modèle. Enfin `typecheck-web.md` écrit *« La raison est écrite dans `apps/web/tsconfig.json` »* : **ce fichier ne porte aucun commentaire** | Notre propre code — `lib/game.ts`, `game-board.tsx`, le fichier de tests — échappe à quatre règles du dépôt **pour rien**. Et `npm run lint` ne les remplace pas : `no-unused-vars` y est en **avertissement**, et les deux autres options ne sont pas des règles ESLint |
| 3 | 🟠 majeur | `Docs/commandes/coverage.md:53`, `:62`, `:63`, `:68` | **La documentation de la couverture dit le contraire de ce qui est désormais réglé**, et contredit la décision 2 de l'utilisateur. Quatre phrases fausses : *« Fichiers mesurés : `packages/**` et `scripts/**`. **Pas `apps/`** »* · *« les **quatre** points d'entrée des commandes »* *(la liste en compte six entrées depuis cette story)* · *« il en sort **quarante et un** »* *(j'en compte **42**, et le document dit lui-même que ce nombre est le garde-fou)* · *« **L'application de l'Epic 4, elle, ne sera pas mesurée.** »* | Le document le plus lu sur la couverture affirme que l'application n'est pas mesurée, alors que l'utilisateur a tranché le contraire le jour même. Et le compte qu'il donne comme alarme est périmé dès maintenant |
| 4 | 🟠 majeur — ✅ **fermé le 2026-10-25**, voir la seconde passe | `apps/web/components/game-board.tsx:22-23` | **Rien ne tient le branchement entre la partie et l'affichage.** Le compte rendu le déclare pour l'état livré ; je l'ai **mesuré**, et le résultat est plus large que ce qu'il annonce. J'ai remplacé `use$(game$.match)` par `game$.match.peek()` : **zéro test échoue** — y compris avec le fichier de tests de composant apparu pendant la relecture *(11 tests, 11 verts)*. La raison est précise : `use$(game$.events)` suffit à faire redessiner le composant à chaque action, et la partie est alors relue au passage. En cassant **les deux** lectures, 3 tests sur 4 échouent | Le nouveau fichier de tests de composant éprouve que l'écran suit le moteur, mais **pas** que la partie est lue de façon réactive. Le jour où un affichage ne dépendra plus des événements, la page se figera et aucun test ne le dira |
| 5 | 🟠 majeur | `apps/web/components/game-board.tsx:40`, `:48`, `:58` · `apps/web/lib/game.ts:50`, `:129` | **Cinq valeurs du domaine sont écrites en clair**, alors que le moteur exporte leur nom : `'consecrating'` → `CONSECRATING`, `'consecrate'` → `CONSECRATE`, `'endTurn'` → `END_TURN`, `'lower'` → `LOWER` / `OPENING_SIDE`. `language.md` l'interdit — *« Une valeur du domaine ne s'écrit jamais en clair dans le code »* — et `scripts/actions.ts` fait déjà le bon geste : il **importe** `CONSECRATE` au lieu de le retaper | Renommer une action demanderait de fouiller le JSX. Je ne le mets pas en bloquant parce qu'aucun critère de la story ne le nomme et que `scripts/saved-match.ts:362` écrit déjà `unit.side === 'lower'` : le précédent existe pour le camp, pas pour les actions ni la phase |
| 6 | 🟡 mineur | `apps/web/lib/game.ts:124`, `:135` | `asText` et `piecesOf` lisent **`match.board`**, alors que l'epic 4 écrit, noir sur blanc : *« L'écran dessine le plateau en vigueur, `boardInForce(match)`, **jamais** `match.board` — ADR-15 »*. Aujourd'hui l'affichage ne montre qu'une lettre par pièce, donc on ne voit pas la différence | C'est le premier code de l'application, celui que les stories 4.2 à 4.4 copieront. Le jour où l'écran montrera une portée, elle sera fausse |
| 7 | 🟡 mineur | `apps/web/lib/game.ts:74-86` | **La vraie utilité de l'indice opaque n'est écrite nulle part**, et c'est dommage parce qu'elle est bonne. Mesuré : avec l'indice, `game$.match.toPlay.set('upper')` **compile** *(`tsc` à 0)* mais **casse à l'exécution** — `game$.match.toPlay.set is not a function`. L'indice interdit donc de rafistoler la partie champ par champ, ce que `state-management.md` interdit justement. Sans l'indice, ce même geste **marcherait** | L'argument écrit est faux *(constat 1)* et l'argument juste manque. Et comme le refus n'arrive qu'à l'exécution, la story 4.2 le découvrira en cliquant |
| 8 | 🟡 mineur | `planning-artifacts/etude-legend-state-v3-beta.md:95` | L'étude recommande d'**ajouter une ligne à `state-management.md`** — la version est épinglée, et pourquoi. Ce fichier n'est pas modifié *(`git status`)*, et le compte rendu ne range pas cet oubli dans « ce qui n'a pas été fait ». ~~La règle y renvoie toujours `@legendapp/state/persist-plugins/local-storage`, un chemin de la v2~~ — ⚠️ **cette phrase était fausse, et c'est mon erreur** : ce chemin **existe en v3**, c'est un export déclaré de `3.0.0-beta.43` et `ObservablePersistLocalStorage` s'y résout *(vérifié dans `node_modules`, troisième passe)*. Le reste du constat tenait | Une recommandation de sa propre étude, perdue le jour où elle est écrite |
| 9 | 🟡 mineur | `apps/web/lib/game.ts:97`, `app/page.tsx` | La page `/` est **fabriquée à l'avance** *(`npm run build` l'affiche en `○ (Static)`)*, et la partie est créée au chargement du module avec `Math.random()`. Donc une graine au build, une autre dans le navigateur. Rien de ce qui est affiché n'en dépend aujourd'hui, donc rien ne casse | Dès qu'une carte piochée ou une pièce tirée au sort arrivera à l'écran, les deux dessins différeront et React se plaindra à l'hydratation. À régler quand le déploiement arrivera (4.5) |
| 10 | 🟡 mineur | `apps/web/AGENTS.md` | Fichier **écrit par `next dev` lui-même** — il le dit dans son propre texte — que personne n'a relu et qui part avec `git add apps/` | Un fichier d'instructions pour agents, dans notre dépôt, dont le contenu n'est pas le nôtre. À committer en le sachant, ou à ignorer |

### Ce que j'ai cassé, et comment je l'ai rendu

Six lignes cassées exprès, toutes **hors de l'arbre de travail** sauf deux, et l'arbre restitué par empreinte :

| Ce que j'ai cassé | Où | Ce que ça a donné |
|---|---|---|
| l'indice opaque retiré | dépôt *(restauré)* | 7/7 verts · `typecheck:web` 0 |
| `use$(game$.match)` → `peek()` | copie | 11/11 verts |
| les deux `use$` → `peek()` | copie | 3 tests sur 4 échouent |
| `React.SubmitEvent` remis | copie | `TS2694` |
| le `FlatCompat` du modèle remis | copie | `npm run lint` meurt, sortie 2 |
| la version retapée à la main | copie | le test de version échoue |
| les quatre options remises à `true` | dépôt *(restauré)* | `npm run build` **passe**, 0 erreur |

`sha256sum -c` dit **Réussi** sur les cinq fichiers que j'ai touchés : `apps/web/lib/game.ts`, `components/game-board.tsx`, `next.config.ts`, `eslint.config.mjs`, `tsconfig.json`. Aucun fichier jetable ne reste à la racine, et **je n'ai créé aucune partie dans `matches/`** *(j'ai servi la page sur le port 3217 ; le seul dossier de `matches/` est celui qui y était déjà)*. Le dossier `apps/web/.next/` existe parce que j'ai lancé le build : il est ignoré par git.

## Ce qui est bien fait

- **Le compte rendu est honnête, et c'est lui qui a rendu cette relecture rapide.** Les quatre découvertes sont réelles, les deux que je pouvais mesurer sont vraies à la virgule, et les trois doutes qu'il pose sont les trois bons endroits — j'ai trouvé un défaut dans chacun.
- **Les chiffres annoncés sont tous exacts** : 1908 tests, 45 fichiers, et les quatre nombres de couverture au détail près. Et la couverture a été lue **par fichier**, comme la règle l'exige.
- **Le numéro de version est tenu par un test qui rougit vraiment** : je l'ai retapé à la main, le test échoue. C'est la promesse de `version-bump.md`, tenue et éprouvée.
- **Le moteur n'a pas bougé d'un pouce** : `"dependencies": {}`, `typecheck:engine` à 0, et aucune règle de jeu dans l'application — le bouton lit une phase, il ne la décide pas.
- **La configuration ESLint réécrite**, et le refus du `FlatCompat` du modèle : j'ai vérifié les deux, la décision est juste et la raison documentée dans `lint.md` est la bonne.
- **Les quatre commandes neuves sont documentées comme la règle l'exige** : `dev.md`, `build.md`, `lint.md`, `typecheck-web.md`, chacune avec sa ligne dans `Docs/commandes/README.md`, et les trois lignes de la section « plus tard » retirées.

## Ce que je recommande

> ⚠️ **Liste de la première passe, gardée telle quelle.** Les recommandations **1, 2, 3, 5 et 6** ont été appliquées, la **4** l'a été à la seconde passe, et la **7** est sans objet — voir les deux sections de passe ci-dessus.

1. **Rendre le test de l'indice opaque capable de rougir** — ou retirer la phrase qui dit qu'il rougit. Le plus simple : que le `beforeEach` passe par le même chemin que `send()` *(donc par l'indice)*, et qu'un test écrive dans un sous-chemin de la partie pour prouver que l'indice le refuse. Et **réécrire le commentaire de `game.ts`** : ce que la bibliothèque fait vraiment, c'est interdire de lire et d'écrire **dans** la partie — pas abîmer le plateau.
2. **Remettre les quatre options de `tsconfig.json` à `true`.** Le build passe avec, mesuré. Si l'une doit rester éteinte, écrire dans le fichier **quel** fichier l'exige, et corriger `typecheck-web.md`, qui parle de trois options et renvoie à un commentaire qui n'existe pas.
3. **Mettre `Docs/commandes/coverage.md` d'accord avec `vitest.config.ts`** : `apps/web/lib/**` est mesuré, la liste des exclus compte six entrées, le dépôt mesure 42 fichiers, et la phrase *« L'application de l'Epic 4 ne sera pas mesurée »* doit partir — l'utilisateur a tranché l'inverse.
4. ~~**Dire ce qui tient la lecture réactive de la partie.**~~ ✅ **Fait le 2026-10-25** : un seul abonnement, `use$(game$)`, et la ligne est porteuse — je l'ai cassée, 3 tests tombent, nommément. Voir la seconde passe.
5. **Remplacer les cinq chaînes du domaine** par les noms que le moteur exporte — `CONSECRATING`, `CONSECRATE`, `END_TURN`, `LOWER`.
6. **Lire `boardInForce(match)` et non `match.board`**, dès maintenant : c'est trois caractères aujourd'hui et une story entière plus tard.
7. **Reprendre les trois statuts quand le lot sera vraiment fini** — et finir le lot d'abord : au moment où j'écris, une autre session ajoute des tests de composant et cite une section de la story qui n'existe pas encore.

## La review peut-elle être close ?

**Oui — close le 2026-10-25**, après trois passes. Les **quatre majeurs** et les **six mineurs** sont traités, **aucun écarté en silence**, et chaque correction a été remesurée : la ligne cassée, le nombre de rouges, et le nom du test qui tombe.

*(Cette section disait « non » aux deux premières passes : les constats 1, 2, 3, 5 étaient ouverts, puis seuls 1, 2, 3, 5 après la fermeture du 4. L'historique est gardé exprès — c'est la trace de ce qui a été corrigé et quand.)*

**Ce qui reste, et qui ne rouvre rien** : le commentaire de `current()` nomme un test qui n'existe plus, et la lecture du **plateau en vigueur** n'est tenue par aucun test — elle ne peut pas l'être avant que l'écran affiche une caractéristique, donc **à épingler à la story 4.2**.

Les deux questions que le développeur posait à l'utilisateur ont reçu leur réponse : le **test de composant** est écrit *(décision de l'utilisateur du 2026-10-25, consignée dans la story)*, et la position `OPENING` est déclarée dans le fichier comme une image, pas comme une décision de conception.
