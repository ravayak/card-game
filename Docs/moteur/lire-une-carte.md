# Lire une carte, pour un joueur

> Le paquet `packages/card-text`, posé par la [story 4.1.6](../../artifacts/stories/STORY-4.1.6-une-carte-ecrite-en-francais.md).
>
> Il prend **une carte** et **une langue**, et rend des **phrases**. Il ne sait pas d'où la carte vient — un fichier, une base, ou une carte inventée à l'exécution.

---

## ⛔ La règle de compréhension

> **Un joueur qui n'a jamais vu ce jeu comprend-il cette phrase, seul, sans rien d'autre sous les yeux ?**

Une première version a été **refusée le 2026-11-03** parce qu'elle traduisait la **structure de la donnée** au lieu d'écrire une carte :

| Ce qu'elle disait ❌ | Ce qu'il fallait écrire ✅ |
|---|---|
| *« unité et sort »* | **« Créature »** |
| *« un corps : il n'atteint aucune case et ne se déplace pas »* | **« Obstacle »** |
| *« surveille depuis la cible 1 »* | **« Tant que ce minion est en vie, chaque fois qu'une pièce meurt : »** |
| *« 1. Choisis un minion ennemi · → tue la cible 1 »* | **« Tuez un minion ennemi, à 4 cases ou moins de votre héros. »** |

**Les six règles**, prises sur Hearthstone, Duelyst, et sur les documents de conception de ce jeu :

1. **Une phrase, un verbe, à l'impératif**, le verbe en premier.
2. **La cible vit DANS la phrase.** On n'annonce jamais un choix pour y renvoyer ensuite. Nommée une fois, elle devient « cette unité ».
3. **Aucun mot du code.** `watch`, `hold`, « cible 1 » n'existent pas pour le joueur. *(Un test l'épingle : « never says a word of the code to a player ».)* ⚠️ **« zone » était de cette liste, et il en est sorti le 2026-12-08** : l'utilisateur l'emploie lui-même comme mot du joueur — *« c'est un sort de zone !!! »*, *« la zone représentée »* — et toute carte à zone doit dire sa zone *([STORY-4.5](../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md), décision D8)*. Le test ne le cherche plus ; il cherche toujours les six autres.
4. **Les caractéristiques sont des étiquettes** — le « 3/4 » de Hearthstone : `Portée croix 1 · Déplacement 1 · Armure 1`.
5. **Une carte qui pose une créature EST une créature**, et son texte vient dessous.
6. **Un mot-clé** quand le jeu en a un — « Obstacle » —, expliqué une fois et pas sur chaque carte.

---

## En deux lignes

```ts
import { cardText, ENGLISH, FRENCH } from '@card/card-text';

const said = cardText(card, FRENCH);
```

`card` est la valeur que `CardStore` a rendue *(voir [ADR-20](../architecture.md))*. Une langue est **une donnée**, pas du code.

> ### ⚠️ L'anglais est la langue de base — tranché le 2026-11-03
>
> > *« les cartes doivent toutes être écrites en anglais de base et ensuite avec des traductions proposées en français. Le jeu sera international »*
>
> `en` d'abord, `fr` ensuite. Les deux sont complètes, et le test de complétude les exige toutes les deux.

---

## Ce qu'on reçoit

```ts
type CardText = {
  id: string;
  name: string;        // « Vieille souche » — traduit, jamais écrit dans la carte
  cost: Price[];       // « 4 cristaux noirs » · « 4 black crystals »
  type: string;        // « Créature » ou « Sort », jamais les deux
  stats: string[];     // « Portée croix 1 » · « Déplacement 1 » · « Armure 1 »
  keywords: string[];  // « Obstacle »
  text: Line[];        // les phrases
};

type Line = { says: string; depth: number };
```

**`depth` est une donnée**, pas une marge inventée par un composant : une carte à tiroirs se lit comme des tiroirs.

`cardSheet(card, words, brought)` met tout ça à plat pour un terminal, et `cardsSheet(cartes, words)` en fait un fichier.

⚠️ **`brought`, le troisième paramètre, est la liste des cartes à lire** *(4.6)* — vide par défaut. Une carte qui **nomme** la créature qu'elle pose, comme l'Animation qui nomme l'Arbre, a besoin de cette carte-là pour en dire les dégâts et l'armure. Le paquet ne sait pas où les cartes vivent : **on les lui donne**, comme on lui donne la langue. Un appelant qui n'en donne aucune obtient la carte **sans cette ligne**, jamais une carte cassée.

---

## Les deux fichiers qu'on relit

**`packages/card-text/cards.en.txt` et `cards.fr.txt`** — les 39 cartes, rendues, commitées. C'est eux qu'on lit pour juger la langue, parce qu'une tournure ne se mesure pas. Un test les refabrique à chaque `npm test` : **une phrase qui se dégrade se voit dans le diff du commit.**

```
Vieille souche (old-stump) — Créature — 4 cristaux noirs
  Dégâts 1 · Armure 0 · Obstacle
  Choisissez un minion ami, à 4 cases ou moins de votre héros.
  Tant que ce minion est en vie, et chaque fois qu’une pièce meurt :
    Une souche pousse sur une case libre, à 1 case ou moins de cette pièce : elle bloque le passage et ne bougera jamais.
  Chaque souche a 1 dégât et aucune armure.

Cycle (cycle) — Sort — 4 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.
```

### Les dégâts et l'armure s'écrivent toujours

*Story 4.7, demandé par l'utilisateur le 2026-12-09 : « il y a plein de cartes qui n'affichent pas encore leurs degats … il faut toute les faire », puis « ni leur armure d'ailleurs ».*

**Les deux étiquettes sont écrites pour toute créature**, et quand la carte se tait elles disent **ce que le moteur applique** : *« Dégâts 1 · Armure 0 »*. Les deux défauts du jeu sont **aucune armure** et **un dégât** — ses mots : *« Par défaut non 0 point d'armure mais forcément 1 poitn de dégat »*.

**Aucune carte n'a été touchée pour ça**, et c'est le point : l'étiquette lit le défaut du moteur au lieu d'être recopiée dans dix-huit fichiers, donc elle suit le jour où le défaut change. **Dix-huit** créatures ont gagné leurs deux étiquettes sans qu'un fichier de données bouge — et **c'est un test qui tient ce compte**, jamais cette phrase.

⚠️ **Ça renverse une décision de la story 4.6** : l'étiquette des dégâts ne s'écrivait que si la carte portait le chiffre, au motif qu'une étiquette *« Dégâts 1 »* répèterait la règle. **Elle ne la répète pas, elle l'apprend** à un joueur qui n'a aucun autre moyen de la connaître — et *« Armure 0 »* lui dit que la créature meurt du premier coup.

---

### La dernière ligne : la créature que la carte pose

*Story 4.6, décisions G et H — tranchées par l'utilisateur les 2026-12-08 et 2026-12-09.*

**Une carte qui pose une créature dit ses dégâts et son armure**, en une phrase, après tout le reste :

```
Animation (awaken) — Sort — 6 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Animez vos bois sur cette case et ses voisines.
  Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.
  Chaque Arbre a 3 dégâts et 3 jetons d’armure.
```

Trois choses à en retenir :

- **Elle est engendrée, jamais écrite à la main.** Les chiffres sont lus sur la créature à chaque lecture, donc la ligne **ne peut pas mentir** le jour où ils changent. Les trois phrases écrites à la main, elles, le peuvent — c'est leur prix, et il se paie par les garde-fous ci-dessous.
- **Un seul chemin pour les deux sortes de cartes.** Que la carte **nomme** une autre carte (l'Animation nomme l'Arbre) ou qu'elle **imprime** sa propre unité (la Nécrose, la Vieille souche), la phrase est la même, écrite par la même fonction. Deux codes qui écrivent la même phrase se contrediraient un jour.
- **Les défauts du jeu se disent en clair** — *« 1 dégât et aucune armure »*. Les cartes qui impriment leur unité n'écrivent ni `damage` ni `armor`, et leurs étiquettes ne montrent donc rien : sans cette ligne, un joueur ne pouvait pas savoir ce que la créature retire ni ce qu'elle encaisse.

Le nom de la créature est celui de la carte nommée — « Arbre » —, ou, pour une carte qui pose sa propre unité, le mot que la langue lui donne : `CardName.creature`, *« un spore »* pour la Nécrose, *« une souche »* pour la Vieille souche. Absent, c'est le **nom de la carte** qui sert, jamais son identifiant.

⚠️ **Une exception, une seule : une carte qui pose une COPIE n'écrit aucun chiffre** *(tranché par l'utilisateur le 2026-12-09)*. Les chiffres sont alors ceux de la créature copiée, et ils sont **inconnus au moment où la carte s'écrit** : *« on n'a pas besoin d'afficher sur cette carte les points de dégâts et d'armure puisque ce sont ceux de la créature ciblée »*. C'est le cas du **Cycle**, et de lui seul.

✅ **Et c'est lu sur la donnée depuis la story 4.7.** La 4.6 l'avait tenu par une **liste d'un seul nom** dans le lecteur, parce que la donnée du Cycle mentait : son `summon` ne nommait personne, donc elle disait *« pose le corps que j'imprime »*, exactement comme la Nécrose. Le `like` de la 4.7 dit enfin *« une copie de la pièce que ce choix désigne »* — et **la liste est supprimée**, comme sa condition de sortie l'annonçait.

**Mesuré, et tenu par un test** *(« counts the cards that pose a creature… »)* : quatre cartes posent une créature — une la **nomme**, deux **impriment** le corps qu'elles posent, une pose une **copie**.

---

⚠️ **Le Cycle écrit ses deux lignes à la main**, et la raison a changé à la story 4.7. Jusque là il était la **seule carte du dépôt dont une réaction posait une réaction**, et les modèles du moteur empilés donnaient trois conditions emboîtées. La carte refaite ne les emboîte plus — **aucune carte ne le fait** —, mais **aucun mot du moteur ne dit « une copie »** : `like` est un numéro de choix, pas une phrase. Voir `CardName.spellSays`, plus bas, et
[STORY-4.7](../../artifacts/stories/STORY-4.7-le-cycle-recycle-les-creatures-a-mana-vert.md).

---

## Une langue

Une table de **modèles à trous**, en **ICU MessageFormat** — la syntaxe que l'internationalisation du reste du jeu *(story 4.9)* chargera telle quelle.

| La forme | Ce qu'elle fait |
|---|---|
| `{n}` | un trou nommé |
| `{count, plural, one {…} other {# …}}` | le pluriel de **cette** langue — le russe en a trois formes, et `Intl.PluralRules` le sait |
| `{gender, select, f {…} other {…}}` | l'accord |

> ### ⚠️ Une durée n'est jamais imprimée telle quelle
>
> `turns` compte des **prises de main** : `2` couvre ton tour **et** celui d'en face, `4` en couvre quatre. Les imprimer tels quels annonçait des durées **deux fois trop longues** — `Docs/classes/mage.md` l'avait acté le 2026-09-26. Une table `endOf` les dit dans les mots d'un joueur : *« jusqu'à la fin de ton tour »*, *« du tour d'en face »*, *« de ton deuxième tour »*, *« du deuxième tour d'en face »*.
>
> Et un changement qui n'arrive **qu'au bout** porte une **date**, pas une durée : *« Cette case perd son terrain **à la fin** du tour d'en face »*, sans quoi le Mur de force se lisait à l'envers.

> ### ⚠️ C'est le modèle qui décide de l'ordre des mots
>
> ```ts
> // en : l'adjectif avant le nom, et l'article qui s'y accorde
> target: '{whose, select, friend {a friendly} enemy {an enemy} other {a}} {noun}{where}…'
> // fr : l'adjectif après, accordé en genre
> target: '{noun}{whose, select, friend {{gender, select, f { amie} other { ami}}} …}{must}{where}…'
> ```
>
> « a friendly unit, within 4 squares of your hero » et « une unité amie, à 4 cases ou moins de votre héros ». **Mêmes trous, deux phrases.** Un code qui concatènerait rendrait l'un des deux faux.

**Deux choses que le code ne décide pas non plus** :

- **l'élision** — le code dit seulement si le mot qu'il vient d'écrire commence par une **voyelle de cette langue** (`Dictionary.vowels`), et le modèle en tire `de` ou `d'`. D'où « détruit le terrain **d'**une case » et « détruit le terrain **de** chaque case voisine ».
- **la majuscule** d'un début de phrase (`Dictionary.capitalizes`) : c'est de la typographie, et une écriture sans casse dirait non.

**Aucune bibliothèque.** `Intl.PluralRules` et `Intl.ListFormat` sont dans la plateforme : le paquet garde ses zéro dépendances et tourne au terminal, dans le navigateur, et demain sur le serveur.

---

## Le test qui empêche le dictionnaire de pourrir

**Pour chaque mot de chaque liste du moteur, chaque langue a une phrase.** Sinon `npm test` échoue, **en nommant la langue**.

⚠️ **Et ce n'est pas le seul garde.** Un mot ajouté au moteur casse d'abord **la compilation** — les tables sont des `Record<Does, string>` fermés :

```
packages/card-text/src/languages/fr.ts(20,3): error TS2741: Property 'kill' is missing
```

Deux preuves, de deux natures : le compilateur refuse, et le test le dit. Un troisième garde attrape ce qu'aucun des deux ne voit — **les 39 cartes sont rendues, et aucune ne laisse un `{` derrière elle**.

---

## Ce qui retombe sur l'anglais plutôt que de casser

Trois tables sont **ouvertes**, parce que le moteur les laisse ouvertes :

| Ce qui manque | Ce qui s'affiche |
|---|---|
| une couleur sans phrase | son nom anglais — « 2 cristaux purple » |
| un nom de terrain sans phrase | le mot de la carte — « qui porte swamp » |
| une carte sans nom | son `id` — « wolf » |

**Un écran qui plante parce qu'une carte emploie un mot neuf est pire qu'un écran qui dit `armor`.**

---

## Où le nom d'une carte vit

**Dans la langue, jamais dans la carte.** Trois raisons, et la dernière est décisive :

1. Un nom est **du texte de joueur** — [`language.md`](../../.claude/rules/language.md) le dit depuis le début.
2. Une carte est **immuable et versionnée** *(4.1.4)* : corriger une faute de frappe dans « Vieille souche » créerait une version de carte, donc un `match.json` différent, pour une virgule.
3. Un nom **porte son genre**, et un genre est du français.

⚠️ **Les noms français ne se recopient pas à la main** : un test confronte chacun à celui que [`Docs/cartes-communes.md`](../cartes-communes.md) et [`Docs/classes/`](../classes/README.md) écrivent à côté de son `id`. **Ce test ne vaut que pour le français** — les documents sont en français, et `en.ts` est la seule source des noms anglais.

## Quand un mot du moteur ne suffit pas — la phrase que la carte écrit elle-même

> Posé le 2026-11-05, à la recette de l'utilisateur. Ses mots, sur l'Animation : *« S'animer et pas se lever en animation, on ne traduit pas littéralement »*. Et sur le Mur de force : *« cette case perd son mur de force »*.

**Un mot du moteur est générique, une langue ne l'est pas.** `raise` vaut pour toute carte qui lève un terrain en créature, donc son modèle ne sait dire que *« se lève en X »*. Le français, lui, a un verbe pour l'Animation.

D'où **`CardName.instead`** : une phrase propre à une carte, rangée **sous le mot du moteur qu'elle remplace**.

```ts
'force-wall':  { says: 'Mur de force', gender: MASCULINE, instead: { unground: 'perd son mur de force à la fin {endOf}' } },
```

| | Ce que le mot du moteur disait | Ce que la carte dit |
|---|---|---|
| `unground` | « Cette case **perd son terrain** … » | « Cette case **perd son mur de force** … » |
| `summon` | « **Invoque Nécrose** sur … » | « **Un spore pousse** sur … : il bloque le passage et ne bougera jamais. » |

⚠️ **`unground` n'était pas seulement mal dit : il était faux.** Le moteur **garde ce que le mur recouvrait** et le **remet** au balayage — `restores`, posé par [`spell.ts`](../../packages/engine/src/match/spell.ts) et relu par [`end-of-turn.ts`](../../packages/engine/src/match/end-of-turn.ts). Or la carte n'exige qu'une case **libre**, et « libre » ne dit rien du terrain : un mur peut donc se poser sur un bois, et à la fin la case **retrouve son bois**. Elle ne perd pas son terrain, elle en change.

⚠️ **Et `summon` a reçu la même phrase en anglais le 2026-12-07** : *« Summon Necrosis on … »* donnait un verbe du code et un nom de carte comme instruction, là où le français disait ce qui pousse. L'anglais est la **première** langue, il ne peut pas être plus pauvre que sa traduction.

**Les deux listes du moteur ne partagent aucun mot**, donc une seule table suffit pour un effet comme pour un changement — et `Does | ChangeType` interdit d'y écrire un mot qui n'existe pas.

⚠️ **Trois cartes s'en servent**, et ce compte était **faux** jusqu'au
2026-12-08 : cette ligne annonçait *« une seule »*.

| La carte | Le mot qu'elle remplace |
|---|---|
| **Mur de force** *(`force-wall`)* | `unground` |
| **Nécrose** *(`necrosis`)* | `summon` |
| **Vieille souche** *(`old-stump`)* | `summon` |

L'**Animation** en portait un sur `raise` et n'en porte plus : elle écrit
**tout son sort** à la main, parce que remplacer un mot ne suffisait pas — la
phrase entière était refusée *(2026-12-07,
[STORY-4.5](../../artifacts/stories/STORY-4.5-le-texte-des-cartes.md))*.

⚠️ **Et ce compte ne se recopie plus à la main : un test le tient.**
`every-card.test.ts`, *« names every card that writes its own sentence, and every
card that replaces one word »*, épingle les **deux** listes, dans les **deux**
langues. Il a été écrit le 2026-12-08 et a trouvé la faute dans la minute : trois
documents recopiaient *« une seule carte »* à la main, et aucun ne pouvait
rougir.

## Et une carte peut écrire son sort en entier — `CardName.spellSays`

**Quand l'empilement des modèles ne donne rien de lisible, la langue écrit la
phrase entière.** Une liste de lignes, toutes au même niveau, qui remplace
**tout** `Card.spell` :

```ts
cycle: { says: 'Cycle', gender: MASCULINE, spellSays: ['Choisissez une case, …', 'Jusqu’au début de votre tour suivant, …'] },
```

| | |
|---|---|
| **qui en a besoin** | **trois cartes** : le **Cycle** *(**aucun mot du moteur ne dit « une copie »** — `like` est un numéro de choix, pas une phrase. ⚠️ **La raison a changé à la story 4.7** : jusque là il était la seule carte dont une réaction posait une réaction, et la carte refaite ne les emboîte plus — **aucune carte du dépôt ne le fait**, et un test le dit)*, l'**Animation** *(une phrase de vingt mots avant son verbe)* et l'**Incendie** *(2026-12-08 — l'utilisateur a dicté **deux** phrases, et son verbe propre : « Brûlez ce bois ». Un `instead` ne pouvait pas les rendre : il remplace le modèle de `raze`, qui porte le choix à l'intérieur de sa phrase, donc la carte perdait sa ligne du choix — mesuré)*. Une carte à un seul niveau — la Nécrose, la Vieille souche — se lit très bien et remplace **un seul mot**, par `instead` |
| **ce que ça ne couvre pas** | le **pouvoir** d'une pièce posée : aucun n'emboîte de réaction |
| **son prix** | elle **peut mentir** : la phrase ne se recalcule pas quand la carte change |
| **ce qui paie ce prix** | voir la table juste en dessous — **c'est le seul endroit du dépôt où ce nombre est écrit**, parce qu'il a été faux **cinq fois** dans la story 4.5 à force d'être retapé |

#### Les garde-fous qui paient ce prix

**sept** garde-fous de `every-card.test.ts` — et ce sept n'est **pas le nombre de tests du fichier** : c'est une **sélection par sujet**, et voici le critère exact.

> **Est dans la table tout test qui LIT une phrase écrite à la main** — qui en confronte le texte, un chiffre qu'elle annonce, ou un mot qu'elle affirme du plateau. **N'y est pas** un test qui ne fait que **compter** ces cartes sans lire une seule de leurs phrases.

⚠️ **Le critère disait « tout test qui nomme l'une des trois cartes, ou la clé `spellSays` », et il était faux** *(relecture du 2026-12-10)* : **deux** tests du fichier le satisfont sans lire aucune phrase — celui qui tient les nombres de ce document, et celui qui compte les cartes qui posent une créature. Le critère rendait **neuf** lignes pour une table de sept. **Resserré sur ce qui compte** : ce qui paie le prix d'une phrase qui peut mentir, c'est ce qui la **lit**.

⚠️ **Le fichier en porte davantage, et ce nombre n'est plus écrit ici** *(2026-12-10)*. Il l'a été, et il a été **faux deux fois dans la seule story 4.7** — 26, puis 27, pour 28 : chaque test ajouté au fichier le périme, et c'est le seul des trois nombres hors table que rien ne peut rattraper. **Il se prend quand on en a besoin** :

```bash
npx vitest run packages/card-text/src/every-card.test.ts --reporter=json --outputFile=/tmp/v.json
# puis la longueur de `assertionResults`
```

**Jamais avec `grep` ni `awk`** : ils en rendent moins, parce que plusieurs de ces tests sont engendrés dans une boucle, et c'est l'erreur que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) interdit nommément. *(Cette ligne a annoncé un nombre « mesuré par `awk` » : la liste des sept était juste, la phrase sur la méthode était fausse — majeur 59 de la passe 6.)*

Chacun des sept lit une chose différente :

| Le garde-fou | Ce qu'il lit |
|---|---|
| *« says the Cycle in two sentences, because its shape has two levels »* | la feuille du Cycle, **au caractère près** |
| *« makes the Druid’s woods awaken, in both languages »* | les trois lignes de l'Animation, **sur des littéraux**, dans les deux langues |
| *« is the only card whose reaction puts down a COPY… »* | la **forme** qui rend la phrase du Cycle nécessaire — et elle dit aussi qu'**aucune** carte n'emboîte plus deux réactions |
| *« names every card that writes its own sentence, and every card that replaces one word »* | **la liste des cartes**, dans les deux langues — celle que trois documents recopiaient à la main |
| *« … in step with the numbers on their card »* | **chaque chiffre** des phrases, confronté à `card.spell` |
| *« … in step with the CREATURE their card prints »* | `card.unit` — portée, vitesse, armure |
| *« … in step with the SHAPE and the words on their card »* | la zone, son nom de terrain, ses conditions, le moment de la réaction |

⚠️ **Et la forme de la zone de l'Animation a changé trois fois le 2026-12-08** —
`star`, `cross`, `star` : l'utilisateur a essayé de rétrécir la zone pour tenir
le prix, puis est revenu à la zone complète *(STORY-4.5, D7 puis D11)*. La
valeur juste est **`star`**, et la brisure `star → cross` donne **trois rouges
nommés** : *« … in step with the SHAPE and the words on their card »*, *« is the
one file the repository ships, and matches it line for line »* et *« writes the
seed, under the one name, and exactly what the repository ships »*.

### ⛔ Les chiffres de ce document sont tenus par un test

> **Posé le 2026-12-10, après que ce document a été pris en défaut huit fois en trois stories** — quatre passes à la 4.5, deux à la 4.6, deux à la 4.7. Chaque fois la même mécanique : un nombre juste le jour où on le tape, faux à la story suivante, et rien pour le vérifier.
>
> **Corriger la ligne ne corrigeait rien.** Ce qui le fait rouiller est qu'il **retape à la main des nombres qui se lisent dans la donnée** — combien de cartes, combien de créatures, combien de cartes écrivent leur phrase — et que **rien ne les vérifie**. Chacun est juste le jour où on le tape, et faux une story plus tard. Donc ils vivent maintenant dans la table ci-dessous, et **un test les recompte et échoue si le document dit un autre nombre** : `every-card.test.ts`, *« keeps the counts of lire-une-carte.md in step with the data »*.
>
> C'est exactement ce que `scripts/engine-reference.test.ts` fait du §8 de [`reference.md`](./reference.md), et pour la même raison.

| Ce qui est compté | Combien |
|---|---|
| les cartes du dépôt | 39 |
| celles qui posent une créature | 18 |
| celles qui écrivent **tout leur sort** à la main — `spellSays` | 3 |
| celles qui remplacent **un seul mot** — `instead` | 3 |
| celles qui nomment la créature qu'elles font pousser — `creature` | 2 |

⚠️ **Trois nombres de ce document restent hors de portée d'un test**, et il faut les dire :

| Le nombre | Pourquoi aucun test ne le tient | Comment on le reprend |
|---|---|---|
| les **rouges d'une brisure**, plus bas | il faut casser une ligne exprès pour l'obtenir, et une suite verte ne le sait pas | on casse, on compte, on écrit la date |
| le **nombre de tests** de `every-card.test.ts` | un test ne peut pas se compter lui-même, et `grep` rate ceux qu'une boucle engendre. ⚠️ **Il n'est donc plus écrit nulle part dans ce document** : il a été faux **deux fois** dans la seule story 4.7, et chaque test ajouté au fichier le périmait | `npx vitest run … --reporter=json`, et la longueur de `assertionResults` — **quand on en a besoin** |
| les **sept garde-fous** d'à côté | ce n'est pas une mesure, c'est une **sélection par sujet** : le critère est écrit juste au-dessus d'eux, et il se vérifie en lisant le fichier. ⚠️ **Mais une moitié est tenue depuis le 2026-12-10** — *« names seven guard-rails of lire-une-carte.md that really are tests of this file »* exige que **chacun des sept titres cités soit le titre d'un test du fichier**, et qu'il n'en désigne qu'un. Renommer un de ces tests rougit maintenant ; **c'était la moitié qui rouillait le plus vite**, et j'en ai renommé deux dans la seule story 4.7 | on relit le fichier contre le critère — le test tient les titres, pas le nombre |

⚠️ **Le troisième reste le plus fragile des trois**, et c'est dit franchement : un critère qu'on relit à la main est plus faible qu'un test, et celui-ci était **faux** jusqu'au 2026-12-10 — il rendait neuf lignes pour une table de sept. Ce qui est tenu maintenant, c'est que les titres cités existent ; ce qui ne l'est pas, c'est qu'**aucun test qui lit une phrase ne manque** à la table.

### Ce qui tient ces phrases

`every-card.test.ts` les épingle **sur des littéraux**, dans les deux langues. **Mesuré le 2026-12-07**, en cassant une ligne de [`text.ts`](../../packages/card-text/src/text.ts) à la fois.

⚠️ **Les rouges ci-dessous sont comptés sur la SUITE ENTIÈRE** — `npx vitest run`, tous les fichiers — et non sur `packages/card-text` seul. ⚠️ **Et la taille de la suite n'est plus écrite ici** : elle change à chaque story, donc elle rouillait à chaque story — elle disait 2782 là où la suite en portait 2862 *(relecture du 2026-12-10)*. Ce qui compte est la **portée** de la mesure, pas le total. C'est ce qui manquait aux deux tables précédentes : elles prenaient leurs chiffres sur ce paquet-là, les écrivaient sans dire leur portée, et un lecteur qui refaisait la brisure ne retrouvait pas le compte.

| La ligne cassée | Rouges, suite entière |
|---|---|
| un **effet** ne lit plus la phrase de sa carte *(`pen.card.instead?.[effect.does]`, dans `effectLines`)* | **4** — `text.test.ts` *« reads Nécrose in English without piling two relatives »*, `card-text.test.tsx` *« rents each line in by its OWN depth »*, et les **deux** feuilles commitées *(`« is what the reader produces today, card for card »`, une fois par langue)* |
| un **changement** ne lit plus la phrase de sa carte *(`pen.card.instead?.[change.does]`, dans `changeSays`)* | **3** — `every-card.test.ts` *« makes the Mage's wall lose the WALL, not “its terrain” »*, et les deux feuilles |
| une carte n'écrit plus **tout son sort** *(`pen.card.spellSays`, dans `cardText`)* | **8** — *« says the Cycle in two sentences, because its shape has two levels »*, *« … in step with the numbers on their card »*, *« … in step with the **CREATURE** their card prints »*, *« … in step with the **SHAPE** and the words on their card »*, *« makes the Druid's woods awaken, in both languages »*, `card-text.test.tsx` *« writes the very same sentences, with the very same indents »*, et les **deux** feuilles. ⚠️ **Cette ligne a annoncé 6 jusqu'au 2026-12-08** : les deux garde-fous de la créature et de la forme sont arrivés **après** la mesure du 12-07, aux passes 4 et 5, et personne n'avait repris le compte. **Remesuré le 2026-12-08** sur la suite entière, puis **le 2026-12-10** après la story 4.7 : toujours **8** |

⚠️ **Et les trois brisures sont désignées par le NOM de ce qu'elles cassent, plus par un numéro de ligne** *(2026-12-09)*. Elles portaient `text.ts:271`, `:449` et `:160`, justes le jour où ils ont été écrits ; la story 4.6 a fait passer ce fichier de **722 à 876** lignes, et les trois pointaient ailleurs — relecture du 2026-12-09, constat 33. Un nom ne rouille pas, un numéro de ligne rouille au premier ajout.

*(Deux tables ont précédé celle-ci, et les deux étaient fausses. La première annonçait « makes the Druid's woods awaken » sur la **première** ligne, alors que ce test est resté vert dès que l'Animation a perdu son `instead` — bloquant 20 de la relecture. La seconde a corrigé les noms mais gardé **3** et **5** là où la suite entière donne **4** et **6** — majeur 31. Les trois lignes ci-dessus ont été rejouées une par une, le 2026-12-07, et chaque rouge est nommé.)*

