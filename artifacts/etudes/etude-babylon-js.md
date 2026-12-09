# Étude — intégrer Babylon.js à l'écran de jeu : ce qui existe déjà

*Écrite le 2026-12-02, à la demande de l'utilisateur, avant l'Epic 5.*

> ⚠️ *Depuis le 2026-12-07, les figurines en 2D ne sont plus décidées : elles pourraient être en 3D. Ce que cette étude dit des figurines vaut pour le cas 2D seulement.*
>
> ⚠️ *Les numéros de stories cités ici sont ceux d'avant le 2026-12-07 ; la correspondance est dans l'epic.*
>
> C'est la story 5.1 de [`artifacts/epics/EPIC-05-ecran-de-jeu.md`](../epics/EPIC-05-ecran-de-jeu.md). Elle prépare les stories 5.10 *(le contrat du plateau)*, 5.11 *(la scène)*, 5.12 *(le clic)* et 5.13 *(l'affichage des menaces)*.
>
> **Comment lire ce document.** Chaque affirmation qui compte porte sa source, avec un numéro entre crochets — **[S12]** — qui renvoie à la liste de la fin. Les versions et les dates ont été **mesurées le 2026-12-02** avec `npm view` et l'API de GitHub. Ce qui est **mon avis** est marqué *« avis »* ; tout le reste a été lu dans une source.

## La question

On va dessiner le plateau avec Babylon.js, dans une application Next.js 16 et React 19 dont l'état passe par Legend State (`game$`). **Qu'est-ce que d'autres ont déjà écrit, publié ou résolu sur cette intégration**, et qu'est-ce que ça change à ce que le dépôt a prévu ?

## La réponse courte — huit décisions pour la story 5.11

1. **On prend `@babylonjs/core` 9.38.1, à une version exacte, et rien d'autre pour commencer.** Licence Apache-2.0, une version majeure par an, une dizaine de sorties par mois. `gui` et `loaders` attendent la story qui s'en sert.
2. **On importe par `@babylonjs/core/pure`** et on appelle une fois `RegisterStandardEngineExtensions()`. C'est ce que la documentation recommande depuis la 9.8.0 pour un bundle léger.
3. **La scène est un composant client chargé par `next/dynamic` avec `ssr: false`, et cet appel vit lui-même dans un composant client.** Next 16 refuse `ssr: false` dans un Server Component.
4. **On écrit Babylon à la main dans un seul `useEffect`, sans bibliothèque déclarative.** `react-babylonjs` est maintenu, mais il obligerait à faire passer chaque changement de la partie par React.
5. **On garde le StrictMode.** L'effet crée le moteur et la scène, et son nettoyage les détruit. Ce nettoyage est écrit pour que la double exécution du mode développement ne laisse rien derrière elle.
6. **La scène lit `game$` hors de React, avec `onChange` posé sur chaque pièce.** Un seul `onChange` posé sur la racine ne dit pas ce qui a changé quand on remplace l'état d'un bloc : je l'ai mesuré, il rend un seul changement au chemin vide.
7. **Une figurine est un plan carré en `BILLBOARDMODE_Y`, sans éclairage, et non un `Sprite`.** Un `Sprite` ne peut pas avoir de parent, ne projette pas d'ombre, ne se trie pas par distance, et se penche avec la caméra.
8. **Un seul écouteur de clic, `scene.onPointerObservable`. Il traduit tout ce qu'il touche en une case.** La figurine cliquée vaut sa case. Les tests de la scène tournent dans vitest avec `NullEngine`, un moteur Babylon sans écran ni carte graphique. On reste en WebGL : WebGPU ne marche toujours pas dans Firefox sous Linux.

---

## 1. La version, la licence, les paquets et leur poids

### Ce qui est publié aujourd'hui

Mesuré le 2026-12-02 avec `npm view` :

| Paquet | Dernière version | Publiée le | Licence |
|---|---|---|---|
| `@babylonjs/core` | **9.38.1** | 2026-12-01 | Apache-2.0 |
| `@babylonjs/gui` | 9.38.1 | 2026-12-01 | Apache-2.0 |
| `@babylonjs/loaders` | 9.38.1 | 2026-12-01 | Apache-2.0 |
| `@babylonjs/materials` | 9.38.1 | 2026-12-01 | Apache-2.0 |
| `@babylonjs/inspector` | 9.38.1 | 2026-12-01 | Apache-2.0 |

**Apache-2.0** est une licence permissive : on peut utiliser et modifier le code dans un jeu commercial, à condition de garder la mention de licence. Elle n'oblige pas à publier notre propre code.

### Le rythme des sorties

Ce rythme a été mesuré sur `npm view @babylonjs/core time` :

- **Une version majeure par an, toujours fin mars.** La 6.0.0 est sortie le 2023-04-20, la 7.0.0 le 2024-03-28, la 8.0.0 le 2025-03-27 et la 9.0.0 le 2026-03-26.
- **128 versions stables publiées en 2026**, soit entre 8 et 14 par mois depuis février *(24 en janvier)*.
- La dernière, 9.38.1, date de la veille de cette étude.

La politique de l'équipe est de **ne pas casser ce qui marche** : les règles de contribution posent que le code « ne peut pas casser la compatibilité ascendante », sauf pour corriger un bug ou un problème de performance **[S30]**. Un utilisateur du forum raconte être passé de la 7.11 à la 9.0 sans rien changer **[S29]**.

*Avis* : on fixe la version exacte dans `package.json` (`"@babylonjs/core": "9.38.1"`, sans `^`), comme le dépôt le fait déjà pour Legend State. Dix sorties par mois, c'est trop pour les laisser entrer seules ; on monte de version quand on le décide.

### ⚠️ Babylon Lite, un second moteur, n'est pas pour nous

Depuis juin 2026, l'équipe publie **Babylon Lite** (`@babylonjs/lite`, 1.43.0, mesuré). C'est un moteur à part, réécrit de zéro, beaucoup plus léger : la documentation annonce un fichier JavaScript compressé 19 fois plus petit en moyenne **[S3]**. Trois raisons de ne pas le prendre :

- **Il ne marche qu'en WebGPU**, « sans aucun repli sur WebGL, par conception » **[S3]**. Or Firefox sous Linux n'a pas WebGPU (§8).
- **Son interface n'est pas stable** : « l'API est jeune et peut évoluer » **[S3]**, et « Babylon Lite n'est pas rétrocompatible » (RaananW, de l'équipe, 2026-07-13) **[S5]**.
- **Ses propres auteurs disent que Babylon.js reste « le bon choix par défaut pour la plupart des projets aujourd'hui »** **[S3][S4]**. L'annonce ne parle ni de sprites, ni de GUI, ni de clic **[S4]**.

### Le poids : le « tree shaking »

Le **tree shaking** est ce que fait l'outil de construction (le *bundler*, ici Turbopack dans Next 16) quand il **retire du fichier envoyé au navigateur tout le code qu'on n'appelle jamais**. Babylon compte plus de 2 200 fichiers source dans `@babylonjs/core` **[S2]**. Sans ce tri, un plateau de 64 cases ferait télécharger tout le moteur.

Le tri bute sur un problème propre à Babylon. Beaucoup de ses fichiers **agissent dès qu'on les charge** : ils ajoutent une méthode à une classe ou enregistrent un shader. On appelle ça un « effet de bord ». L'outil de construction ne peut pas retirer un fichier qui agit en se chargeant, même si personne n'appelle ce qu'il exporte **[S2]**.

**Ce que dit la documentation, en deux époques :**

| | Ce qu'on écrit | Ce que la documentation en dit |
|---|---|---|
| **Avant mai 2026** | un import par fichier précis : `import { Engine } from '@babylonjs/core/Engines/engine'` | importer depuis l'index du paquet empêche le tri. L'exemple de la doc passe de **2,3 Mo à environ 700 Ko** en important fichier par fichier **[S1]** |
| **Depuis la 9.8.0** *(annoncée le 2026-05-13 [S6])* | un seul point d'entrée, `import { Engine, Scene } from '@babylonjs/core/pure'`, plus un appel `RegisterStandardEngineExtensions()` au démarrage | ce point d'entrée « réexporte les modules sans exécuter leurs effets de bord ». Les effets s'activent par des fonctions `Register…()`. Pour la plupart des applications, `RegisterStandardEngineExtensions()` est « le bon choix ». Le tri retire **de 50 à 80 %** du poids selon ce qu'on utilise **[S2]** |

Sur le forum, un utilisateur rapporte avoir gagné **5 Mo au total** en passant à `/pure` **[S6]**. C'est une mesure d'un tiers, pas un chiffre officiel. Le même fil montre le piège : quand une fonction `Register…` manque, on obtient une erreur **à l'exécution** (« is not a constructor »), et pas à la compilation **[S6]**.

*Avis* : on prend `/pure` avec `RegisterStandardEngineExtensions()`. Un test qui construit la scène sous `NullEngine` (§7) détectera un enregistrement oublié avant le navigateur. On mesure le poids réel à la story 5.11 avec l'analyseur de bundle de Next, et on le note dans le compte rendu.

### Les paquets dont on aura besoin

| Paquet | Quand | Pourquoi |
|---|---|---|
| `@babylonjs/core` | **5.11** | le moteur, la scène, la caméra, les plans, le clic |
| `@babylonjs/gui` | plus tard, si une étiquette doit vivre **dans** la scène | sinon les textes restent en React, par-dessus le canevas |
| `@babylonjs/loaders` | au premier fichier `.glb` venu de Blender | le chargeur glTF seulement |
| `@babylonjs/materials` | probablement jamais | des matériaux spéciaux (eau, fourrure…) |
| `@babylonjs/inspector` | développement seulement | ⚠️ voir ci-dessous |

⚠️ **L'inspecteur est devenu lourd.** Depuis la 9.0, c'est l'« Inspector v2 », « reconstruit de zéro » avec une interface en React **[S27]**. Son `package.json` déclare **21 dépendances à installer à côté** *(mesuré)* : `react`, une douzaine de paquets `@fluentui/*`, et presque tous les éditeurs de Babylon. On l'ouvre avec `ShowInspector()` **[S28]**. *Avis* : on ne l'installe que le jour où on en a besoin, et on ne le charge que par un `import()` dynamique en développement. Il ne doit jamais entrer dans le bundle du joueur.

---

## 2. Next.js 16 et React 19

### Il n'y a pas de guide officiel pour Next.js

La documentation de Babylon n'a **aucune page** sur Next.js : la recherche sur `doc.babylonjs.com` ne renvoie que la page « Babylon.js and React » **[S7]**. Cette page propose un composant `SceneComponent` :

- un `<canvas>` tenu par `useRef` ;
- dans un `useEffect` : `new Engine(...)`, `new Scene(...)`, `engine.runRenderLoop(...)`, et un écouteur `resize` sur la fenêtre qui appelle `engine.resize()` ;
- au nettoyage : `scene.getEngine().dispose()` et le retrait de l'écouteur **[S7]**.

La page ne dit rien du StrictMode, de Next.js ni du rendu serveur **[S7]**.

⚠️ **Ce modèle a un défaut connu.** Le `useEffect` de la page dépend de `onRender` et `onSceneReady`. Brian Zinn, l'auteur de `react-babylonjs` et de ce composant, le relève lui-même sur le forum (2022-10-27) : comme `onRender` est une fonction recréée à chaque rendu React, **chaque rendu du parent recrée un `Engine` neuf** **[S12]**. Il conseille de sortir `onRender` des dépendances, dans un second `useEffect` qui ne touche qu'à la boucle de rendu.

### Pas de rendu serveur

Babylon a besoin de `window` et d'un vrai `<canvas>` : il ne peut pas tourner pendant le rendu serveur de Next. Depuis 2022, la réponse du forum est la même : **charger le composant avec `next/dynamic` et `ssr: false`** (Brian Zinn et ecoin, 2022-01-12) **[S9]**.

**Est-ce encore permis sous Next 16 ? Oui, mais pas n'importe où.** La documentation de Next, mise à jour le 2026-11-26, est explicite **[S8]** :

> « `ssr: false` option is not supported in Server Components. You will see an error if you try to use it in Server Components. »

Donc l'appel `dynamic(() => import('…'), { ssr: false })` doit lui-même se trouver dans un fichier qui commence par `'use client'`. Concrètement, il faut deux fichiers :

```tsx
// apps/web/components/board/board-loader.tsx
'use client';
import dynamic from 'next/dynamic';
export const BoardLoader = dynamic(() => import('./board-canvas').then((m) => m.BoardCanvas), { ssr: false });
```

La page (`page.tsx`), qui est un Server Component, importe `BoardLoader` et rien d'autre.

*Avis* : écrire `'use client'` en tête de `board-canvas.tsx` ne suffit pas. Un composant client est **quand même rendu une première fois sur le serveur** **[S8]**. Sans `ssr: false`, l'import de `@babylonjs/core` serait évalué côté serveur. C'est le rôle de `dynamic`.

### Le StrictMode et les deux moteurs

En développement, le **StrictMode** de React lance chaque effet **deux fois de suite** : montage, démontage, remontage. Il fait la même chose pour les fonctions passées à `ref`. Le but est de révéler un nettoyage oublié **[S10]**. **Next l'active par défaut dans l'App Router depuis la 13.5.1** **[S11]**.

Pour nous, cela veut dire qu'en développement la page crée **un `Engine`, le détruit, puis en crée un second**. Rien de cela n'arrive en production **[S10]**.

Le fil du forum qui traite ce sujet court de 2022 à novembre 2025 **[S13]** :

- Brian Zinn (2022-04-22) garde le StrictMode : « il est conçu pour vous aider à trouver des problèmes dans votre code ».
- noname0310 (2025-11-08) le conseille pour toute application 3D sérieuse, et ajoute : **après chaque `await`, il faut vérifier que la scène n'a pas été détruite entre-temps**.
- kaliatech (2025-11-10) le garde « dans presque tous les cas ». Il prévient : sans l'option `loseContextOnDispose: true`, le second montage produisait chez lui des avertissements sur les textures. Il conseille de couper le StrictMode **temporairement** quand un bug reste inexpliqué.

`loseContextOnDispose` existe toujours en 9.38.1 dans les options du moteur *(vérifié dans `Engines/thinEngine.pure.d.ts`)*.

*Avis*, en code :

```ts
useEffect(() => {
  const canvas = canvasRef.current!;
  const engine = new Engine(canvas, true, { loseContextOnDispose: true }, true);
  const board = new BoardScene(engine, game$);      // a plain class, no React inside
  engine.runRenderLoop(() => board.scene.render());
  const resize = new ResizeObserver(() => engine.resize());
  resize.observe(canvas);
  return () => {
    resize.disconnect();
    board.dispose();       // removes its game$ listeners, then disposes the scene
    engine.dispose();
  };
}, []);                    // empty on purpose: the engine is built once per mount
```

Les choix de ce bloc :

- **Le tableau de dépendances est vide.** C'est le défaut de la page officielle, corrigé : rien de ce que React re-rend ne recrée le moteur.
- **Un `ResizeObserver` sur le canevas plutôt qu'un écouteur sur la fenêtre.** *Avis* : le plateau partagera l'écran avec la main et des panneaux. Il peut changer de taille sans que la fenêtre bouge, et l'écouteur de la page officielle ne le verrait pas.
- Le quatrième argument `true` est `adaptToDeviceRatio`. Il dessine à la vraie résolution d'un écran haute densité *(vérifié dans `abstractEngine.pure.d.ts`)*.

### Les exemples réels

| Exemple | Ce qu'il montre | Sa limite |
|---|---|---|
| `sevaseva/babylonjs-nextjs` **[S14]** | une scène minimale | Babylon 5 et Next 13 : antérieur à l'App Router actuel |
| `nanlab-tech/turborepo-nextjs-babylonjs` (2023-09-28) **[S15]** | **la 3D dans un paquet à part, l'application Next à côté** : la même séparation que notre `packages/` | Brian Zinn y doute que ses imports permettent le tri |
| Un article de Zenn, en japonais **[S16]** | l'App Router, un composant client qui contient le canevas | une seule page, sans StrictMode |

**Aucun exemple trouvé n'utilise à la fois Next 16, React 19 et Babylon 9.** Le chemin ci-dessus assemble ce que chaque source dit séparément.

Il reste un signalement à connaître. En 2022, une scène marchait sous `next dev` et échouait après `next build` sur une erreur de compilation de shader. Le fil n'a jamais donné la cause **[S17]**. *Avis* : la story 5.11 vérifie le plateau avec `next build && next start`, pas seulement avec `next dev`.

---

## 3. Les bibliothèques React autour de Babylon

Mesuré le 2026-12-02 (npm et API GitHub) :

| | Ce que c'est | Dernière version | Dernière modification | React 19 déclaré | Téléchargements, 30 derniers jours |
|---|---|---|---|---|---|
| **`react-babylonjs`** | on écrit la scène en balises JSX, à la façon de react-three-fiber | 4.0.2 · 2026-06-02 | dernier commit 2026-06-02 · 891 étoiles | `react >=19`, `@babylonjs/core >=8.32.0 <10` | 15 140 |
| **`babylonjs-hook`** | le `SceneComponent` de la doc, en paquet | 0.1.1 · **2022-04-11** | dernier commit 2023-02-10 | `react >=16`, mais `@babylonjs/core` **5.x au plus** | 2 737 |
| **`reactylon`** | une seconde bibliothèque en JSX, orientée réalité virtuelle | 3.6.0 · 2026-11-28 | dernier commit 2026-11-29 · 238 étoiles | `react ^18 \|\| ^19`, `core ^7 \|\| ^8 \|\| ^9` | 888 |
| *pour comparer* `@babylonjs/core` | | | | | 1 666 095 |

- **`babylonjs-hook` est mort** : il déclare n'accepter que Babylon 5, et nous en sommes à la 9.
- **`react-babylonjs` est vivant et compatible** : son README dit que la version 4 « requiert React 19 » **[S18]**. Il dépend de `react-reconciler` 0.31.0, le mécanisme qui permet à React de piloter autre chose que des balises HTML. Il ne dit rien de Next.js ni du rendu serveur **[S18]**.

### Ce que conseille la communauté

**Il n'y a pas de consensus écrit**, et les avis tranchent selon le genre de projet :

- Hersir (2021-06-10) : React convient aux configurateurs et aux visionneuses, où les données pilotent l'affichage. Pour un jeu, « il pousse à passer par une `ref` et à travailler hors du cycle de vie de React, ce qui réduit son intérêt » **[S19]**.
- Brian Zinn (2022-05-31) : un état Redux convient aux jeux **au tour par tour**. Il devient un problème quand des changements fréquents passent par le rendu React. Il rappelle qu'« on peut mettre à jour en dehors du rendu de React » **[S20]**.
- Plusieurs développeurs (2022-2023) ont fini par sortir toute la logique de la scène dans **une classe ordinaire**, que React monte une fois et appelle par des méthodes **[S12]**.
- Un fil de 2023 sur un jeu proche des échecs, écrit avec `react-babylonjs`, aboutit à la séparation que notre ADR-06 décrit déjà. carolhmj (de l'équipe, 2023-03-01) : un composant `GameState` porte les règles, et un composant `GameBoard` ne fait qu'afficher et remonter les clics. « GameBoard lui-même n'a aucun moyen de changer l'état du jeu » **[S21]**.

### Recommandation pour ce projet — *avis*

**Babylon écrit à la main, dans une classe `BoardScene` qui ne dépend pas de React, montée par un seul `useEffect`.** Trois raisons :

1. **Notre plateau ne reçoit presque rien de React.** Tout arrive de `game$` (§4). Une bibliothèque JSX ferait passer chaque déplacement par un rendu React, ce que §4 cherche justement à éviter.
2. **La classe se teste sans React et sans navigateur**, sous `NullEngine` (§7). Une scène écrite en JSX demande React pour être construite.
3. **Une dépendance de moins à surveiller.** `react-babylonjs` n'a eu aucun commit depuis six mois. Il borne Babylon à `<10`, donc la prochaine version majeure attendra la sienne.

`react-babylonjs` reste une bonne option pour un écran **où React pilote vraiment la scène**, par exemple une vitrine des cartes en 3D. Ce n'est pas le cas du plateau.

---

## 4. La scène qui suit l'état

### Ce que font les autres

Personne ne relie une scène 3D à un état en le relisant à chaque image. Les approches trouvées :

| Source | La méthode |
|---|---|
| **Zustand** **[S22]** | ses « transient updates » : `store.subscribe(…)` appelé dans un `useEffect`, qui écrit dans une `ref`. Le README le justifie ainsi : `subscribe` « permet de se lier à une partie de l'état sans forcer de nouveau rendu » |
| **Le forum Babylon** **[S12]** | une classe qui porte la scène, des méthodes appelées depuis React, et un `React.memo` autour du composant du canevas |
| **Le forum Babylon** **[S20]** | un petit système d'abonnement copié des *observables* de Babylon, qui pousse les changements où il faut |

### Et pour Legend State en particulier

**Je n'ai trouvé aucune source qui relie Legend State à Babylon, à Three.js ou à react-three-fiber.** La recherche est revenue vide **[S23]**. Ce qui suit vient donc de la documentation de Legend State, de ses types et d'une mesure faite ici.

Le cœur de Legend State marche hors de React :

- `observe(fn)` relance `fn` quand un observable lu dedans change. Il rend une fonction qui l'arrête **[S24]**.
- `obs$.onChange(cb)` appelle `cb` à chaque changement **sous** cet observable. La documentation prévient qu'il se déclenche « pour chaque changement, récursivement vers le haut de l'arbre » **[S24]**.
- Les types du paquet installé (`3.0.0-beta.43`) donnent ce que `cb` reçoit : `value`, `getPrevious()`, et `changes`, une liste de `{ path, valueAtPath, prevAtPath }` *(lu dans `node_modules/@legendapp/state/index.d.ts`)*.

### ⚠️ La mesure, qui contredit l'ADR-06

L'[ADR-06](../../Docs/architecture.md) affirme que l'`onChange` de Legend State « livre la **liste précise de ce qui a changé** ». Je l'ai vérifié, le 2026-12-02, sur le paquet du dépôt :

```js
const g = observable({ units: { a1: { sq: 'a1' }, b2: { sq: 'b2' } }, turn: 1 });
g.onChange(({ changes }) => console.log('root changes:', JSON.stringify(changes.map((c) => c.path))));
g.units.a1.onChange(() => console.log('a1 listener fired'));
g.units.b2.onChange(() => console.log('b2 listener fired'));
g.set({ units: { a1: { sq: 'a1' }, b2: { sq: 'c3' } }, turn: 2 });   // replace everything
g.set({ units: { a1: { sq: 'a1' }, b2: { sq: 'c3' } }, turn: 2 });   // same value again
```

Ce que le terminal a imprimé :

```
b2 listener fired
root changes: [[]]
```

Le second `set`, identique au premier, n'a rien imprimé.

Ce que la sortie montre :

- **L'écouteur posé sur la racine reçoit un seul changement, au chemin vide `[]`.** Il ne sait pas que seule `b2` a bougé. L'ADR-06 est faux sur ce point dès qu'on remplace l'état d'un bloc, et c'est exactement ce que fait `game$.set(état)` (ADR-16).
- **Un écouteur posé sur une pièce, lui, ne se déclenche que si cette pièce a changé.** `a1` n'a rien reçu. Legend State compare bien avant de notifier, et l'ADR-16 a raison sur ce point.
- **Remettre la même valeur ne déclenche rien.**

*Avis* — la forme qui en découle pour `BoardScene` :

- un écouteur sur **la liste des pièces**, qui ne sert qu'à voir apparaître ou disparaître un identifiant, pour créer ou détruire une figurine ;
- un écouteur sur **chaque pièce** (`game$.board.units[id].onChange`), qui déplace sa figurine ;
- un écouteur sur **chaque donnée d'affichage** du contrat de la 5.10 : les cases permises, les surlignages, l'échec. Chacun rallume ou éteint des cases ;
- **aucun `use$` dans le composant du canevas.** `use$` ferait re-rendre React, et la règle [`state-management.md`](../../.claude/rules/state-management.md) réserve `use$` aux composants qui **affichent** en React.

⚠️ **Cette mesure ne règle pas les animations.** [`Docs/babylon/README.md`](../../Docs/babylon/README.md) §9.6 l'a déjà écrit : dès qu'un déplacement dure une seconde, la scène doit suivre **les événements du moteur**, l'un après l'autre, et pas l'état. Les écouteurs ci-dessus suffisent pour la 5.11, où une figurine saute d'une case à l'autre. La file d'événements reste à décider avant la première animation.

⚠️ **La règle de `state-management.md` dit « jamais `.get()` ».** Elle vise les composants React. Dans `BoardScene`, qui n'est pas un composant, lire une valeur au démarrage se fait avec `peek()`. L'étude Legend State du dépôt le conseille déjà pour tout ce qu'on passe hors de React *([`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md), point 4)*.

---

## 5. Les figurines

Une figurine est **une image plate, debout sur sa case, toujours tournée vers la caméra**. Babylon offre deux façons de la dessiner.

### Ce que dit chaque source

| | `Sprite` dans un `SpriteManager` | Un plan carré avec `billboardMode` |
|---|---|---|
| **Ce que c'est** | une image gérée par un gestionnaire qui dessine toutes ses images d'un coup | un vrai objet 3D, carré, avec une texture, qui se tourne vers la caméra |
| **Vitesse** | « plus rapide, parce que tout est dessiné en un seul appel à la carte graphique » (Evgeni_Popov, de l'équipe, 2023-06-22) **[S25]** | un appel par plan. *Avis* : avec une vingtaine de pièces au plus, la différence ne se verra pas |
| **Rester debout quand la caméra est inclinée** | **impossible** : un sprite fait toujours face à la caméra sur tous ses axes. Il « n'a pas de direction » (Evgeni_Popov, 2020) **[S31]**. Avec une caméra qui regarde vers le bas, il paraît **flotter** au-dessus du sol, et on ne peut pas déplacer son point d'ancrage (2020) **[S32]** | **oui** : `BILLBOARDMODE_Y` ne tourne qu'autour de l'axe vertical **[S26]**. Pour poser le pied sur la case, on décale le carré une fois pour toutes avec `bakeTransformIntoVertices` **[S32]** |
| **Avoir un parent** *(suivre un nœud, porter une barre au-dessus de la tête)* | **non** : `Sprite` ne descend pas de `Node`. sebavan (de l'équipe, 2021-02-15) : les sprites sont gérés à part « pour les accélérer énormément » **[S33]** | oui, comme tout objet de la scène |
| **Ombre portée** | **non** : « les sprites ne peuvent pas produire d'ombre » (Evgeni_Popov, 2024-12-02) **[S34]** | oui. Un plan en mode billboard voit son ombre changer de taille en tournant (fil de 2021) **[S35]** |
| **Tri des images transparentes** | aucun : les sprites sont dessinés **dans l'ordre où on les a créés**, et il faudrait les retrier à chaque image (sebavan, 2022) **[S36]** | trié par Babylon comme tout objet transparent |
| **Animation par planche d'images** | intégrée : `playAnimation(début, fin, boucle, délai)` **[S37]** | à écrire, en changeant le décalage de la texture |
| **Clic** | possible si **le sprite et son gestionnaire** sont tous deux `isPickable`, avec `scene.pickSprite(x, y)`. Par défaut, le clic touche le rectangle entier. Avec `useAlphaForPicking`, il ne compte que là où l'image est opaque à plus de 50 % **[S38]** | le clic touche le carré entier. Le clic au pixel n'est pas pris en charge sur un plan, sauf par le clic calculé par la carte graphique (`GPUPicker`) **[S25][S40]** |

Dans le fil de 2022 sur la transparence, l'auteur a trouvé sa solution avec un **plan en billboard, réglé sans éclairage** (`disableLighting`, ou le mode « unlit »). L'image s'y affiche telle quelle, sans reflet **[S36]**.

### Recommandation — *avis*

**Un plan en `BILLBOARDMODE_Y`, sans éclairage, dont le pied est décalé au bas de l'image, rangé sous un nœud « Unités ».** Le `SpriteManager` que l'epic 5.1 et l'ADR-06 nomment ne convient que si la caméra regarde **droit vers le bas**. Le plateau en volume que l'ADR-06 vise, avec sa caméra inclinée, demande des figurines qui restent debout. Le sprite ne sait pas le faire.

`SpriteManager` reste utile pour ce qu'il fait bien : **des effets plats et nombreux**, comme des étincelles ou de la poussière, qui n'ont besoin ni de parent ni d'ombre.

---

## 6. Le clic sur une case

### Les outils

- **`scene.pick(x, y)`** lance un rayon depuis la caméra à travers le point cliqué. Il rend `hit`, `pickedMesh` et `pickedPoint`. Un « prédicat », une fonction qui dit oui ou non pour chaque objet, choisit ce qui peut être touché. Quand on donne un prédicat, il remplace `isPickable` **[S39]**.
- **`scene.onPointerObservable`** reçoit tous les événements du pointeur en un seul endroit : `POINTERDOWN`, `POINTERUP`, `POINTERMOVE`, `POINTERPICK`, `POINTERTAP` **[S41]**.
- **`ActionManager`** accroche du code à un objet, déclenché par `OnPickTrigger` (« quand l'utilisateur touche ou clique un objet ») ou par `OnPointerOverTrigger` **[S42]**. La documentation ne dit pas qu'il est dépassé ; elle ne le compare pas à l'observable.
- **Le survol a un coût** : Babylon lance un rayon à chaque mouvement de la souris. `scene.skipPointerMovePicking = true` l'arrête, mais plus aucun survol ne marche alors **[S43]**. Avec 64 cases, *avis*, ce coût est négligeable, et la story 5.13 a besoin du survol.
- **Depuis Babylon 8.0**, un `GPUPicker` calcule le clic avec la carte graphique, en dessinant chaque objet d'une couleur unique **[S39]**. Il sert pour des objets très complexes. Ce n'est pas notre cas.

### Ce que font les jeux de plateau trouvés en ligne

| Projet | Ce qu'on en apprend |
|---|---|
| **Chess Royale**, échecs à quatre (teamhitori, dev.to, 2022-11-13) **[S44]** | au relâchement du pointeur : `scene.createPickingRay(…)` puis `scene.pickWithRay(ray, m => m.name == "block")`. Seules les cases sont touchables, et l'identifiant de la case donne sa position |
| **Strix**, un jeu proche des échecs écrit avec `react-babylonjs` (forum, 2023) **[S21]** | deux clics, la pièce puis la destination. Le plateau ne fait que remonter les clics, la partie décide |
| **Shu Chess** (forum, août à novembre 2026) **[S45]** | échecs en ligne, local et contre l'ordinateur, sur Babylon. Un client allégé de 600 Ko environ. Le fil ne détaille pas le clic |
| **Drimgar**, un jeu de cartes tactique en Babylon (forum, 2024-03-25, réponses jusqu'en décembre 2025) **[S46]** | les textes dessinés **dans** la scène avec un rendu MSDF écrit à la main (une technique qui garde le texte net à toute taille). Les testeurs se plaignent du texte trop petit et mal contrasté. Démo jouable : `demo.drimgar.com` |
| **Quarto** (`Kimoen/Quarto` sur GitHub) **[S47]** | un jeu de plateau classique en Babylon. Deux commits, sans démo ni date visible : il ne sert à rien |

### Recommandation — *avis*

- **Un seul écouteur, `scene.onPointerObservable`**, sur `POINTERTAP` pour le clic et `POINTERMOVE` pour le survol. Pas d'`ActionManager` posé sur 64 cases.
- **Chaque objet touchable porte sa case** dans `mesh.metadata`, et l'écouteur ne remonte qu'une chose : une case, comme le veut le contrat de l'ADR-06.
- ⚠️ **La figurine cliquée vaut sa case.** Avec une caméra inclinée, la tête d'une figurine recouvre la case de derrière. Si la figurine n'était pas touchable, le rayon passerait à travers elle et le clic irait **à la case de derrière**. Le joueur cliquerait sur l'Archer et sélectionnerait la case vide qui est dans son dos. Comme un plan ne sait pas ignorer ses pixels transparents **[S25]**, cliquer à côté d'une figurine maigre sélectionne quand même sa case. *Avis* : c'est acceptable, à confirmer en jouant (question ouverte n° 3).
- **Le décor n'est jamais touchable** (`isPickable = false`).

---

## 7. Les tests

### `NullEngine`

**`NullEngine` est un moteur Babylon qui ne dessine rien et n'a besoin d'aucune carte graphique.** La documentation le destine à deux usages : faire tourner Babylon sur un serveur, et « lancer des tests » **[S48]**.

| Ce qui marche | Ce qui ne marche pas |
|---|---|
| créer une scène, des objets, une caméra **[S48]** | **aucune image n'est produite** **[S48]** |
| charger un glTF, avec un remplaçant de `XMLHttpRequest` sous Node **[S48]** | les textures sont toutes noires **[S48]** |
| lire et modifier tout le graphe de scène depuis un test (un utilisateur, forum, 2025) **[S49]** | `camera.attachControl` *(il faut un élément HTML)* et `DynamicTexture` *(il faut un canevas HTML)* **[S48]** |
| | tout ce qui relit des pixels sur la carte graphique, comme les `RawTexture` **[S50]** |

**L'équipe de Babylon teste elle-même son moteur ainsi, avec vitest.** Le dossier `packages/dev/core/test/unit` du dépôt officiel contient des tests qui font `new NullEngine({ renderWidth: 256, … })` puis `new Scene(engine)`. Cela vaut pour `Collisions/babylon.pickingInfo.test.ts` et pour `Sprites/spriteRenderer.test.ts` *(lu sur GitHub le 2026-12-02)* **[S51]**.

### Ce qu'on pourra tester, et ce qu'on ne pourra pas — *avis*

| On peut | On ne peut pas |
|---|---|
| que `BoardScene` crée 64 cases, chacune portant le bon nom de case | ce que le joueur **voit** : couleurs, lisibilité, ombres |
| qu'une pièce posée dans `game$` fait apparaître une figurine **à la bonne position** | qu'une figurine « a l'air » posée sur sa case |
| qu'un déplacement dans `game$` déplace **cette** figurine et aucune autre | la fluidité, le nombre d'images par seconde |
| que `dispose()` retire tous les écouteurs de `game$`. Après lui, un `set` ne doit plus rien toucher | |
| qu'un rayon lancé vers une case la touche, avec `scene.pickWithRay(ray)` et un `Ray` construit dans le test | |

⚠️ **Le clic à l'écran, `scene.pick(x, y)`, n'a pas été vu testé sous `NullEngine` dans une source.** Le test officiel de `pickingInfo` construit ses résultats à la main sans appeler `scene.pick` **[S51]**. La story 5.11 doit l'essayer, avec `renderWidth` et `renderHeight` fixés, et noter ce que ça donne. Si ça ne marche pas, on teste la traduction « objet touché → case » sur `pickWithRay`, et le clic réel se vérifie à la main.

**jsdom et happy-dom n'ont pas WebGL.** Ces deux faux navigateurs ne savent pas dessiner. Babylon y échouerait dès la création d'un vrai `Engine` **[S52]**. Le dépôt utilise happy-dom fichier par fichier (`// @vitest-environment happy-dom`, dans `apps/web/components/*/__tests__/`). *Avis* : les tests de `BoardScene` restent dans l'environnement Node par défaut, avec `NullEngine`. Le composant React qui monte le canevas reste un fichier de trois lignes, sans logique, vérifié à la main dans le navigateur. C'est le même raisonnement que pour les points d'entrée des commandes de `scripts/`.

---

## 8. WebGPU ou WebGL

**WebGL** est l'interface historique du navigateur pour parler à la carte graphique. **WebGPU** est sa remplaçante, plus récente et plus rapide.

### Ce que Babylon propose

- `WebGPUEngine` existe **depuis Babylon 5.0, en mai 2022**. On le crée avec `new WebGPUEngine(canvas)`, puis `await engine.initAsync()` : le démarrage devient **asynchrone** **[S53]**.
- « WebGL et WebGPU sont maintenus côte à côte pour l'avenir prévisible » **[S53]**.
- `EngineFactory.CreateAsync(canvas, options)` choisit lui-même « le meilleur moteur selon le matériel » *(lu dans `Engines/engineFactory.d.ts`, 9.38.1)*.
- Les nouveautés de la 9.0 marchent sur les deux : l'éclairage par groupes « fonctionne en WebGPU et en WebGL 2 » **[S54]**.

### Le support dans les navigateurs, fin 2026

D'après la page de suivi du groupe WebGPU, modifiée le 2026-10-02 **[S55]** :

| Navigateur | WebGPU activé par défaut |
|---|---|
| Chrome et Edge, sous Windows, macOS et ChromeOS | depuis la 113 |
| Chrome sous Linux | **seulement** sur les puces Intel récentes (144) et sur NVIDIA sous Wayland (147). Sinon, il faut l'activer à la main |
| Chrome sous Android | depuis la 121, selon la puce |
| Firefox sous Windows | depuis la 141 |
| Firefox sous macOS | depuis la 147, sur les Mac Apple seulement |
| **Firefox sous Linux** | **non** : la version de développement seulement. Mozilla « prévoit de le livrer sous Linux en 2026 » |
| Safari (macOS, iOS, iPadOS) | depuis la 26 |

caniuse.com compte **88,6 %** des navigateurs en usage qui l'acceptent, en totalité ou en partie **[S56]**.

### Recommandation — *avis*

**On reste en WebGL, avec `new Engine(…)`, et on n'y pense plus avant longtemps.**

- Notre scène est minuscule : 64 cases et une vingtaine de figurines. WebGPU n'y changerait rien de visible.
- Le démarrage asynchrone de WebGPU complique le nettoyage sous StrictMode. Le nettoyage peut arriver **avant** la fin de `initAsync()`, et c'est le cas que noname0310 signale **[S13]**.
- **Firefox sous Linux n'a pas WebGPU**, et c'est vraisemblablement là qu'on testera.
- Passer à WebGPU plus tard tient en une ligne, `EngineFactory.CreateAsync`, puisque Babylon garde les deux.

---

## 9. Les ressources pour apprendre et produire

| Outil | Ce que c'est | Pour nous |
|---|---|---|
| **Playground** — `playground.babylonjs.com` | un éditeur en ligne qui exécute une scène tout de suite. Depuis la 9.0, il ouvre plusieurs fichiers, importe des paquets npm et garde l'historique dans le navigateur **[S27]** | **le plus utile.** On y essaie le plan en `BILLBOARDMODE_Y`, la caméra, la lumière, avant d'écrire la story. Chaque exemple de la doc y a son lien |
| **Sandbox** — `sandbox.babylonjs.com` | on y glisse un `.glb` pour le voir et lancer ses animations **[S57]** | dès le premier fichier venu de Blender ([`Docs/babylon/README.md`](../../Docs/babylon/README.md) §9.3 le prévoit) |
| **Inspector v2** | un panneau qui montre chaque objet de la scène et le modifie en direct **[S28]** | utile en développement, mais lourd à installer (§1) |
| **Node Material Editor** | on construit un matériau en reliant des boîtes **[S57]** | pas avant qu'on veuille un effet de surface particulier |
| **GUI Editor** | on dessine une interface qui vivra **dans** la scène **[S57]** | seulement si une étiquette doit être dans le canevas |
| **Babylon.js Editor** | un éditeur de bureau, sous Windows, macOS et Linux, avec scripts et gestion des fichiers **[S27]** | non : il veut posséder le projet, et notre scène est construite par le code depuis l'état |
| **Serveurs MCP de Babylon** | une page de la doc explique comment brancher la documentation de Babylon à un assistant de code **[S57]** | à regarder. Ça permettrait à l'agent de lire la doc à jour au lieu de compter sur sa mémoire |
| **Le forum** — `forum.babylonjs.com` | l'équipe y répond elle-même : Evgeni_Popov, sebavan, RaananW et Deltakosh sont cités plus de dix fois dans cette étude | **la vraie documentation des limites.** Presque tout ce qui figure au §5 n'est écrit que là |
| **La catégorie « Breaking Changes » du forum** | là où l'équipe note ce qui casse d'une version à l'autre **[S30]** | à lire avant chaque montée de version |

---

## Ce que l'étude corrige dans `Docs/babylon/README.md`

| Section | Ce qu'elle dit | Ce qui est vrai, et la source |
|---|---|---|
| **§3** | le schéma met « figurine du héros » sous le nœud « Unités », et une « barre de menace » sous la figurine | **faux si la figurine est un `Sprite`** : un sprite ne peut pas avoir de parent **[S33]**. Vrai avec un plan (§5) |
| **§4** | Legend State prévient la scène par `onChange` : « h5 et h6 ont changé » | **faux pour un écouteur sur la racine** quand on remplace l'état d'un bloc : il reçoit un changement au chemin vide (§4, mesuré). Il faut un écouteur par pièce. **La même phrase est dans l'ADR-06** de [`Docs/architecture.md`](../../Docs/architecture.md) : « son `onChange` livre la liste précise de ce qui a changé » |
| **§8** | le `SpriteManager` est « notre cas d'usage principal », le plan en billboard est l'alternative | **à inverser** dès que la caméra est inclinée : un sprite ne peut pas rester debout ni poser le pied au sol **[S31][S32]**, ne projette pas d'ombre **[S34]** et ne se trie pas **[S36]** |
| **§10** | importer « fichier par fichier » ; 700 Ko au lieu de 2,3 Mo | **toujours vrai, mais dépassé** : depuis la 9.8.0, `@babylonjs/core/pure` donne le même tri avec un seul point d'entrée, et la doc annonce de 50 à 80 % de gain **[S2][S6]** |
| **§11** | ✅ « `SpriteManager` / `SpritePackedManager` — **les unités** » | ⏳ les unités sont des plans en `BILLBOARDMODE_Y`. Le `SpriteManager` sert aux effets plats |
| **§11** | ✅ « `Inspector` — outil de développement uniquement » | toujours vrai, et plus important : depuis la 9.0 il entraîne React et une douzaine de paquets Fluent UI **[S27]** *(dépendances mesurées)* |
| **§11** | « si `NullEngine` peut servir à tester le rendu automatiquement » | **le rendu, non** : il ne produit aucune image **[S48]**. **La construction de la scène, oui** : c'est ainsi que Babylon se teste lui-même **[S51]** |
| **§9.4** | « les noms exacts des fonctions de chargement ont changé entre versions, on les vérifiera » | **vérifié, l'esquisse est juste** : `LoadAssetContainerAsync` existe en 9.38.1 *(`Loading/sceneLoader.d.ts`)*, et l'option `animationStartMode` aussi *(`@babylonjs/loaders`, `glTF/glTFFileLoader.pure.d.ts`)* |

Le reste du document tient. C'est vrai notamment de la boucle de rendu qui ne se bat pas avec React (§4), du clic par rayon (§7), de `BILLBOARDMODE_Y` (§8) et de la file d'événements pour les animations (§9.6).

---

## Ce qui reste ouvert — à trancher par l'utilisateur

1. **La caméra : inclinée, ou droit vers le bas ?** L'ADR-06 laisse ce point ouvert. Inclinée, les figurines doivent être des plans (§5) et une figurine cache un peu la case derrière elle. Droit vers le bas, les `Sprite` redeviennent possibles, mais le plateau perd son volume. *Recommandation : inclinée, environ 45 degrés, avec des plans.*
2. **Le joueur peut-il tourner la caméra ?** `camera.attachControl` lui donne la souris : il peut pivoter et zoomer. Sans cet appel, la vue est fixe. Une vue fixe simplifie tout, car une figurine ne cache jamais la même case deux fois de suite. *Recommandation : fixe à la 5.11, et un pivot limité plus tard si l'on en ressent le besoin en jouant.*
3. **Un clic sur une figurine vaut-il sa case ?** Avec une caméra inclinée, c'est la seule façon d'éviter un clic qui part à la case de derrière (§6). La contrepartie : cliquer juste à côté d'une figurine maigre sélectionne quand même sa case. *Recommandation : oui, et on vérifie en jouant.*
4. **Les noms des cases et des pièces : dans le canevas, ou en React par-dessus ?** Drimgar a choisi le canevas, et ses testeurs se plaignent de la lisibilité **[S46]**. En React, le texte est net et accessible, mais il faut recalculer sa position quand la caméra bouge (`Vector3.Project`, déjà cité au §9.5 du README). *Recommandation : en React, tant que la caméra est fixe.*

**Et un point déjà ouvert, que cette étude ne tranche pas :** la file d'événements pour les animations ([`Docs/babylon/README.md`](../../Docs/babylon/README.md) §9.6). La 5.11 n'en a pas besoin, puisque ses figurines sautent d'une case à l'autre. Elle doit être décidée avant la première animation.

---

## Les sources

Toutes consultées le **2026-12-02**. Les dates entre parenthèses sont celles des pages elles-mêmes, quand elles en portent une.

**Mesures faites ce jour**
- `npm view @babylonjs/core version time license` et la même commande pour `gui`, `loaders`, `materials`, `inspector`, `lite`, `react-babylonjs`, `babylonjs-hook`, `reactylon`.
- `https://api.npmjs.org/downloads/point/last-month/<paquet>` — téléchargements du 2026-11-02 au 2026-12-01.
- `https://api.github.com/repos/<dépôt>` et `/commits?per_page=1` pour `brianzinn/react-babylonjs`, `brianzinn/babylonjs-hook`, `BabylonJS/Babylon.js`, `BabylonJS/Babylon-Lite`, `simonedevit/reactylon`.
- Les fichiers de types de `@babylonjs/core@9.38.1` et `@babylonjs/loaders@9.38.1` lus sur `unpkg.com`.
- `node_modules/@legendapp/state/index.d.ts` (3.0.0-beta.43), et le petit programme du §4, lancé à la racine du dépôt.

**Documentation officielle de Babylon**
- **[S1]** Babylon.js ES6 support with Tree Shaking — https://doc.babylonjs.com/setup/frameworkPackages/es6Support
- **[S2]** Tree shaking (pure barrel) — https://doc.babylonjs.com/setup/frameworkPackages/es6Support/treeShaking
- **[S3]** Babylon Lite — https://doc.babylonjs.com/lite/
- **[S7]** Babylon.js and React — https://doc.babylonjs.com/communityExtensions/Babylon.js+ExternalLibraries/BabylonJS_and_ReactJS *(sans date)*
- **[S26]** Billboard mode — https://doc.babylonjs.com/features/featuresDeepDive/mesh/billboardMode
- **[S28]** Inspector v2 — https://doc.babylonjs.com/toolsAndResources/inspectorv2
- **[S37]** Sprite Manager — https://doc.babylonjs.com/features/featuresDeepDive/sprites/sprite_manager
- **[S38]** Picking Sprites — https://doc.babylonjs.com/features/featuresDeepDive/sprites/picking_sprites
- **[S39]** Picking collisions (et `GPUPicker`) — https://doc.babylonjs.com/features/featuresDeepDive/mesh/interactions/picking_collisions
- **[S41]** Interacting with scenes — https://doc.babylonjs.com/features/featuresDeepDive/scene/interactWithScenes
- **[S42]** Actions — https://doc.babylonjs.com/features/featuresDeepDive/events/actions
- **[S43]** Optimize your scene — https://doc.babylonjs.com/features/featuresDeepDive/scene/optimize_your_scene
- **[S48]** Server side (`NullEngine`) — https://doc.babylonjs.com/setup/support/serverSide
- **[S53]** WebGPU support — https://doc.babylonjs.com/setup/support/webGPU
- **[S57]** Tools and resources — https://doc.babylonjs.com/toolsAndResources

**Annonces officielles**
- **[S27]** Part 2: Babylon.js 9.0 tooling updates (blog Windows Developer, 2026-03-30) — https://blogs.windows.com/windowsdeveloper/2026/03/30/part-2-babylon-js-9-0-tooling-updates-and-new-geospatial-features/
- **[S54]** Announcing Babylon.js 9.0 (2026-03-26) — https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0/
- **[S4]** Introducing Babylon Lite (Deltakosh, forum, 2026-06-17) — https://forum.babylonjs.com/t/introducing-babylon-lite/63648
- **[S6]** Pure barrel for better tree shaking in @babylonjs/core (RaananW, forum, 2026-05-13) — https://forum.babylonjs.com/t/pure-barrel-for-better-tree-shaking-in-babylonjs-core/63455

**Forum de Babylon**
- **[S5]** Babylon X vs. Lite vs. 9 (2026-07-12) — https://forum.babylonjs.com/t/babylon-x-vs-lite-vs-9/63786
- **[S9]** How to use Babylon with Next JS (2022-01-12) — https://forum.babylonjs.com/t/how-to-use-babylon-with-next-js/26665
- **[S12]** React UI + Babylon.js: How to Avoid useState Re-Rendering Canvas? (2022-10-26 → 2023-04-01) — https://forum.babylonjs.com/t/react-ui-babylon-js-how-to-avoid-usestate-re-rendering-canvas/35154
- **[S13]** How best to use with React.StrictMode? (2022-04-21 → 2025-11-10) — https://forum.babylonjs.com/t/how-best-to-use-with-react-strictmode/29586
- **[S15]** Babylon.js starter project with Turborepo and Next.js (2023-09-28) — https://forum.babylonjs.com/t/babylon-js-starter-project-with-turborepo-and-next-js/44541
- **[S17]** Getting runtime shader compilation error using with NextJS `next build` (2022-12-19) — https://forum.babylonjs.com/t/getting-runtime-shader-compilation-error-using-with-nextjs-next-build/36676
- **[S19]** Is it better to use React with a BabylonJS project? (2021-06-10) — https://forum.babylonjs.com/t/is-it-better-to-use-react-with-a-babylonjs-project/21544
- **[S20]** State and UI management (2022-05-31) — https://forum.babylonjs.com/t/state-and-ui-management/30906
- **[S21]** Better way to move pieces in 3D chess-like game (2023-02-25) — https://forum.babylonjs.com/t/better-way-to-move-pieces-in-3d-chess-like-game/38513
- **[S25]** Which one should I use, `Sprite` or billboard plane? (2023-06-22) — https://forum.babylonjs.com/t/which-one-should-i-use-sprite-or-billboard-plane/41828
- **[S29]** Welcome to Babylon.js 9.0! — https://forum.babylonjs.com/t/welcome-to-babylon-js-9-0/62940
- **[S30]** Breaking Changes (catégorie du forum) — https://forum.babylonjs.com/c/breaking-changes/16 · et les règles de contribution, copie publique : https://github.com/kzhsw/Babylon.js/blob/master/contributing.md
- **[S31]** Sprite always looking at camera (2020-08-13) — https://forum.babylonjs.com/t/sprite-always-looking-at-camera/13351
- **[S32]** Sprite planting, i.e. sprite origin at the bottom (2020-08-12) — https://forum.babylonjs.com/t/sprite-planting-i-e-sprite-origin-at-the-bottom/13337
- **[S33]** Why can't Sprite set Parent/Child? (2021-02-15) — https://forum.babylonjs.com/t/why-cant-sprite-set-parent-child/18405
- **[S34]** Can sprites have shadows (2024-12-02) — https://forum.babylonjs.com/t/can-sprites-have-shadows/55119
- **[S35]** Can billboards face light sources for shadows? — https://forum.babylonjs.com/t/can-billboards-face-light-sources-for-shadows/20493
- **[S36]** Abnormal depth when sprite is transparent (2022-04-29 → 2022-05-30) — https://forum.babylonjs.com/t/abnormal-depth-when-sprite-is-transparent/29838
- **[S45]** Shu Chess (devlog) (2026-08-06 → 2026-11-09) — https://forum.babylonjs.com/t/shu-chess-devlog/63909
- **[S46]** Tactical card game in BabylonJs (2024-03-25 → 2025-12) — https://forum.babylonjs.com/t/tactical-card-game-in-babylonjs/49034
- **[S49]** Unit testing examples? (2025-08-22) — https://forum.babylonjs.com/t/unit-testing-examples/60205
- **[S50]** RawTexture with NullEngine — https://forum.babylonjs.com/t/rawtexture-with-nullengine/24422

**Next.js, React, Legend State, Zustand**
- **[S8]** Next.js — How to lazy load Client Components and libraries (mise à jour 2026-11-26) — https://nextjs.org/docs/app/guides/lazy-loading
- **[S10]** React — `<StrictMode>` — https://react.dev/reference/react/StrictMode
- **[S11]** Next.js — reactStrictMode (mise à jour 2025-06-16) — https://nextjs.org/docs/app/api-reference/config/next-config-js/reactStrictMode
- **[S22]** Zustand, README, « Transient updates » — https://github.com/pmndrs/zustand
- **[S23]** Recherche « legend-state babylon / three.js / react-three-fiber », sans résultat pertinent, faite le 2026-12-02
- **[S24]** Legend State v3 — Reactivity — https://legendapp.com/open-source/state/v3/usage/reactivity/

**Bibliothèques et exemples**
- **[S14]** `sevaseva/babylonjs-nextjs` — https://github.com/sevaseva/babylonjs-nextjs
- **[S16]** Article Zenn, Babylon.js avec l'App Router (japonais) — https://zenn.dev/sakamotoapp/articles/b14a8322de027d
- **[S18]** `react-babylonjs`, README — https://github.com/brianzinn/react-babylonjs
- **[S44]** Let's build an online 4-player chess game, part 2 (dev.to, 2022-11-13) — https://dev.to/teamhitori/lets-build-an-online-4-player-chess-game-using-only-free-apis-part-2-single-player-mode-305e
- **[S47]** Quarto — https://github.com/Temechon/Quarto *(redirige vers `Kimoen/Quarto`)*
- **[S51]** Tests unitaires de Babylon — https://github.com/BabylonJS/Babylon.js/tree/master/packages/dev/core/test/unit *(`Collisions/babylon.pickingInfo.test.ts`, `Sprites/spriteRenderer.test.ts`)*

**Navigateurs**
- **[S52]** jsdom vs happy-dom, discussion vitest n° 1607 — https://github.com/vitest-dev/vitest/discussions/1607
- **[S55]** WebGPU — Implementation Status (modifiée le 2026-10-02) — https://github.com/gpuweb/gpuweb/wiki/Implementation-Status
- **[S56]** caniuse — WebGPU — https://caniuse.com/webgpu

**Sources citées en passant, sans numéro** : `@babylonjs/react-native` et `babylonjs-editor` *(mesurés sur npm, hors sujet pour le plateau)*, et le billet « Babylon 10 » de Deltakosh sur Medium (2024). Ce billet n'a pas pu être lu, le site a renvoyé une erreur 403. Son contenu n'est connu que par des résumés, donc rien n'en est tiré ici.
