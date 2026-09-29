# STORY 3.5 — Le schéma d'une carte, et ce qui refuse une carte mal écrite

*Epic : [EPIC-03 — Les cartes](../planning-artifacts/EPIC-03-cartes.md) — la cinquième.*
*Dépend de : les stories 3.1 à 3.4 *(tout le vocabulaire des cartes)*. Décisions : ADR-02, ADR-04, ADR-05, ADR-17.*
*Écrite le 2026-09-28.*

## Statut : ✅ **DONE** — deux relectures closes, la seconde le 2026-09-29, tous les défauts traités

## Ce qu'elle fait, en une phrase

**Une fonction qui lit une liste de cartes et dit tout ce qui ne va pas**, avant qu'une partie commence — et une commande pour la lancer.

## Un exemple, pour fixer les idées

```bash
npm run check-cards
```

```
check-cards — 3 problems in 19 cards

  archer        range 6 exceeds the 4 the rules allow
  ghost-summon  it summons, and prints no unit
  watchtower    it costs 0: a card costs 1 to 10
```

Trois cartes refusées, **trois phrases**, et la commande sort en code 1. Aujourd'hui, ces trois cartes passeraient l'installation et **casseraient en pleine partie** — ou pire, ne casseraient pas et ne feraient rien.

## Le problème, tel qu'il est aujourd'hui

Le moteur sait déjà refuser une carte mal écrite. **Mais il le fait trop tard, et en cassant la partie** :

| Où | Ce qu'il dit | Quand |
|---|---|---|
| `spell.ts` | *« neither prints a unit nor does anything »* | quand la carte est **jouée** |
| `spell.ts` | *« summons, but prints no unit »* | quand elle est **jouée** |
| `spell.ts` | *« prints a ray, which needs a facing »* | quand elle est **jouée** |
| `spell.ts` | *« holds for 0 hand-overs »* | quand elle est **jouée** |
| `spell.ts` | *« nothing stands on h1 any more »* | quand elle est **jouée** |
| `board.ts` | *« already holds unit orc: two units never share a square »* | quand elle est **jouée** — une invocation, ou une téléportation, sur une case que le choix n'exige pas vide |
| `board.ts` | *« terrain that bars upper cannot be laid over it »* | quand elle est **jouée** — un terrain qui barre, posé sur une case occupée |
| `target.ts` | *« a choice counts from a choice not yet made »* | quand elle est **jouée** |
| `setup.ts` | *« whose range 6 exceeds the 4 the rules allow »* | à l'**installation** |

**Neuf phrases, atteintes de dix façons** — « deux unités ne partagent jamais une case » s'atteint en invoquant **et** en téléportant.

**Une erreur en pleine partie n'est pas un refus** : elle traverse `play()` et casse la partie. C'est exactement le bloquant que la relecture de la 3.3 a trouvé sur l'Escorte. Ces neuf-là sont légitimes — ce sont des cartes **impossibles**, pas des coups refusés — mais **personne ne devrait jamais les voir**, parce qu'une carte mal écrite doit être arrêtée avant.

**Une seule des neuf ne peut pas être devancée**, et elle est déclarée plutôt que cachée : *« nothing stands on h1 any more »*. Une carte parfaitement bien écrite l'atteint en tuant une unité puis en désignant le même choix une seconde fois. Pour la voir venir, il faudrait suivre les effets dans l'ordre en retenant ce que chacun a changé ; le validateur ne le fait pas. **Les huit autres sont attrapées d'avance.**

## Ce qu'on construit

### `problemsWith(cards, rules)` — une liste, pas une exception

```ts
/** What is wrong, as a word — the list is closed, like `Refusal` is. */
export const PROBLEM_KINDS = [ /* … */ ] as const;
export type ProblemKind = (typeof PROBLEM_KINDS)[number];

export type CardProblem = { readonly card: CardId; readonly is: ProblemKind; readonly says: string };

/** Everything wrong with these cards. Empty means they can all be played. */
export function problemsWith(cards: readonly Card[], rules: Rules): readonly CardProblem[];
```

**Un nom ET une phrase**, comme un refus *(`Refusal` porte un nom, `text.ts` porte la phrase)*. Les tests s'accrochent au **nom**, donc reformuler un message ne casse rien. C'est ce que fait Blizzard : `PlayErrors.xml` donne à chacune de ses 46 conditions un numéro stable, un nom symbolique **et** la phrase montrée au joueur *(étude du 2026-09-28)*.

**Une liste et non une exception**, pour une raison : on veut **les trois problèmes d'un coup**, pas le premier. Un auteur de cartes qui en corrige un pour découvrir le suivant y passe la journée.

*(C'est la différence avec `assertRules`, qui lève : les réglages sont **un** objet, et le premier chiffre faux suffit à arrêter. Une liste de cartes en a dix-neuf.)*

### Où ça vit

`packages/engine/src/cards/problems.ts`. **Dans le moteur**, parce que c'est lui qui possède le type `Card` et tout le vocabulaire — et parce que l'écran de l'Epic 4 voudra afficher ces phrases.

**Le moteur ne lit toujours aucun fichier** (ADR-02) : la fonction reçoit la liste, comme `play` reçoit une action.

### Les règles vérifiées

Chacune correspond à une carte qu'on a déjà écrite de travers dans un test, ou à une erreur qui casse la partie aujourd'hui.

**Sur la carte elle-même :**

| Ce qui est refusé | Pourquoi |
|---|---|
| deux cartes du même `id` | `cardCalled` prendrait la première, au hasard de l'ordre |
| un `id` qui n'est pas en anglais minuscule avec des tirets | la règle de langue, et c'est la donnée stable |
| ni `unit` ni `spell` | elle ne fait rien — c'est l'erreur de `spell.ts:166` |
| un coût vide, ou **0**, ou **plus de 10** | une seule échelle de 1 à 10 *(PRD §6.3)* |
| une couleur de coût que les `rules` ne connaissent pas | `generic` comprise : c'est la liste injectée qui décide |

**Sur l'unité qu'elle imprime :**

| Ce qui est refusé | Pourquoi |
|---|---|
| une portée au-dessus de `maxRange`, **quand les réglages en fixent un** | c'est déjà l'erreur de `setup.ts:169`, mais elle arrive trop tard |
| une portée de 0 avec une forme qui atteint quelque chose | il y a un mot pour n'atteindre rien : `nothing` |
| `moves: line` sans vitesse | il n'irait nulle part |

**Ni l'armure ni la vitesse n'ont de plafond** *(tranché le 2026-09-28)*. Le seul plafond du jeu est celui des rayons, il est dans le PRD §4.1 avec sa raison, et **il devient facultatif** : `maxRange` absent des réglages veut dire *aucun plafond*, exactement comme `unitCap`. Un héros qui tire d'un bout à l'autre du plateau est alors une carte comme une autre.

**Sur le sort :**

| Ce qui est refusé | Pourquoi |
|---|---|
| un effet qui nomme un choix qui n'existe pas *(`on: 2` avec deux choix)* | il lirait une case indéfinie |
| `summon` sur une carte sans `unit` | l'erreur de `spell.ts:379` |
| `summon` d'une unité dont la forme demande une orientation | l'erreur de `spell.ts:390` — personne ne peut la lui donner |
| `hold` avec `turns` à 0 ou moins | l'erreur de `spell.ts:339` |
| `hold` d'un `range` sur un choix qui vise une **case** | il n'y a personne à qui donner de la portée |
| `face` sur un choix qui vise une **case** | l'erreur de `spell.ts:366`, vue d'avance |
| `kill` ou `push` sur un choix qui vise une **case** | c'est la carte `kills-a-square` de nos tests |
| `giveActivation` avec un `count` à 0 ou moins | elle ne donnerait rien |
| un sort sans aucun effet | elle ne fait rien |

**Ce qui n'est PAS vérifié, volontairement :** qu'une carte soit *équilibrée*, que son prix corresponde à sa puissance, qu'elle serve à quelque chose. Ça, c'est `Docs/cartes-communes.md` et de vraies parties.

### Une consigne d'écriture : l'aiguillage doit être exhaustif

Le validateur passe en revue les mots de `DOES` *(les neuf effets)* et de `CHANGES` *(les quatre changements)* par un `switch` **sur la liste complète**, sans cas par défaut qui avale le reste — TypeScript refuse alors d'oublier un mot le jour où la story 3.6 en ajoute un.

**C'est le défaut exact de SabberStone**, relevé à l'étude : leur aiguillage sur les 46 conditions de jeu n'a pas de cas par défaut **et n'est pas exhaustif**, donc une condition inconnue est **ignorée en silence**. Un validateur qui ignore en silence est pire que pas de validateur.

### La forme, aussi — parce que c'est du JSON

Un fichier JSON n'a personne pour prévenir celui qui écrit `"portee"` au lieu de `"range"`. Le validateur regarde donc aussi **la forme** :

| Ce qui est refusé | Exemple |
|---|---|
| une clé que le schéma ne connaît pas | `"portee": 4` — une faute de frappe, ou un mot d'un autre projet |
| une clé obligatoire absente | une carte sans `id`, un effet sans `does` |
| un champ du mauvais type | `"range": "4"` au lieu de `4` |
| un mot hors de sa liste | `"shape": "disk"`, `"does": "burn"` |

**C'est la contrepartie du JSON, et elle est assumée** *(voir « Les décisions »)*. Le type `Card` reste la référence : chaque clé refusée ici est une clé qu'il n'a pas.

### La commande

```bash
npm run check-cards
```

Elle lit `packages/cards/` et `packages/rules/default.json`, imprime une ligne par problème, et **sort en code 1 s'il y en a un**. Même découpage que `show-board` : ce qui calcule d'un côté *(testé)*, ce qui parle au terminal de l'autre *(trois lignes)*.

### Les cartes restent du JSON

`packages/cards/*.json`, comme la structure du dépôt et `language.md` le disent depuis le début. **Une carte est de la donnée pure** : un fichier de code finirait par contenir une fonction, et le JSON se lit sans compilation — par un éditeur de cartes, par une base, par un agent.

**Il n'y aura pas de fichier de schéma JSON** pour autant, et c'est une décision :

- **`ajv` est une dépendance**, et `packages/engine` n'en a aucune — un test le vérifie depuis la story 1.1.
- **Le type `Card` est la référence**, et le validateur est écrit dedans : ils ne peuvent pas divorcer. Un troisième document qui décrit une carte serait un troisième endroit à tenir à jour.
- Un fichier JSON **importé dans un test typé** est vérifié par TypeScript sur **deux** des trois fautes de forme : un champ du mauvais type *(`"speed": "two"`)* et une clé obligatoire absente. **Il ne voit pas les clés en trop** — mesuré à l'étude du 2026-09-28 : TypeScript ne refuse une clé inconnue que sur un objet écrit **littéralement** dans le source, jamais sur un fichier importé. Donc `"portee": 4` passe. **C'est pour ça que le validateur regarde la forme, et cette moitié-là de son travail n'est pas redondante.**

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Une liste de problèmes, pas une exception** | On veut les corriger tous d'un coup |
| **Dans le moteur** | Il possède le type et le vocabulaire ; l'écran voudra ces phrases |
| **Pas de fichier de schéma JSON** | Ce serait une dépendance et un troisième endroit à tenir |
| **Les cartes restent du JSON** | De la donnée pure, qui se lit sans compilation. *J'avais proposé du `.ts` pour la complétion de l'éditeur : ce n'est pas une raison de défaire une décision écrite dans trois endroits, et le validateur couvre le risque. Tranché le 2026-09-28* |
| **Le validateur vérifie aussi la forme** | C'est le prix du JSON : personne ne prévient celui qui écrit `"portee"` |
| **Aucun plafond neuf, et `maxRange` devient facultatif** | Ta décision du 2026-09-28 : rien ne devrait être plafonné. Le plafond des rayons reste, avec sa raison du PRD §4.1, mais il s'éteint en retirant le réglage |
| **Les erreurs du moteur restent** | Il reçoit ses cartes de l'extérieur (ADR-02) : il ne peut pas supposer qu'on les a validées. Elles deviennent la dernière ligne, plus la première |
| **Une phrase par problème, en anglais** | C'est du code, et la commande est un outil de développement |
| **Un nom de problème à côté de la phrase** | Les tests tiennent au nom, la phrase reste libre. C'est la forme de `PlayErrors.xml` chez Blizzard, et celle de notre `Refusal` |
| **Pas de JSONC ni de JSON5** | Mesuré à l'étude : un commentaire dans un `.json` **passe `tsc` et fait exploser Node** — `typecheck` vert, `npm test` rouge, la pire combinaison. Et `.jsonc` n'est pas résolu du tout par TypeScript |

## Le piège de cette story

**Un validateur qui laisse passer ce que le moteur refuse.** Si le validateur dit oui et que le moteur casse la partie ensuite, il ne sert à rien. Le test qui compte : **pour chacune des neuf erreurs, une carte qui la déclenche, jouée pour de vrai, et le validateur doit l'attraper d'avance.** C'est la seule façon de prouver que les deux disent la même chose.

Et il faut les deux moitiés, sinon la liste rouille : le premier lot citait deux erreurs **qui n'existaient plus**, devenues des refus, sans que rien ne rougisse. Donc chaque carte de la liste est **jouée**, et la source de `spell.ts` est **lue** pour qu'une erreur neuve ne puisse pas s'ajouter en silence *(ajouté à la seconde relecture)*.

**Un validateur plus sévère que le moteur.** L'inverse est un piège aussi : refuser une carte que le moteur sait jouer, c'est interdire une carte valable. Chaque règle du validateur doit correspondre à un refus **réel**.

**Les cartes de test de la 3.1.** `spell.test.ts` joue exprès des cartes écrites de travers — `ghost-summon`, `kills-a-square`, `shove` — pour montrer ce que le moteur en dit. **Ces cartes doivent rester**, et le validateur doit les refuser : elles deviennent ses meilleurs exemples.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **une liste saine** | les cartes des tests des stories 3.1 à 3.4 qui sont justes : aucun problème |
| **une carte par règle** | chacune des règles ci-dessus, avec sa phrase en clair |
| **les neuf erreurs du moteur** | pour chacune, une carte qui la déclenche — **jouée**, et le moteur doit casser la partie —, **et** que le validateur attrape d'avance. Plus : toute phrase de `spell.ts` absente de la liste fait rougir |
| **plusieurs problèmes d'un coup** | trois cartes fausses → trois lignes, dans l'ordre des cartes |
| **les réglages comptent** | la même carte, refusée avec `maxRange: 4`, acceptée avec `maxRange: 6`, acceptée **sans `maxRange`** |
| **la forme** | une clé inconnue, une clé manquante, un champ du mauvais type, un mot hors liste |
| **les noms retenus** | `PROBLEM_KINDS` en clair, et chacun employé par une carte du test |
| **un mot d'effet ajouté sans sa règle** | le `switch` n'est plus exhaustif, donc `npm run typecheck` échoue — pas un test, une garantie du compilateur |
| **la commande** | le code de sortie, et ce qu'elle imprime |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **`npm run check-cards` sort en 0** sur ce que `packages/cards/` contient.
- **Retirer n'importe quelle règle du validateur fait tomber la suite.**
- **Une carte qui déclenche une erreur du moteur est refusée par le validateur** — huit sur neuf, et la neuvième est déclarée, avec sa raison.
- Le glossaire connaît `problemsWith`, `CardProblem` ; `Docs/commandes.md` documente `check-cards`.
- **`maxRange` retiré des réglages ne casse rien** : plus de plafond, et un test le dit.

## Ce qui n'est pas dedans

- **Les 17 cartes communes** — la story suivante *(3.6)*.
- **Les 12 sorts du Chasseur et du Mage** — la 3.7.
- **Le terrain** — la 3.8.
- **Vérifier qu'une carte est équilibrée.** Aucun programme ne sait faire ça.

## À trancher

**Rien.** **Pas de clé `note` dans les fichiers de cartes** *(tranché le 2026-09-28)* : la description d'une carte vit dans `Docs/cartes-communes.md`, en français, où on la relit à chaque discussion d'équilibrage. Le validateur refuse donc **toute** clé qu'il ne connaît pas, `note` comprise.

Les deux autres questions sont tranchées le 2026-09-28 : **aucun plafond neuf**, et `maxRange` devient facultatif ; **les cartes restent du JSON**, et le validateur en paie le prix en vérifiant aussi la forme.

Une conséquence à noter, sans décision à prendre : **l'armure plafonnée à 3 du PRD §6.2 reste une consigne de conception**, pas une règle du moteur. Le PRD la garde comme garde-fou pour qui écrit des cartes ; rien ne la vérifie, et c'est voulu.
