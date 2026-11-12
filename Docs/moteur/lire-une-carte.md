# Lire une carte, pour un joueur

> Le paquet `packages/card-text`, posé par la [story 4.1.6](../../implementation-artifacts/STORY-4.1.6-une-carte-ecrite-en-francais.md).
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
| *« 1. Choisis un minion ennemi · → tue la cible 1 »* | **« Tue un minion ennemi à portée 4. »** |

**Les six règles**, prises sur Hearthstone, Duelyst, et sur les documents de conception de ce jeu :

1. **Une phrase, un verbe, à l'impératif**, le verbe en premier.
2. **La cible vit DANS la phrase.** On n'annonce jamais un choix pour y renvoyer ensuite. Nommée une fois, elle devient « cette unité ».
3. **Aucun mot du code.** `watch`, `zone`, `hold`, « cible 1 » n'existent pas pour le joueur. *(Un test l'épingle : « never says a word of the code to a player ».)*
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

`cardSheet(card, words)` met tout ça à plat pour un terminal, et `cardsSheet(cartes, words)` en fait un fichier.

---

## Les deux fichiers qu'on relit

**`packages/card-text/cards.en.txt` et `cards.fr.txt`** — les 38 cartes, rendues, commitées. C'est eux qu'on lit pour juger la langue, parce qu'une tournure ne se mesure pas. Un test les refabrique à chaque `npm test` : **une phrase qui se dégrade se voit dans le diff du commit.**

```
Vieille souche (old-stump) — Créature — 4 cristaux noirs
  Obstacle
  Choisis un minion ami à portée 4 de ton héros.
  Tant que ce minion est en vie, chaque fois qu’une pièce meurt :
    Invoque Vieille souche sur une case libre à portée 1 de cette pièce.

Cycle (cycle) — Créature — 3 cristaux blancs
  Portée croix 1 · Déplacement 1
  Jusqu’à la fin du deuxième tour adverse, chaque fois qu’une unité amie meurt :
    Choisis une case où se tient cette unité.
    Sur cette case, jusqu’à la fin de ton deuxième tour, au début de ton tour :
      Invoque Cycle sur cette case libre.
```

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
> « a friendly unit within 4 of your hero » et « une unité amie à portée 4 de ton héros ». **Mêmes trous, deux phrases.** Un code qui concatènerait rendrait l'un des deux faux.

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

Deux preuves, de deux natures : le compilateur refuse, et le test le dit. Un troisième garde attrape ce qu'aucun des deux ne voit — **les 38 cartes sont rendues, et aucune ne laisse un `{` derrière elle**.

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
awaken:        { says: 'Animation',    gender: FEMININE,  instead: { raise: '{where} s’anime.' } },
'force-wall':  { says: 'Mur de force', gender: MASCULINE, instead: { unground: 'perd son mur de force à la fin {endOf}' } },
```

| | Ce que le mot du moteur disait | Ce que la carte dit |
|---|---|---|
| `raise` | « Chaque case … **se lève en Animation**. » | « Chaque case … **s'anime**. » |
| `unground` | « Cette case **perd son terrain** … » | « Cette case **perd son mur de force** … » |

⚠️ **Le second n'était pas seulement mal dit : il était faux.** Le moteur **garde ce que le mur recouvrait** et le **remet** au balayage — `restores`, posé par [`spell.ts`](../../packages/engine/src/match/spell.ts) et relu par [`end-of-turn.ts`](../../packages/engine/src/match/end-of-turn.ts). Or la carte n'exige qu'une case **libre**, et « libre » ne dit rien du terrain : un mur peut donc se poser sur un bois, et à la fin la case **retrouve son bois**. Elle ne perd pas son terrain, elle en change.

**Les deux listes du moteur ne partagent aucun mot**, donc une seule table suffit pour un effet comme pour un changement — et `Does | ChangeType` interdit d'y écrire un mot qui n'existe pas.

⚠️ **Le modèle générique de `unground` reste faux de la même façon**, et **aucune carte ne le lit plus** : le Mur de force est la seule à poser ce changement. Il est gardé tel quel, et la question — *« perd son terrain »* ou *« retrouve son terrain d'origine »* — attend la première carte qui en posera un second.

### Ce qui tient ces deux phrases

`every-card.test.ts`, *« the two cards that write their own sentence »* — les deux phrases **épinglées sur des littéraux**, dans les deux langues. Mesuré le 2026-11-05 en cassant la ligne de [`text.ts`](../../packages/card-text/src/text.ts) :

| La ligne cassée | Rouges |
|---|---|
| l'effet ne lit plus la phrase de la carte | **3**, dont *« makes the Druid's woods awaken »* |
| le changement ne lit plus la phrase de la carte | **3**, dont *« makes the Mage's wall lose the WALL »* |
| le repli générique pointe sur un autre mot | **46** |
| la phrase d'une carte est appliquée à toutes | **1** — *« each read as one imperative sentence »*, dans `text.test.ts` |

