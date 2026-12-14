# Architecture — décisions techniques

> **Source de vérité** pour tous les choix techniques du projet. Une section par décision, façon ADR : *décision · pourquoi · ce qu'on a écarté*.
> **ACTÉ** = stable · **OUVERT** = à trancher, avec ses critères et la phase où on tranche.
> Le *jeu* est décrit dans [PRD.md](PRD.md), les cartes dans [cartes-communes.md](cartes-communes.md) et [classes.md](classes/README.md). L'étude qui fonde plusieurs choix ci-dessous : [../artifacts/etudes/etude-lichess.md](../artifacts/etudes/etude-lichess.md).
> Le document « Concevoir un Hearthstone 2 » est une **recherche** : ce qu'il liste (Phaser, PixiJS…) sont des options envisagées, pas des décisions. Les décisions sont ici.

---

## Tout le document en un coup d'œil

```
┌──────────────────────────────────────────────────────────┐
│  apps/web  — Next.js + React                             │
│   ├─ le « site » : comptes, decks, profil, matchmaking   │
│   └─ le composant Plateau  ← contrat sans règle (ADR-06) │
└───────────────┬──────────────────────────────────────────┘
                │ actions ↓   événements ↑
┌───────────────┴──────────────────────────────────────────┐
│  packages/engine  — TypeScript pur, zéro dépendance       │
│   (état, action) → { événements, nouvel état }            │
│   bitboards · contrôle · échec · mat · crochets de classe │
└───────────────┬──────────────────────────────────────────┘
                │ lit
┌───────────────┴──────────────────────────────────────────┐
│  packages/cards  — JSON déclaratif (cibles + effets)      │
└──────────────────────────────────────────────────────────┘

Supabase (base, auth) ── parle à apps/web, jamais à engine.
```

Trois principes qui traversent tout :

1. **Les actions montent, les événements descendent, les règles ne circulent jamais** (récap §3).
2. **Le moteur ne dépend de rien.** Pas de React, pas de Supabase, pas de DOM. Il tourne dans un test en ligne de commande, dans le navigateur, dans une fonction serverless — indifféremment.
3. **Aucun chiffre en dur.** Tout ce qui se règle vit dans une config, remplaçable en cours de partie.

---

## ADR-01 · TypeScript partout — **ACTÉ**

**Décision.** Un seul langage, du moteur au rendu en passant par le serveur.
**Pourquoi.** Le moteur s'exécute **à l'intérieur de son hôte**, à chaque action, en accès direct à l'état — il ne peut pas être un programme à part qui dialogue par réseau à chaque micro-action. Le récap (§5) en avait tiré la conclusion à partir de Colyseus : *le moteur vit dans la salle Colyseus, donc dans Node, donc en TypeScript*. Colyseus est rouvert (ADR-09), mais **la conclusion tient pour toutes les options** : une salle Colyseus, une route Next.js, une Edge Function Supabase sont toutes des environnements JavaScript. Et le MVP impose de toute façon que le moteur tourne **dans le navigateur** — partie locale à deux, sans serveur. Un seul langage couvre tous ces hôtes, et c'est le seul qui le fasse sans étape de compilation.
Arguments de second rang, toujours vrais : développeur solo (une base de code, un outillage), et aucune pression de performance au tour par tour — l'avantage de Go ou C# n'apporterait rien de perceptible.
**Précision.** Colyseus ne *fournit* pas de moteur de règles : il fournit la salle, la synchronisation et le matchmaking. Le moteur, on l'écrit, et on le loge dans l'hôte choisi.
**Écarté.** Moteur en Go ou Python dans un processus séparé : une couche réseau interne et une sérialisation à chaque action, deux langages à maintenir seul — et, pour tourner dans le navigateur, une compilation en WebAssembly, seconde chaîne d'outils pour un gain nul.
**Lien.** ADR-09 peut changer l'hôte serveur ; il ne rouvre pas ADR-01.

---

## ADR-02 · Un moteur pur, immuable, sans dépendance — **ACTÉ**

**Décision.** `packages/engine` expose une fonction `(état, action) → { événements, nouvel état }`. L'état est **immuable** : une action ne modifie rien, elle produit un nouvel état. Le paquet n'importe **aucune** bibliothèque.
**Pourquoi.** C'est le modèle de scalachess (une `Position` immuable, un `Move` qui porte sa position `after`). Il rend trois choses triviales : tester exhaustivement, lire le mat sur la position telle qu'elle est, sans rien modifier (ADR-11), et plus tard synchroniser par le réseau (un état est une valeur qu'on envoie). Et il garantit que le moteur tourne partout où on en aura besoin (ADR-09).
**Écarté.** État mutable avec annulation (« make/unmake ») : plus rapide, inutile ici, et source classique de bugs.

### Tout ce qui est impur est injecté

Le moteur ne doit **jamais** aller chercher quoi que ce soit à l'extérieur. Trois tentations reviennent toujours dans un moteur de jeu ; les trois se traitent par injection.

| Tentation | Ce qu'on fait à la place |
|---|---|
| Charger les cartes depuis un fichier | On les **injecte**. `packages/cards` est du JSON ; c'est l'application ou le serveur qui le lit et le passe au moteur |
| Écrire dans la console pour déboguer | Le moteur **renvoie une chaîne**, celui qui s'en sert — l'écran de jeu, ou la commande — l'affiche |
| Tirer au hasard, lire l'heure | On **injecte** le tirage et l'horloge |

Le troisième point n'est pas qu'une question de propreté. Un moteur qui appelle lui-même `Math.random()` ou `Date.now()` est **impossible à rejouer** : le même enchaînement d'actions donne deux parties différentes. En injectant les deux, une partie se rejoue à l'identique — ce qui compte pour tester la lecture du mat (ADR-11), pour les replays, et pour reproduire un bug qu'un joueur signale.

**Deux garde-fous structurels, deux périmètres.**

- **Les globales, tenues par la compilation.** `packages/engine/tsconfig.json` déclare `"lib": ["ES2022"]` et `"types": []` : ni DOM, ni Node. `document`, `window`, `console`, `process` **n'existent pas** pour le compilateur, et `npm run typecheck:engine` échoue si on les emploie.
- **Les imports, tenus par un test.** La compilation ne les couvre **pas** : `import { expect } from 'vitest'` dans le moteur passerait `typecheck:engine` sans broncher, la bibliothèque se résolvant depuis la racine. Et le manifeste du paquet reste vide par construction, l'outillage vivant à la racine. C'est donc un test qui lit les imports de chaque fichier de production et refuse tout ce qui ne commence pas par `.`.

Les deux ensemble ferment la porte. Séparés, chacun laisse passer ce que l'autre attrape.

Babylon.js ne remet rien de tout ça en cause : il vit dans `apps/web`. Le moteur produit un état, le composant Plateau le dessine (ADR-06). Le moteur ne saura jamais qu'un écran existe.

---

## ADR-03 · Bitboards en `BigInt` — **ACTÉ**

**Décision.** Le plateau 8×8 est représenté par des **bitboards** : un entier de 64 bits, un bit par case. Le contrôle de chaque unité, l'occupation, le contrôle par camp sont des bitboards. Implémentation en **`BigInt`**.
**Pourquoi.** Notre plateau a exactement 64 cases : l'outil de scalachess/chessops s'applique sans adaptation. Toute la mécanique centrale devient une poignée d'opérations : `contrôle_ennemi = OR des contrôles`, `en_échec = contrôle_ennemi ∋ case_héros`, `cases de fuite = voisines & ~occupées & ~contrôle_ennemi`. Le calcul d'un rayon bloqué au premier obstacle est la boucle `slidingAttacks` de scalachess (MIT), plus une portée max et une orientation.
**`BigInt` plutôt que deux `int32`** (méthode chessops) : plus lisible, un seul nombre ; plus lent, mais on évalue une position par clic, pas un million par seconde. Lisibilité d'abord.
**Et si le nombre de joueurs grossit ?** Ordre de grandeur : calculer le contrôle d'une position complète, c'est quelques centaines d'opérations ; la lecture du mat (ADR-11), un échec et huit cases de fuite — au pire quelques millisecondes par action, une trentaine d'actions par partie. Mille parties simultanées à une action toutes les trente secondes font ~30 actions par seconde : une fraction d'un cœur. Et la charge est **parallèle par nature**, chaque partie étant un calcul indépendant — passer à l'échelle est une question d'hôte serveur (ADR-09), pas de représentation.
**Réversible.** `SquareSet` est une classe de ~100 lignes derrière une interface stable. Si un jour la mesure disait le contraire, on la réécrit en deux `int32` sans toucher au reste, la suite de tests garantissant le comportement.
**Comprendre le détail.** Pourquoi un `BigInt` et pas un `Number`, et le seul piège qu'il apporte : [arithmetique-binaire / utilisation du BigInt](arithmetique-binaire/utilisation-du-big-int.md). Les opérateurs binaires eux-mêmes, avec leurs formules : [arithmetique-binaire / opérations binaires](arithmetique-binaire/operations-binaires.md).
**Écarté.** Tableaux 2D d'objets (verbeux, lent à comparer, aucune opération d'ensemble) ; *magic bitboards* (précalcul de 88 000 entrées pour une vitesse dont on n'a pas besoin).

---

## ADR-04 · Règles injectées, chiffres en config — **ACTÉ**

**Décision.** Le moteur ne contient pas les règles de classe en dur : il expose des **crochets** (le pattern `Variant` de scalachess) qu'un objet de règles implémente — *le héros peut-il terminer son déplacement sur une case contrôlée ? peut-il aller sur la case d'un allié ? traverse-t-il ses murs ?* Chaque classe est un jeu de crochets. Tous les **nombres** (vitesse du héros, portée max des rayons, activations par tour, budget de déploiement, plafond d'unités, prix des cartes) vivent dans un fichier de **config** injecté au moteur.
**Pourquoi.** Dix variantes d'échecs ne sont que des surcharges de crochets chez lichess ; nos six classes idem. Et comme on a **sauté les parties sur papier**, la première version jouable *est* le test : il faut pouvoir changer « héros à 1 case » en « 2 cases » **en cours de partie**, depuis un **panneau de réglages**, sans recompiler. Ce panneau est un livrable du MVP, pas un confort.
**Écarté.** `if (classe === 'guerrier')` disséminés dans le moteur ; constantes compilées.

---

## ADR-05 · Cartes en JSON déclaratif, cibles et effets énumérables — **ACTÉ** (vocabulaire à concevoir)

**Décision.** Une carte = un objet JSON dans `packages/cards`. Elle déclare **ses cibles légales** (un *sélecteur* : quoi, quel camp, quelle portée, ligne de vue…) et **son effet** (un type parmi un petit vocabulaire : déplacer, tuer, contrôler, annuler, invoquer, bloquer…). Le moteur possède le vocabulaire ; les cartes le combinent.
**Pourquoi.** Deux raisons. (1) *Cartes = données* : un agent ajoute cinquante cartes sans toucher au code. (2) **L'écran doit savoir où le joueur a le droit de cliquer** avant qu'il clique, et le moteur doit pouvoir revérifier le clic reçu — les deux lisent la même description. Un effet écrit comme une fonction opaque est aveugle pour tout le monde ; un effet écrit comme *sélecteur + type* se lit des deux côtés.

> ⚠️ **Corrigé le 2026-09-23.** La raison (2) disait : *« le sort réactif qui pourra un jour défaire un mat devra pouvoir être appliqué sans qu'un joueur clique — le moteur doit donc pouvoir lister ses cibles »*. C'était l'ancien modèle du mat, abandonné le 2026-09-12 : le moteur n'essaie rien, il lit la position (ADR-11 réécrit). Lister les cibles garde sa valeur — pour l'écran, et demain pour une IA —, pas pour prononcer le mat.
**Exemple**, tel qu'il est écrit depuis la story 3.1 : `Repousser` porte `choices: [{ what: unit, whose: enemy, range: 4, sight: true }]` et `effect: { does: push, who: 0 }` — *« une unité ennemie à quatre cases, en vue ; elle recule d'une case »*. La même description sert à montrer où cliquer et à vérifier le clic.
**À concevoir** dans l'epic Cartes : le vocabulaire exact des sélecteurs et des effets — le poste de conception le plus délicat du moteur.
**Écarté.** Une classe TypeScript par carte ; un DSL maison.

---

## ADR-06 · Le plateau : un composant sans règle · **rendu Babylon.js dès la première version** — **ACTÉ**, révisé le 2026-10-24

**Décision — le contrat, acté.** Le composant Plateau **ne connaît aucune règle**. Il reçoit `{ unités, destinations légales, surlignages, échec, dernier coup }` et émet `{ origine, destination }`. Le moteur lui fournit une `Map<case, cases[]>` des destinations et une `Map<case, classe>` de surlignages ; le plateau colore et refuse le reste. C'est le contrat de chessground, et c'est ce qui rend le rendu **interchangeable** : DOM, PixiJS ou Babylon ne changent que l'intérieur du composant.
**Décision — la cible, actée.** L'objectif du projet est un **vrai plateau illustré**, en volume, avec des figurines — l'ambition posée dès le récap §7.

### ⛔ Révision du 2026-10-24 — **il n'y a pas d'étape en grille CSS**

> *« Je n'ai pas envie de mettre ça en place, je veux directement travailler sur le vrai plateau qu'on souhaite mettre en place avec babylon.js. […] J'ai pas envie de passer par cette étape »*

**Le premier plateau écrit est le bon : Babylon.js.** La « version 1 en DOM / grille CSS » que cet ADR actait est **supprimée** — pas repoussée, supprimée. Elle ne sera pas écrite.

**Et le choix de l'outil n'est plus ouvert : c'est Babylon.js**, pas Three/R3F. Les raisons qui le faisaient préférer sont plus bas et n'ont pas changé.

**Ce que cette révision retire volontairement**, parce qu'un ADR doit dire ce qu'il échange : la grille CSS était la façon d'avoir un jeu **jouable en quelques jours, donc réglable**, avant d'apprendre la caméra, la lumière et les matériaux. En la sautant, le moment où deux personnes peuvent jouer une vraie partie arrive **plus tard**, et les chiffres du jeu se calent d'autant plus tard. C'était l'argument de ce même ADR, et le « piège du récap §8 ». La décision est prise en connaissance de cause.

**Ce qui amortit le risque, et ce n'était pas vrai quand cet ADR a été écrit** : le jeu est **déjà jouable et déjà réglable**, dans le terminal. `npm run match` joue une partie entière des deux camps, `npm run replay` la revoit coup par coup, et le panneau de réglages a son équivalent — `withRules(match, rules)` change les chiffres en cours de partie. Régler le jeu n'attend donc pas l'écran.
**Le rendu final : un moteur 3D.** Le plateau est un vrai volume — profondeur, ombres, caméra inclinée, effets volumétriques.

> ⚠️ **Les figurines : 2D ou 3D, ce n'est pas décidé** *(2026-12-07)*. *« rien n'est décidé si on met en place des figurines en 3D ou en 2D, peut-être qu'on fera tout en 3D, on verra »*. Cet ADR actait jusque-là des figurines en 2D.

**Si elles sont en 2D**, les unités sont des **images plates, debout sur leur case**, qui se tournent toujours vers la caméra (le *billboard* du récap §7) ; ce qui suit sur les images plates ne vaut que dans ce cas. **Babylon.js** est le choix du récap. PixiJS sort des candidats : Babylon fait la 2D lui-même (voir ci-dessous), et un moteur 2D pur fermerait la porte au volume.

**OUVERT**, à trancher en écrivant la scène : figurines en 2D ou en 3D · plateau franchement en volume ou vue de dessus légèrement inclinée · ampleur des effets. **L'outil, lui, est tranché.**

**Babylon fait la 2D lui-même : si on le prend, PixiJS n'a plus de raison d'être.** Vérifié dans sa documentation :
- **`SpriteManager` / `Sprite`** — des images 2D à canal alpha qui **font toujours face à la caméra**, gérées par planche (cellules, animation par index de cellule), rendues **en un seul appel de dessin par manager**. C'est littéralement nos figurines : une illustration ou une planche animée, posée sur une case.
- **Plan en mode billboard** (`billboardMode`) — l'alternative pour une figurine qui a besoin d'un matériau ou d'un éclairage propre. Le mode **`BILLBOARDMODE_Y`** ne pivote qu'autour de l'axe vertical : la figurine reste **debout comme un pion en carton** même avec une caméra inclinée. C'est exactement le rendu « figurine sur une table », et ça règle la contrainte du récap (le billboard qui s'aplatit si la caméra monte trop).
- **Babylon GUI** — une couche d'interface 2D complète dans le canvas (textes, boutons, images) pour ce qui doit vivre *dans* la scène : étiquettes d'unités, indicateurs de menace au-dessus des cases. Le reste (main, cartes, menus) reste en React, par-dessus.
- **Caméra orthographique** — un moteur 3D qui regarde droit vers le bas *est* un moteur 2D. Si l'on voulait finalement un rendu plat, Babylon le fait sans changer de bibliothèque.
- **Particules, ombres, post-traitement** — intégrés. C'est le « juice » du récap §7, celui qui fait « pro ».

PixiJS ne garde d'intérêt que dans un cas étroit : **de la 2D pure avec des effets WebGL lourds, sans jamais vouloir de volume.** Avec Babylon il est couvert ; avec le DOM il n'est pas nécessaire. Il sort de la liste des candidats.

**Babylon plutôt que Three — tranché le 2026-10-24.** Babylon : tout intégré (sprites, GUI, particules, inspecteur, animation), documentation excellente, écrit en TypeScript, **une seule dépendance à apprendre** — le bon profil pour un solo. Three a un cœur plus petit, un écosystème plus large, et **React Three Fiber** pour écrire la scène en composants React ; c'était l'alternative, elle n'est pas retenue.

**Il n'y a plus de bascule** — c'était le mot de la version précédente de cet ADR, quand on partait du DOM. On écrit la scène Babylon une fois.

**Ce que le contrat sauve quand même.** Le moteur ignore l'écran, et **Legend State vaut toujours** : son cœur ne dépend ni de React ni du DOM (ADR-16), et son `onChange` livre la **liste précise de ce qui a changé** — exactement la bonne façon de piloter une scène Babylon, où l'on ne redessine pas tout mais où l'on déplace les sprites concernés. **Le contrat du plateau reste le vrai travail de conception**, et il ne change pas : sans écran DOM pour le valider d'abord, il devient même la seule chose qui garde le rendu remplaçable.
**Écarté — Phaser.** Framework *tout-en-un* (rendu + physique + boucle + scènes + son) qui veut posséder la page : il se battrait avec React, et on n'a besoin ni de physique ni de sa boucle. Ce n'est pas un moteur de rendu, c'est un cadre complet — trop, et pas au bon endroit.

---

## ADR-07 · Next.js + React, monorepo minimal — **ACTÉ**

**Décision.** L'application est une app **Next.js** créée avec `npx create-next-app@latest -e with-supabase`, dans un **monorepo minimal** géré par **npm workspaces** :
```
apps/web          l'application Next.js (site + plateau)
packages/engine   le moteur, TypeScript pur
packages/cards    les cartes, JSON
```
**Pourquoi.** React gère « ce qui ressemble à un site » (menus, decks, profil) ; le plateau est un composant qu'il héberge (récap §5). Le template `with-supabase` est celui dont ENRProCalc est issu — patterns connus. npm workspaces suffit : pas de Turborepo ni de pnpm tant qu'on a trois paquets.
**Écarté.** Une seule app avec le moteur dans `lib/` (le moteur finirait par importer React « juste pour un type ») ; Turborepo dès le départ (outillage sans besoin).

### Un dépôt, trois déploiements séparés

Un monorepo ne veut pas dire un déploiement. **Chaque cible prend ce dont elle a besoin et ignore le reste.**

```
packages/engine   ─┐
packages/cards    ─┤
                   ├─► apps/web ────────► Vercel
                   └─► apps/server ─────► Colyseus Cloud / Fly / Railway
supabase/migrations ──────────────────► le projet Supabase (CLI)
```

| Ce qu'on déploie | Où | Comment |
|---|---|---|
| **`apps/web`** — Next.js | **Vercel** | On règle le *Root Directory* du projet sur `apps/web`. Vercel gère nativement les monorepos : il installe depuis la racine, donc les paquets de l'espace de travail se résolvent |
| **`apps/server`** — Colyseus *(Epic 5)* | **Colyseus Cloud, Fly ou Railway** | Un processus Node permanent. **Jamais Vercel** (ADR-09) |
| **`supabase/migrations`** | Le projet Supabase | La CLI Supabase, indépendante du reste. Aucun rapport avec la compilation JavaScript |

**`packages/engine` et `packages/cards` ne sont jamais déployés seuls** : ils sont embarqués par les deux applications qui les consomment.

**Deux conséquences pratiques :**

- Le moteur étant livré **en source** (sans étape de compilation), l'application Next.js devra le déclarer dans `transpilePackages`.
- Le **serveur Colyseus, lui, aura besoin d'une compilation** : un bundle qui rassemble le serveur et le moteur en JavaScript exécutable. C'est à ce moment-là, et pas avant, que l'étape de build apparaît.
- Sur Vercel, on configurera l'*Ignored Build Step* pour qu'une modification touchant uniquement `apps/server` ne redéclenche pas la construction du site.

---

## ADR-08 · Supabase pour la base et l'auth — **ACTÉ**

**Décision.** **Supabase** porte les comptes, l'authentification, les decks sauvegardés, l'historique des parties. Pas le transport de jeu (ADR-09). On reprend les patterns d'ENRProCalc (`/home/ravayak/projects/ENRProCalc/app`) : `lib/supabase/{client,server,middleware}.ts`, `proxy.ts` → `updateSession`, `getClaims()` côté serveur, migrations horodatées, `make gen-types` → `database.types.ts`, tests SQL via `supabase test db`.
**Frontière.** `packages/engine` **n'importe jamais** Supabase. Supabase arrive avec les comptes et la persistance, pas avec les règles. *(Ce paragraphe ajoutait « le MVP, local, deux joueurs sur la même machine, n'a besoin d'aucune base » : **retiré le 2026-12-01**, le MVP passe par le réseau — voir ADR-09.)*
**Écarté.** Auth maison ; Firebase (choix historique de Duelyst, sans intérêt ici).

---

## ADR-09 · Réseau et multijoueur : Colyseus — **ACTÉ**, mise en œuvre **dans le MVP** *(avancée le 2026-12-01 : elle était en « phase 3 »)*

> **2026-12-01.** *« on ne va pas développer un mode de jeu spécifique pour que les 2 joueurs jouent sur le même écran, on passe par la couche réseau, on revoit tout ça »*. **Il n'y a pas de mode « deux joueurs sur une machine »** : tout se joue par la salle Colyseus, et l'essai seul se fait avec deux onglets. La phrase « on ne débogue pas jeu et réseau en même temps » ci-dessous n'est plus la règle ; elle reste écrite pour l'historique.
**Décision.** **Colyseus** porte le multijoueur : salles, transport WebSocket, matchmaking, reconnexion. Le moteur (ADR-02) tourne **dans la salle Colyseus**, côté serveur, et fait autorité. Supabase reste la base et l'auth, pas le transport de jeu. Mise en œuvre en **phase 3**, sur des règles figées — on ne débogue pas « jeu » et « réseau » en même temps.

**Pourquoi.** Infrastructure vivante et outillée : 0.17.10 publié il y a quelques mois, une société derrière (Colyseus Cloud), montée en charge multi-processus via Redis, tableau de bord, test de charge. L'**information cachée par client** — notre main secrète — est prise en charge nativement par les **StateView** (0.16, février 2026), avec une démo officielle de jeu de cartes au tour par tour où chacun voit sa main et les autres un simple compteur. Et grâce à ADR-02, Colyseus n'est qu'un **hôte mince** autour de notre moteur : les règles restent à nous.

**Ce que ça implique.**
- **Un processus Node permanent** : Colyseus ne s'héberge pas sur Vercel. ✅ **Et on ne choisit pas d'hébergeur** — tranché par l'utilisateur le 2026-12-13 : *« pour l'instant on se fout de savoir ou on va héberger colyseus, on va fle faire tourner en local »*. La salle tourne sur la machine du développeur, en `ws://localhost`, et **aucune story de l'Epic 5 n'a besoin d'un hébergeur**. Colyseus Cloud, Fly, Railway ou un VPS restent les candidats le jour où la question se posera ; leurs prix sont relevés au §7 de [`artifacts/etudes/etude-colyseus.md`](../artifacts/etudes/etude-colyseus.md).
- **L'état côté Colyseus** se décrit en classes `Schema`. ✅ **TRANCHÉ le 2026-12-13** par [`artifacts/etudes/etude-colyseus.md`](../artifacts/etudes/etude-colyseus.md), la story 5.2 — et **le penchant écrit ici était le mauvais**. Ni recopier l'état du moteur, ni les seuls événements : **le `Schema` porte ce que l'écran dessine**, donc le contrat du plateau de la story 5.13, et la salle y **recopie, de l'état que le moteur vient de rendre, seulement ce que l'écran a besoin de dessiner**. Un miroir de `Match` **ne s'écrit pas** — 69 types exportés, 23 unions de mots, et `Schema` n'a pas de type union ; les seuls événements **laissent un trou** — Colyseus renvoie l'état complet tout seul à l'arrivée et à la reconnexion, et rien ne rejoue un message manqué. Les événements descendent quand même pour ce qui ne dure pas, **toujours avec `afterNextPatch: true`**. Le moteur reste la seule source de vérité : il calcule, la salle recopie ce qui se dessine.
  *(Le penchant d'origine : « ne synchroniser que le nécessaire et faire descendre les événements produits par le moteur ». Il est conservé ici parce qu'il dit ce qu'on croyait avant de mesurer.)*
- Conçu pour le 60 Hz, donc plus riche que nécessaire — aucun coût à ne pas s'en servir.

**Écarté — boardgame.io.** Pensé pour notre genre (tours, phases, `playerView`, bot MCTS), mais **dernière version 0.50.2 il y a environ quatre ans**, maintenance jugée inactive, aucun titre commercial notable. S'y engager reviendrait à maintenir soi-même une dépendance centrale. **Écarté — Supabase Realtime** : Supabase n'est pas le transport de jeu. **Écarté — serveur maison** : c'est précisément le travail que Colyseus existe pour éviter (récap §5).
**Ce que ce choix ne rouvre pas.** ADR-01 : la salle Colyseus est du Node, le moteur reste en TypeScript.
---

## ADR-10 · Une notation textuelle des positions — **ACTÉ**

**Décision.** Le moteur sait lire et écrire une position complète (unités, orientations, terrain, tour, cristaux, activations) sous forme d'**une ligne de texte** — notre équivalent du FEN des échecs.
**Pourquoi.** Toute la batterie de tests de scalachess s'écrit `position("…") → assert(mat)`. Sans notation, un test de mat demande vingt lignes de mise en place ; avec, une. C'est aussi le format naturel des replays, des rapports de bug et des positions de test partagées.
**Écarté.** Construire chaque position de test par du code.

---

## ADR-11 · Le mat se lit sur la position — **ACTÉ**, réécrit le 2026-09-12

> ⚠️ **Ce que cet ADR disait avant, et qui était faux.** Il annonçait *« le mat par recherche de résolutions, profondeur 1 »* : à la fin du tour de l'attaquant, le moteur aurait essayé un par un tout ce que le défenseur pourrait faire à son tour à venir — déplacements, activations, traits de classe, sorts en main.
>
> **Au tour de l'attaquant, le défenseur est passif.** Ce n'est pas à lui de jouer : il ne bloque pas, il ne tue pas, il ne joue aucune carte. Le mat se lit donc **sur la position**, et rien d'autre. *(`Docs/PRD.md` §4.3, encadré du 2026-09-12.)*
>
> **Ce que ça change pour l'Epic 2 :** la story 2.6 ne construit plus de recherche. Elle prononce le mat à partir de ce que l'Epic 1 sait déjà dire, et pose la sanction du second moment.

**Décision.** Deux moments d'évaluation, distincts.

1. **À la fin du tour de l'attaquant**, le moteur regarde la position : le héros du défenseur est-il en échec, et lui reste-t-il une case où aller ? **En échec sans aucune case de fuite : mat, partie terminée à l'instant.** Le défenseur ne joue pas. C'est le mat des échecs, immédiat, et c'est `isInCheck(hero, board) && escapesOf(hero, board).isEmpty()` — deux fonctions que l'Epic 1 a livrées.
2. **À la fin du tour du défenseur**, si son héros est encore en échec : il meurt. Il avait des issues et ne les a pas prises — ou a fait un pari (le Guerrier qui charge). C'est la règle du PRD §4.3.

Le premier moment est une **preuve**, le second une **sanction**. L'un annonce « mat », l'autre punit l'erreur.

**Ce qui pourra un jour défaire un mat : un sort réactif.** Une carte que le défenseur a jouée **plus tôt, à son propre tour**, et qui se déclenche au moment où son héros est attaqué. C'est la **seule** chose qui puisse lui rendre une option à cet instant, et **c'est ce qui distinguera notre mat de celui des échecs**. Elle n'existe pas encore : Epic 3.

**Les quatre manières de résoudre un échec** — fuir, bloquer, éliminer, neutraliser — appartiennent au **tour du défenseur**, donc au second moment. Elles répondent à un échec qui **n'est pas** un mat. Les confondre avec le premier moment est l'erreur que cet ADR portait.

**Deux choses changent ce que « case de fuite » veut dire, et deux seulement.** La première est **un trait de classe, celui du Voleur**, dont la propre garde ne l'emprisonne jamais — un crochet sur `escapesOf`, branché à la story 2.5. La seconde est **un mot imprimé sur une carte** : l'**Escorte** s'écarte pour son héros, mais **seulement quand il est en échec** *(story 3.4 — voir l'amendement en bas de cet ADR)*. **Le Guerrier n'en est pas un** : il peut *marcher* sur une case contrôlée, mais il y est toujours en échec — ce n'est pas une case de fuite, et la position du PRD §5.2 le mate comme les autres (*« il n'est pas immatable, il est plus cher à mater »*, §5.1). Son crochet est sur le pas, dans `move`, pas sur `escapesOf`. *(Corrigé le 2026-09-20 : cette phrase rangeait les deux crochets au même endroit.)*

**Pourquoi.** Parce que c'est la règle, et parce que c'est ce qui coûte le moins cher : lire une position au lieu d'essayer des milliers de coups. Un moteur d'échecs écrit `checkmate = check && legalMoves.isEmpty` ; le nôtre écrit `check && (escapes.isEmpty || !canLeave)`, et il reste **plus simple** que celui des échecs — nous ne comptons ni l'interposition ni la prise du menaçant parmi les issues du premier moment.
> **Amendement du 2026-09-26 — le mat lit aussi le prix de la case.** *« Aucune case où aller »* voulait dire *« aucune case libre et non contrôlée »*. Depuis la story 2.9, une case où le héros **ne peut pas payer d'aller** n'est pas une case où aller : le prix d'une case se paie en la quittant, un tour n'offre qu'une activation, et un héros embourbé en échec est **mat** *(PRD §3.1 et §8.2, décidé par l'utilisateur)*.
>
> **Ce que ça ne change pas :** `escapesOf` et `isInCheck` restent de la **pure géométrie**, dans `board/`, sans connaître ni règles ni camps — tout l'Epic 1 en dépend. La question du prix est posée **à côté**, dans `match/end-of-turn.ts` où les réglages sont sous la main : `canLeave(match, side)`. Le moteur n'essaie toujours **rien** : il lit une position, plus un prix.

> **Amendement du 2026-09-28 — une carte peut ouvrir une case, sous condition.** Jusqu'ici, une case où se tenait un corps ami n'était ouverte que par le **crochet de classe** du Voleur. Depuis la story 3.4, **un mot imprimé sur une carte** l'ouvre aussi : l'**Escorte** *(`Unit.letsHeroThrough`)* s'écarte pour son héros — il prend sa case, elle prend la sienne, et donc le coup qui le visait.
>
> **Et contrairement au crochet du Voleur, celui-là est conditionnel** : il ne vaut que **lorsque le héros est en échec**. Hors échec, le corps de l'Escorte ferme sa case comme n'importe quel corps — c'est ce qui garde la carte à double tranchant.
>
> **Deux conséquences dans `board/check.ts`.** `escapesOf` doit donc savoir si le héros est menacé, ce qu'il lit lui-même. Et « acculé » — qui exige justement qu'il **ne soit pas** en échec — pose la question **comme si le coup était déjà arrivé** : sinon il annoncerait « un coup de plus et c'est mat » alors que ce coup ouvrirait la sortie.
>
> **Ce que ça ne change pas :** `escapesOf` reste de la pure géométrie. Un mot imprimé sur une unité est une donnée du plateau, comme sa portée ou sa vitesse ; le moteur ne lit toujours aucun nom de carte.

**Écarté.** Essayer un par un les coups du défenseur à venir *(c'est ce que disait la version d'avant : ce n'est pas son tour)* ; évaluer le mat après chaque action de l'attaquant plutôt qu'en fin de tour (ambigu : ce qu'il joue ensuite peut encore changer la position).
---

## ADR-12 · Assets : une couche verbe → visuel — **ACTÉ** · source des assets — **OUVERT**
**Décision — actée : la couche verbe → visuel.** Le jeu raisonne en **verbes** (se déplacer, attaquer, mourir, contrôler) ; une couche d'habillage traduit chaque verbe en ce qui existe pour l'unité — une image fixe + tremblement codé, ou une planche animée. Le reste du jeu ne voit pas la différence, et on remplace un asset sans toucher à la logique.
**Ouvert : la source des assets.** Les assets CC0 d'OpenDuelyst sont *une* option de placeholder, pas la voie par défaut. On peut **générer** des assets (une illustration fixe par unité, quelques poses-clés — récap §7) : on commence par quelques-uns, on regarde, on décide ensuite. Le MVP, lui, se joue en cases grises et en formes primitives.
**Pourquoi.** L'art est le poste le plus lourd du projet ; on valide que le jeu est amusant avant d'y investir. Et la couche verbe → visuel rend la source des assets **indifférente** au code — c'est elle qui compte, pas d'où viennent les images.

**Comment des assets 2D entrent dans Babylon (si ADR-06 retient Babylon).** Oui, nativement, et c'est même son cas d'usage documenté. Trois mécanismes, selon la forme de la planche :

| Forme de l'asset | Mécanisme Babylon | Ce qu'il faut fournir |
|---|---|---|
| **Planche à cellules régulières** (toutes les images de même taille, en grille) | **`SpriteManager`** | le PNG + la taille d'une cellule. Animation = jouer une suite d'index de cellules |
| **Atlas compacté** (images de tailles différentes, rangées serrées — le cas des planches Duelyst `.png` + `.plist`) | **`SpritePackedManager`** | le PNG + un **JSON** au format *TexturePacker « JSON (Hash) »*, sans rognage ni rotation, portant le même nom que l'image |
| **Tuiles du plateau** (un sol en grille) | **`SpriteMap`**, ou simplement 64 quads texturés | un atlas de tuiles + une carte (attention : son JSON n'est pas celui de `SpritePackedManager`) |

Pour les planches Duelyst, le `.plist` (format Cocos2d, récap §11) se **convertit en JSON TexturePacker** par un petit script unique — c'était déjà prévu. Pour des assets générés, on produit directement une planche régulière ou un atlas + JSON.

Et la couche verbe → visuel s'y branche sans surprise : *verbe « attaquer »* → jouer les cellules 12 à 19 ; *verbe « touché »* sur une unité qui n'a qu'une image → une seule cellule + un tremblement codé par une `Animation` Babylon. Même interface, deux richesses d'asset.

Les illustrations de **cartes en main**, elles, restent dans l'interface React (DOM), pas dans la scène.

**Et si un jour on veut de la vraie 3D (des modèles, pas des figurines plates) ?** Rien à refaire. La scène, la caméra, la lumière et les ombres sont **déjà** en 3D — seul change ce qui est posé dessus : un `Mesh` chargé depuis un `.glb` au lieu d'un `Sprite`, et les animations du modèle au lieu de suites d'images. Le moteur, le contrat du plateau (ADR-06) et l'abonnement Legend State (ADR-16) ne bougent pas — on écrit `mesh.position` au lieu de `sprite.position`.
C'est précisément le rôle de cette couche : le jeu dit *« cette unité attaque »*, la couche traduit — images 12 à 19 pour une figurine plate, animation d'attaque pour un modèle. **Le reste du jeu ne voit aucune différence**, ce qui permet de **migrer unité par unité** : les héros en vrai 3D parce qu'ils sont toujours à l'écran, la piétaille en figurines plates. Babylon affiche les deux dans la même scène ; chaque carte déclare comment elle se dessine.
Le vrai obstacle n'est pas là : modéliser, gréer et animer un personnage 3D propre demande une compétence qu'on n'a pas (récap §7). C'est une **décision d'art, prise unité par unité**, jamais une architecture à reprendre.
---

## ADR-13 · Tests — **ACTÉ**

**Décision.** **vitest** (déjà en place sur ENRProCalc). Le moteur est testé **sans interface**, à partir de positions en notation textuelle (ADR-10) : chaque règle du PRD devient un test lisible. Les positions de référence du PRD (le mat en deux unités §4.5, le voleur §5.2, l'acculé §4.4) sont les premiers cas de test.
**Pourquoi.** Un moteur pur et une notation textuelle rendent les tests presque gratuits ; c'est le moment de les écrire, pas après.

---

## ADR-14 · Son : Web Audio, une couche événement → son — **ACTÉ**

**Décision.** Une **couche audio unique**, bâtie sur la **Web Audio API**, qui écoute le **flux d'événements du jeu** (récap §4) et déclenche des échantillons décodés en mémoire. La correspondance *événement → sons* est une table **JSON**, comme les cartes. Ni la main (React) ni le plateau (DOM ou Babylon) ne savent qu'un son existe : ils émettent, la couche joue. Les sons d'interface pure (survol d'une carte) entrent par le même canal, sans événement de jeu derrière.
**Pourquoi.** Le son est indépendant du rendu ; le brancher sur Babylon pour le plateau et sur autre chose pour la main donnerait deux mixages, deux réglages, deux déblocages. Une seule couche = un volume maître et des bus (interface, plateau, musique). C'est la couche « verbe → visuel » (ADR-12) étendue : **verbe → visuel + sonore**.
**Règles de métier du « juice » sonore.** *Jamais deux fois le même son à l'identique* : deux ou trois variantes par son fréquent, hauteur aléatoire ±5-10 %, volume lié à l'intensité du geste. Limiter la cadence des sons de survol (~1 par 60 ms). Synchroniser le son de pose sur l'instant du contact visuel.
**MVP sans asset.** Les sons se **synthétisent** en Web Audio (bruit filtré + enveloppe rapide = glissement de papier ; oscillateur court = claquement). La table JSON pointe vers une recette ; plus tard, vers un fichier — sans toucher au code.
**Pièges à traiter dès le départ.** Débloquer le contexte audio au premier geste utilisateur (sinon le jeu est muet, sans erreur) · jamais `<audio>` (latence, pas de superposition) · précharger et décoder au démarrage.
**Outil.** Web Audio direct, ou **Howler.js** (MIT, ~7 Ko) pour éviter la plomberie du déblocage, du cache et des variantes — à choisir à l'implémentation, la technique dessous est la même.
**Écarté.** Le moteur audio de Babylon comme système principal (il scinderait l'audio en deux) — utilisable ponctuellement pour un son spatialisé dans la scène, si jamais.

---

## ADR-15 · Le terrain : une couche de premier rang, trois questions distinctes — **ACTÉ** (mécaniques riches repoussées)

**Contexte.** Les cartes communes contiennent déjà du terrain (Tour de guet), et la **forteresse** en ajoutera. Une mécanique plus riche est envisagée **plus tard** — cases qui abîment, qui améliorent, qui coûtent double, tuiles de ressource. On ne l'implémente pas, on fait en sorte qu'elle n'exige aucune réécriture.

**Audit d'OpenDuelyst (code lu le 2026-09-08).** `CardType` = `Card · Entity · Unit · Spell · Tile · Artifact` : **la tuile est un type de carte de premier rang**. Le plateau tient trois listes séparées (`_private.units`, `_private.tiles`, `_private.spells`) et expose `getTileAtPosition(pos)`. Et `Tile extends Entity` : même classe de base qu'une unité, donc **modificateurs, déclencheurs et auras s'y appliquent sans second système**. Champs révélateurs : `isObstructing`, `depleted` / `dieOnDepleted` (tuile consommable), `canBeDispelled`, `occupant` (l'unité qui se tient dessus). En jeu : tuiles de mana consommées au premier passage, et *Shadow Creep* qui abîme l'occupant et peut recouvrir une tuile de mana. Une tuile par case, la nouvelle remplace l'ancienne.
**Ce que Duelyst ne fait pas :** aucun terrain statique. `battleMapTemplate.coffee` ne contient que de la météo (pluie, neige, nuages) — zéro logique de jeu. Le plateau est toujours une grille 9×5 vide et identique. **Toute leur richesse de terrain vient des cartes**, jamais du plateau. Leçon reprise telle quelle : c'est le chemin le moins cher.

**Décision — trois réponses, jamais une.** Le plateau répond à trois questions séparées, chacune par l'ensemble des cases qui répondent oui — et jamais par un seul « occupé » :

| | Y a-t-il une **unité** ? | Bloque le déplacement | Bloque les rayons |
|---|---|---|---|
| **Piquier** (unité) | oui | oui, pour tous | oui |
| **Forteresse** | non — c'est du terrain | **ennemis seulement** | non |
| **Tour de guet** | non — c'est du terrain | non | non |
| **Mur de force** (sort du Mage) | non — c'est du terrain | oui, pour tous | **oui** |

- `occupied` — **où se tiennent les unités**, et rien d'autre. C'est la question que le moteur pose pour savoir ce qu'il peut attaquer et quelles cases de fuite sont prises. Une forteresse n'y est pas : ce n'est pas une unité, on ne l'attaque pas, elle ne meurt pas.
- `blocksMovement(camp)` — **asymétrique** : la forteresse arrête l'adversaire, pas son propriétaire.
- `blocksSight` — ce qui arrête un rayon (ADR-03), et donc le **contrôle**, et donc le mat.

> **Amendement du 2026-09-11 — la Barricade et la Herse sont supprimées, les trois réponses restent.** Ces deux cartes ont donné leur nom à cette décision, et elles n'existent plus : sur 8 × 8, une carte qui ferme une case était trop forte (`cartes-communes.md`, famille 4). **Ce n'est pas une raison de simplifier le modèle.** La **forteresse** — citadelle, tour — reprend exactement le blocage asymétrique de l'ancienne Herse : elle laisse passer son camp, arrête l'autre, et donnera quelque chose à qui l'occupe. Et le blocage total ne disparaît pas non plus : c'est le **mur de force** du Mage (`Docs/classes/mage.md`, PRD §9.2) — un terrain temporaire qui barre la route à tout le monde et arrête les rayons. Le terrain ne connaît personne, et c'est tout ce que l'ADR demande. *(Tranché le 2026-09-11 : la fiche du Mage disait le contraire, et l'ADR se serait retrouvé sans aucune carte pour justifier `BLOCKS_EVERYBODY`.)*
>
> ⚠️ **Amendement du 2026-10-15.** Cette décision s'appuyait aussi sur un exemple qui n'existe plus : *« que le Mage traverse les siens n'est pas une quatrième valeur de `blocksMovement`, c'est un trait de sa classe »*. **Le trait est retiré** — le Mage se téléporte à la place, et plus personne ne traverse un sol muré. **L'ADR ne bouge pas pour autant** : `BLOCKS_EVERYBODY` reste justifié par le mur lui-même, qui barre tout le monde. C'est son exemple d'exception qui disparaît, pas sa règle.

> **Amendement du 2026-09-10 — après la relecture de la story 1.4.** La première version de ce tableau portait une colonne « **Occupe la case** », à *oui* pour la Barricade et la Herse, à *non* pour la Tour de guet. Deux notions y étaient confondues :
>
> 1. **« une unité est là »** — ce que `occupied` renvoie, et qui ne concerne que les unités ;
> 2. **« quelque chose remplit physiquement la case, on ne peut pas s'y tenir »** — qui n'a **pas besoin d'une propriété à part** : elle se lit sur `blocksMovement`. Sur les quatre lignes du tableau, « occupe » valait exactement « arrête quelqu'un ». La Tour de guet n'arrête personne, et c'est précisément pour ça qu'on peut monter dessus.
>
> Le plateau applique donc l'invariant à la place d'une propriété : **`withUnit` refuse une case dont le terrain barre le camp de l'unité**, et **`withTerrain` refuse d'enterrer une unité sous un terrain qui la barre**. Une unité du camp bas se tient sur sa propre forteresse — elle la traverse — mais pas dans celle d'en face. Deux tests le retiennent : casser l'une ou l'autre de ces deux refus rend la suite rouge.
>
> Sans cet amendement, celui qui écrira l'invocation à l'Epic 2 lirait ici que le plateau distingue « occuper » de « bloquer », et chercherait une propriété qui n'existe pas.

> **Ce que cet amendement a coûté — ce que le relecteur de la story 1.8 a trouvé de bloquant.** Dire « ça se lit sur `blocksMovement` » était juste, mais insuffisant : **une phrase ne s'applique pas toute seule**. `escapesOf` a été écrit en ne regardant que les unités et le contrôle adverse. Un héros entouré de terrain infranchissable était donc déclaré libre de fuir là où `moveUnit` refusait ensuite de le poser — le moteur se contredisait sur la condition de victoire.
>
> **La règle complète, en un seul endroit : là où le sol barre le camp d'une unité, cette unité ne se pose pas, ne se déplace pas, et ne fuit pas.** Trois fonctions, un seul invariant. Toute fonction qui rend des cases où une unité pourrait aller doit soustraire `blocksMovement(side)`, et pas seulement `occupied()`. Corrigé le 2026-09-11 dans `check.ts`, avec un test qui vérifie que **chaque case de fuite annoncée est une case que le plateau accepte vraiment**.

Les quatre lignes ci-dessus exercent les trois axes de façon indépendante. Un noyau né avec un unique `occupied` serait à refactoriser en trois semaines.

> **Amendement du 2026-09-27 — l'ordre du pliage, et où il se fait : `boardInForce(match)`.** Cet ADR fixait l'ordre *caractéristiques effectives → contrôle → échec → mat*. La story 3.2 y ajoute ce qui dure, et l'ordre complet est désormais : **ce que la carte imprime, puis ce que le terrain donne, puis ce que les voisins donnent *(les auras)*, puis ce que les modificateurs changent.**
>
> Ce pliage se fait **à un seul endroit**, `boardInForce(match)` — un plateau **dérivé, calculé à la demande**. Pourquoi un second plateau plutôt qu'une signature changée : un `+2` de portée change le contrôle, le contrôle fait le mat, et **toutes** les fonctions qui calculent le contrôle reçoivent un `Board` — `controlOf`, `controlOfSide`, `isInCheck`, `escapesOf`, `coveredFrom`, toutes de l'Epic 1, terminée et couverte à 100 %. Leur donner un plateau dérivé ne touche à aucune de leurs signatures.
>
> **Il n'est jamais rangé sur une partie.** `match.board` porte ce que les cartes impriment et c'est lui qu'on modifie ; le plateau en vigueur n'est que lu. L'y ranger transformerait des valeurs effectives en valeurs imprimées, et le bonus de l'Œil du chasseur ne partirait jamais. Un test le dit, et il a servi : `attack` écrivait bien le plateau dérivé — l'unité survivante à une armure était reposée avec ses caractéristiques déjà calculées.
>
> **Une aura n'est pas un modificateur** — deux mots, deux notions. Le modificateur porte **une date** ; l'aura ne se range nulle part et se relit à chaque question (`effectiveSpeed`), donc rien n'expire et rien n'est à retirer quand le porteur meurt. Et **une aura se lit sur les valeurs imprimées des voisins**, jamais sur leurs valeurs effectives : sinon deux auras se nourriraient l'une l'autre.
>
> **Ce qui dure ne détruit pas ce qui reste.** Un modificateur `unground` retient le terrain que sa case portait *(`Modifier.restores`)* et le repose en expirant — sinon une carte de deux prises de main effacerait une colline pour toute la partie *(relecture 3.2, M4)*. C'est le **seul** changement qui écrit sur le plateau, et le balayage est le seul moment où il le fait.
>
> **Rien ne borne la portée ici** : le PRD §4.1 ne plafonne aucune portée, et le réglage facultatif `maxRange` — absent par défaut — ne bornerait de toute façon que ce qu'une **carte imprime**, vérifié à l'installation. Un archer à 4 cases sur une colline avec l'Œil du chasseur tire 7 cases.

**Décision — les cinq autres provisions.**
1. **Le terrain est une couche de premier rang** du plateau : sa propre liste, un accès `terrainÀ(case)`, distinct des unités.
2. **Le terrain est une entité**, comme une unité — le système de modificateurs et d'auras s'y appliquera sans second système (leçon Duelyst).
3. **Le déplacement est un budget, pas un nombre de pas.** Chaque case coûte 1 aujourd'hui ; le modèle accepte un coût par case. C'est la seule provision qu'on ne peut pas rattraper après coup sans réécrire tout le calcul des déplacements.
4. **Le plateau s'initialise depuis un descripteur de carte** pouvant porter du terrain de départ. Vide aujourd'hui ; des obstacles fixes, des cases spéciales ou des scénarios demain, sans toucher au moteur.
5. **Le vocabulaire d'événements et le schéma JSON sont provisionnés** : événements `terrain.occupé` / `terrain.quitté` (inutilisés) ; champs `consommable`, `épuisé`, `dissipable`, `effetSurOccupant`, `coûtDeDéplacement`, tous à leur valeur par défaut.

**Une case, trois contenus — amendement du 2026-09-10.** L'ADR ne parlait que des unités et du terrain. Le PRD §3.1 en ajoute un troisième : l'**objet** (`item`) — un cristal à ramasser, un piège qui paralyse.

Ce n'est pas du terrain, et le confondre avec du terrain serait une faute de conception : un `Terrain` se définit **entièrement** par ce qu'il bloque et ce qu'il coûte, alors qu'un objet ne bloque rien, ne coûte rien et **donne**. Le distinguer par ses propriétés est impossible ; il faut une troisième couche.

| | Ce qu'il fait | Quand il agit | Ce qu'il devient |
|---|---|---|---|
| **Terrain** | modifie **qui passe** et **ce que ça coûte** | en permanence, passivement | il reste |
| **Objet** | **donne** ou **paralyse** | quand une unité arrive dessus | il **disparaît** |

**Ce que ça impose au `Board` :** une troisième carte de cases, à côté des unités et du terrain, et **aucun jeu de cases nouveau** — un objet n'entre ni dans `occupied`, ni dans `blocksMovement`, ni dans `blocksSight`. C'est purement additif : rien de ce qui est écrit dans l'Epic 01 n'est à reprendre.

**Deux contraintes qui viennent du PRD, et qui sont des règles de jeu, pas des détails :**

1. **Un objet ne tue jamais et ne modifie jamais le contrôle.** Un piège rend son occupant **inerte** — il ne bouge plus, il n'attaque plus, **mais il contrôle toujours ses cases**. Sans ça, un objet caché changerait la géométrie du mat sans prévenir, et contredirait l'invariant « la menace est visible sur le plateau » (PRD §7.3).
2. **Un objet peut être caché d'un camp.** C'est la seule information cachée qui vive **sur le plateau** — la main l'est déjà. C'est ADR-09 (Colyseus `StateView`) côté réseau ; côté moteur, ça veut dire que le plateau devra un jour savoir répondre « ce que ce camp voit », ce qu'il ne sait pas faire aujourd'hui. **Non implémenté, à concevoir avec les objets.**

**Une case, un terrain.** Poser sur une case qui porte déjà un terrain **le remplace** — règle de Duelyst, la plus simple, et suffisante. *(Tranché le 2026-09-10 : c'est bien « remplace », et non « ou est refusé ». Une carte qui érige un terrain le fait là où elle se trouve, et il ne faut pas qu'un marais l'en empêche. Un test le retient depuis la story 1.4.)*

### Le terrain qui confère des bonus et des malus (marais, forêt, colline…)

**Le cœur du sujet.** Un tel terrain **modifie les caractéristiques de son occupant**. Or la caractéristique qui compte ici est la **portée**, donc le **contrôle**, donc le **mat**. Une colline qui donne +1 de portée à l'archer qui s'y tient change les cases contrôlées : ce n'est pas un effet cosmétique branché à côté du moteur, c'est dans son chemin critique.

**Décision — la signature qui rend tout possible.**

> **Le contrôle d'une unité dépend de la case où elle se tient.** `controlOf(unit, board)`, jamais `controlOf(unit, occupied)`.

**Décision — l'ordre de calcul, figé :**
1. **caractéristiques effectives** = base de la carte + modificateurs du terrain occupé + auras (Banneret) + sorts (Œil du chasseur) ;
2. **jeux de cases contrôlées**, calculés à partir des caractéristiques effectives — jamais des valeurs de la carte ;
3. **échec et cases de fuite** ;
4. **le mat, lu sur la position** (ADR-11) — en échec et aucune case de fuite. Rien n'est simulé : les caractéristiques effectives de l'étape 1 suffisent. *(Corrigé le 2026-09-20 : cette ligne parlait encore d'une « recherche de mat » avec des « déplacements simulés », l'ancien modèle.)*

**Vocabulaire, illustré.** Les mêmes champs suffisent à exprimer les terrains classiques :

| Terrain | Occupe | Bloque le déplacement | Bloque les rayons | Coût | Effet sur l'occupant |
|---|---|---|---|---|---|
| **Forêt** | non | non | **oui** | 2 | **ne peut pas être ciblé à distance** |
| **Marais** | non | non | non | **2** | **−1 de portée** |
| **Colline** | non | non | non | 2 | **+1 de portée** — ⚠️ **aux tireurs et aux lanceurs seulement depuis la story 4.9**, et elle **retire les cases voisines** à son occupant *(PRD §3.1, ACTÉ le 2026-12-10)* |
| **Ruines** | non | non | **oui** | 1 | — |

La forêt est cohérente de bout en bout : opaque, donc un rayon s'y arrête *et* on ne peut pas tirer dedans. C'est la forme juste de l'**abri** dans un jeu sans points de vie — non pas « plus dur à toucher », mais **intouchable à distance** : il faut venir au contact. La colline, c'est la Tour de guet devenue caractéristique de la carte.

**Deux règles de conception.**
- **Le terrain qui touche au contrôle est le plus puissant du jeu**, le contrôle étant la condition de victoire. Une colline à +1 de portée vaut plus que n'importe quelle case qui inflige des dégâts. ⚠️ **Et c'est pour ça qu'elle a été bornée des deux côtés à la story 4.9** : la case de plus ne va qu'à qui **tire ou lance des sorts**, et le terrain **retire les cases voisines** à son occupant — donc un frappeur n'y gagne rien et y perd tout. Un bonus de portée reste le levier le plus puissant du jeu, et il se paie désormais. Ces effets restent **petits (±1) et rares**.
- **Le terrain statique doit être symétrique** sur la carte, comme un échiquier — sinon un joueur commence avec la colline. Corollaire utile : la carte étant connue avant le déploiement, **elle influence l'achat des 100 points** (une carte à forêts favorise la mêlée, une carte dégagée les tireurs). De la variété de cartes sans une seule règle nouvelle.

**Deux sources de terrain, mêmes règles.** Le **descripteur de carte** (statique, symétrique, public avant le déploiement) et les **cartes jouées** (dynamique, posé dans son camp, donc anticipable — PRD §7.4). Même schéma JSON, même moteur.
**Écarté.** Un système de terrain séparé du système d'entités (deux moteurs de modificateurs à maintenir) ; un unique jeu de cases `occupied` (impossible d'exprimer un blocage asymétrique, donc la forteresse) ; implémenter les mécaniques riches maintenant (hors MVP — le terrain actuel ne contrôle rien, donc ne peut jamais mater : c'est la famille la plus sûre du set).

---

## ADR-16 · Legend State pour l'état de l'interface — **ACTÉ**

**Décision.** **Legend State** (`@legendapp/state`, v3) gère l'état de l'interface dans `apps/web`. Uniquement là : **le moteur ne l'importe jamais** (ADR-02, il reste sans aucune dépendance).

**La frontière, en une image.**
```
engine  →  nouvel état (une valeur figée)  →  game$.set(état)  →  les composants lisent avec use$
```
Le moteur produit un état complet à chaque action ; l'interface le range dans un observable et les composants s'y abonnent. Rien d'autre ne traverse la frontière.

**Pourquoi celui-là.**
- **Connu et déjà éprouvé** avec Next.js et Supabase sur ENRProCalc (`observable`, `use$`, `syncObservable`, plugin de persistance locale, synchronisation Supabase). Pas d'outil à apprendre.
- **Réactivité fine.** Sur un plateau de 64 cases, seules les cases dont le contenu a changé se redessinent — Legend State compare avant de notifier, même quand on remplace l'état en entier. C'est exactement le problème que chessground résout à la main avec son algorithme de comparaison du DOM (ADR-06) ; ici on l'a gratuitement.
- **Persistance locale par plugin.** Le **panneau de réglages** (ADR-04) survit à un rechargement de page sans une ligne de code en plus. Les réglages de son (ADR-14) aussi.
- **Synchronisation Supabase par plugin** (ADR-08) pour les decks, le profil, l'historique — quand ces sujets arriveront.
- **Compatible avec la suite.** En phase réseau (ADR-09), les événements qui descendent de Colyseus se rangent dans le même observable. La frontière ne bouge pas.

**Ce qu'il ne fait pas.** Il ne remplace pas l'état de la partie : la **vérité reste dans le moteur**. Legend State ne fait que la donner à voir. On ne modifie jamais l'état du jeu en écrivant directement dans un observable — on envoie une action au moteur, qui renvoie un nouvel état.
**Écarté.** Zustand, Jotai, Redux : équivalents ou plus verbeux, sans l'expérience acquise ni les plugins Supabase déjà maîtrisés. Le seul état de React (`useState` / contexte) : suffirait au MVP, mais imposerait de tout reprendre à l'arrivée de la persistance et du réseau.

---

## Ordre de construction (phases du récap §13, précisées)

1. **Noyau géométrique** — `SquareSet`, tables, `controlOf(unit, board)`, `Board` et ses **trois jeux de cases** (ADR-15), déplacement en budget, caractéristiques effectives avant contrôle. Pur, testé. *Epic 1.*
2. **Règles de partie** — `Position`, activations, cristaux, échec, acculé, mat (ADR-11), crochets de classe, notation. *Epic 2.*
3. **Cartes** — vocabulaire des sélecteurs et effets, les 20 communes + 12 sorts en JSON. *Epic 3.*
4. **Application, simulation et base** — monorepo, app `with-supabase`, la simulation dans le navigateur, les cartes et les parties en base. *Epic 4.*
5. **Le jeu à deux, par le réseau** — serveur Colyseus (ADR-09), plateau Babylon.js (ADR-06), un écran par joueur. *Epic 5, redécoupé le 2026-12-01 : le « composant Plateau en DOM » et la « partie locale à deux » d'origine n'existent plus.*

---

## Journal

- **2026-12-07** — ADR-06 rouvert sur un point : **les figurines en 2D ne sont plus actées**. *« rien n'est décidé si on met en place des figurines en 3D ou en 2D, peut-être qu'on fera tout en 3D, on verra »*. Le plateau en volume et Babylon.js restent actés.
- **2026-09-28** — ADR-11 amendé, à la story 3.4 : **un mot imprimé sur une carte peut ouvrir une case de fuite**, et pas seulement un crochet de classe. L'**Escorte** s'écarte pour son héros — mais **seulement quand il est en échec**, ce qui est le premier crochet *conditionnel* du moteur. « Acculé » pose donc la question comme si le coup était déjà arrivé. Et le PRD §4.4 ne promet plus d'affichage pour « acculé » : le moteur nomme le fait, l'écran décidera.
- **2026-09-27** — Trois décisions prises à la relecture de la story 3.2. **Un mur temporaire recouvre le terrain, il ne le détruit pas** : le modificateur retient ce que la case portait et le repose en s'en allant. **« Le héros ne peut pas quitter sa case » est une question, pas deux** : gelé par les Chaînes de givre et en échec, il est mat, exactement comme embourbé et en échec (PRD §8.2). **Tout déplacement du héros compte pour le Fou du Roi**, subi comme voulu — d'où une fenêtre de deux prises de main *(mon tour précédent et celui d'en face)*, parce qu'une poussée arrive pendant le tour de l'adversaire.
- **2026-09-27** — ADR-15 amendé, à la story 3.2 : **ce qui dure** est un `Modifier` — un changement, sur quoi il porte, et **une date** *(jamais un décompte : chez Duelyst, `modifierStunned` corrige son compte deux fois selon qui joue)*. Une liste plate sur la partie, parce qu'un modificateur porte sur une unité, une case **ou** un camp. L'ordre du pliage est acté — imprimé, terrain, auras, modificateurs — et il se fait à un seul endroit, `boardInForce(match)`, un plateau dérivé qui n'est **jamais** rangé sur une partie. Une **aura** *(le Banneret, le Fou du Roi)* ne se range nulle part : elle se relit, donc elle s'en va toute seule avec la pièce qui la porte.
- **2026-09-22** — ADR-04 tenu, à la story 2.8 : les réglages sont le type `Rules` — dix champs, dont `drawPerTurn`, `maxRange` et `homeZoneDepth` ajoutés ce jour —, leurs valeurs vivent dans `packages/rules/default.json`, et `withRules(match, rules)` les change en cours de partie. Reste fixe, volontairement : le plateau 8 × 8 (le socle, 64 bits) et un cristal par tour (l'accélération viendra des cartes et pourra dépasser le plafond, PRD §8.1).
- **2026-09-23** — ADR-05 tenu, à la story 3.1 : une carte porte `choices` *(sept mots pour viser)* et `effect` *(huit mots pour agir)*, `squaresFor` répond où l'on peut cliquer, et `playCard` passe par `play` comme toute action. Sa raison (2) est corrigée au passage : lister les cibles sert à l'écran, plus à chercher un mat.
- **2026-09-23** — ADR-04, un troisième chiffre volontairement fixe, à la story 1.11 : **on voit dans un abri depuis une case, et une seule**. C'est de la géométrie, du même ordre que « les voisines d'une case » — pas une courbe à régler. Un réglage y ajouterait un nombre que personne ne saurait tourner : à deux cases, un abri ne cacherait plus rien, puisque la plupart des rayons du jeu passent par là ; à zéro, la mêlée ne pourrait plus déloger celui qui s'y cache, et un bois deviendrait un sanctuaire absolu. La règle est dans le PRD §3.1, le nombre est dans `coverage.ts`.
- **2026-09-09** — ADR-02 corrigé après relecture de la story 1.1 : la compilation ne tient que les **globales**, pas les **imports**. La promesse était plus forte que la preuve ; un second garde-fou, par test, couvre les imports.
- **2026-09-09** — ADR-02 : « tout ce qui est impur est injecté » (cartes, affichage, hasard, horloge), et le garde-fou structurel `lib: ["ES2022"], types: []` qui fait échouer la compilation plutôt que de compter sur la vigilance.
- **2026-09-09** — ADR-07 complété : un dépôt, trois déploiements séparés (Vercel, hôte Node permanent, CLI Supabase) et les conséquences (`transpilePackages`, compilation nécessaire pour le serveur Colyseus).
- **2026-09-08** — ADR-12 : noté ce que coûterait un passage à de vrais modèles 3D (rien côté architecture ; migration possible unité par unité grâce à la couche verbe → visuel).
- **2026-09-08** — ADR-06 corrigé : le DOM n'est **pas** un candidat pour le rendu final. La cible est un plateau illustré en volume avec figurines 2D (Babylon) ; le DOM est la version 1, éventuellement conservée en variante légère. Ce qui reste ouvert : Babylon ou Three, l'ampleur du volume et des effets.
- **2026-09-08** — ADR-16 : Legend State pour l'état de l'interface, dans `apps/web` seulement. Le moteur reste sans dépendance.
- **2026-09-08** — ADR-15 étendu au terrain qui confère bonus et malus (marais, forêt, colline) : `controlOf(unit, board)` et l'ordre *caractéristiques effectives → contrôle → échec → mat* actés, vocabulaire illustré, règles de symétrie et de petitesse des effets sur le contrôle.
- **2026-09-08** — ADR-15 : audit terrain d'OpenDuelyst (tuiles = entités de premier rang ; aucun terrain statique). Trois jeux de cases actés — occupation / blocage de déplacement par camp / blocage des rayons — plus le déplacement en budget. Mécaniques riches repoussées, mais sans dette.
- **2026-09-07** — ADR-14 : le son, couche événement → son sur Web Audio, synthèse pour le MVP.
- **2026-09-07** — ADR-09 : **Colyseus acté**, boardgame.io écarté (maintenance inactive). ADR-12 : documenté l'entrée des assets 2D dans Babylon (SpriteManager / SpritePackedManager + JSON TexturePacker / SpriteMap).
- **2026-09-07** — ADR-03 : montée en charge et réversibilité. ADR-06 : rendu final creusé — Babylon fait la 2D (sprites, billboards, GUI, caméra orthographique), PixiJS sort des candidats ; Three/R3F noté comme alternative. ADR-09 : Supabase Realtime écarté, comparaison Colyseus / boardgame.io documentée. ADR-11 : les deux moments (preuve en fin de tour attaquant, sanction en fin de tour défenseur), la recherche inclut la main. ADR-12 : source des assets rouverte.
- **2026-09-07** — ADR-01 corrigé : le « pourquoi » du récap était l'hébergement du moteur dans le processus Colyseus ; réécrit pour montrer que la conclusion tient pour tous les hôtes de l'ADR-09, navigateur compris.
- **2026-09-07** — Création du document. ADR-01 à 13. Bitboards en `BigInt` actés. Phaser écarté explicitement. Colyseus rouvert (ADR-09) au profit d'une comparaison avec Supabase Realtime.

---

## ADR-17 · Les couleurs, les cristaux et la consécration — **ACTÉ** le 2026-09-10

**Contexte.** Le PRD n'avait qu'une ressource, la mana, et qu'un axe de construction, la classe. L'étude de Magic (voir [`artifacts/etudes/piste-classes-couleurs.md`](../artifacts/etudes/piste-classes-couleurs.md)) a fait apparaître un second axe — la couleur — et une façon de le financer sans terrains à piocher.

**Décision — une seule ressource, qui porte une couleur.** « Mana » disparaît du vocabulaire ; la ressource s'appelle **cristal** (`crystal`), au singulier comme au pluriel dénombrable. On ne peut pas *consacrer* un liquide, et un joueur possède un nombre entier de cristaux dont chacun a une couleur : c'est un objet, pas un flux.

**Décision — la couleur est un attribut de carte, jamais du code.** Une carte déclare sa couleur et son coût **par couleur** ; le moteur ne connaît que la liste des couleurs, injectée par la configuration (ADR-04). Ajouter une couleur ne doit demander aucune ligne de moteur.

```json
{ "id": "resurrection", "cost": { "white": 4 } }
{ "id": "unholy-rite",  "cost": { "white": 2, "black": 2 } }
{ "id": "scavenger",    "cost": { "generic": 3 } }
```

**Décision — le gris se paye avec n'importe quoi, la couleur seulement avec elle-même.** `generic: 3` accepte trois cristaux quelconques, mélangés. `white: 4` exige quatre blancs. Pas de part générique dans un coût coloré : c'est plus simple que Magic, et surtout lisible d'un coup d'œil.

**Décision — deux pools étanches, deux moments.** Le pool **gris** s'achète à l'installation avec un stock de cristaux gris perdu ensuite ; les cartes **de couleur** se piochent et se payent en cristaux consacrés. Le gris n'entre jamais dans le deck, la couleur ne s'achète jamais à l'installation. Cette étanchéité est ce qui empêche une carte grise chère de devenir le socle commun de tous les decks — le défaut historique de Hearthstone.

**Décision — le verrouillage par classe remplace tout quota.** Une carte appartient à une case **classe × couleur** ; « Prêtre blanc » et « Druide blanc » n'ont aucune carte en commun. Deux classes jouant la même couleur ne peuvent donc pas converger, sans qu'aucune règle n'ait à l'interdire. Le seul quota qui reste probablement nécessaire porte sur les cartes communes (PRD §12).

**Ce qu'on ne reprend pas de Magic, et pourquoi.**

| Mécanisme | Verdict | Raison |
|---|---|---|
| **Les terrains** | **non** | Le *mana screw* et le *mana flood* font perdre sans avoir joué, sur du hasard pur. La consécration donne la même courbe sans aucun hasard |
| **La pile / la priorité** | **non** | Le tour est déjà « 2 activations libres », sans fenêtre de réponse. Une pile imposerait un système de priorité que rien ne réclame |
| **Les couches** | **oui, mais ailleurs** | La leçon est juste : ne jamais écrire une valeur modifiée sur l'entité, la recalculer depuis sa valeur imprimée. Mais l'attribut qui se fait modifier ici n'est ni la force ni les PV — c'est la **portée**, donc le contrôle, donc le mat (ADR-15) |
| **Les actions basées sur l'état** | **oui** | C'est déjà le modèle : l'échec se **constate** en fin de tour, il ne se déclenche pas |

**Ce que ça coûte.** Le verrouillage par classe multiplie la production par le nombre de cases : 2 classes × 2 ou 3 couleurs = **5 pools** à concevoir et équilibrer, plus le gris — là où l'Epic 03 en prévoyait un partagé et deux classes. Le risque n°1 de ce modèle n'est pas technique, il est éditorial.

**Le risque à surveiller.** Prêtre + noir est le meilleur concept du système *et* son futur problème d'équilibrage : sacrifier ses créatures ne coûte rien quand on sait les ramener. Ce moteur naît spontanément à l'intersection, il est thématiquement parfait, et il casse les jeux. Prévoir un coût croissant sur les résurrections répétées.

---

## ADR-18 · Le moteur tire au sort, et la graine vit dans la partie — **ACTÉ** le 2026-10-03

**Contexte.** Jusqu'ici `play(match, action)` était une fonction pure : la même partie et la même action donnaient toujours le même résultat. Deux cartes du Druide noir cassent ça — *Nécrose* et *Vieille souche* font pousser un **spore** sur une case voisine **à chaque mort**. Désigner cette case au clic voudrait dire **un clic par tour, tous les tours**, pour une carte posée une fois. L'utilisateur l'a refusé le 2026-10-03 : *« si chaque tour le joueur doit cliquer sur une case pour choisir où poser le spore, je dis non. »*

**Décision — le moteur tire au sort quand une carte le dit.** Un effet peut désigner sa case **au hasard** parmi celles qui conviennent, sans demander un clic. C'est le moteur qui tire, jamais l'écran : la règle du jeu ne peut pas vivre dans l'interface.

**Décision — la graine est dans l'état de la partie.** Une partie porte de quoi tirer *(une graine, et le compte des tirages déjà faits)*. Deux conséquences, et ce sont elles qui font que ça marche :

- **rejouer une partie depuis ses actions redonne exactement la même partie.** C'est ce dont le serveur a besoin pour arbitrer, et la commande de la story 3.8.1 pour rejouer coup par coup.
- **un test choisit sa graine** et retrouve donc toujours le même tirage. Sans ça aucun test d'une carte à tirage ne serait écrivable.

`play(match, action)` reste **déterministe** : le hasard est dans la partie qu'on lui donne, pas dans la fonction. Rien n'appelle `Math.random()`.

**Ce que ça ne change pas.** Aucune carte existante ne tire au sort, et ce n'est pas une porte ouverte : une carte tire **seulement** quand demander au joueur coûterait un clic par tour. Un choix qu'on fait une fois reste un choix du joueur.

**Où c'est écrit.** La mécanique est dans la story **3.10**, avec le déclencheur — les deux arrivent ensemble, réclamés par les mêmes cartes.

**Livré le 2026-10-09** *(story 3.10)*. Ce qui a été construit, et une précision qui n'était pas dans la décision :

- le générateur est **`xoshiro128**`**, écrit à la main, la graine étalée par `splitmix32` — une quinzaine de lignes, aucune dépendance. Ses mots ont été vérifiés contre une seconde implémentation, écrite en Python depuis l'implémentation de référence : quatre graines, six tirages chacune, les mêmes nombres des deux côtés ;
- une partie porte **deux nombres** : la graine, et le compte des tirages. L'état du générateur n'est **pas** rangé à côté : il est recalculé depuis la graine à chaque tirage. Deux nombres ne peuvent pas se contredire, et c'est exactement le défaut contre lequel la story prévenait — *« le tirage qui se décale »* ;
- **le moteur ne fabrique pas la graine.** Il n'importe rien, pas même `crypto` (ADR-01) : l'écran, et demain le serveur, la lui donnent en créant la partie. `scripts/match.ts` la tire de `node:crypto` et l'**écrit dans `match.json`**, ce qui est ce qui fait qu'un rejeu tire les mêmes cases.

## ADR-19 · Une carte ne réagit pas à ce que sa propre réaction a provoqué — **ACTÉ** le 2026-10-10

**Contexte.** La story 3.10 a donné au moteur les **réactions** : « quand ceci arrive, fais cela ». Deux cartes suffisent à les faire tourner sans fin — **A** *« quand une pièce meurt, pose une créature »* et **B** *« quand une créature arrive, tue une pièce »* : A pose, B tue, A repose. Le moteur s'arrêtait sur un **plafond**, `rules.cascadeCap`, réglé à 4. Ça marchait, et c'était mauvais : le joueur voyait sa carte s'arrêter au milieu d'une combinaison honnête, sans raison lisible. L'étude [`etude-boucle-de-reactions.md`](../artifacts/etudes/etude-boucle-de-reactions.md) a lu les trois moteurs clonés pour voir comment ils s'en sortent.

**Décision — on reprend le garde-fou de Duelyst.** *(Duelyst est en **CC0**, c'est-à-dire dans le domaine public : on peut recopier son code sans rien demander. Les dix-neuf lignes sont `app/sdk/modifiers/modifier.coffee:1721-1740`, et la cause d'une action est posée en `gameSession.coffee:1571-1574`.)*

**Chaque événement porte la liste des cartes dont les réactions y ont mené.** Avant qu'une carte réagisse, le moteur cherche cette carte dans la liste : si elle y est, **elle ne réagit pas**. Ce n'est pas un compteur, c'est une règle qu'un joueur peut lire.

```
 1   une pièce meurt              (le coup du joueur)          → A réagit : une créature est posée
 2   la créature arrive           posée par A                  → B réagit : la créature est tuée
 3   la créature meurt            tuée par B, posée par A      → A ne réagit pas. Fin.
```

**Ce qui a emporté la décision — le garde-fou n'agit QUE dans un même coup.** Au coup suivant et au tour suivant, la carte réagit normalement. Il n'annule donc **jamais** l'effet d'une carte : il borne un enchaînement immédiat. *Vieille souche* fait pousser un spore, le piège le tue, et ça s'arrête **pour ce coup** — ce qui est légitime, et lisible.

Rien n'est rangé sur la partie : la liste des causes se passe **de main en main entre les vagues** et disparaît avec le coup (ADR-02).

**Décision — une carte qui veut s'enchaîner avec elle-même l'écrit SUR LA CARTE.** `Trigger.reactsToItsOwn`. C'est la seule chose que Duelyst a ratée : sa carte à enchaînement rouvre la porte **dans le code**, et n'a ensuite plus qu'un tirage au sort pour s'arrêter. Chez nous c'est une donnée de carte, donc le texte imprimé peut le dire — ADR-05 : *la règle est sur la carte, jamais cachée dans le moteur*. **Et qui écrit `true` doit à sa carte une borne imprimée** : un nombre de fois, un coût, un tirage.

**Décision — le plafond reste, en dernier recours, et passe de 4 à 64.** L'étude n'a trouvé **aucune preuve** qu'un enchaînement termine toujours sans lui — ni chez Duelyst, qui n'a aucun plafond, ni ailleurs (§8, §11). Il couvre ce que le garde-fou ne couvre pas : deux cartes qui se nourrissent l'une l'autre, et une carte qui renonce au garde-fou. **64, c'est le nombre de cases** : la seule quantité du jeu qui borne naturellement un enchaînement qui *grossit*, puisque chaque pièce ajoutée prend une case libre. Avec le garde-fou, il ne devrait plus jamais se déclencher — et s'il se déclenche, c'est **dit**, par `cascadeStopped`.

**Ce que ça ne change pas.** `play(partie, action)` reste déterministe et sans état caché. Aucune carte existante ne réagit, donc rien de joué aujourd'hui ne bouge.

**Où c'est écrit.** Le mécanisme est dans `packages/engine/src/match/triggers.ts`, et il est prouvé dans les deux sens par `triggers.test.ts` : la paire A/B s'arrête **sans** atteindre le plafond, et la même paire avec `reactsToItsOwn` des deux côtés l'atteint.

---

## ADR-20 · D'où viennent les cartes, et à quelle version — **ACTÉ** le 2026-10-27

**Contexte.** Jusqu'à la story 4.1.4, une partie gardait dans son `match.json` la **définition entière des 38 cartes du jeu**. Mesuré le 2026-10-27 : une partie à deux héros et **zéro carte jouable** produisait un fichier de ~900 lignes, dont une vingtaine étaient la partie. À 300 cartes, le même fichier en ferait près de 8 000. L'utilisateur, en ouvrant un de ces fichiers pendant sa recette :

> *« Il faut pouvoir versionner les cartes et que le moteur aille récupérer la carte soit dans une base de données […] soit actuellement dans un répertoire où sont stockées toutes les cartes ! Mais il faut prévoir un branchement à base de données pour cela dans ton nouveau code. Il faut concevoir une sorte de "DAL" Data Abstract Layer qui puisse récupérer les données de diverses sources. »*

**Ce qui était bon, et ne bouge pas** : le moteur ne lit aucun fichier, on lui **donne** ses cartes (ADR-02). **Ce qui était mauvais** : on lui donnait les 38, et on les recopiait dans chaque partie. **Ce qui manquait** : aucun moyen de corriger une carte sans changer, rétroactivement, toutes les parties déjà jouées.

### Décision — on ne modifie jamais une carte, on en écrit une nouvelle version

Un **dossier par carte, un fichier par version** : `packages/cards/archer/1.json`, `archer/2.json`. Le numéro **est le nom du fichier**, jamais une clé du JSON — deux endroits pourraient se contredire. La version courante est le plus grand numéro, lu, jamais rangé.

Une partie écrit **la liste des cartes dont elle se sert, avec leur version** :

```json
"cards": [ { "id": "archer", "v": 1 }, { "id": "bolt", "v": 1 } ]
```

La partie d'hier rejoue l'Archer d'hier ; une partie neuve prend le dernier. **Et on voit laquelle a servi** : c'est écrit, jamais déduit, et `show deck` l'imprime.

### Décision — la couche qui lit les cartes ne sait pas d'où elles viennent

```ts
export type CardStore = {
  latest(ids: readonly CardId[]): readonly CardRef[];   // ce qu'une partie NEUVE fige
  read(refs: readonly CardRef[]): readonly Card[];      // ce qu'un REJEU demande
  everything(): readonly Card[];                        // ce dont `check-cards` a besoin
};
```

**Deux implémentations existent depuis la [story 4.4](../artifacts/stories/STORY-4.4-les-cartes-en-base.md)** : `cardsOnDisk()`, et `cardsInDatabase(rows, scope)` sur la table `card (scope, id, v, body)`. **Et c'est la base que le jeu lit** — plus rien ne lit `packages/cards/` à l'exécution, un test le tient. L'interface n'a pas bougé d'un caractère en rencontrant son second cas, ce qui est tout ce qu'on lui demandait.

**Le dépôt reste la source** *(tranché le 2026-12-06)* : `packages/cards/` est ce qu'on relit en revue, compare et corrige ; la table en est une copie, posée par une migration qu'un script engendre. **Personne n'écrit une carte depuis l'application** — la table n'accorde que `select`, et à `authenticated` seul.

⚠️ **Ce que la base a coûté à la forme synchrone** : lire une table ne l'est pas. La **fabrique** est donc asynchrone — elle lit tout une fois —, et elle rend un `CardStore` synchrone. Les appelants attendent les cartes comme ils attendent déjà la partie, avant d'appeler `answer()`, qui reste pur. `contextOnDisk(now, seed, cards)` les reçoit en paramètre : sans ça, une seule ligne suffisait à rouvrir le dossier à l'exécution.

⚠️ **Cette couche n'est PAS dans le moteur, et c'est une contrainte dure.** `packages/engine` n'importe rien — ni `node:fs`, ni Supabase, ni le DOM —, et `dependencies.test.ts` l'épingle. Le store vit dans `packages/simulation`. Le moteur continue de recevoir des cartes toutes faites ; il en reçoit simplement **moins**, et c'est le store qui a décidé lesquelles.

### Décision — le store est synchrone

> *« le store reste synchrone et charge tout le catalogue au démarrage. Une carte change quand on déploie, pas pendant une partie »* — l'utilisateur, le 2026-10-27.

Une carte est une donnée de **référence**, pas une donnée vivante. Asynchrone, `answer()` le devenait aussi, et avec elle la ligne de commande, la route web et tous leurs tests. **Ce que ça engage** : **un store déjà ouvert** ne voit pas une carte neuve : ce qu'il a lu à l'ouverture ne change plus. Ce n'est **pas** la même chose qu'un serveur : les deux pages sont `force-dynamic` et rouvrent un store à chaque requête, donc un serveur en marche voit une carte neuve **tout de suite, sans redémarrage**. *(Cette ligne disait « un serveur déjà en marche » jusqu'au 2026-12-07 ; c'était faux, et la relecture de la 4.4 l'a mesuré. Ce qui tient la phrase juste est un test — `card-store-db.test.ts`, « is a snapshot ».)* Le jour où un serveur garderait un store entre deux requêtes — le serveur Colyseus de l'Epic 5 le fera —, une méthode `refresh()` s'ajoute sans toucher à la forme des trois autres.

### Décision — une carte qui peut en amener une autre le déclare

Une partie reçoit les cartes de ses deux pioches, **plus celles que les pièces de sa position nomment**, plus ce qu'elles `brings` — en cascade. Soit par leur nom, soit par une **forme** : *« une carte du Mage à 3 ou moins »*.

⚠️ **La forme est résolue UNE fois**, quand la pioche est donnée, et la liste obtenue est écrite dans la partie. La résoudre au moment du tirage rendrait la partie d'hier dépendante du catalogue d'aujourd'hui — **en silence**. C'est une condition du rejeu, pas une question de taille.

### Ce que ça ne change pas

`play(partie, action)` ne bouge pas. Une action porte **un identifiant de carte, jamais un corps** — donc un client ne peut pas envoyer une carte forgée, et la liste d'une partie est construite par le serveur, depuis son catalogue. Les parties écrites avant cette story portent les corps entiers : **les deux formes se lisent**, et aucune n'est convertie — `matches/` est ignoré par git, donc une conversion ratée perdrait le travail de l'utilisateur.

---

## ADR-21 · Où les parties sont gardées — **ACTÉ** le 2026-11-30

> Posé par la [story 4.2](../artifacts/stories/STORY-4.2-les-parties-dans-la-base.md), et écrit ici **après** la relecture, qui a relevé qu'une décision de cette taille n'avait pas d'ADR là où `CardStore` a l'ADR-20 *(constat 17)*.

### La question

> **Comment on débogue une partie jouée par deux personnes qu'on ne connaît pas, des mois plus tard ?**

Ce sont les mots de l'utilisateur, le 2026-11-29 :

> *« Comment on va pouvoir débogger une partie jouée par x et y quand on va devoir analyser une partie qui semble buggée ? »*

Et l'idée qui a tranché, le même jour :

> *« Est ce qu'on ne devrait pas créer une seule et unique story qui garde les parties en local dans la DB comme on va conserver les parties dans la DB une fois notre jeu déployé ? On change juste le scope de la table par local ou prod et inversement. »*

### La décision

**Une porte, `MatchStore`, et trois supports derrière** — des fichiers, la mémoire, la base. Exactement la forme de `CardStore` *(ADR-20)* : **aucun appelant ne construit un chemin de fichier ni une requête**.

```
  npm run match  ·  /simulation  ·  demain le serveur
                      ↓
                 MatchStore
             ↙       ↓       ↘
      fichiers   mémoire    base
```

| | Pourquoi il existe |
|---|---|
| **fichiers** | jouer un coup et lancer les tests **sans rien installer**. C'est ce qui garde le dépôt jouable par n'importe qui — un agent compris |
| **base** | la seule réponse à la question du dessus : une partie d'inconnus, retrouvée et rejouée |
| **mémoire** | une partie **en cours**, pour la story [« les parties en cours survivent au serveur »](../artifacts/stories/STORY-les-parties-en-cours-survivent-au-serveur.md) |

### Deux choses gardées, jamais une seule

| | Ce que c'est | À quoi ça sert |
|---|---|---|
| **la source** | la mise en place, les réglages, les cartes, et **les lignes tapées** | c'est de là qu'on rejoue |
| **le témoin** | **ce que le moteur a répondu**, un coup par entrée, avec son heure | c'est ce qui dit que le rejeu ne redonne plus la même chose |

> *« c'est déterministe sauf si c'est buggé, d'où l'utilité d'avoir des logs »* — l'utilisateur, le 2026-11-29.

**« Déterministe » est une affirmation sur le moteur, pas une garantie.** Sans le témoin, on rejouerait une partie cassée, on obtiendrait un résultat propre, et on concluerait que tout va bien.

### Décision — la porte est asynchrone, là où `CardStore` est synchrone

Une écriture en base rend une promesse, et aucune astuce ne la rend immédiate.

⚠️ **Ça ne contamine pas `answer()`**, qui reste pure et synchrone : **elle n'écrit rien.** Elle dit ce qu'il faudrait garder, et c'est le point d'entrée qui le garde — après avoir répondu. L'attente est donc hors du chemin de la réponse, ce qui est aussi la raison pour laquelle une écriture par coup est acceptable.

### Décision — un `scope` sur chaque table

> *« on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements »* — l'utilisateur, le 2026-11-29.

La même base porte `local` et `prod`. **Rien ne lit ni n'écrit sans le préciser**, et aucune commande ne le devine : elle refuse et nomme les deux valeurs. Un défaut silencieux ferait lire `local` à qui voulait `prod` — ou, dans l'autre sens, **écrire dans les vraies parties**.

### Décision — on n'efface jamais la ligne d'une partie pour la réécrire

*Appris à la relecture du 2026-11-30, constat 1.*

`match_move` cascade sur `match`. La première implémentation effaçait la ligne puis la réinsérait : **tous les coups déjà enregistrés partaient avec elle**. Mesuré — quatre commandes, un seul coup en base. Donc : un `insert` à la naissance, un `update` des seules colonnes qui bougent ensuite. C'est aussi ce qui garde `created_at`, dont dépend l'ordre de la liste, et le lien d'une partie dérivée.

### Ce que ça ne change pas

**Les cartes restent des fichiers commités** *(ADR-20)*. `packages/engine` n'importe toujours rien, et `packages/match-log` — le format d'une entrée et la comparaison — n'importe que lui, pour que le serveur le reprenne tel quel.

### ⚠️ Et ce que la story 4.3.1 a changé — ce qui était écrit ici était faux

*Corrigé le 2026-12-03, relecture de la story 4.3.1, constat 32.*

Cette section disait : *« les parties de référence du dépôt [restent des fichiers commités] aussi : une table n'est pas dans git, et une partie qu'on ne peut rejouer qu'avec la base serait perdue dès que la base l'est. »* **C'est l'inverse de ce que le dépôt fait.**

Les mots de l'utilisateur, le 2026-12-02 : *« les fichiers locaux doivent disparaitre »*, puis *« il faut un fichier de seed dédié »*.

| | |
|---|---|
| **ce que le dépôt livre** | deux débuts de partie et la partie du §11 du PRD, écrits **en SQL** dans `supabase/migrations/20261129120100_seed_data_matches.sql` |
| **comment ils arrivent en base** | `npm run db:reset` joue les migrations, celle-là comprise. Il n'y a **aucune commande de seed** |
| **ce qui les distingue des vôtres** | la colonne `shipped`, sur `match` et sur `match_start`, et **trois déclencheurs** : aucun coup ajouté à une partie livrée, aucun changement de sa ligne, aucun changement ni effacement d'un début livré |

**Et l'argument de la phrase retirée tient toujours, retourné** : une donnée qu'on ne peut pas rejouer sans la base serait perdue avec elle — c'est pour ça qu'elle est **dans git**, sous forme de SQL, et non dans une table qu'on sauvegarde. La migration **est** le fichier commité ; ce qui a disparu, c'est le détour par un dossier de JSON que seule une commande savait lire.
