# STORY 4.1.4 · Les cartes versionnées, et d'où elles viennent

## Statut : ✅ **DONE** — le 2026-10-28, review close par l'agent de relecture

*Écrite le 2026-10-27, à la demande de l'utilisateur, pendant sa recette à la main de la [story 4.1.3](./STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md). **Rien n'est codé.***

> ### ⚠️ Le mot « journal » n'est pas employé ici
>
> Il désigne **deux fichiers différents** selon la story, et c'est une confusion que j'ai créée le 2026-10-27 :
>
> | | |
> |---|---|
> | `matches/<id>/match.json` | la mise en place, les pioches, les cartes, **les lignes tapées**. C'est celui que cette story change — et c'est lui que le code appelle `LOG` |
> | `matches/<id>/match-log.jsonl` | **neuf**, une ligne par coup avec les événements et l'heure. C'est celui de la [story 4.2.0](./STORY-4.2.0-le-journal-de-chaque-partie-en-local.md) |
>
> Cette story écrit donc toujours **`match.json`**, jamais « le journal ».

## En une phrase

**Une partie n'emporte plus les 38 cartes du jeu dans son `match.json` : elle emporte la liste de celles dont elle se sert, avec leur numéro de version** — et les cartes sont lues par une couche qui lit un dossier aujourd'hui, une base demain, sans que rien d'autre change.

---

## Le défaut, vu par l'utilisateur

Il a ouvert un `match.json` pendant sa recette :

> *« C'est quoi cette histoire, on va produire un json gigantesque au fur et à mesure qu'on ajoute des cartes, c'est pas bien conçu ça non ? Pourquoi il ne lit pas chacune des cartes stockées et versionnées quelque part ? Si on veut changer une carte demain, on monte une version. »*
>
> *« Tu te rends compte que ta décision était complètement stupide de faire ça au départ ??? Ça m'a sauté aux yeux dès que j'ai vu ce json énorme !!! Il faut pouvoir versionner les cartes et que le moteur aille récupérer la carte soit dans une base de données (ce qu'on pourrait faire plus tard) qui stocke les cartes en json, soit actuellement dans un répertoire où sont stockées toutes les cartes ! Mais il faut prévoir un branchement à base de données pour cela dans ton nouveau code. Il faut concevoir une sorte de "DAL" Data Abstract Layer qui puisse récupérer les données de diverses sources. »*

**Il a raison, et voici la part exacte qui est mauvaise.**

| | |
|---|---|
| **Ce qui est bon, et ne bouge pas** | le moteur ne lit aucun fichier : on lui **donne** les cartes comme valeurs (ADR-02). C'est ce qui le rend testable, portable, et exécutable dans un navigateur comme sur un serveur |
| **Ce qui est mauvais** | on lui donne **les 38**, alors qu'une partie n'utilise que celles de ses deux pioches. Et on les **recopie en entier** dans son `match.json` |
| **Ce qui manque** | aucun moyen de corriger une carte sans changer, rétroactivement, toutes les parties déjà jouées — ou, avec la copie actuelle, sans faire mentir le catalogue sur ce qui a été joué |

**Mesuré le 2026-10-27.** Une partie à deux héros et **zéro carte jouable** — `start` sans aucune pioche donnée — produit un `match.json` de **~900 lignes**, dont une vingtaine sont la partie et tout le reste les 38 cartes. À 300 cartes, le même fichier en ferait près de **8 000** pour la même partie.

---

## Comment ça marche aujourd'hui — trois fichiers, trois rôles

Ce n'était écrit nulle part, et c'est la première chose que la story remet au clair.

| Le fichier | Ce qu'il contient |
|---|---|
| `packages/cards/generic.json` · `hunter.json` · `mage.json` · `priest.json` · `druid.json` | **les cartes elles-mêmes** : un identifiant, un prix, ce qu'elles font. 38 en tout |
| `packages/simulation/cards.json` | **une liste d'identifiants** : quelles cartes existent dans une simulation. Ce n'est pas une pioche, c'est le catalogue disponible |
| `packages/simulation/matches/<partie>/match.json` | **les deux pioches** de cette partie — et, aujourd'hui, **la copie entière du catalogue** |

### Et la pioche, qui la décide ?

**Personne, au départ.** Une partie naît avec **deux pioches vides**. On les donne ensuite, une commande par camp :

```bash
npm run match -- start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"
npm run match -- <partie> lower deck snare,bolt,archer
npm run match -- <partie> upper deck pikeman,escort
```

**Avant le premier coup, et seulement là** — après, c'est refusé : *« deck takes no at: a deck is given before the first move »*. Les `handSize` premières cartes de la liste partent en main, le reste est la pioche.

`start-from <situation>` fait les deux d'un coup, parce que le fichier de la situation porte un champ `decks`.

> ⚠️ **C'est ce qui décide du moment où les versions se figent** — voir la décision 3 ci-dessous. Au `start`, on ne sait **pas encore** quelles cartes la partie utilisera.

---

## Les quatre décisions de l'utilisateur — 2026-10-27

| La question | Sa réponse |
|---|---|
| une version **par carte**, ou une pour tout le catalogue ? | **par carte** — l'Archer passe v2, les 37 autres ne bougent pas |
| où vivent les versions ? | **un dossier par carte, un fichier par version** |
| quand une partie fige-t-elle ses versions ? | **quand la pioche est donnée** |
| peut-on forcer une ancienne version dans une partie neuve ? | **pas maintenant** |

Et sa correction de ma quatrième question, qui était mal posée :

> *« S'agit-il de jouer une nouvelle partie (dans ce cas oui on joue une partie sur la dernière version) ou s'agit-il de jouer une ancienne partie, auquel cas elle doit jouer avec les cartes en pioche de la version correspondante à ce moment-là ? »*

**C'est exactement le mécanisme**, et ce n'est donc pas un choix : une partie neuve prend la dernière version, un rejeu prend celles que son `match.json` a écrites. La question qui restait — *forcer* une vieille version dans une partie neuve, pour comparer deux équilibrages — est répondue **non, pas maintenant** : les fichiers seront tous là, donc ça s'ajoutera le jour où quelqu'un en aura besoin.

---

## La règle, et tout en découle

> ## **On ne modifie jamais une carte. On en écrit une nouvelle version.**

L'ancienne reste lisible pour toujours. Une partie d'hier pointe sur l'Archer v1 ; on corrige l'Archer demain, ça fait un v2 ; la partie d'hier rejoue **exactement** pareil.

**La seule contrainte de cette conception, dite franchement** : on n'efface jamais une version. Un fichier de carte fait une vingtaine de lignes, donc le coût est négligeable — mais c'est une discipline, et il faut qu'un test la tienne *(voir plus bas)*.

### Ce que ça donne, dans le temps

```
27/10   <partie> lower deck archer,bolt
        → match.json : "cards": [ {"id":"archer","v":1}, {"id":"bolt","v":1} ]

03/11   on corrige l'Archer
        → packages/cards/archer/2.json est écrit
        → packages/cards/archer/1.json ne bouge pas
        → le match.json du 27/10 ne bouge pas non plus

03/12   replay --from <partie du 27/10>
        → lit {"id":"archer","v":1}
        → charge archer/1.json
        → rejoue exactement comme le 27 octobre

03/12   une partie NEUVE : lower deck archer
        → prend archer/2.json, et l'écrit dans SON match.json
```

**Et on voit laquelle a servi.** `show deck lower` imprime `archer v1` — la version à côté de chaque carte, et `match.json` la porte en clair. *« Comment savoir que telle version a été jouée »* : c'est **écrit dans le `match.json` de la partie**, jamais déduit.

---

## Où cette story se place, par rapport aux stories du journal

| | |
|---|---|
| **la 4.1.4 passe AVANT la [4.2.0](./STORY-4.2.0-le-journal-de-chaque-partie-en-local.md)** | la première ligne de `match-log.jsonl` — la ligne `setup` — porte un champ `cards`. Si la 4.2.0 passe d'abord, elle recopie **les 38 cartes entières dans ce fichier aussi**, et le défaut est dupliqué au lieu d'être corrigé. Avec la 4.1.4 d'abord, cette ligne porte des `CardRef`, comme `match.json` |
| **elle ne touche à rien de la [4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md)** | celle-là range le journal de partie en base, quand Colyseus existera. Deux sujets voisins et distincts : l'un range **des coups**, l'autre range **des cartes** |

---

# Ce qu'on construit

## 1. Le rangement des cartes — `packages/cards/`

**Un dossier par carte, un fichier par version.**

```
packages/cards/
  archer/
    1.json          ← { "id": "archer", "cost": { "generic": 3 }, "unit": { … } }
    2.json
  bolt/
    1.json
  …
```

| | |
|---|---|
| le numéro de version | **le nom du fichier**, un entier à partir de 1 — jamais une clé dans le JSON, sinon deux endroits diraient la même chose et pourraient se contredire |
| la version courante d'une carte | **le plus grand numéro de son dossier**, lu, jamais écrit quelque part |
| ajouter une version | **écrire un fichier** ; rien n'est jamais réécrit |

> ⚠️ **Les cinq fichiers actuels disparaissent.** `generic.json`, `hunter.json`, `mage.json`, `priest.json` et `druid.json` deviennent 38 dossiers avec chacun un `1.json`. **C'est une migration mécanique**, écrite par un script jetable et vérifiée par un test qui compare, carte par carte, l'ancien contenu au nouveau.
>
> ⚠️ **Et l'appartenance à une classe doit survivre.** Aujourd'hui elle est portée par le **nom du fichier** : une carte de `mage.json` est une carte du Mage. Avec un dossier par carte, ce nom n'existe plus — **il faut donc l'écrire dans la carte.**
>
> **La clé s'appelle `heroClass`, et elle est facultative** : absente, la carte est commune. Ça réutilise deux mots que le glossaire porte déjà — `heroClass` pour la classe d'un héros, `generic` pour les cartes communes — et n'en invente aucun.
>
> ```json
> { "id": "bolt", "heroClass": "mage", "cost": { "blue": 3 }, "spell": { … } }
> { "id": "archer", "cost": { "generic": 3 }, "unit": { … } }
> ```
>
> ⚠️ **Et surtout pas `pool`.** Vérifié dans [`language.md`](../../.claude/rules/language.md) le 2026-10-27 : `pool` y désigne **un croisement classe × couleur** — le Prêtre noir, le Guerrier rouge —, pas une classe. Les cinq fichiers d'aujourd'hui sont quatre **classes** plus les communes, donc `pool` dirait autre chose que ce qu'on range.
>
> ⚠️ **Le morceau le plus susceptible de déborder** : `packages/cards/classes.test.ts` fait 44 000 octets et lit les cinq fichiers. Il devra lire cette clé à la place.

## 2. La couche qui lit les cartes — `CardStore`

**Une seule interface, et elle ne sait pas d'où viennent les données.** C'est le « DAL » demandé.

```ts
/** Une carte à une version : ce qu'un `match.json` écrit. */
export type CardRef = { readonly id: CardId; readonly v: number };

export type CardStore = {
  /** La version courante de chaque carte nommée — ce qu'une partie NEUVE prend. */
  latest(ids: readonly CardId[]): readonly CardRef[];
  /** Ces cartes, à ces versions exactement — ce qu'un REJEU demande. */
  read(refs: readonly CardRef[]): readonly Card[];
  /** Tout le catalogue, à sa version courante — ce dont `check-cards` a besoin. */
  everything(): readonly Card[];
};
```

**Deux implémentations, et une seule existe aujourd'hui :**

| | |
|---|---|
| `cardsOnDisk()` | lit `packages/cards/<id>/<v>.json`. **Dans `packages/simulation`**, à côté de `on-disk.ts` |
| `cardsInSupabase()` | **pas codée ici** : c'est la [story 5.1](./STORY-4.4-les-cartes-en-base.md). Mais sa table et ses requêtes sont écrites ci-dessous, parce qu'une interface qu'on n'a pas confrontée à son second cas n'est qu'un souhait |

### Et la base — ce que cette story doit rendre possible, et **quand ça se code**

> **Quand** : [story 5.1](./STORY-4.4-les-cartes-en-base.md), à l'Epic 5. Pas avant : il n'y a ni base ni Supabase dans ce dépôt, `supabase/migrations/` est vide. Même situation que la [4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md) pour le journal de partie.

> *« il faut prévoir un branchement à base de données pour cela dans ton nouveau code »* — l'utilisateur, le 2026-10-27.

**La table, et elle est petite :**

```sql
create table public.card (
  id       text    not null,            -- 'archer'
  v        integer not null,            -- 1, 2, 3…
  body     jsonb   not null,            -- la carte, exactement le contenu de archer/2.json
  primary key (id, v)
);
```

| La question | La réponse |
|---|---|
| `latest(ids)` en SQL | `select distinct on (id) id, v from card where id = any($1) order by id, v desc` |
| `read(refs)` en SQL | `select body from card where (id, v) in (…)` |
| `everything()` | la version courante de chaque ligne |
| qui a le droit d'écrire | **personne, depuis l'application.** Une carte entre par une migration, comme le reste du schéma — c'est ce qui garde la règle « on ne modifie jamais une carte » |
| qui a le droit de lire | tout le monde : une carte n'est pas un secret, contrairement au journal d'une partie *(story 4.2.1)* |

**Les trois choses que cette story doit faire pour que ce branchement soit possible** — et ce sont les seules :

1. **Les trois méthodes rendent des valeurs, pas des promesses** — décision **D8**, tranchée ci-dessous. Une lecture en base est pourtant asynchrone : c'est ce que cette décision règle.
2. **Aucun appelant ne construit un chemin de fichier.** Tout passe par le store, sinon le jour venu il restera des `readFileSync` éparpillés.
3. **La clé est `(id, v)` partout** — dans le nom du fichier comme dans la table. Rien d'autre n'identifie une carte.

#### D8 — le store rend-il des valeurs ou des promesses ? — ✅ **tranché le 2026-10-27**

> **A — le store est synchrone, et charge tout le catalogue au démarrage.**
>
> L'utilisateur : *« le store reste synchrone et charge tout le catalogue au démarrage. Une carte change quand on déploie, pas pendant une partie ; oui ok je valide »*

C'était **la** question de conception de cette story. Les trois options telles qu'elles lui ont été posées :

| | Ce que ça donne | Ce que ça coûte |
|---|---|---|
| **A — le store est synchrone, et on charge tout au démarrage** | `cardsOnDisk()` lit les dossiers une fois ; la version Supabase chargera la table entière au démarrage du serveur et la gardera en mémoire | ⚠️ il faut que **tout le catalogue tienne en mémoire** — à 300 cartes × 50 versions, c'est quelques mégaoctets : ça tient |
| **B — le store est asynchrone** | `latest()` et `read()` rendent des promesses | ⚠️ **`answer()` devient asynchrone**, et avec elle `scripts/match.ts`, la route `/simulation`, et **tous leurs tests**. C'est un chantier bien plus gros que cette story |
| **C — synchrone, mais rechargeable** | A, plus une méthode `refresh()` que le serveur appellera après une migration | une méthode de plus, et la question « quand la rappeler ? » |

**Ce que A donne.** Une carte est une donnée de référence, pas une donnée vivante. Charger le catalogue au démarrage est ce que fait déjà `contextOnDisk()`, et ça garde **`answer()` synchrone** — donc aucun test à réécrire, et aucune des trois méthodes du `CardStore` ne rend de promesse.

> ### ⚠️ Ce que cette décision engage, et il faut l'écrire ici
>
> **Le serveur Colyseus devra redémarrer, ou recharger, pour voir une carte neuve.** Une migration qui ajoute `archer/3` n'est pas vue par un serveur déjà en marche.
>
> Ce n'est pas un défaut tant qu'une carte entre par un déploiement — et c'est bien la règle posée juste au-dessus : **personne n'écrit une carte depuis l'application.** Le jour où ça changerait, l'option **C** *(une méthode `refresh()`)* s'ajoute sans toucher aux appelants, puisque la forme des trois méthodes ne bouge pas.

> ### ⚠️ Cette interface ne vit PAS dans le moteur, et c'est une contrainte dure
>
> `packages/engine` n'importe **rien** — ni `node:fs`, ni Supabase, ni le DOM. Un test l'épingle (`dependencies.test.ts`) et il échouerait.
>
> **Le moteur continue de recevoir des cartes toutes faites.** Il en reçoit simplement **moins**, et c'est le store qui a décidé lesquelles. Si le `CardStore` vivait dans le moteur, celui-ci importerait `node:fs` aujourd'hui et Supabase demain, et il cesserait de tourner dans un navigateur — ce qui condamnerait l'Epic 4 tout entier.
>
> **Le sens des dépendances ne bouge pas** : `apps/*` → `packages/simulation` → `packages/engine`.

## 3. Une carte qui en amène une autre — `brings`

> *« Et s'il doit chercher des cartes qui ne sont pas présentes ? Exemple : après un râle d'agonie, réinvoque une carte jouée précédemment, ou tout autre sort qui nécessiterait ce genre de mécanique ? »* — l'utilisateur, le 2026-10-27.

C'est **le** risque de cette conception, et il demande une réponse écrite.

### Ce qui est déjà sûr, et pourquoi

**Aucun des quinze effets du moteur ne nomme une carte** — vérifié dans `packages/engine/src/cards/effect.ts` le 2026-10-27. `summon` pose l'unité **imprimée sur la carte elle-même** : c'est ainsi que Nécrose et la Vieille souche font pousser leur spore. Les cartes des pioches suffisent donc **aujourd'hui**, et c'est démontrable.

**Et réinvoquer une pièce morte est sûr pour toujours** : cette pièce venait d'une pioche, donc sa carte est forcément dans la liste. Tout ce qui est mort y est passé.

### Ce qui casse, et qui existera

Une carte qui invoquerait *« un Loup »*, le Loup étant **une autre carte** absente des deux pioches. Le moteur la chercherait, ne la trouverait pas.

**La règle : une carte qui peut en amener une autre doit le déclarer.**

```json
{ "id": "wolf-caller", "brings": ["wolf"], "spell": { … } }
```

Le store charge **les cartes des pioches, plus leurs `brings`, en cascade** — un Loup qui amènerait un Louveteau est chargé aussi. Et `match.json` les écrit, avec leur version : un rejeu dans six mois retrouve **le Loup de ce jour-là**.

### Le tirage au hasard — « une carte au hasard du jeu »

> *« Si on simule du hasard pour invoquer n'importe quelle carte du jeu ou presque, comme une mécanique dans Hearthstone qui peut faire des sorts ou des créatures random, comment on fait ça sans référence à toutes les cartes du jeu ? »* — l'utilisateur, le même jour.

**La carte déclare dans quoi elle tire, pas « tout le jeu ».**

```json
{ "id": "chaos", "brings": { "cost": { "max": 3 }, "heroClass": "mage" }, "spell": { … } }
```

Au moment où la pioche est donnée, le store **résout ce filtre** et écrit la liste obtenue dans `match.json`, avec les versions. La partie emporte les douze cartes dans lesquelles elle peut tirer — pas les trois cents.

> ### ⚠️ Et ce n'est pas une affaire de taille : **c'est une condition du rejeu**
>
> Si le tirage se faisait sur « le catalogue du jour », ajouter une carte le mois prochain changerait le tirage, et **la partie d'hier ne rejouerait plus pareil** — en silence.
>
> Le filtre résolu et figé au départ est ce qui garde le rejeu fidèle. **C'est un défaut que la conception actuelle a déjà** : rien n'empêche aujourd'hui le catalogue de bouger sous une partie gardée.

**Dans le pire cas** — *« n'importe quelle carte du jeu »* —, la liste est tout le catalogue, et on est revenu à la taille d'aujourd'hui. Mais c'est alors **une carte** qui le demande, pas toutes les parties.

### Ce que `check-cards` doit refuser

| | | Le nom du problème, **tel qu'il a été écrit** |
|---|---|---|
| un `brings` qui nomme une carte qui n'existe pas | aujourd'hui rien ne peut le vérifier, puisque rien ne nomme rien | `bringsNobody` |
| une boucle — A amène B, B amène A | sinon la cascade ne finit pas | `bringsInCircles` |
| un filtre qui ne rend **aucune** carte | la carte ne ferait rien | `bringsNothing` |

> ### ⚠️ Corrigé le 2026-10-28, après la relecture *(constat 8)*
>
> **Cette table disait `doesNothing` pour la troisième ligne, et le code a écrit `bringsNothing`.** Trois noms de problème neufs sont entrés dans `PROBLEM_KINDS`, qui passe de **20 à 23** — `bringsNobody`, `bringsInCircles`, `bringsNothing`.
>
> **Pourquoi un nom à lui plutôt que `doesNothing`** : `doesNothing` dit *« cette carte n'a ni unité ni sort »*, ce qui est une tout autre faute et se corrige autrement. Une carte dont le filtre ne ramène rien a bien un sort ; c'est sa liste qui est vide. Mélanger les deux donnerait une phrase qui envoie chercher au mauvais endroit.
>
> **Et `check-cards` ne se tait pas pour autant** : les trois sont testés par leur **nom** et par leur **phrase**, chacun avec son cas témoin — le cercle de trois à part du cercle de deux, et le losange A→B, C→D éprouvé comme n'étant **pas** un cercle.

> ### ⚠️ Et cette phrase était fausse — récrite le 2026-10-28
>
> Elle disait : *« `brings` se lit dans `packages/simulation`, jamais dans le moteur. »* **Le code fait autrement, et la relecture l'a accepté** *(arbitrage 1)*. Ce qui est vrai :
>
> | Qui | Ce qu'il fait de `brings` |
> |---|---|
> | **`packages/engine`** | il le **juge** — `problemsWith` est la seule fonction à voir la liste entière, et *« A amène B, B amène A »* est une question sur la liste entière. Il expose aussi `fits(card, filter)`, le prédicat **pur** qui dit si une carte entre dans une forme |
> | **`packages/simulation`** | il le **résout** — `broughtBy()` dans `card-store.ts` déroule la cascade, figée au moment où la pioche est donnée, et c'est elle qui part dans `match.json` |
>
> **Le moteur ne lit `brings` dans aucune partie** : comme `power` et `triggers`, il ne le regarde que pour le juger. La frontière du §2 tient — `packages/engine` **n'importe toujours rien**, et `dependencies.test.ts` est vert sans avoir été touché.

## 4. Le serveur, et le tricheur

> *« Et si un tricheur envoie au moteur une carte bidon extrêmement forte ? »* — l'utilisateur, le 2026-10-27. **La question porte sur le jeu en ligne, pas sur le local.**

Trois règles, et deux sont déjà vraies dans le code :

| | |
|---|---|
| **une action porte un identifiant, jamais une carte** | vérifié : `playCard { card: CardId, choices, pay }` — `card` est la chaîne `"archer"`. **Aucun chemin ne fait voyager le corps d'une carte depuis un client.** `"super-archer"` n'est pas dans la liste de la partie : refusé |
| **la liste des cartes est construite par le serveur** | depuis **son** catalogue, à partir des identifiants des pioches. ⚠️ **Règle à tenir** : le corps d'une carte ne vient jamais d'un client |
| **la version est résolue par le serveur** | `latest()` est appelé côté serveur ; le client ne nomme jamais de numéro *(décision D8 et la quatrième décision)*. Un `{ "id": "archer", "v": 99 }` forgé serait refusé de toute façon — le store refuse une version absente *(piège n° 5)* |

**Pour tricher il faudrait écrire dans le catalogue du serveur**, et personne ne le peut : une carte entre par une migration *(§2)*.

⚠️ **Ce que ça ne couvre pas** : une **pioche** de soixante exemplaires de la meilleure carte. Les cartes sont vraies, c'est la pioche qui ne devrait pas être permise — **vérifier qu'une pioche est permise** est un autre travail, qui appartient aux règles du jeu et pas au store.

## 5. Ce que `match.json` écrit

```diff
  {
    "id": "2026-10-27T07-55-48-767Z",
    "position": "a1:thief@lower/hero:thief e8:mage@upper/hero:mage",
    "opening": "lower",
    "decks": { "lower": ["archer", "bolt"], "upper": [] },
-   "cards": [ … les 38 cartes entières, ~870 lignes … ],
+   "cards": [ { "id": "archer", "v": 1 }, { "id": "bolt", "v": 1 } ],
    "played": [],
    "seed": 918830193
  }
```

**Le champ garde son nom, `cards`, et change de type** : une liste de `CardRef` au lieu d'une liste de `Card`.

| Quand | Ce que `cards` contient |
|---|---|
| après `start` | **vide** — les pioches le sont |
| après `<partie> lower deck archer,bolt` | `archer` et `bolt`, à leur version courante |
| après `<partie> upper deck pikeman` | les trois |
| après `start-from <situation>` | les cartes des pioches de la situation, à leur version courante |

> ### ⚠️ Et les **pièces déjà sur le plateau** sont des cartes aussi — ajouté le 2026-10-28
>
> *Cette table ne portait que les pioches. Ce n'est pas une décision à prendre : c'était un **défaut**, trouvé par un test qui existait déjà, et la relecture l'a constaté *(arbitrage 2)*.*
>
> Une position peut poser un Chambellan sans qu'aucune pioche ne le nomme — `b2:chamberlain@lower`. Sans sa carte, **le moteur n'a rien où lire son pouvoir**, et la partie n'est plus la même. Donc `cards` porte, en plus des pioches :
>
> - **les pièces de la position**, chacune une fois ;
> - avec leur **numéro retiré** : un minion invoqué s'appelle `pikeman-2`, la carte est `pikeman` ;
> - et **seulement celles qu'une carte nomme** : les positions d'essai du dépôt écrivent `king`, `queen`, `orc`, qui ne sont des cartes de personne. Une pièce qu'aucune carte ne nomme est **passée en silence** — en faire une erreur rendrait injouable toute position d'essai, et `Docs/moteur/reference.md` §1 laisse une position nommer ses pièces librement.
>
> Deux tests le tiennent : *« holds the cards of the pieces the position puts down, deck or no deck »* et *« undoes the number a summoned piece carries, and names the card once »*.

**Et le moteur reçoit, comme toujours, des cartes entières** : le point d'entrée appelle `store.read(saved.cards)` et passe le résultat à `matchOf`.

> ⚠️ **Les cartes d'une partie ne peuvent plus changer après son premier coup**, et c'est déjà vrai : `deck` est refusé passé le premier coup. La liste est donc figée au même instant que les pioches, sans règle nouvelle.

## 6. La migration des parties déjà sur le disque

**Une partie écrite avant cette story porte 38 cartes entières dans son `cards`.** Deux façons de la lire :

| | Ce que ça donne | Ce que ça coûte |
|---|---|---|
| **A — les lire telles quelles** | `cards` accepte **les deux formes** : une liste d'objets `Card` *(ancien)* ou de `CardRef` *(neuf)*. Les vieilles parties rejouent sans rien faire | une branche de lecture à garder, et à documenter |
| **B — les convertir** | un script passe une fois sur `matches/` | ⚠️ **il réécrit les `match.json` de l'utilisateur**, et on ne sait pas retrouver la version d'une carte copiée il y a trois semaines |
| **C — ne rien faire** | les vieilles parties deviennent illisibles | inacceptable : elles sont son travail |

**A — tranché le 2026-10-27** *(D9)*. `matches/` est ignoré par git : les parties de l'utilisateur ne sont **nulle part ailleurs**, et une conversion ratée les perd. Lire les deux formes coûte une branche, et elle se documente en une ligne.

---

# Les fichiers

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/cards/<id>/<v>.json` | 38 dossiers, un `1.json` chacun — la migration mécanique des cinq fichiers actuels |
| `packages/simulation/src/card-store.ts` · `card-store.test.ts` | l'interface `CardStore`, et `cardsOnDisk()` |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/cards/package.json` | ce que le paquet expose — ce ne sont plus cinq fichiers |
| `packages/cards/classes.test.ts` · `generic.test.ts` · `armies-deployed.test.ts` | lisent les dossiers, et la clé `heroClass` au lieu du nom du fichier |
| `packages/simulation/src/saved-match.ts` | `SavedMatch.cards` devient `readonly CardRef[]` · `withDeck` demande au store · `begun` n'appelle plus `cardsInPlay` · `Context` reçoit le store au lieu de `kits` et `inPlay` |
| `packages/simulation/src/on-disk.ts` | `contextOnDisk` construit `cardsOnDisk()` |
| `packages/simulation/src/home.ts` | où les cartes se lisent — et le détour `CARD_SIMULATION` s'y applique comme au reste |
| `scripts/match.ts` · `scripts/replay.ts` · `scripts/check-cards.ts` | lisent par le store |
| `apps/web/lib/simulation.ts` | pareil |
| `Docs/architecture.md` | **un ADR neuf** : d'où viennent les cartes, et pourquoi la couche n'est pas dans le moteur |
| `Docs/commandes/match.md` | ce que `match.json` contient · ce que `show deck` imprime |
| `.claude/rules/language.md` | `CardRef`, `CardStore`, `Card.heroClass` et `Card.brings` au glossaire |
| `.claude/rules/project-structure-module-organization.md` | `packages/cards/` n'est plus cinq fichiers |

---

# Les pièges

1. **`packages/engine` ne doit rien gagner.** `dependencies.test.ts` le vérifie, et il doit rester vert sans qu'on le touche. Si on se surprend à y ajouter une exception, c'est que le store a glissé au mauvais endroit.
2. **`Card` ne porte pas sa version.** Le moteur reçoit un `Card` et n'a aucune raison de savoir d'où il sort — ajouter `v` dessus ferait entrer une notion de stockage dans le domaine. La version vit sur `CardRef`, qui est un mot de `packages/simulation`.
3. **Le numéro de version est le nom du fichier, et rien d'autre.** L'écrire **aussi** dans le JSON ferait deux endroits qui peuvent se contredire.
4. **Une carte dont le dossier est vide**, ou dont les fichiers ne sont pas des entiers : refusé, avec sa phrase, et documenté dans `Docs/commandes/match.md` comme les autres.
5. **Une version citée par un `match.json` et absente du disque** : c'est le cas qui casse un rejeu. Phrase explicite — *« archer v1 is gone: a version is never deleted »* — et jamais un plantage muet.
6. **`cardsInPlay()` disparaît, et `packages/simulation/cards.json` change de sens** : il ne sert plus à fabriquer la liste copiée dans chaque partie, seulement à dire quelles cartes `check-cards` et `where` proposent. ⚠️ **À vérifier avant de coder** : qui d'autre le lit.
7. **Les identifiants suffixés.** `cardCalled(id)` retombe sur `cardCalled(id.replace(/-\d+$/, ''))` : une pièce invoquée s'appelle `archer-2`. Le store ne doit **jamais** voir ces identifiants-là — c'est le moteur qui les dénoue, sur la liste qu'il a déjà en main.
8. **Une boucle de `brings` doit être refusée par `check-cards`, pas découverte par une pile pleine.** A amène B, B amène A : la cascade tournerait sans fin au moment où la pioche est donnée.
9. **Le filtre d'un tirage est résolu UNE fois**, quand la pioche est donnée, et jamais pendant la partie. Le résoudre au moment du tirage rendrait les rejeux faux dès la première carte ajoutée au catalogue.
10. **La taille mesurée, pas estimée.** Le compte rendu dira le nombre de lignes d'un `match.json` avant et après, sur la **même** partie.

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
| `latest()` rend la **première** version au lieu de la dernière | le test d'une carte à deux versions |
| `withDeck` n'écrit pas les versions dans le `match.json` | le test qui relit `match.json` après un `deck` |
| un rejeu demande `latest()` au lieu des versions du `match.json` | **le test central** : une partie jouée en v1, une v2 écrite ensuite, le rejeu doit rendre v1 |
| `read()` accepte une version absente | le test de la phrase *« a version is never deleted »* |
| la lecture tolérante des vieux `match.json` s'en va | le test d'un `match.json` d'avant la story |
| le moteur reçoit la liste entière au lieu de celle de la partie | le test qui compte les cartes passées à `matchOf` |
| la cascade des `brings` s'arrête au premier niveau | le test de A qui amène B qui amène C |
| le filtre d'un tirage est résolu **au moment du tirage** au lieu de l'être quand la pioche est donnée | le test du catalogue qui grossit après la partie |
| `check-cards` accepte un `brings` qui nomme une carte absente | le test de ce refus, par son nom |

### ⚠️ Le test qui tient la règle, et il n'y en a qu'un qui compte

> **Une partie jouée aujourd'hui rejoue pareil après qu'on a corrigé une de ses cartes.**

Écrit en entier : on joue une partie avec l'Archer v1, on écrit un `archer/2.json` qui change son prix, on rejoue la partie, et **on lit le prix v1 dans la sortie**. Sans cette assertion-là, tout le reste peut être vert et la conception ne servir à rien.

⚠️ **Et un cas témoin**, sinon le test ment : une partie **neuve** sur la même position doit, elle, prendre v2.

### ⚠️ Le second test qui compte autant

> **Une partie dont une carte tire au hasard rejoue pareil après qu'on a ajouté une carte au catalogue.**

On joue une partie avec une carte qui tire dans « les cartes du Mage à 3 ou moins » ; on ajoute ensuite une carte neuve qui entre dans ce filtre ; on rejoue. **Le tirage doit être le même.** C'est ce que §3 appelle une condition du rejeu, et c'est un défaut que le dépôt a **déjà**.

### La recette à la main — **dans un dossier détourné**

```bash
W=$(mktemp -d); CARD_SIMULATION=$W npm run match -- start "…"
```

1. `start`, puis lire `match.json` : **`"cards": []`**, et compter ses lignes.
2. Donner une pioche de trois cartes ; relire : trois `CardRef`, et le compte de lignes.
3. Écrire une v2 d'une de ces trois cartes à la main.
4. Rejouer la partie : **la v1 est lue**, et ça se voit dans la sortie.
5. Commencer une partie neuve avec la même pioche : **la v2 est prise**.
6. Effacer la v1 à la main, rejouer : la phrase, et pas un plantage.
7. Ouvrir une partie **d'avant la story** : elle se rejoue.
8. Donner une pioche contenant une carte qui porte un `brings` : **la carte amenée est dans `match.json`**, à sa version.
9. Ajouter une carte neuve au catalogue, qui entrerait dans le filtre d'un tirage d'une partie déjà commencée : **le `match.json` de cette partie ne bouge pas**, et son rejeu non plus.
10. Ranger `$W`, et vérifier que `packages/simulation/matches/` n'a rien gagné.

### La version du dépôt

`.claude/rules/version-bump.md` : `packages/simulation/`, `packages/cards/` et les scripts sont l'outil de développement. **Aucun bump** — rien de ce que voit le joueur ne change.

---

# Ce qui n'est PAS dans cette story

- **L'implémentation Supabase du store**, et la table `card`. Le §2 en **écrit la table, les deux requêtes et les droits**, pour que l'interface soit confrontée à son second cas dès maintenant — mais **aucune ligne n'est codée ici**. C'est la [story 5.1](./STORY-4.4-les-cartes-en-base.md), réalisable le jour où Supabase existera : `supabase/migrations/` est vide aujourd'hui.
- **Forcer une ancienne version dans une partie neuve** — tranché **non** le 2026-10-27. Tout est conservé, donc ça s'ajoutera sans rien casser.
- **Effacer une version.** On n'en efface jamais : c'est la règle, pas une limite.
- **Une interface pour éditer une carte.** On écrit un fichier.

### ⚠️ L'illustration d'une carte — **prévue nulle part, et il ne faut pas l'oublier**

> *« On n'a pas prévu l'illustration qui vient en plus sur la carte (img ou animation comme dans les cartes Hearthstone, les cartes gold) ? Et où on prévoit ça avant de l'oublier, dans quelle story ? »* — l'utilisateur, le 2026-10-27.

**Elle ne vit pas dans la carte, et une règle du dépôt le dit déjà.** [`language.md`](../../.claude/rules/language.md) : *« Le nom affiché ne vit pas dans la carte. La carte porte un `id` stable en anglais ; le nom français vit dans un fichier de traduction. »* L'illustration suit exactement la même règle, et pour une raison concrète : mise dans `Card`, elle entrerait dans `match.json` et **serait envoyée au moteur**, qui n'en a aucun usage.

**Trois choses, trois endroits :**

| | Où | Quand |
|---|---|---|
| ce que la carte **fait** — prix, unité, sort | `packages/cards/<id>/<v>.json`, versionné | **cette story** |
| son **nom affiché** et son **illustration** | à côté, jamais dans la carte — comme la traduction | ⚠️ **aucune story ne la porte**. Elle appartient aux stories du plateau en Babylon *(4.2 à 4.4)*, puisque c'est là que quelque chose devra dessiner une carte |
| la version **dorée ou animée** | ce n'est pas la carte : c'est une **possession d'un joueur** | **Epic 5**, avec les comptes |

**Ce que cette story doit seulement garantir** : `Card` ne gagne aucun champ d'affichage. C'est ce qui laissera l'illustration s'ajouter plus tard sans toucher ni au moteur, ni au `match.json`, ni au store.
- **Une carte qui se sert de `brings`.** Aucune n'existe ; la clé, la cascade et les refus de `check-cards` sont écrits et éprouvés, et la première carte qui s'en servira viendra de l'Epic 3.
- **Vérifier qu'une pioche est permise** *(§4)* — refuser soixante exemplaires de la même carte, par exemple. C'est une règle du jeu, pas le travail du store.

---

# Tout est tranché — rien ne reste en suspens

Les questions qui se posaient en écrivant, et leur réponse. **Aucune ne bloque le codage.**

| | La question | Tranché |
|---|---|---|
| **D8** | le store rend-il des valeurs ou des promesses ? | **synchrone**, tout le catalogue chargé au démarrage. Par l'utilisateur, le 2026-10-27 *(§2)* |
| **D9** | que faire des parties déjà écrites, qui portent 38 cartes entières ? | **on lit les deux formes** *(§6)*. L'utilisateur, le 2026-10-27 : *« on n'a pas de parties déjà écrites ? »* — il en a **une**, à 0 coup. Ça ne coûte rien aujourd'hui ; ça coûtera tout le jour où il en aura de vraies, puisque `matches/` est ignoré par git |
| **D10** | comment la classe d'une carte s'écrit, maintenant que le nom du fichier ne la dit plus | **`heroClass`**, facultative, absente pour une carte commune. `pool` écarté après vérification du glossaire *(§1)* |
| **D11** | ce que `show deck` imprime | **`archer v1`** — plus court, et c'est la forme du reste de la sortie |

## Critère de fin

Une partie commencée et dont on a donné les pioches laisse, dans son `match.json`, **la liste des cartes qu'elle utilise avec leur version, et rien d'autre** ; écrire une version neuve d'une de ces cartes ne change pas son rejeu, et une partie neuve prend bien la neuve ; une carte qui en amène une autre, ou qui tire dans un filtre, emporte ce qu'il lui faut et **rejoue pareil après qu'on a grossi le catalogue** ; les parties d'avant la story se rejouent. `npm test`, `npm run coverage` (100 %), `npm run typecheck`, `npm run typecheck:engine` et `npm run check-cards` passent.
