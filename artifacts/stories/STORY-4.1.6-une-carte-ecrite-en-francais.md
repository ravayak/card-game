# STORY 4.1.6 · Une carte écrite en français, quelle que soit sa source

## Statut : ✅ **DONE** — le 2026-11-05, **premier lot : le paquet**

*Validée le 2026-11-03, codée le même jour, close par la relecture le 2026-11-05 après quatre passes — voir [`REVIEW-STORY-4.1.6.md`](./REVIEW-STORY-4.1.6.md). Le second lot, les écrans, est la [story 4.1.6.1](./STORY-4.1.6.1-les-phrases-a-l-ecran.md), qui attend le feu vert de l'utilisateur.*

*Écrite le 2026-10-28, à la demande de l'utilisateur. **Rien n'est codé.** C'est la plus grosse des trois stories de cartes, et elle vient en dernier.*

---

## En une phrase

**Un lecteur qui prend une carte — la valeur, pas le fichier — et rend ce qu'elle fait en phrases lisibles, sans rien savoir d'où elle vient, et sans qu'aucun mot du jeu ne puisse lui manquer en silence.**

---

## Ce que l'utilisateur a demandé — ses mots, le 2026-10-28

> *« écris la story mais place la après la 4.1.4, on devra faire qque chose de tres générique, une sorte de moteur qui traduit une carte en langage humain compréhensible peu importe d'ou elle vienne (base de donénes , carte sotckée ici ...) c'est un gros travail , élable de façon tres générique la story . »*

Trois exigences, et elles commandent toute la conception :

| Son mot | Ce que ça impose |
|---|---|
| *« très générique »* | une seule entrée, un seul format de sortie, aucune carte traitée à part |
| *« peu importe d'où elle vienne »* | il prend une **valeur**, jamais un chemin, jamais une requête |
| *« langage humain compréhensible »* | ça se juge en le lisant — donc les 38 sorties sont **écrites dans un fichier** et relues |

---

## Où elle se place

```
4.1.4  les cartes versionnées, et d'où elles viennent   ← la source
4.1.5  l'index des cartes, et la carte qu'on ouvre      ← l'écran, avec le JSON brut
4.1.6  une carte écrite en français                     ← cette story : le JSON devient des phrases
```

La [4.1.5](./STORY-4.1.5-l-index-des-cartes.md) montre **la donnée**. Celle-ci la remplace par **du français**, aux mêmes endroits : la page `/cards`, la fenêtre qu'on ouvre depuis la simulation, et demain la main du joueur.

---

# Ce qu'on construit

## 1. Un paquet à part — `packages/card-text/`

**Il ne peut vivre nulle part ailleurs**, et chaque frontière du dépôt l'explique :

| Pourquoi pas là | La raison |
|---|---|
| `packages/engine` | **le moteur ne porte aucun texte de joueur.** Il ne connaît même pas les couleurs : elles viennent des réglages |
| `packages/cards` | **ce sont des données, sans logique** *(cf. [`project-structure…`](../../.claude/rules/project-structure-module-organization.md))* |
| `packages/simulation` | il lit le disque. Ce lecteur-ci doit tourner **dans le navigateur** |
| `apps/web` | le terminal et le serveur en auront besoin aussi |

**Donc : un paquet neuf, sans dépendance npm**, qui n'importe que les types et les listes de `@card/engine`. Un test le vérifie, comme `dependencies.test.ts` le fait pour le moteur.

## 2. L'entrée : une valeur, et rien d'autre

```ts
export function cardText(card: Card, words: Dictionary): CardText;
```

- **`card` est la carte elle-même**, telle que `CardStore` l'a rendue — qu'elle vienne d'un fichier, d'une base, ou d'une carte inventée à l'exécution. Le lecteur ne sait pas, et ne doit pas savoir.
- **`words` est la langue**, une donnée. Le français en est une, l'anglais en sera une autre, et **il y en aura plusieurs** *(décidé le 2026-10-28, §4)*. **Le code ne porte aucune phrase.**

> ⚠️ **C'est ça, « générique », et c'est la seule définition qui tienne** : deux cartes qui portent les mêmes mots du moteur se lisent par le même chemin, et une carte neuve ne demande pas une ligne de code — seulement, si elle emploie un mot neuf, une phrase de plus dans le dictionnaire.

## 3. La sortie : des phrases, rangées — jamais un bloc de texte

Chaque ligne est **une phrase entière, déjà accordée** *(décision A, §4)*. Mais elles restent **rangées par rôle**, pour que l'écran puisse les mettre en forme sans redécouper quoi que ce soit — le piège que la [4.1.5](./STORY-4.1.5-l-index-des-cartes.md) nomme déjà pour la simulation.

```ts
export type CardText = {
  readonly id: CardId;
  readonly name: string;                      // « Archer » — le nom affiché, traduit
  readonly cost: readonly Price[];            // 3 gris · 2 blancs
  readonly is: string;                        // « unité » · « sort » · « unité et sort »
  readonly unit?: readonly string[];          // ce que la pièce posée est
  readonly spell?: {
    readonly choices: readonly string[];      // ce que le joueur désigne, numéroté
    readonly effects: readonly string[];      // ce qui arrive ensuite
  };
};
```

Le terminal les met bout à bout, l'écran en fait ce qu'il veut.

## 4. ✅ **Tranché le 2026-10-28 — une vraie phrase, et plusieurs langues**

> *« une vraie phrase française => on il faudra prévoir plusieurs langues attention! d'ailleurs dans tout le jeu il faut de l'internationalisation, tu peux le noter. »* — l'utilisateur, le 2026-10-28

**Donc : A.** Une phrase entière, accordée, par choix et par effet :

> *« Choisis une unité amie à portée 4 de ton héros : elle gagne un jeton d'armure. »*

⚠️ **Et c'était l'option la plus chère — la story doit le porter, pas le cacher.** Une phrase pleine demande l'accord en genre et en nombre, l'élision (`de` / `d'`), et un ordre des mots qui change d'une langue à l'autre. **Multiplié par le nombre de langues.**

### Ce que ça impose, et c'est toute la conception

| Le problème | Ce qui le règle |
|---|---|
| le singulier et le pluriel — *« 1 jeton »* / *« 2 jetons »*, et le russe en a **trois** formes | `Intl.PluralRules`, **dans la plateforme** : aucune dépendance npm, le paquet garde sa règle du zéro dépendance |
| le genre — *« la case choisie »* / *« le minion choisi »* | chaque **nom** du dictionnaire porte son genre, et les phrases qui s'y accordent choisissent dessus |
| l'ordre des mots, qui diffère par langue | une phrase est un **modèle à trous**, jamais des morceaux recollés par le code |
| l'élision — *« de le héros »* ❌ | elle vit dans le modèle de la langue, pas dans une fonction |

### Le modèle à trous — la seule forme qui survive à une deuxième langue

```ts
// fr : les trous sont nommés, l'ordre appartient à la langue
'armor': 'la cible {n} gagne {count, plural, one {un jeton} other {# jetons}} d’armure'
// en : les mêmes trous, un autre ordre et un autre pluriel
'armor': 'target {n} gains {count, plural, one {one armour token} other {# armour tokens}}'
```

**Rien ne se concatène dans le code.** Le jour où une langue met le complément devant le verbe, c'est son fichier qui le dit — pas une fonction à modifier.

> ⚠️ **C'est la syntaxe ICU MessageFormat**, celle que toute l'industrie emploie, et c'est voulu : c'est **la même** que celle de l'internationalisation de l'application *(§4bis)*. Une seule syntaxe à apprendre, et les traductions des cartes peuvent rejoindre celles du reste du jeu sans conversion.
>
> **Le sous-ensemble employé ici est petit** : des trous nommés, `plural`, et `select` pour le genre. Il s'écrit **sans bibliothèque** — `Intl.PluralRules` donne les catégories, le reste est une substitution. C'est ce qui garde `packages/card-text` à zéro dépendance.

## 4bis. ⚠️ L'internationalisation de TOUT le jeu — noté, et ce n'est pas cette story

> *« d'ailleurs dans tout le jeu il faut de l'internationalisation, tu peux le noter »* — le 2026-10-28

**C'est noté, et c'est une story à part, à écrire** : l'application entière — les boutons, les messages, les écrans, pas seulement les cartes. Trois choses à retenir d'ici là :

1. **`apps/web` n'a aucune internationalisation aujourd'hui.** Le texte est écrit en clair dans les composants, en français pour le mémo de la simulation et en anglais pour le reste *(c'est l'exception écrite dans [`language.md`](../../.claude/rules/language.md))*.
2. **Le dictionnaire des cartes doit pouvoir rejoindre celui de l'application** sans être récrit. D'où ICU, d'où une table par langue, d'où des clés plates.
3. ⚠️ **Mais le lecteur de cartes ne doit pas dépendre d'une bibliothèque d'application.** `packages/card-text` tourne au terminal, dans le navigateur, et demain sur le serveur Colyseus. Il **rend des chaînes** ; qui les affiche est un autre métier.

**Ce que ça veut dire concrètement** : les fichiers de langue des cartes sont des **données réutilisables**, pas un format maison. Une story d'internationalisation les chargera telles quelles.

## 5. Une langue — une phrase par mot du moteur, et le test qui l'exige

**Les mots à traduire sont déjà comptés** : ce sont les dix-sept listes de `ENGINE_WORDS`, posées à la [story 4.1.3](./STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md) et tenues par `scripts/engine-reference.test.ts`.

Toutes ne servent pas ici. Celles qu'une carte emploie :

| La liste | Combien | Exemple de modèle, en français |
|---|---|---|
| effets d'une carte *(`DOES`)* | 15 | `armor` → `la cible {n} gagne {count, plural, one {un jeton} other {# jetons}} d’armure` |
| conditions d'une case *(`MUSTS`)* | 7 | `empty` → `libre` |
| changements qui durent *(`CHANGES`)* | 7 | `cannotWalk` → `ne peut plus marcher` |
| moments où une carte réagit *(`WHENS`)* | 4 | `killed` → `quand une pièce meurt` |
| formes de portée *(`SHAPES`)* | 6 | `cross` → `en croix` |
| façons de se déplacer *(`MOVE_KINDS`)* | 2 | `line` → `en ligne droite` |
| objets de case *(`ITEM_KINDS`)* | 1 | `killer` → `un piège qui tue` |
| camps, rôles, couleurs | — | lus des réglages, jamais fermés |

⚠️ **Chaque nom porte son genre**, parce que les phrases qui le désignent s'y accordent : `case` est féminin, `minion` masculin, donc *« la case choisie »* et *« le minion choisi »*. C'est une donnée de la **langue**, pas de la carte — le moteur ne sait pas ce qu'est un genre, et l'anglais n'en a pas.

> ### ⚠️ Le test qui empêche le dictionnaire de pourrir — **c'est le cœur de la story**
>
> **Pour chaque mot de chaque liste du moteur, CHAQUE langue a une phrase. Sinon `npm test` échoue.**
>
> ⚠️ **Et « chaque langue », c'est ce qui change tout** : une langue ajoutée à moitié est pire qu'une langue absente — l'écran montrerait un mélange des deux sans rien dire. Le test lit **la liste des langues** et exige la table complète pour chacune.
>
> C'est exactement ce que `engine-reference.test.ts` fait déjà pour `Docs/moteur/reference.md` : un effet ajouté au moteur **casse le test** jusqu'à ce que quelqu'un ait écrit ce qu'il raconte au joueur. Sans ce test, la quinzième carte qui emploie un effet neuf s'afficherait avec un trou, et personne ne le verrait.

**Et les couleurs ne sont pas une liste fermée.** `white`, `blue`, `black`, `green`, `red` viennent des réglages, et le moteur n'en connaît aucune *(ADR-17)*. Le dictionnaire en porte donc une table **ouverte** : une couleur sans phrase s'affiche sous son nom anglais, et un test le dit au lieu de casser la partie.

## 6. ✅ Le nom affiché — **dans la langue, jamais dans la carte**

*Laissé à mon arbitrage le 2026-10-28 : « à toi de voir par rapport à la problématique de l'internationalisation ».*

**Dans la langue.** Et l'internationalisation ne laisse pas le choix — trois raisons, dont la dernière est décisive :

1. **Un nom est du texte de joueur.** [`language.md`](../../.claude/rules/language.md) le dit depuis le début : *« Le nom affiché ne vit pas dans la carte […] le nom français vit dans un fichier de traduction »*. Le mettre dans la carte mettrait du français dans une donnée qui doit rester en anglais.
2. **Une carte est immuable et versionnée** *(4.1.4)*. Corriger une faute de frappe dans *« Vieille souche »* créerait **une version de carte** — donc un `match.json` différent, pour une virgule. Les noms changent souvent ; les cartes, jamais.
3. ⚠️ **Et le nom porte son genre**, comme tous les noms *(§5)* : *« la Vieille souche »*, *« l'Archer »*. Ce genre est **du français**. Dans la carte, il faudrait une clé par langue — c'est-à-dire le dictionnaire, mais au mauvais endroit.

**Donc** : une table `id → { nom, genre }` par langue, dans le même fichier que le reste, soumise au **même test** — une carte sans nom dans une langue fait échouer la suite.

⚠️ **Les noms français existent déjà** dans [`Docs/cartes-communes.md`](../../Docs/cartes-communes.md) et [`Docs/classes/`](../../Docs/classes/README.md) — *Archer*, *Piquier*, *Vieille souche*… à côté de leur `id`. **Les recopier à la main est l'erreur à ne pas faire** : un test confronte les deux, sinon les documents de conception et le jeu diront deux noms différents.

## 7. Ce qui se lit mal, et qu'il faut regarder en face

Trois formes de cartes résistent, et c'est là que la story déborde si on ne les a pas prévues :

| Ce qui résiste | Pourquoi | Ce qu'on fait |
|---|---|---|
| **un effet désigne un choix par son numéro** — `{ "does": "armor", "to": 0 }` | `0` n'est pas un mot, c'est un renvoi | les choix sont **numérotés à l'écran**, et l'effet dit *« la cible 1 »* |
| **une zone** — `{ "zone": { "what": "unit", "whose": "friend", "shape": "star", "range": 1 } }` | elle porte presque les mêmes clés qu'un choix, mais elle ne se clique pas | une phrase à elle : *« et chaque unité amie à côté »* |
| **une réaction imbriquée** — `cycle` porte un `watch` qui porte un `watch` | deux niveaux, et le second parle d'un événement du premier | **on l'indente**, on ne l'aplatit pas. Une carte à tiroirs se lit comme des tiroirs |

> ⚠️ **`cycle` est le cas limite, et c'est elle qu'il faut écrire en premier.** Si elle se lit, les 37 autres se lisent. Si on la garde pour la fin, on découvrira à la fin que la structure choisie ne la porte pas.

## 8. Qui s'en sert

| L'appelant | Ce qu'il en fait |
|---|---|
| la fenêtre de `/simulation` | les phrases, **et le JSON brut gardé dessous** — ✅ tranché le 2026-10-28 : *« le JSON brut reste-t-il visible sous les phrases ? => dans la simulation oui »* |
| `/cards` *(4.1.5)* | les phrases devant. **Le JSON reste, replié** — ce n'est pas tranché, c'est mon choix : `/cards` est un outil de développement comme la simulation, et la donnée y reste la vérité. Une ligne à contredire si tu veux la page propre |
| `npm run check-cards` | peut imprimer la carte en clair à côté de son problème |
| la main du joueur *(story 4.6)* | c'est **le** lecteur de cartes du jeu. Rien d'autre n'écrira une carte |

---

# Les fichiers

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/card-text/src/index.ts` | ce que le paquet expose |
| `packages/card-text/src/text.ts` · `text.test.ts` | `cardText()` — la composition, et elle seule |
| `packages/card-text/src/languages/en.ts` | **l'anglais, la langue de base** *(2026-11-03)* |
| `packages/card-text/src/languages/fr.ts` | **le français** : un modèle par mot du moteur, un nom et un genre par carte |
| `packages/card-text/src/languages/index.ts` | **la liste des langues** — celle que le test parcourt. Une langue ajoutée ici doit être complète |
| `packages/card-text/src/complete.test.ts` | **le test qui interdit un mot sans phrase** |
| `packages/card-text/src/every-card.test.ts` | les 38 cartes rendues, et leur sortie **écrite dans le dépôt** |
| `packages/card-text/src/dependencies.test.ts` | aucune dépendance npm, ni DOM, ni Node |
| `packages/card-text/cards.en.txt` · `cards.fr.txt` | **les 38 sorties, lisibles d'un coup d'œil** — c'est ce qu'on relit pour juger. **Un fichier par langue** |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `apps/web/components/cards/*` | les phrases devant, le JSON derrière |
| `apps/web/components/simulation/*` | la fenêtre d'une carte : les phrases, **et le JSON dessous** |
| `.claude/rules/language.md` | le fichier de traduction existe enfin : la règle le nomme, et dit que le nom d'une carte y vit |
| `Docs/` | un document du paquet, comme les autres |

---

# Les pièges

1. **Une phrase écrite en dur dans le code, c'est l'échec.** La première ouvre la porte à la centième, et il n'y a plus de seconde langue possible.
1bis. ⚠️ **Et « concaténer » est la même faute, déguisée.** `` `à portée ${n} de ` + cible `` marche en français et casse dans la première langue qui met le complément ailleurs. **Tout passe par un modèle à trous**, sans exception.
2. **Un mot sans phrase ne doit jamais casser la partie.** Le test échoue au build ; à l'exécution, on affiche le mot anglais. Un écran qui plante parce qu'une carte emploie un effet neuf est pire qu'un écran qui dit `armor`.
3. **Ne pas tirer une bibliothèque d'i18n dans ce paquet.** Le sous-ensemble ICU employé ici — trous nommés, `plural`, `select` — s'écrit sans dépendance, et `Intl.PluralRules` est déjà dans la plateforme. Une bibliothèque entrerait dans un paquet qui doit tourner partout, y compris sur le serveur Colyseus.
3bis. **Mais écrire de l'ICU valide, et pas un format voisin.** C'est ce qui permettra à une story d'internationalisation de charger ces fichiers **tels quels** *(§4bis)*. Un format maison qui ressemble à ICU serait le pire des deux.
4. **Les phrases se jugent à la lecture, pas à l'exécution.** D'où `cards.fr.txt` commité : une tournure qui se dégrade se voit dans le diff du commit.
5. **`cycle` d'abord** *(§7)*.
6. **Le compte des mots se mesure, il ne se recompte pas** *(cf. [`doc-du-moteur.md`](../../.claude/rules/doc-du-moteur.md))*.
7. **Ne pas bumper la version** tant que ça ne touche que `/cards` et la simulation. Le jour où la main du joueur l'emploie *(4.6)*, oui.

---

# Comment on vérifie

### Les mesures

```bash
npm test · npm run coverage        # 100 % sur packages/** — ce paquet en fait partie
npm run typecheck · typecheck:engine · typecheck:web · lint · build · check-cards
```

### Les mutations — casser la ligne, compter les rouges **par leur nom**

| La ligne cassée | Ce qui doit rougir |
|---|---|
| un mot est retiré du dictionnaire | `complete.test.ts`, qui le nomme |
| un effet est ajouté au moteur sans phrase | le même, et **c'est tout l'intérêt** |
| un effet désigne le mauvais choix | le test de `bark`, **par la valeur** — pas par la longueur de la sortie |
| une zone est rendue comme un choix | le test de `bark` encore, qui distingue *« la case visée »* de *« chaque unité amie à côté »* |
| la réaction imbriquée de `cycle` est aplatie | le test de `cycle`, sur l'indentation |
| un nom français diffère de celui du document | le test qui confronte les deux |
| une langue perd une clé | `complete.test.ts`, **sur cette langue nommément** — pas sur le total |
| le pluriel est rendu par un `n > 1 ? …` à la main | le test de `bark` à 1 et à 2 jetons, **et un test dans une langue à trois formes** |

### La relecture à la main — **et c'est elle qui tranche**

Ouvrir `packages/card-text/cards.fr.txt` et lire les 38. Le critère est celui de l'utilisateur : *« langage humain compréhensible »*. Une carte qu'on ne comprend pas est un défaut de cette story, pas de la carte.

---

# Ce qui n'est PAS dans cette story

- **Traduire l'application** — les boutons, les écrans, les messages. **Noté comme story à écrire** *(§4bis)* ; ici, seules les cartes.
- **Écrire une seconde langue en entier.** La structure la porte, et le test l'exigera dès qu'on en déclare une — mais en déclarer une est une décision à part.
- **L'illustration d'une carte** — toujours pas, et toujours signalé.
- **Écrire une carte dans l'autre sens** — du français vers le JSON. Jamais : une carte s'écrit à la main et se relit en revue.

---

## Ce qui est tranché — le 2026-10-28

| La question | La réponse |
|---|---|
| une phrase pleine, ou des fragments ? | **une vraie phrase**, accordée — *et « il faudra prévoir plusieurs langues attention ! »* |
| le JSON brut sous les phrases ? | **oui dans la simulation**, dit par l'utilisateur. Replié sur `/cards`, et c'est mon choix |
| le nom de la carte, dans la carte ou dans la langue ? | **dans la langue** — laissé à mon arbitrage, et l'internationalisation ne laisse pas le choix *(§6)* |
| l'internationalisation du reste du jeu ? | **notée, story à part** *(§4bis)* |

**Rien ne reste en suspens.** Ce qui se décidera en écrivant, c'est la tournure des phrases — et elle se juge sur `cards.fr.txt`, pas en discussion.

---

## Ce qui est tranché — le 2026-11-03, en relisant la story avant de coder

*Trois questions posées à l'utilisateur, trois réponses. Elles sont écrites ici parce qu'un relecteur ne voit pas la conversation.*

### 1. La story est livrée en **deux lots**, et le paquet vient seul

| Le lot | Ce qu'il porte | Son fichier |
|---|---|---|
| **celui-ci — 4.1.6** | `packages/card-text/`, les tests, et **`cards.fr.txt`** | cette story |
| **le suivant — [4.1.6.1](./STORY-4.1.6.1-les-phrases-a-l-ecran.md)** | `/cards` et la fenêtre de `/simulation` | une story à part |

**Pourquoi.** Les phrases se jugent **à la lecture d'un fichier**, et c'est le critère de l'utilisateur. Les lire dans `cards.fr.txt` avant qu'une ligne d'écran ne soit écrite permet de reprendre une tournure sans toucher à l'interface. Le §8 de cette story (« Qui s'en sert ») décrit donc le lot suivant, pas celui-ci.

### 2. Le pluriel se prouve sur une **langue d'essai**, jamais sur une vraie

La story se contredisait : son tableau des mutations exigeait *« un test dans une langue à trois formes »*, « Ce qui n'est PAS dans cette story » excluait d'écrire une seconde langue, et le test de complétude exige que **toute langue déclarée soit complète**. Les trois ne peuvent pas être vrais ensemble.

**Donc** : une langue d'essai à trois formes de pluriel, qui vit **dans les tests** et que `languages/index.ts` — la liste des langues du jeu — **ne porte pas**. Le pluriel est éprouvé, et personne ne doit traduire 38 cartes en russe pour ça.

⚠️ **Et le test de complétude parcourt la liste des langues du jeu**, pas les langues qui existent dans le code. Sans ça, la langue d'essai le ferait échouer pour toujours.

### 3. Sur `/cards`, le JSON reste — **replié**

Confirmé : les phrases devant, le fichier à un clic. `/cards` est un outil de développement, et comparer la phrase à la donnée **à l'œil** est précisément ce qu'on y fait. *(Pour la simulation, l'utilisateur avait déjà tranché « oui » le 2026-10-28.)* Cette décision s'applique au **lot suivant**.

---

## Ce qui a été mesuré avant de coder — le 2026-11-03

Trois affirmations de cette story, vérifiées plutôt que crues :

| Ce que la story affirme | Mesuré |
|---|---|
| les comptes des sept listes du moteur — 15 · 7 · 7 · 4 · 6 · 2 · 1 | **exacts**, lus sur `@card/engine` |
| les noms français existent déjà dans `Docs/` | **les 38**, et sous une forme lisible par une machine : `**Onction** `anointing`` |
| `cycle` est le cas limite | **confirmé** — un `watch` dans un `watch`, des choix qui se désignent par leur numéro (`from: 0`), et un `summon` sans carte nommée, qui invoque la créature de la carte elle-même |

---

# ⛔ LA RÈGLE DE COMPRÉHENSION — posée le 2026-11-03, après une première livraison illisible

> *L'utilisateur, en lisant la première sortie :*
>
> > *« rien que l'exemple que tu me présentes est illisible […] "unité et sort???" […] "un corps : il n'atteint aucune case et ne se déplace pas" => heu quoi? ca veut dire quoi? […] "surveille depuis la cible 1" ??? Bon rien ne va rien que dans cet exemple... Prend appui sur les cartes correctement écrites dans hearthstone, duelyst. Fixe toi une règle de compréhension en te mettant à la place d'un joueur humain. »*

**La faute, en une phrase : j'avais traduit la STRUCTURE DE LA DONNÉE au lieu d'écrire une carte.** `unit` + `spell` devenait « unité et sort » ; un effet qui porte `to: 0` devenait « la cible 1 » ; un `watch` devenait « surveille ». Ce sont les mots du code, lus à voix haute.

## Le test, avant d'écrire une ligne de modèle

> **Un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul, sans rien d'autre sous les yeux ?**

S'il faut connaître le JSON pour la lire, elle est fausse — même si elle est exacte.

## Les six règles, et d'où elles viennent

**Hearthstone et Duelyst écrivent leurs cartes de la même façon, et tes propres documents aussi.** *« Tue une unité à portée 4, sans ligne de vue »* — [`Docs/classes/mage.md`](../../Docs/classes/mage.md). *« Donne un jeton d'armure à une de tes unités »* — [`Docs/classes/priest.md`](../../Docs/classes/priest.md). C'est de là qu'on part, pas de la donnée.

| # | La règle | Avant ❌ | Après ✅ |
|---|---|---|---|
| 1 | **Une phrase, un verbe, à l'impératif.** Le verbe en premier | *« la cible 1 gagne un jeton d'armure »* | **« Donne un jeton d'armure à une unité amie à portée 4. »** |
| 2 | **La cible vit DANS la phrase.** On n'annonce jamais un choix pour y renvoyer ensuite | *« 1. Choisis un minion ennemi · → tue la cible 1 »* | **« Tue un minion ennemi à portée 4. »** |
| 3 | **Aucun mot du code.** `watch`, `zone`, `hold`, `does`, « cible 1 » n'existent pas pour le joueur | *« surveille depuis la cible 1 »* | **« Tant que cette unité est en vie, chaque fois qu'une pièce meurt : … »** |
| 4 | **Les caractéristiques sont des étiquettes, pas des phrases** — le « 3/4 » de Hearthstone | *« elle tient les cases en croix à portée 1 »* | **« Croix 1 · Déplacement 1 · Armure 1 »** |
| 5 | **Une carte qui pose une créature EST une créature** *(Hearthstone : un serviteur avec un Cri de guerre reste un serviteur)* | *« unité et sort »* | **« Créature »**, et son texte dessous |
| 6 | **Un mot-clé plutôt qu'une description** quand le jeu en a un | *« un corps : il n'atteint aucune case et ne se déplace pas »* | **« Obstacle »** — et le mot-clé s'explique une fois, pas sur chaque carte |

## ⚠️ Et l'anglais est la langue de base — décidé le 2026-11-03

> *« les cartes doivent toutes être écrites en anglais de base et ensuite avec des traductions proposées en français. Le jeu sera international rappelle toi. Donc il faut un système d'internationalisation en place »*

**`en` est la première langue, `fr` en est une traduction.** Les deux sont complètes, les deux passent le test de complétude, et c'est l'anglais que le paquet rend par défaut.

Ça ne change pas la forme — une langue reste une table de modèles ICU — mais ça change **deux** choses :

- il y a **deux** fichiers de sortie à relire : `cards.en.txt` **et** `cards.fr.txt` ;
- le test qui confronte les noms aux documents de conception ne vaut **que pour le français** : les documents sont en français, et l'anglais n'y est écrit nulle part. Les noms anglais sont posés dans `en.ts`, et c'est leur seule source.

---

## Critère de fin

- `cardText()` rend les **38** cartes sans qu'aucune ne traverse un chemin particulier.
- `complete.test.ts` échoue si un mot du moteur n'a pas sa phrase, **dans une langue nommément** — vérifié en en retirant une.
- **Aucune chaîne n'est concaténée dans le code** : tout passe par un modèle à trous.
- `cards.fr.txt` est commité, et ses 38 entrées se lisent.
- `/cards` et la fenêtre de `/simulation` montrent les phrases, le JSON dessous.
- Les mesures sont vertes, couverture à 100 % comprise.
