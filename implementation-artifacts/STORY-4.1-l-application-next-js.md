# STORY 4.1 · Le dépôt en trois morceaux et l'application Next.js

## Statut : ✅ **DONE** — relecture close le 2026-10-25

*Première story de l'[Epic 4](../planning-artifacts/EPIC-04-application-et-plateau.md).*

## En une phrase

Une page Next.js qui démarre, qui affiche **un état venu du moteur**, et qui porte le numéro de version du jeu — rien de plus, mais tout ce qui suit s'y branche.

## Ce qui existe déjà, et qu'il ne faut pas refaire

**« Le dépôt en trois morceaux » est à moitié fait.** Le titre de la story vient de l'epic, écrite avant les epics 1 à 3.

| | État |
|---|---|
| `packages/engine` · `packages/rules` · `packages/cards` | **existent**, à 100 % de couverture |
| `npm workspaces` à la racine | **existe** — `"workspaces": ["packages/*"]` |
| `tsconfig.base.json` partagé, mode strict | **existe** |
| `apps/web` | **n'existe pas.** C'est tout le travail de cette story |

Donc : on ajoute `"apps/*"` aux espaces de travail, et on crée une application. Rien d'autre ne bouge.

## Ce qu'on construit

### L'application, et la seule chose qu'elle montre

Une page unique, moche assumé, qui prouve **quatre branchements** et rien de plus :

1. **Next.js démarre** — `npm run dev` sert la page.
2. **Le moteur est importé depuis l'application** — `import { newMatch, parsePosition } from '@card/engine'`, une partie est créée, et la page imprime le **plateau en texte** que le moteur sait déjà rendre (`renderBoard`). Pas de grille, pas de dessin : du texte dans un `<pre>`. Le plateau arrive à la story 4.3, en Babylon.
3. **Legend State tient l'état** — un observable porte la partie ; un bouton *« passer le tour »* envoie `endTurn` au moteur et pose le nouvel état. C'est la frontière de [`state-management.md`](../.claude/rules/state-management.md), démontrée une fois : `engine → nouvel état → game$.set(état) → le composant lit`.
4. **La page affiche la version du jeu** — celle du `package.json` de la racine. [`version-bump.md`](../.claude/rules/version-bump.md) le promet depuis le début : *« À l'Epic 4, l'application Next.js lira cette valeur au build pour l'afficher — l'injection dans le bundle sera décrite ici à ce moment-là. »* C'est ce moment-là, et cette règle est donc à compléter dans le même commit.

### Ce que ça ajoute au dépôt

```
apps/web/
  package.json          ses dépendances à elle
  next.config.ts        transpilePackages: ['@card/engine', '@card/cards', '@card/rules']
  tsconfig.json         étend tsconfig.base.json
  app/
    layout.tsx
    page.tsx            la page unique
  lib/
    game.ts             l'observable, et la seule fonction qui envoie une action au moteur
```

Et à la racine : `"apps/*"` dans les espaces de travail, plus `dev`, `build` et `lint` dans les scripts — les trois que [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md) annonce *« arrivent à l'Epic 4 »*.

## ✅ Les trois questions, tranchées le 2026-10-25

### 1. Le template : **`with-supabase`**, comme l'ADR-07 l'acte

> *« oui et on utilise une stack supabase en local qui fonctionne déjà très bien (se baser sur notre app qui est déjà en prod : `/home/ravayak/projects/ENRProCalc/app`) »*

**L'ADR-07 reste tel quel** — mon objection tombe : la pile Supabase tourne déjà en local, donc le template démarre. `npx create-next-app@latest -e with-supabase`, et **on copie la configuration d'ENRProCalc** plutôt que de la réinventer.

> ### ⛔ Consigne permanente de l'utilisateur — 2026-10-25
>
> > *« si on utilise la v3 dans notre app on se base sur cette app si on a des questions d'abord »*
>
> **`/home/ravayak/projects/ENRProCalc/app` est la référence.** Sur toute question de configuration — Next, Supabase, Legend State, les tests, le style — **on va lire ce dépôt-là avant d'inventer et avant de demander.** Il tourne en production ; ce qu'il fait a déjà été éprouvé.

**Ce qu'on reprend de ce dépôt-là**, relevé le 2026-10-25 :

| | Chez ENRProCalc |
|---|---|
| Next · React | `^16.4.2` · `19.2.1` |
| Supabase | `@supabase/ssr 0.6.1` · `@supabase/supabase-js 2.54.0` |
| Legend State | `3.0.0-beta.43` |
| les tests d'interface | **vitest** + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` |
| le style | Tailwind, et les primitives Radix sous `components/ui` |

⚠️ **Mais les pages de connexion ne sont pas l'affaire de l'epic 4.** Le template les apporte ; on les laisse en place sans les travailler. Ce qui est à elles — comptes, sauvegarde — reste à l'**epic 5**.

### 2. La couverture : **mesurée, avec une liste d'exclusions**

`apps/web/**` entre dans le seuil de **100 %**, sauf ce qu'un test ne peut pas exécuter — la page, la mise en page, et plus tard la scène Babylon. **C'est la règle déjà écrite pour `scripts/`** : le point d'entrée est exclu, ce qu'il calcule ne l'est pas. Donc `lib/game.ts` à 100 %, `app/page.tsx` hors mesure.

Et ce que les pages du template apportent **sans qu'on les ait écrites** est hors mesure aussi : on ne mesure pas du code qu'on n'a pas écrit et qu'on ne fait pas marcher.

**Ce que ça demande** : les tests du moteur tournent sans DOM, ceux de l'interface en ont besoin. Donc deux configurations vitest, ou un `projects` dans celle de la racine — c'est ainsi qu'ENRProCalc est monté.

### ⛔ La décision 2, **renversée le 2026-10-25** — il faut un test de composant

> *« C'est tranché : un test de composant, avec testing-library, comme ENRProCalc. »*

**La décision 2 ci-dessus disait le contraire, et elle avait tort.** Les composants sortaient de la mesure, et j'ai vérifié les clics **à la main dans Chrome** — ce que [`build-test-dev-commands.md`](../.claude/rules/build-test-dev-commands.md) interdit en toutes lettres : *« une mesure faite une fois n'est pas un test »*, et *« le test d'abord, la vérification à la main ensuite »*.

*(C'est moi qui ai posé la question dans le compte rendu, et c'est l'utilisateur qui a tranché. Ça ne rachète pas la faute : la règle n'avait pas à être enfreinte puis signalée, elle avait à être suivie.)*

**Ce que le test doit tenir, et rien d'autre** : que cliquer sur une couleur change **la phase affichée**, et que finir le tour change **le camp affiché**. Pas que le composant se monte — ça ne prouve rien.

**La couverture ne change pas** : les composants restent hors du seuil de 100 %, parce que la scène Babylon de la story 4.3 ne tournera jamais sous vitest. Ce qui change, c'est qu'un test **existe** là où il n'y en avait aucun.

### 3. Legend State v3 : **l'étude est faite**

→ **[`planning-artifacts/etude-legend-state-v3-beta.md`](../planning-artifacts/etude-legend-state-v3-beta.md)**

Ce qu'elle conclut, et qui change cette story :

- **On prend la v3 bêta**, et ce n'est pas un arbitrage serré : ce qu'elle apporte ne sert presque à rien à l'epic 4, mais **l'epic 5 en dépend entièrement** — nos deux règles de synchronisation sont écrites sur son vocabulaire, qui n'existe pas en v2.
- **La version est épinglée exactement**, sans `^` : `"@legendapp/state": "3.0.0-beta.43"`, la même qu'ENRProCalc. Il y a **quarante-huit versions bêta et aucun journal des changements** ; un `^` serait une mise à jour à l'aveugle.
- **`use$` est bien valable** — c'est un alias de `useSelector`, vérifié dans le paquet installé. Mais le nom officiel depuis la `beta.20` est **`useValue`**.
- **On n'écrit pas `observer`, et on n'appelle jamais `.get()` dans un composant** : la documentation le déprécie parce que le compilateur React peut mémoriser l'appel et **tuer la réactivité en silence**.

## Les pièges de cette story

- **Le moteur n'importe toujours rien.** `npm run typecheck:engine` existe exactement pour ça et doit rester vert : ajouter React au dépôt ne doit pas faire entrer un type DOM dans `packages/engine`.
- **Le moteur est livré en source, sans compilation** : sans `transpilePackages`, Next refusera les paquets de l'espace de travail *(ADR-07)*.
- **`verbatimModuleSyntax` est actif** dans tout le dépôt : `import { type X }` reste un import à l'exécution. C'est ce qui a cassé 27 tests à la story 3.15 ; ça cassera un composant de la même façon.
- **Ne pas écrire une seule règle de jeu dans l'application.** Le bouton *« passer le tour »* envoie `endTurn` et pose ce que le moteur rend. Il ne décide rien — ni de qui joue, ni de ce qui est permis.
- **Ne pas mettre à jour un observable à la main.** Le moteur rend un état neuf, on le pose entier. C'est la règle de `state-management.md`, et c'est l'erreur la plus facile à faire au premier composant.

## Les tests attendus

| La règle | Le test |
|---|---|
| le moteur s'importe depuis l'application | `lib/game.ts` crée une partie et rend un plateau en texte non vide |
| une action passe par le moteur, jamais par l'observable | envoyer `endTurn` change le camp au trait ; l'état posé est **celui que le moteur a rendu** |
| une action refusée ne change rien | une action impossible laisse l'état identique, et le refus est lisible |
| la version affichée est celle du `package.json` de la racine | lue dans le test depuis le fichier, comparée à ce que l'application expose — **pas** depuis la même constante, sinon le test ne prouve rien *(mémoire du projet : ne jamais tester le code contre lui-même)* |
| le moteur reste isolé | `npm run typecheck:engine` passe, et `dependencies.test.ts` aussi |

## Critère de fin

- `npm run dev` sert une page qui montre un plateau en texte, un bouton qui passe le tour, et le numéro de version.
- `npm run build` et `npm run lint` passent.
- `npm test`, `npm run coverage` et les deux `typecheck` passent — **le seuil restant celui qu'aura tranché la question 2**.
- `.claude/rules/version-bump.md` décrit comment la version arrive dans le bundle.
- Le compte rendu `HANDOVER-STORY-4.1.md` est écrit.

## Hors de cette story

- **Le contrat du plateau** — story 4.2. Ici la page imprime du texte, elle ne dessine rien.
- **Babylon** — story 4.3. Aucune dépendance 3D n'est installée ici.
- **Supabase, les comptes** — epic 5.
- **Le déploiement Vercel** — l'ADR-07 dit comment, mais rien n'est déployé tant qu'il n'y a rien à montrer.

## Pas de changement de version

Rien de ce que le joueur voit en partie ne change : il n'y a pas encore de partie à l'écran. *(À rediscuter si tu considères qu'une première page **est** visible — c'est défendable, et c'est toi qui tranches.)*
