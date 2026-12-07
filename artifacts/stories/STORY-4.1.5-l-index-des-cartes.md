# STORY 4.1.5 · L'index des cartes, et la carte qu'on ouvre

## Statut : ✅ **DONE** — le 2026-11-02, relecture close après vérification des corrections

*Écrite le 2026-10-28, pendant la recette à la main de la [story 4.1.3](./STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md).*

*Validée par l'utilisateur le 2026-10-30 — ses mots : « allez tout a été commit, on passe à la 4.15, go ».*

---

## En une phrase

**Une page qui liste les 38 cartes, rangées par classe, chacune dans un dépliant qui montre son JSON tel quel — et, sur la simulation, la main et la pioche d'un camp affichées en pastilles qu'on clique pour ouvrir la même carte.**

---

## Ce que l'utilisateur a demandé — ses mots, le 2026-10-28

> *« ce qui serait fantastique c'est de rajouter un lien par carte dans l'affichage (ou on voir snare, bolt etc) qui ouvre une popup et affiche les caractéristiques de la carte en question. C'est faisable? fais moi un retour »*

Puis, après le retour :

> *« Pour l'instant ce que j'aimerais qu'on fasse c'est juste un lien qui ouvre la carte et affiche de manière brute ce que présente la carte dans le json. […] Présenté de façon un peu plus présentable. »*

> *« Ca c'est à faire en premier avec un index de toutes les cartes qui s'affichent dans une autre page http://localhost:3000/simulation (exemple: cards pour le moment) je veux avoir un visuel par classe et par carte avec un dépliant pour chacune des cartes (accodion shadcn par exemple) ? ca on peut le faire dans la prochaine story et le moteur d'avant dans une story plus tardive »*

**Trois choses, et elles sont nettes :**

| Ce qu'il demande | Ce que ça donne ici |
|---|---|
| une **autre page**, à côté de `/simulation` | `/cards` |
| **par classe et par carte**, un **dépliant** par carte | un `Accordion` shadcn, déjà installé à la 4.1.3 |
| **le JSON brut**, « un peu plus présentable » | le JSON indenté et coloré, **tel qu'il est écrit** — aucune traduction |

⚠️ **Et ce qu'il demande explicitement de NE PAS faire ici** : écrire la carte en français. C'est *« le moteur »* de la [story 4.1.6](./STORY-4.1.6-une-carte-ecrite-en-francais.md), *« une story plus tardive »*. Cette story-ci montre la donnée, point.

---

## Où elle se place

```
4.1.4  les cartes versionnées, et d'où elles viennent   ← d'abord
4.1.5  l'index des cartes, et la carte qu'on ouvre      ← cette story
4.1.6  une carte écrite en français                     ← plus tard
```

**Pourquoi après la 4.1.4, et pas avant.** La [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md) fait deux choses dont cette page a besoin :

1. elle pose **`CardStore.everything()`**, la seule façon d'obtenir le catalogue sans construire un chemin de fichier. Sans elle, la page lirait les cinq fichiers à la main — et il faudrait tout récrire quand la 4.1.4 les remplace par un dossier par carte ;
2. elle écrit **`heroClass`** dans chaque carte. **C'est ce qui permet de ranger « par classe ».** Aujourd'hui la classe est portée par le *nom du fichier* (`mage.json`), et un nom de fichier n'est pas une donnée qu'une page peut lire proprement.

> ⚠️ **Si tu veux cette page AVANT la 4.1.4**, c'est possible et ça coûte peu : la page lit les cinq fichiers de `packages/cards/` et déduit la classe de leur nom. Le jour de la 4.1.4, **une fonction change** — celle qui rend la liste rangée — et le reste de la page ne bouge pas. Dis-le et j'inverse les deux.

---

# Ce qu'on construit

## 1. La page `/cards`

**Un composant serveur**, comme `/simulation` : il lit les cartes et les passe en prop. Le navigateur ne lit aucun fichier.

```
Les cartes                                      38 cartes · 6 classes

┌─ Cartes communes ───────────────────────── 17 ─┐
│ ▸ archer          3 gris        unité          │
│ ▸ arquebusier     3 gris        unité          │
│ ▾ bastion         3 gris        unité          │
│     {                                          │
│       "id": "bastion",                         │
│       "cost": { "generic": 3 },                │
│       "unit": {                                │
│         "coverage": { "shape": "cross",        │
│                       "range": 2 }             │
│       }                                        │
│     }                                          │
│ ▸ banneret        3 gris        unité          │
└────────────────────────────────────────────────┘

┌─ Chasseur ───────────────────────────────── 6 ─┐
│ ▸ retreat         1 bleu        sort           │
│ ▸ hunters-eye     2 bleu        sort           │
│ …                                              │
└────────────────────────────────────────────────┘

┌─ Guerrier ───────────────────────────────── 0 ─┐
│ aucune carte pour l'instant                    │
└────────────────────────────────────────────────┘
```

**Les six classes sont toutes nommées, même vides.** Le Guerrier et le Voleur n'ont aucune carte au 2026-10-28, et une page qui les cache laisserait croire que le jeu en compte quatre. La liste vient de `HERO_CLASSES` — six mots, du moteur, jamais retapés.

### Ce qu'une ligne repliée montre

| | D'où ça vient |
|---|---|
| l'**identifiant** | `card.id` — c'est le nom, il n'y en a pas d'autre *(le nom français vivra dans un fichier de traduction, [`language.md`](../../.claude/rules/language.md))* |
| le **prix**, une pastille par couleur | `card.cost` — `{ "generic": 3 }` donne `3 gris` |
| **ce que c'est** | `unit` seul → *unité* · `spell` seul → *sort* · les deux → *unité et sort* |
| la **version**, si la 4.1.4 est passée | le `v` que `CardStore` rend |

### Ce qu'une ligne dépliée montre

**Le JSON de la carte, tel qu'il est écrit dans le fichier, indenté à deux espaces.** Rien de plus, rien de traduit, rien de réordonné : *« de manière brute ce que présente la carte dans le json »*.

« Un peu plus présentable » veut dire **trois choses et pas une de plus** :

1. **indenté** — `JSON.stringify(card, null, 2)` ;
2. **coloré** — les clés d'une couleur, les textes d'une autre, les nombres d'une troisième ;
3. **copiable** — un bouton qui met la carte dans le presse-papier, parce qu'on va vouloir la coller dans une conversation.

> ⚠️ **La coloration est une fonction, pas une bibliothèque.** Découper du JSON en morceaux colorés tient en une vingtaine de lignes et se teste ; ajouter un coloriseur syntaxique complet pour un seul format serait une dépendance de plus pour rien. **Et elle vit dans `apps/web/lib/`**, donc elle est mesurée — un `.tsx` ne l'est pas *(cf. [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md))*.

## 2. La main et la pioche, en pastilles, sur `/simulation`

C'est la demande d'origine : *« un lien par carte dans l'affichage (où on voit snare, bolt etc) »*.

```
┌─ Les cartes en jeu ─────────────────────────────┐
│ lower   main  [snare] [bolt] [archer]           │
│         pioche  —                               │
│ upper   main  —                                 │
│         pioche  —                               │
└─────────────────────────────────────────────────┘
```

Chaque pastille est un bouton ; elle ouvre **la même carte** que le dépliant de `/cards`, dans une fenêtre par-dessus (`AlertDialog`, déjà installé — ou `Dialog`, à installer, si on veut une simple croix pour fermer).

### ⚠️ On ne cherche PAS les noms de cartes dans le texte imprimé

C'est le piège de cette story, et il faut le nommer tout de suite. L'affichage de la simulation est **une chaîne**, celle que la commande imprime. Y retrouver `snare` et `bolt` voudrait dire les chercher dedans — et alors :

- l'écran apprendrait la forme des phrases du paquet, qu'il n'a aucune raison de connaître ;
- `bolt` se ferait attraper au milieu d'un refus, d'un nom de partie, ou d'un identifiant de pièce ;
- le jour où une phrase change, les pastilles disparaîtraient **en silence**.

**Donc la page ne lit pas le texte : elle reçoit la liste.** `Simulation` gagne un champ :

```ts
/** La main et la pioche de chaque camp, pour la partie ouverte — jamais déduites du texte. */
readonly inHand?: Readonly<Record<Side, { readonly hand: readonly CardId[]; readonly deck: readonly CardId[] }>>;
```

Il est rempli **là où ces listes existent déjà** : `cardsOf(match, side)` compose aujourd'hui la ligne `hand snare, bolt · deck 0` à partir des deux listes. Elle les rend, au lieu de les perdre.

> ✅ **Et ça règle une gêne vue le 2026-10-28** : l'utilisateur a dû taper `show deck lower` pour voir ce qu'il venait de donner. Avec ce panneau, la main est **à l'écran en permanence**, et il n'a plus à la demander.

## 3. Une phrase quand on donne une pioche

Demandé le 2026-10-28 : *« Pourquoi après avoir tapé "lower deck snare,bolt,archer" je n'ai pas d'info qui s'affiche relative au fait que je viens d'attribuer mes cartes au camp ? On peut pas rajouter ça ? »*

**L'information est déjà là** — la ligne `lower crystals none · hand snare, bolt, archer · deck 0` sous le plateau. Ce qui manque est la phrase qui dit *« c'est fait »*, comme `delete`, `rename` et `save-as` en ont une depuis la 4.1.3 :

```
lower got 3 cards — 3 in hand, 0 in deck
```

Une ligne, en tête de la réponse, avant le plateau. Et elle **lève la confusion du même jour** — *« l'affichage me dit que j'ai en main 3 cartes mais rien dans le deck ??? »* — puisqu'elle dit les deux nombres côte à côte.

> ⚠️ **Elle ne vaut rien si elle ment.** La main, ce sont les `handSize` premières cartes de la pioche *(4 dans les réglages du PRD)* : donner 3 cartes les met toutes en main et laisse la pioche vide. La phrase **compte ce que le moteur a vraiment**, elle ne recopie pas ce qui a été tapé.

---

# Les fichiers

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `apps/web/app/cards/page.tsx` | la page — elle lit le catalogue et le passe en prop |
| `apps/web/lib/cards.ts` · `__tests__/cards.test.ts` | **ce qui décide** : ranger par classe, résumer un prix, découper le JSON en morceaux colorés. **Mesuré à 100 %** |
| `apps/web/components/cards/index.tsx` | les **sept** sections et leurs dépliants |
| `apps/web/components/cards/card-json.tsx` | un JSON coloré, et le bouton copier |
| `apps/web/components/simulation/in-hand.tsx` | le panneau des pastilles, sur `/simulation` |
| `apps/web/components/ui/dialog.tsx` | posé par shadcn, **si** on ne réutilise pas `alert-dialog` |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/saved-match.ts` | `cardsOf` rend aussi ses deux listes · la phrase de `deck` |
| `apps/web/lib/simulation.ts` | `Simulation.inHand` |
| `apps/web/components/simulation/screen.tsx` | pose le panneau |
| `apps/web/app/page.tsx` | un second bouton, vers `/cards` |
| `Docs/commandes/match.md` | la phrase de `deck`, et la table des messages |
| `scripts/documented-errors.test.ts` | les comptes, **mesurés** |

---

# Les pièges

1. **La page `/cards` est-elle statique ?** `/simulation` est `force-dynamic` parce qu'elle lit des parties qui changent. Les cartes, elles, ne changent qu'au déploiement — donc la page **peut** être prérendue, et c'est mieux. ⚠️ **Mais seulement après la 4.1.4** : tant que les cartes sont lues par `import` depuis `packages/cards/`, c'est déjà le cas sans rien demander.
2. **Un `Accordion` par classe, ou un par page ?** Six sections de dépliants, c'est six `Accordion` indépendants — sinon ouvrir une carte du Mage referme celle du Druide. À décider en écrivant, et à tenir par un test.
3. **38 blocs de JSON dans une page, c'est lourd.** Le JSON d'une carte n'est fabriqué que lorsqu'on la déplie, jamais pour les 38 d'un coup.
4. **La coloration ne doit pas pouvoir injecter de HTML.** On découpe en morceaux et on rend du texte dans des `<span>` ; jamais de `dangerouslySetInnerHTML`.
5. **`exactOptionalPropertyTypes: true`** : `inHand` absent s'écrit `...(x === undefined ? {} : { x })`.
6. **Le test qui lit la source des composants** *(4.1.3)* interdit dix mots du jeu dans les `.tsx` et compte les `placeholder=`. **Les nouveaux composants tombent sous la même règle** : ils reçoivent les classes et les couleurs en **données**, ils n'en écrivent aucune.
7. **La couverture ne mesure pas les `.tsx`.** Tout ce qui décide — le rangement, le résumé d'un prix, le découpage du JSON — vit dans `apps/web/lib/cards.ts`.
8. **Ne pas bumper la version.** `/cards` est un outil de développement, comme `/simulation` *(cf. [`version-bump.md`](../../.claude/rules/version-bump.md))*. ⚠️ **Sauf le bouton ajouté sur `/`**, qui est la page du joueur : s'il est dans le même commit, ce commit bumpe.

---

# Comment on vérifie

### Les mesures

```bash
npm test · npm run coverage        # 100 % sur packages/**, scripts/**, apps/web/lib/**
npm run typecheck · typecheck:engine · typecheck:web · lint · build · check-cards
```

### Les mutations — casser la ligne, compter les rouges **par leur nom**

| La ligne cassée | Ce qui doit rougir |
|---|---|
| le rangement oublie les classes vides | le test qui exige **six** sections |
| le rangement range `heroClass: undefined` ailleurs que dans les communes | le test de la carte commune |
| le JSON est rendu sans indentation | le test qui lit le texte du dépliant |
| la coloration perd un morceau | le test qui recolle les morceaux et compare à `JSON.stringify(card, null, 2)` |
| `cardsOf` rend la pioche à la place de la main | le test des pastilles, **par la valeur** |
| la phrase de `deck` compte ce qui a été tapé | le test des 3 cartes → `3 in hand, 0 in deck` |

> ⚠️ **Et le test qui recolle les morceaux ne prouve pas tout seul** que la coloration est juste : il prouve qu'elle ne perd rien. Qu'une clé soit bien reconnue comme une clé demande une assertion **sur le morceau**, nommément *(cf. [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md), « un test peut mentir »)*.

### La recette à la main — **dans un dossier détourné**

```bash
W=$(mktemp -d); CARD_SIMULATION=$W npm run dev
```

1. Ouvrir `/cards` : **sept** sections — les cartes communes, puis les **six** classes —, 38 cartes, les comptes par classe. *(La recette disait « six » ; corrigé le 2026-10-31, relecture constat 10.)*
2. Déplier `bastion` : le JSON est celui du fichier, au caractère près — le comparer à `packages/cards/`.
3. Déplier une carte qui est **unité et sort** *(`cycle`, `awaken`, `necrosis`, `old-stump`)* : l'étiquette le dit.
4. Copier une carte, la coller : c'est du JSON valide.
5. Sur `/simulation`, commencer une partie, `lower deck snare,bolt,archer` : **la phrase apparaît**, et les trois pastilles aussi.
6. Cliquer `snare` : la fenêtre montre la même carte que `/cards`.
7. Donner **cinq** cartes : 4 en main, 1 en pioche, et les pastilles le montrent des deux côtés.
8. Ranger `$W`, et vérifier que `packages/simulation/matches/` n'a rien gagné.

---

# Ce qui n'est PAS dans cette story

- **Écrire une carte en français.** C'est la [4.1.6](./STORY-4.1.6-une-carte-ecrite-en-francais.md), et c'est un gros travail à part.
- **L'illustration d'une carte.** Signalée comme oubliée par la [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md) ; elle reste oubliée ici, volontairement.
- **Chercher une carte, filtrer par couleur ou par prix.** 38 cartes tiennent sur un écran. À 300, ce sera une story.
- **Modifier une carte depuis la page.** Une carte entre par un commit, jamais par un écran.

---

## Critère de fin

- `/cards` liste les **six** classes et les **38** cartes, chacune dans un dépliant qui montre son JSON.
- Sur `/simulation`, la main et la pioche de chaque camp sont **visibles sans rien taper**, et chaque carte s'ouvre d'un clic.

  > **Ce que « sans rien taper » veut dire, précisé le 2026-10-31** *(relecture, constats 3 et 4)*. Le panneau apparaît **dès qu'on choisit une partie dans la liste** — un clic, aucune frappe — et il suit celle qu'on choisit ensuite, étiquette comprise. **Avant la première interaction, rien n'est dessiné** : la fenêtre de la partie est vide elle aussi, et dit *« choisissez une partie, ou commencez-en une »*. Dessiner le plateau de la partie présélectionnée au chargement rejouerait une partie entière à chaque ouverture de la page, ce que personne n'a demandé — et ça changerait un comportement posé à la story 4.1.3.
  >
  > ⚠️ **La première version de ce critère était écartée sur une raison fausse.** Le compte rendu disait *« choisir une partie dans la liste dessine son plateau, donc remplit le panneau »* : `draw()` n'appelait **jamais** `setSimulation`, donc c'était faux, et le panneau n'apparaissait qu'après une ligne tapée. La relecture l'a vérifié en lisant cinq lignes du fichier que la raison décrivait. **La correction est dans le code, pas dans le critère** : `draw()` pose la réponse, comme `run()` le fait.
- `<camp> deck …` imprime une phrase qui dit combien de cartes sont en main et combien en pioche, **comptées sur le moteur**.
- Les mesures sont vertes, couverture à 100 % comprise.
