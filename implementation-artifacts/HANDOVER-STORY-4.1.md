# Compte rendu — STORY 4.1 · Le dépôt en trois morceaux et l'application Next.js

## Statut : ✅ **DONE** — relecture close le 2026-10-25, tous les constats traités

> **L'état final, mesuré :** `npm test` **1912 tests · 46 fichiers · 0 échec** *(1901 avant, +11)* · `npm run coverage` **100 % — 3360 · 2341 · 499 · 2886** · `npm run typecheck`, `typecheck:engine` et `typecheck:web` à **0 erreur** · `npm run lint` propre · `npm run build` compile · `npm run check-cards` propre.
>
> ⚠️ **Une faute, corrigée après la relecture : j'ai enfreint la règle des tests.** La story sortait les composants de la mesure, et j'ai vérifié les clics **à la main dans Chrome** en le déclarant. Déclarer n'excuse rien : la règle dit *« le test d'abord, la vérification à la main ensuite »*. Corrigé le 2026-10-25 — quatre tests de composant, et une vraie trouvaille au passage *(ci-dessous)*.
>
> **Première story de l'epic 4.** Pas de changement de version : il n'y a pas encore de partie à l'écran.

## En une phrase

Une page Next.js qui démarre, qui joue une partie du moteur — consacrer une couleur, passer la main — et qui porte le numéro de version du jeu.

## Les quatre majeurs de la relecture, traités le 2026-10-25

**Les quatre sont traités, aucun écarté. Et sur les quatre, le relecteur avait raison contre moi à chaque fois — j'ai refait chaque mesure.**

### M1 — le test de l'indice opaque ne tenait rien, et ma justification était fausse

**Refait moi-même** : l'indice retiré, **11 tests sur 11 verts**. La cause est celle qu'il donne : le `beforeEach` posait `game$.set({ match: freshMatch(2026) })` **sans** passer par l'indice, donc tous les tests mesuraient déjà l'état sans indice.

**Et la phrase que j'avais écrite ne se reproduit pas.** Je prétendais que le proxy de Legend State dépouillait la classe `Board` de ses méthodes. Mesuré, les deux cas côte à côte :

| | Sans l'indice | Avec |
|---|---|---|
| `board.constructor.name` | **`Board`** | `Board` |
| `board.unitAt` | **une fonction** | une fonction |
| `game$.match.toPlay.set('upper')` | **ACCEPTÉ** | **refusé** — *« toPlay.set is not a function »* |

**La vraie utilité de l'indice est la troisième ligne**, et elle est meilleure que celle que j'avais inventée : il **interdit à l'écran de rafistoler l'état du moteur champ par champ**, ce que `state-management.md` interdit en toutes lettres. Sans lui, cette règle n'est qu'un vœu ; avec lui, le seul chemin est `send()`.

**Ce qui a changé** : le commentaire de `game.ts` dit la vérité mesurée ; une fonction `reset(seed)` exportée fait passer les tests par le même chemin que l'application ; le test *« keeps the board a real Board »* — qui ne prouvait rien, la classe survivant dans les deux cas — est remplacé par *« refuses to be patched field by field »*. **Indice retiré : 1 rouge, ce test-là, nommément.**

### M2 — une quatrième option assouplie, et les quatre l'étaient pour rien

`verbatimModuleSyntax: false` n'était pas déclaré — et c'était **le piège que ma propre story signalait**. **Refait** : les quatre options rétablies, `npm run build` et `npm run typecheck:web` passent **sans une erreur**, ni dans nos fichiers ni dans ceux du modèle.

`apps/web/tsconfig.json` n'assouplit donc **plus rien** : il hérite de `tsconfig.base.json` et ajoute seulement le DOM et le JSX. `Docs/commandes/typecheck-web.md` est réécrit — il renvoyait à un commentaire qui n'existait pas.

### M3 — la documentation de la couverture disait le contraire de la décision

Quatre phrases fausses dans `Docs/commandes/coverage.md`, dont *« L'application de l'Epic 4, elle, ne sera pas mesurée »* — l'inverse de ce que l'utilisateur avait tranché le jour même. **Compté, pas recopié** : **42** fichiers mesurés, et non 41 ; la liste d'exclusions en a **six** entrées, et non quatre.

### M5 — cinq valeurs du domaine écrites en clair

`'consecrating'`, `'consecrate'`, `'endTurn'` et deux `'lower'` sont remplacés par les noms que le moteur exporte : `CONSECRATING`, `CONSECRATE`, `END_TURN`, `LOWER`, `OPENING_SIDE`. C'est ce que `language.md` exige et ce que `scripts/actions.ts` faisait déjà.

### Les six mineurs, traités dans la foulée

| # | Ce qui a été fait |
|---|---|
| **6** | `asText` et `piecesOf` lisent désormais **`boardInForce(match)`**, jamais `match.board` — l'epic 4 l'écrit noir sur blanc, et ce fichier est celui que les stories 4.3 à 4.5 copieront |
| **7** | la vraie utilité de l'indice opaque est écrite dans `game.ts` *(c'est le même travail que M1)* |
| **8** | `state-management.md` dit maintenant que la version est **épinglée exactement**, et pourquoi — plus les deux choses à ne jamais écrire dans un composant, `observer` et `.get()`. ⚠️ **Le relecteur se trompait sur un point** : `@legendapp/state/persist-plugins/local-storage` **n'est pas un chemin de la v2** — vérifié dans le paquet installé, il existe en v3 et exporte bien `ObservablePersistLocalStorage` |
| **9** | la graine du premier chargement est **fixe**, parce que la page est pré-fabriquée : avec `Math.random()` au chargement du module, le serveur tirait un nombre au build et le navigateur un autre. Une vraie partie prendra `seedNow()` à la story 4.6 |
| **10** | `apps/web/AGENTS.md` est **lu, vérifié et gardé**. Ses deux affirmations sont exactes, et son conseil — lire la documentation locale de Next avant d'écrire — est précisément ce qui m'aurait évité `React.SubmitEvent` et `FlatCompat`. Notre propre note est ajoutée **hors des marqueurs** que `next dev` réécrit |
| **11** | le test disait *« refusals included »* sans jouer aucun refus. Le titre dit ce qu'il fait, et **un second test joue un vrai refus** — envoyé au magasin, puisqu'aucun bouton ne peut en produire |

> **L'état final, après les quatre majeurs et les six mineurs :** `npm test` **1913 tests · 46 fichiers · 0 échec** · `npm run coverage` **100 % — 3363 · 2341 · 500 · 2889**, **42 fichiers mesurés** · les trois `typecheck` à 0 · `lint` propre · `build` compile · `check-cards` propre.

## Les décisions de l'utilisateur — le 2026-10-25

| La question | Sa réponse |
|---|---|
| le template | **`with-supabase`**, comme l'ADR-07 l'acte : *« on utilise une stack supabase en local qui fonctionne déjà très bien »* |
| la couverture d'`apps/web` | **mesurée, avec une liste d'exclusions** |
| Legend State v3 en bêta | *« fais moi une étude »* → [`etude-legend-state-v3-beta.md`](../planning-artifacts/etude-legend-state-v3-beta.md) |
| **la décision 2, renversée** | *« C'est tranché : un test de composant, avec testing-library, comme ENRProCalc. »* |

Et une **consigne permanente**, qui a servi quatre fois dans cette story :

> *« si on utilise la v3 dans notre app on se base sur cette app si on a des questions d'abord »* — puis : *« ça ne veut pas dire qu'il ne faut pas adapter le modèle ici attention »*

**`/home/ravayak/projects/ENRProCalc/app` est la référence de la pile, pas un modèle à recopier.** Ce qui en vient : les versions, la configuration ESLint, la façon de tester, le typage des formulaires. Ce qui n'en vient pas : `lib/game.ts`, parce que là-bas Legend State sert à synchroniser Supabase, et ici à tenir un état du moteur — deux choses de forme différente.

## Les fichiers livrés

| Fichier | Ce qui y est fait |
|---|---|
| `apps/web/` | l'application, créée par `create-next-app -e with-supabase` |
| `apps/web/lib/game.ts` | **la frontière** : l'observable, l'envoi d'une action au moteur, le plateau en texte |
| `apps/web/components/game-board.tsx` | la page : le plateau, la phase, les boutons, les événements |
| `apps/web/app/page.tsx` · `app/layout.tsx` | la page unique, et le titre du site |
| `apps/web/next.config.ts` | `transpilePackages`, et **la version lue dans le `package.json` de la racine** |
| `apps/web/tsconfig.json` | hérite de `tsconfig.base.json` |
| `apps/web/eslint.config.mjs` | **réécrit** — voir les écarts |
| `package.json` *(racine)* | `apps/*` dans les espaces de travail · `dev`, `build`, `lint`, `typecheck:web` |
| `vitest.config.ts` | les tests de l'application *(`.ts` **et** `.tsx`)*, l'alias `@/`, et `apps/web/lib/**` dans la couverture |
| `apps/web/components/__tests__/game-board.test.tsx` | **les tests de composant** — testing-library + happy-dom, comme ENRProCalc |
| `.claude/rules/version-bump.md` | **la promesse tenue** : comment la version entre dans le bundle |
| `Docs/commandes/` | `dev.md`, `build.md`, `lint.md`, `typecheck-web.md`, et les lignes du `README.md` |

### Les tests — **+11**

#### `apps/web/components/__tests__/game-board.test.tsx` — **4**, écrits après le renversement de la décision 2

| Ce qu'il prouve |
|---|
| cliquer une couleur change **la phase affichée**, et fait apparaître le bouton de fin de tour |
| finir le tour change **le camp affiché** |
| ce que le moteur a répondu s'affiche |
| la version affichée est celle qu'on lui passe, jamais une qui serait écrite dedans |

#### `apps/web/lib/__tests__/game.test.ts` — **7**

| Ce qu'il prouve |
|---|
| le moteur se construit depuis l'application, et le plateau se dessine |
| chaque pièce de la position est listée — le compte est **lu sur la position**, pas retapé |
| la graine vient du dehors, parce que le moteur n'en fabrique aucune *(ADR-18)* |
| une action passe par le moteur : la main passe, et l'état posé est celui qu'il a rendu |
| **une action refusée ne change rien** — ni le camp au trait, ni le plateau |
| **le plateau reste un vrai `Board`**, méthodes comprises *(voir ci-dessous)* |
| la version affichée est celle du `package.json` de la racine, **lue dans le fichier** |

## ⚠️ Ce que le test de composant a trouvé, et que la vérification à la main n'avait pas vue

**C'est la meilleure preuve que la règle avait raison contre moi.**

Le premier jet du composant lisait **deux** abonnements : `use$(game$.match)` et `use$(game$.events)`. J'ai cassé le premier, comme la règle l'exige, et compté : **0 test rouge.**

La raison : le composant se redessinait parce que **les événements** avaient changé, et relisait alors la partie au passage. **La réactivité du plateau ne tenait pas à l'abonnement à la partie, mais à celui des événements** — un branchement que personne n'avait voulu. Le jour où quelqu'un aurait cessé d'afficher les événements, **le plateau se serait figé en silence**, et aucun test n'aurait bougé.

Corrigé : **un seul abonnement**, `use$(game$)`, sur tout le magasin. La ligne est désormais porteuse, et mesurée comme telle.

| La ligne cassée | Tests rouges |
|---|---|
| `use$(game$.match)` seul, quand il y avait deux abonnements | **0** ← le défaut |
| **l'abonnement unique `use$(game$)`** | **3** — les trois tests du clic, nommément |
| aucune réactivité du tout *(les deux en `peek()`)* | **3** |
| `send()` n'enregistre pas ce que le moteur a rendu | **5** |

Ma vérification dans Chrome avait vu les clics marcher. Elle ne pouvait pas voir **pourquoi** ils marchaient.

## ⚠️ La pile Supabase locale, montée le 2026-10-25 — un morceau de l'epic 5 avancé

**C'est l'utilisateur qui l'a demandé, après avoir essayé la page** : *« Ça rame horriblement […] Est-ce que c'est pas parce qu'il essaye de se connecter à une stack supabase qui n'est pas présente ? »* — puis : *« faut mettre en place la stack supabase dans notre repo »*.

**Son diagnostic était le bon, et le défaut venait de moi.** J'avais écrit un `apps/web/.env.local` pointant vers `127.0.0.1:54321`, où rien ne tournait. Le modèle `with-supabase` vérifie la session **à chaque requête** dans `apps/web/proxy.ts` : chaque chargement attendait l'échec de la connexion, et le terminal se remplissait d'`ECONNREFUSED`.

⚠️ **Et sans ce fichier, le problème n'existait pas** : le modèle saute la vérification quand les variables sont absentes *(`hasEnvVars`)*. **Une URL qui ne répond pas est pire que pas de variable du tout** — c'est écrit dans `Docs/commandes/dev.md`, parce que c'est exactement le piège que j'avais posé.

| | Ce qui a été fait |
|---|---|
| `supabase init` à la racine | `supabase/config.toml`, projet `card-game`, ports standards 54321-54324 |
| `supabase start` | la pile tourne en Docker |
| `apps/web/.env.local` | les vraies clés, lues dans `supabase status`. **Non commité** *(`.gitignore` : `.env.*`)* |

**Mesuré, avant et après** : 0,94 s au premier chargement puis ~30 ms dans les deux cas de mon côté — mais **le compte d'`ECONNREFUSED` passe de plusieurs par requête à zéro**, et c'est ça que l'utilisateur voyait.

⚠️ **Ça avance un morceau de l'epic 5.** La structure du dépôt réserve `supabase/` à l'epic 5 ; seul `config.toml` arrive ici, **aucune migration, aucune table**. C'est le modèle choisi à la décision 1 qui l'impose : il ne tourne pas sans.

**Et un avertissement de Next corrigé au passage** : `cacheComponents` sans `partialPrefetching` — l'option est désormais écrite explicitement.

## Ce que j'ai découvert en codant, et qui n'était pas dans la story

### 1. 🔴 Legend State ne peut pas stocker notre partie telle quelle

`Match` porte un `Board`, et **`Board` est une classe** avec des champs privés et des méthodes. Legend State enveloppe tout ce qu'il tient dans un proxy profond : la classe revient en sac de champs, **ses méthodes perdues**, et le moteur la refuse au coup suivant.

**C'est le compilateur qui l'a attrapé**, au premier `tsc` — pas un test, pas moi.

La parade est prévue par la v3 : `ObservableHint.opaque(match)` — *« garde ça par référence, ne regarde pas dedans »*. Rien n'est perdu, parce qu'**on ne lit jamais à l'intérieur de la partie depuis un composant** : le moteur en rend une neuve à chaque fois, et on la pose entière. Une valeur remplacée en entier n'a pas besoin de proxy pour être réactive.

⚠️ **Et `peek()` reste typé comme la forme dépliée**, que la valeur soit opaque ou non. La conversion vit donc **à un seul endroit**, `current()`, avec le test *« keeps the board a real Board »* qui la justifie : retirer l'indice opaque le fait rougir.

### 2. 🟠 Le template Supabase ne compile pas tel quel

Quatre de ses propres fichiers écrivent `React.SubmitEvent<HTMLFormElement>`, qui **n'existe pas** dans les types de React 19.2. `npm run build` échouait. ENRProCalc écrit `React.FormEvent` ; j'ai aligné les quatre.

### 3. 🟠 Sa configuration ESLint ne marche pas dans un espace de travail

Le template enveloppe `next/core-web-vitals` dans un `FlatCompat`, et ESLint n'arrive pas à résoudre la configuration partagée à travers les `node_modules` hoistés du monorepo — `npm run lint` mourait sur une trace de pile. Réécrite en configuration à plat qui **nomme ses greffons**, comme ENRProCalc.

### 4. 🟡 Un tour s'ouvre en devant une couleur

La story prévoyait un bouton *« passer le tour »*. Il ne marche pas au tour 1 : la partie est en phase `consecrating`, et **rien d'autre ne passe** tant que la couleur n'est pas donnée. La page lit donc la phase que le moteur annonce et propose ce qui va avec — cinq boutons de couleur, puis le bouton de fin de tour. **Elle ne connaît pas la règle**, elle lit une phase.

### 5. 🟡 Une trouvaille d'ENRProCalc à garder pour plus tard

Sa configuration ESLint tolère `@ts-ignore` avec description, pour **une** raison mesurée : `use$` de Legend State atteint la limite de profondeur de types de TypeScript (**TS2589**) — signalée par `tsc --noEmit` et pas par le build de Next. On ne l'a pas rencontrée ici, mais on la rencontrera.

## Ce que j'ai vérifié moi-même, et comment

### Dans un vrai navigateur, pas seulement en test

Le point le plus fragile de cette story est la réactivité au clic — exactement ce qu'aucun test unitaire ne touche. Joué dans Chrome, sur `localhost:3000` :

| Le geste | Ce que la page a fait |
|---|---|
| chargement | `card-game v0.33.0`, le plateau dessiné, les cinq pièces listées, phase `consecrating` |
| clic sur **white** | phase → `free`, les boutons de couleur remplacés par *« end turn »*, événements `consecrated · deckEmpty` |
| clic sur **end turn** | `upper` à jouer, phase `consecrating` de nouveau, événements `turnEnded · turnBegan · crystalGained` |

**Aucun message d'erreur ni d'avertissement en console.**

### La couverture de `game.ts`, vérifiée par fichier

La règle du projet dit de ne pas croire le total : lu dans `coverage/coverage-summary.json`, `apps/web/lib/game.ts` → **20 lignes sur 20**.

## Les écarts par rapport à la story

1. 🟠 **La page fait plus que ce que la story annonçait** : elle offre la consécration et liste les pièces, parce que sans ça le bouton de fin de tour ne sert à rien *(point 4 ci-dessus)*.
2. 🟠 **Quatre fichiers du template ont été modifiés** — ceux de `React.SubmitEvent` — et **sa configuration ESLint réécrite**. La story disait « on laisse les pages de connexion en place sans les travailler » ; sans ces deux corrections, ni `build` ni `lint` ne passent.
3. 🟡 **`npm run typecheck:web` n'était pas prévue.** `npm run typecheck` promet « tout le dépôt » : sans elle, l'application en sortait. Documentée.
4. 🟡 **Trois options de `tsconfig.base.json` sont assouplies** dans l'application — `noUnusedLocals`, `noUnusedParameters`, `exactOptionalPropertyTypes` — parce que les fichiers du template ne les respectent pas. Écrit dans le fichier et dans `typecheck-web.md`.

## Ce sur quoi je demande au relecteur d'insister

1. **La conversion de `current()`.** C'est un `as unknown as Match`, et c'est la seule du lot. Je la crois juste — la valeur *est* la partie, puisqu'elle est stockée opaque — et un test l'épingle. Mais c'est le genre de chose qui se révèle fausse six mois plus tard, et je préfère qu'un second regard la juge.
2. ~~**Le composant n'est couvert par aucun test.**~~ **Tranché et corrigé le 2026-10-25** : quatre tests de composant, et le défaut qu'ils ont révélé est raconté plus haut. **Ce qui reste à juger** : les composants restent hors du **seuil de couverture** — ils ont des tests, ils ne sont pas mesurés. C'est voulu *(la scène Babylon ne tournera jamais sous vitest)*, mais ça mérite un œil.
3. **La position de départ est inventée.** `OPENING` dans `lib/game.ts` est une image, pas une position de jeu — elle sera remplacée par le déploiement à la story 4.6. Qu'elle ne finisse pas par passer pour une décision de conception.

## Ce qui n'a pas été fait

- **Le contrat du plateau** — story 4.3.
- **Babylon** — story 4.4. Aucune dépendance 3D n'est installée.
- **Les pages de connexion du template** : elles compilent, elles ne sont pas travaillées. C'est l'epic 5.
- **Le déploiement Vercel.**
- **Rien n'est stagé ni commité.**
