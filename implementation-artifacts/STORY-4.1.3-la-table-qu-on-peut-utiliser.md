# STORY 4.1.3 · La table de jeu qu'on peut utiliser sans la connaître

## Statut : ⏳ **À VALIDER** — écrite le 2026-10-25

*Demandée par l'utilisateur le 2026-10-25, pendant sa recette à la main de la [story 4.1.1](./STORY-4.1.1-la-table-de-jeu-sur-une-page.md), puis précisée en six messages successifs le même soir. Ses mots sont cités tels quels dans tout ce document.*

## En une phrase

**La même page et le même serveur, mais utilisable par quelqu'un qui n'a pas écrit le code** — plus trois verbes qui manquaient aux deux bouts : supprimer une partie, la nommer, et garder sa position comme situation de départ.

---

## Pourquoi cette story existe

La story 4.1.1 a porté `npm run match` et `npm run replay` dans le navigateur. **Les verbes y sont tous**, et le serveur est éprouvé ligne par ligne, à 100 % de couverture.

**L'interface, non.** Recette à la main du 2026-10-25 :

> *« je comprends rien à interface totalement pourrie »*
>
> *« c'est quoi les dates en haut dans chaque card? »*
>
> *« Rien n'indique dans l'interface où on commence un match, c'est absolument pas clair »*
>
> *« l'explication est coupée "a position, written as the engin" ? »*
>
> *« Et pourquoi ce message "the same line as in the terminal, without the match id"????? On y comprend rien de prime abord »*
>
> *« j'ai pas envie de me rappeler exactement ce qu'il faut taper pour replay un match »*
>
> *« Pourquoi différencier checkmate-in-the-corner des autres matchs affichés au-dessus ? On n'en comprend pas »*

Et trois manques qui ne sont pas de la cosmétique :

1. **On ne peut pas supprimer une partie.** Il en a quatre d'essai sur son disque, sans moyen de les enlever.
2. **Rien ne dit qu'une partie est vide.** Il a passé dix minutes à croire que le rejeu était cassé, alors que la partie qu'il rejouait ne portait **aucun coup** — la liste le disait, en gris, tout petit, et elle était la seule à le dire.
3. **On ne peut pas créer de situation de départ.** `packages/simulation/positions/` est en lecture seule : on en lit deux, on n'en écrit aucune.

> ⚠️ **Ce n'est pas l'écran de jeu.** Le vrai plateau arrive en Babylon aux stories 4.2 à 4.4. Celle-ci reste un outil de développement et de rejeu :
>
> *« je ne te demande pas de me faire la plus belle UI du monde, on utilisera cette interface pour du rejeu et du test mais qu'on ait quelque chose de présentable »* — 2026-10-25.

---

## Les huit décisions de l'utilisateur — 2026-10-25

| La question posée | Sa réponse |
|---|---|
| Le nom d'une partie | **un nom qu'on tape**, l'identifiant écrit dessous et toujours maître du dossier |
| Ce qu'on voit d'une situation de départ | **ce qu'on calcule du fichier** — aucun champ `description`, *« justement parce qu'elle ne peut pas mentir »* |
| La couleur | **bleu ardoise** |
| Garder une situation sous un nom déjà pris | **refusé**, jamais écrasé — ces fichiers sont commités dans git |
| Supprimer une situation de départ | **non** — git s'en occupe. `delete` ne vaut que pour une partie |
| La liste des parties | *« on devrait avoir une liste de sélection des matchs plutôt qu'un tableau »* |
| La langue du mémo | **français**, comme `Docs/commandes/` — les exemples restent en anglais |
| Supprimer une partie | **effacer pour de bon**, pas de corbeille |

Et une demande ajoutée en dernier :

> *« rajoute un index de tous les verbes / mots utilisés par le moteur, il doit pas y en avoir des centaines »*

**Mesuré : 178 mots en 17 listes.** Il a raison.

---

## ⚠️ Le défaut qui explique tous les autres — deux choses dans la même boîte

| Ce que c'est | Où ça vit | Ce qu'on en fait |
|---|---|---|
| **une partie** | `packages/simulation/matches/` — **ignorée par git** (`.gitignore:27`) | elle porte des coups, elle change, on peut l'effacer |
| **une situation de départ** | `packages/simulation/positions/` — **commitée dans git** | elle ne se joue jamais : on en **crée** une partie |

Aujourd'hui elles sont collées l'une sous l'autre dans la même carte, et le seul indice est un `+`. D'où sa question.

Désormais **deux cartes distinctes**, chacune titrée et disant en une ligne ce qu'elle est, et **deux formes qui ne se ressemblent pas** : une situation ne porte jamais de compte de coups ni de bouton effacer ; une partie porte les deux.

**C'est aussi ce qui justifie l'asymétrie des verbes** — `delete` efface une partie parce que git ne la tient pas ; une situation commitée se retire au terminal, dans le même geste que le commit. Cette raison s'écrit **deux fois** pour qu'on ne la rediscute pas par accident : au-dessus de `forgetMatch` dans le code, et dans la ligne `delete` de `Docs/commandes/match.md`.

---

# La moitié serveur

## 1. Une seule liste de verbes — `packages/simulation/src/verbs.ts` *(nouveau)*

Des données, et deux fonctions qui les assemblent. **Il n'importe que `@card/engine`** — jamais `home.ts` ni `on-disk.ts`, qui touchent `node:fs`. C'est la même coupe que `apps/web/lib/table-line.ts`.

```ts
export const START = 'start';   export const START_FROM = 'start-from';
export const SHOW = 'show';     export const DECK = 'deck';    export const WHERE = 'where';
export const AT = 'at';         export const DELETE = 'delete';
export const RENAME = 'rename'; export const SAVE_AS = 'save-as';
export const FROM = '--from';   export const NEXT = 'next';    export const BACK = 'back';
export const END = 'end';       export const FULL = 'full';    export const BOARD = 'board';

/** Une forme utilisable d'un verbe : ce qui le suit, et une ligne qui marche vraiment. */
export type Form = {
  readonly words: string;             // 'show board <camp>'
  readonly needs: readonly string[];  // ['<camp>'] — dans l'ordre
  readonly takes: readonly string[];  // ['at <n>'] — les facultatifs
  readonly does: string;              // une phrase, EN FRANÇAIS
  readonly example: string;           // '<match> show board lower' — <match> est substitué
};

export type Verb = {
  readonly words: string;             // ce que le refus qui LISTE les verbes imprime
  readonly needsMatch: boolean;       // la ligne nomme sa partie d'abord (3.8.4)
  readonly after?: string;            // 'deck' · 'where' · 'an action'
  readonly does: string;
  readonly forms: readonly Form[];
};

export const MATCH_VERBS: readonly Verb[];
export const REPLAY_VERBS: readonly Verb[];
export const VERBS: readonly Verb[];
/** Toutes les actions d'un camp : la liste du moteur, jamais une copie. */
export const CAMP_ACTIONS: readonly string[] = ACTIONS;

export const orLast = (names: readonly string[]): string => …;          // 'a, b or c'
export const orLastWithComma = (names: readonly string[]): string => …; // 'a, b, or c'
```

> ⚠️ **Deux fonctions d'assemblage, et non une.** Les phrases du rejeu portent une virgule avant le `or` — `next, back, end, show, or full` —, celles de la partie non — `<camp> where or <camp> <action>`. Les uniformiser changerait quatre lignes épinglées pour rien.

**`saved-match.ts` lit cette liste** au lieu de ses constantes éparses (lignes 613-621, 933-937, et le `WHERE` de la 187), et ne compose **que les trois phrases qui sont des listes de verbes**. `${side} what? a deck, a where, or an action` reste littérale : c'est de la prose avec des articles, pas une liste de verbes, et la dériver serait de l'astuce sans gain.

**L'ordre des tableaux EST l'ordre des phrases** — donc les phrases changent le jour où la liste change. C'est tout l'intérêt : le message d'erreur et le mémo **ne peuvent plus se contredire**.

### Le test qui empêche le mémo de rouiller — `verbs.test.ts` *(nouveau)*

| Test | Ce qu'il tient |
|---|---|
| chaque verbe est nommé par le refus qui liste les verbes | la liste ⊆ la phrase ; l'inverse tient par construction |
| **chaque `example` est joué pour de vrai** | substitution de `<match>`, découpe comme un shell, passage dans `answer`/`replayAnswer` : aucun jet. **C'est le test qui compte** — un exemple qui ment est celui que l'utilisateur recopiera |
| `CAMP_ACTIONS` est `ACTIONS` du moteur, à l'identique | le moteur ne peut pas renommer `consecrate` sans faire rougir le mémo |
| chaque mot exporté apparaît dans une forme | avec son compte épinglé |
| `VERBS` dit sa longueur | la liste ne rétrécit pas en silence |

**Et, en option, la plus belle garantie** : confronter les tables `## Toutes les commandes` de `Docs/commandes/match.md` et `replay.md` aux formes, comme `scripts/engine-reference.test.ts` le fait déjà pour le moteur. C'est le seul morceau à laisser tomber si la story déborde — le document écrit `<partie>` là où la liste écrit `<match>`, et la substitution peut coûter une après-midi.

## 2. `delete` — effacer une partie

**`Answer` gagne deux champs**, et `answer()` **reste pure** : elle ne touche jamais au disque, elle dit ce qu'il faut y faire. Ce sont les deux points d'entrée — `scripts/match.ts` et `apps/web/lib/table.ts` — qui écrivent, exactement comme ils appellent déjà `keepMatch`.

```ts
export type Answer = {
  readonly match?: SavedMatch | undefined;
  /** La partie dont le dossier s'en va — `delete`, et rien d'autre. */
  readonly removed?: string | undefined;
  /** Une situation de départ à écrire — `save-as`, et rien d'autre. */
  readonly wrote?: { readonly name: string; readonly written: SavedPosition } | undefined;
  readonly text: string;
};
```

**Un petit découpage de `logOf`**, qui rapporte quelque chose de réel :

```ts
function textOf(id, read): string      // porte la phrase « there is no match called … »
const logOf = (id, read) => logIn(id, () => textOf(id, read));   // inchangé
```

`delete` se place alors **entre** « est-ce que ça existe » et « est-ce une partie bien formée ». Ce qu'on y gagne : **un `match.json` abîmé devient effaçable depuis la page**. Aujourd'hui le message dit *« is not readable: delete it »* et **aucun verbe ne le peut**.

```
deleted 2026-10-21T15-49-58-118Z — 2 moves, and its whole folder in packages/simulation/matches/
```

| Refus | Pourquoi |
|---|---|
| `there is no match called nowhere: look in …` | **phrase existante, gratuite** |
| `delete takes nothing after it` | nouveau |
| `delete takes no at: a match is deleted whole` | **obligatoire** — sinon `movesKept` avale `at 3` et `sideOf('delete')` répond *« not a side: delete »* |

**Ce qui est effacé : le dossier entier** — `match.json`, `replay.json`, `full-replay.log`, `full-replay.json`. Le nom du dossier *est* la partie ; n'en effacer que la moitié laisserait un dossier que `matchesOnDisk()` cache — il filtre sur `match.json` — et que plus rien ne pourrait jamais atteindre.

**Le rejeu ouvert meurt avec, et c'est juste** : `openCursor()` ne regarde que les curseurs des parties que `matchesOnDisk()` liste, et le commentaire d'`atOf` dit déjà qu'un curseur est un signet dont la perte ne coûte rien à personne. Refuser `delete` pendant un rejeu demanderait un `cursor` dans `Context` et laisserait l'utilisateur **sans issue** : il n'existe aucun verbe pour fermer un rejeu.

### La porte étroite — ce qui protège, côté moteur et non côté interface

```ts
// saved-match.ts — la phrase vit dans un fichier que documented-errors surveille
export function checkedToForget(id: string, listed: readonly string[]): void {
  if (!listed.includes(id)) throw new Error(`there is nothing to delete called ${id}: look in ${matchesNamed()}/`);
}

// on-disk.ts
export function forgetMatch(id: string): void {
  checkedToForget(id, matchesOnDisk());
  rmSync(matchesAt(id), { recursive: true, force: true });
}
```

1. **L'identifiant doit être un nom que `matchesOnDisk()` liste lui-même** — appartenance exacte à une chaîne. `..`, `.`, `a/b`, un chemin absolu : aucun ne peut correspondre, donc **aucune traversée de chemin ne peut effacer quoi que ce soit**, quoi que le navigateur poste. Et ça compte : le corps du POST est fait de mots arbitraires venus d'un client.
2. **Deux portes, et la destructive est l'étroite** : `answer()` prouve que la partie existe par le lecteur injecté ; `forgetMatch` le prouve une seconde fois contre la liste du dossier, juste avant `rmSync`.
3. `rmSync` n'apparaît qu'**une fois** en production hors `keepCursor`, dans une fonction dont c'est le seul métier et dont la première instruction est la vérification.
4. **La ligne doit nommer la partie.** Pas de « supprime la plus récente », pas de « supprime tout », pas de motif. C'est la doctrine de la [story 3.8.4](./STORY-3.8.4-chaque-ligne-nomme-sa-partie.md) — *la commande ne devine jamais de quelle partie on parle* — qui rend un verbe destructif sûr ici.

## 3. L'état du rejeu, lisible par la page

Aujourd'hui le curseur n'existe que dans `replay.json`, et le texte imprimé — `< 3/5 undone: …` — n'est pas exploitable par une interface. **On ne lit pas une interface dans une phrase.**

```ts
// saved-match.ts
export type Standing = { readonly id: string; readonly at: number; readonly played: number };
export const standingIn = (cursor: Cursor, saved: SavedMatch): Standing => ({
  id: cursor.id, at: Math.min(cursor.at, saved.played.length), played: saved.played.length,
});
export function standingOf(context: Replaying): Standing | undefined;
// on-disk.ts
export const standingOnDisk = (): Standing | undefined => standingOf(replayingOnDisk());
```

`replayAnswer` remplace son propre `Math.min(cursor.at, saved.played.length)` par `standingIn(…).at` : **un seul serrage, deux lecteurs**, donc la page et la commande ne peuvent plus être en désaccord sur *« coup 3 sur 5 »*.

`standingOf` rend `undefined` quand il n'y a pas de curseur **et** quand le journal ne se lit pas : un curseur qui pointe sur une partie disparue n'est pas un rejeu en cours.

Trois choses en découlent gratuitement : un seul rejeu à la fois — `keepCursor` efface les autres —, `play()` relit après `keepCursor` donc un `next` renvoie le nouvel état **dans la même réponse**, et supprimer la partie rejouée fait **disparaître** l'état au lieu de le laisser périmé.

## 4. `rename` — un nom libre sur une partie

**Rangé dans `match.json`, en clé facultative `SavedMatch.name?`.** Un fichier est toute la vérité d'une partie — c'est la doctrine fondatrice du fichier. Un `name.txt` à côté serait un second endroit à tenir à jour, invisible de `fullReplay`, perdu à la copie d'un dossier, et une troisième chose dont `delete` devrait se souvenir.

> ### ✅ Vérifié avant d'écrire cette story — aucune migration n'est nécessaire
>
> `checkedLog()` (`saved-match.ts:874`) ne fait que des vérifications **positives** et **ne rejette aucune clé inconnue** — contrairement à `positionIn()`, qui a sa liste fermée `POSITION_KEYS`. Les quatre parties déjà sur le disque de l'utilisateur restent lisibles, et `name` absent veut simplement dire « sans nom ».
>
> C'est aussi l'une des raisons pour lesquelles les **situations**, elles, ne peuvent pas recevoir de champ nouveau sans élargir leur liste.

Une ligne quand même, pour un fichier édité à la main qui porterait `"name": 3` :

```ts
if (log.name !== undefined && typeof log.name !== 'string') no('its name is not a line of text');
```

Elle réutilise le `no()` local, donc **elle n'ajoute aucun `new Error`** — mais la prose de `Docs/commandes/match.md` qui dit *« six cas »* devient **sept**, et **aucun test ne le dira**.

```
npm run match -- <match> rename "le mat du PRD"
→ renamed 2026-10-21T15-49-58-118Z — le mat du PRD
```

**Aucune fonction nouvelle sur le disque** : `keepMatch(done.match)` l'écrit déjà, dans les deux points d'entrée, pour zéro ligne de code.

⚠️ **Les guillemets, vérifiés des deux côtés.** Au terminal, le shell donne un seul argument ; dans la page, `wordsOf()` reconnaît `"[^"]*"` puis `unquoted()` retire la paire — **depuis la recette du 2026-10-25 seulement**. Le verbe prend `parts.join(' ').trim()`, ce qui rattrape en plus celui qui tape sans guillemets. Un test le tient **des deux côtés**.

Le nom est **hérité par une dérivation** (`at <n>` + une action) : le spread le fait déjà, et la page montre l'identifiant dessous, ce qui suffit à distinguer les deux. Un test l'épingle.

**Et il sort le lecteur tolérant de la couche application** :

```ts
// saved-match.ts
export type MatchListed = { readonly id: string; readonly played: number; readonly name?: string };
export function listedMatch(id: string, text: string | undefined): MatchListed;
// on-disk.ts
export const matchesListedOnDisk = (): readonly MatchListed[] => …;
```

`apps/web/lib/table.ts` perd `playedIn()` et `readLog()` **entièrement**. Un lecteur tolérant, trois appelants : la liste, le compte de `delete`, et le mémo.

## 5. Ce qu'on sait d'une situation de départ — calculé, jamais écrit

```ts
export type PositionFacts = {
  readonly position: string;
  readonly opening: Side;                           // OPENING_SIDE quand le fichier n'en dit rien
  readonly pieces: Readonly<Record<Side, number>>;  // comptées SUR LE PLATEAU, pas dans la chaîne
  readonly terrain: number;
  readonly items: number;
  readonly decks: Readonly<Record<Side, number>>;
  readonly seed?: number;
};

/** Une situation telle que la page la montre — **et elle ne casse jamais**. */
export type PositionSeen = {
  readonly name: string;
  readonly facts?: PositionFacts;
  /** La phrase que `start-from` imprimerait, quand le fichier ne se lit pas. */
  readonly wrong?: string;
};
export function seenPosition(name: string, text: string): PositionSeen;
```

Les comptes viennent **du moteur** — `board.units()` groupé par camp, `board.terrain().length`, `board.items().length` —, jamais d'un découpage de chaîne. Un fichier illisible rend `wrong` avec **la phrase exacte que la commande imprimerait**, et la page le montre grisé au lieu de tomber.

⚠️ **`Table.positions` change de type** : de `readonly string[]` à `readonly PositionSeen[]`. **C'est le seul changement cassant de cette story.** Il touche le composant et deux assertions de `apps/web/lib/__tests__/table.test.ts`.

## 6. `save-as <nom>` — écrire une situation de départ

**Le mot.** Il n'entre en collision avec rien : ni `ACTIONS` — où `keep` est déjà pris, c'est le Chambellan —, ni les verbes de partie, ni ceux du rejeu. Et c'est **l'inverse exact de `start-from <nom>`** : l'un lit `positions/<nom>.json`, l'autre l'écrit. La paire se lit comme une paire dans le mémo. Le mot de la maison pour « poser sur le disque » reste dans le **code** (`keepPosition`, à côté de `keepMatch`), pas dans la ligne tapée.

**Ce qu'il écrit** — trois clés sur quatre, prises de la partie telle qu'elle est :

| Clé | D'où elle vient |
|---|---|
| `position` | `renderPosition(matchOf(saved, rules, upTo).board)` — **la ligne même** imprimée sous *« to start again from here: »*, réutilisée et non réécrite |
| `opening` | `match.toPlay` — le camp au trait, pour que la situation continue |
| `decks` | `[...main, ...pioche]` par camp, dans l'ordre — parce que `start-from` redistribue les `handSize` premières cartes en main. Omis si les deux sont vides |
| `seed` | celle de la partie, pour que la situation se rejoue pareil |

```
saved packages/simulation/positions/poison-trial.json — 7 pieces, upper opens, decks 3 and 0, seed 2149610151
start again with: npm run match -- start-from poison-trial
crystals and the turn are not kept: a situation is a start
```

**La troisième ligne compte** : une situation ne porte ni cristaux, ni numéro de tour, ni phase. Mieux vaut le dire que le laisser découvrir.

**`at <n>` est accepté**, et c'est gratuit : `movesKept` le lit déjà pour tous les verbes de lecture, et `matchOf(saved, rules, upTo)` reconstruit le plateau à ce coup — c'est exactement ce que `at 3 show board` imprime. Le refuser serait un trou arbitraire dans un verbe qui est une **lecture**. Et c'est sûr là où `at` ne l'est pas pour une action : rien n'est écrit dans `matches/`, donc ni dérivation ni déchet.

**Le nom** devient un nom de fichier **et** un argument de `start-from` : `/^[a-z0-9][a-z0-9-]*$/`, ce à quoi les deux fichiers commités ressemblent déjà. Une ligne qui règle `..`, `/`, les espaces, les guillemets et les majuscules.

**Déjà pris : refusé.** `Context` gagne un champ `positions: readonly string[]`, rempli par `contextOnDisk` avec `positionsOnDisk()` — donc le refus est **pur**, et sa phrase vit dans un fichier surveillé :

```
there is already a position called sample-game: pick another name, or move packages/simulation/positions/sample-game.json away
```

Trois détails qui la font tenir dans les habitudes du fichier :

- **« move … away », pas « delete it ».** Le paquet ne dit « delete it » que d'un `match.json`, qui n'est dans aucun dépôt. Un fichier commité se déplace, ou se retire dans le même geste que le commit — la phrase ne doit pas inviter à un `rm` sur du travail versionné.
- **Elle nomme le fichier par `positionsNamed()`**, donc elle lit pareil depuis la commande et depuis la page.
- **Pas de numérotation automatique.** `freeName` transforme un identifiant de partie déjà pris en `<id>-2`, parce que c'est l'horloge qui l'a choisi. Un nom de position est **tapé** : rendre `poison-trial-2` en silence donnerait un nom que personne n'a demandé et **cacherait la collision**. Ça vaut un commentaire au refus, puisque le précédent voisin fait l'inverse.

### ⚠️ Le piège : on n'écrit pas par le chemin qui sert à lire

```ts
// home.ts
// ⚠️ **Écrire ne peut PAS passer par dataAt()** : un fichier qui n'existe pas
// encore retombe sur le PAQUET, donc un test ou un agent écrirait dans le dépôt.
export const positionToWriteAt = (name: string): string => join(simulationHome(), POSITIONS, `${name}.json`);
```

`keepPosition` écrit avec `{ flag: 'wx' }` — une ceinture qu'aucun appelant ne peut contourner, même en sautant `answer`. Injoignable en pratique, et c'est le but.

## 7. L'index des mots du moteur — **178 mots en 17 listes, mesurés**

| La liste | Combien | | La liste | Combien |
|---|---|---|---|---|
| camps | 2 | | moments d'un tour | 3 |
| directions | 8 | | raisons d'une fin | 5 |
| formes de portée | 6 | | effets d'une carte | 15 |
| façons de se déplacer | 2 | | changements qui durent | 7 |
| classes de héros | 6 | | moments où une carte réagit | 4 |
| sortes de coup | 4 | | conditions d'une case | 7 |
| objets de case | 1 | | problèmes d'une carte | 20 |
| actions | 10 | | **refus** | **30** |
| | | | **événements** | **48** |

**Et il n'y a rien à écrire.** Les dix-sept listes sont **déjà exportées** par `@card/engine` — `SIDES`, `DIRECTIONS`, `SHAPES`, `MOVE_KINDS`, `HERO_CLASSES`, `POWER_KINDS`, `ITEM_KINDS`, `ACTIONS`, `REFUSALS`, `EVENTS`, `PHASES`, `REASONS`, `DOES`, `CHANGES`, `WHENS`, `MUSTS`, `PROBLEM_KINDS` — et **déjà rassemblées en un seul tableau**, avec leurs titres français, par `scripts/engine-reference.test.ts`.

**Ce tableau déménage dans `verbs.ts`**, et le test de référence le lit au lieu de le redéclarer :

```ts
/** Les mots du moteur, par liste — la donnée que lisent le document, son test, et le mémo. */
export const ENGINE_WORDS: readonly { readonly says: string; readonly words: readonly string[] }[];
```

Une table, **trois** lecteurs : `Docs/moteur/reference.md`, le test qui le tient, et la page. **Donc cet index ne peut pas rouiller du tout** — il n'y a aucune copie à mettre à jour, et un mot ajouté au moteur fait déjà échouer `npm test` jusqu'à ce que le document soit corrigé *(règle [`doc-du-moteur.md`](../.claude/rules/doc-du-moteur.md))*.

L'index ne **glose pas** les 178 mots — ce serait un second `Docs/moteur/reference.md`, et **celui-là rouillerait**. Il les **liste**, par liste nommée, et renvoie au document pour le détail. C'est ce qu'un mémo doit faire.

---

# La moitié écran

## La disposition

Deux colonnes au-dessus de `lg`, empilées en dessous. Le mémo tient la colonne de droite et **reste visible pendant qu'on tape** (`sticky top-6`).

```
the table                               packages/simulation/matches      ☾

┌─ Commencer une partie ───────────────┐   ┌─ Les commandes ────────────┐
│ depuis une situation gardée dans le  │   │ ▸ start                    │
│ dépôt                                │   │ ▸ start-from               │
│                                      │   │ ▾ replay --from <match>    │
│   [ sample-game ]  [ checkmate-… ]   │   │     <match>  l'identifiant │
│         ↑ survol : ce qu'il contient │   │       d'une partie, celui  │
│                                      │   │       écrit sous son nom   │
│ ou depuis un plateau que vous écrivez│   │                            │
│ ┌──────────────────────────────────┐ │   │   ouvre une partie déjà    │
│ │ a1:thief@lower/hero:thief e8:…   │ │   │   jouée et se place avant  │
│ └──────────────────────────────────┘ │   │   son premier coup         │
│ huit rangées, écrites sur une ligne  │   │   ┌──────────────────────┐ │
│                      [ commencer ]   │   │   │ replay --from 2026-… │ │
└──────────────────────────────────────┘   │   └──────────────────────┘ │
                                           │      ↑ clic : remplit la   │
┌─ Vos parties ────────────────────────┐   │        ligne du bas        │
│ jouées sur cette machine             │   │ ▸ next · back · end        │
│ ┌──────────────────────────────────┐ │   │ ▸ show board               │
│ │ le mat du PRD · 5 coups        ▾ │ │   │ ▸ full <match>             │
│ └──────────────────────────────────┘ │   │ ▸ rename · save-as · delete│
│ 2026-10-25T21-57-31-739Z             │   │ ▸ les actions d'un camp    │
│                                      │   ├─ Les mots du moteur ───────┤
│ [ rejouer ] [ renommer ] [ supprimer]│   │ ▸ les camps            2   │
└──────────────────────────────────────┘   │ ▸ les actions         10   │
                                           │ ▸ les refus           30   │
┌─ Le plateau ─────────────────────────┐   │ ▸ les événements      48   │
│      a  b  c  d  e  f  g  h          │   │ … 17 listes, 178 mots      │
│  8   .  .  .  .  m  .  .  .          │   └────────────────────────────┘
└──────────────────────────────────────┘

┌─ Rejeu · coup 3 sur 5 ──────────────────────────────────────────────────┐
│  [ ← back ]  [ next → ]  [ ⇥ end ]  [ show board ]  [ full ]       [ ✗ ] │
└─────────────────────────────────────────────────────────────────────────┘

┌─ Le journal ────────────────────────────────────────────────────────────┐
└─────────────────────────────────────────────────────────────────────────┘

  le mat du PRD  >  ▌                                             [ jouer ]
  tapez une commande — la liste est à droite
```

## Les neuf corrections, une par une

| Ce qu'il a reproché | Ce qui le corrige |
|---|---|
| *« rien n'indique où on commence un match »* | une carte **titrée**, **en haut**, avant la liste des parties |
| *« on ne comprend pas pourquoi checkmate-in-the-corner est différent »* | deux cartes séparées, chacune avec sa phrase : *« gardée dans le dépôt »* contre *« jouée sur cette machine »* |
| *« l'explication est coupée »* | le champ prend toute la largeur (`w-full` au lieu de `w-72`), et **l'explication passe sous le champ** — un texte d'aide ne se tronque pas |
| *« pourquoi ce message … on y comprend rien »* | l'invite porte le **nom de la partie ouverte**, et l'aide dit où regarder |
| *« c'est quoi les dates ? »* | le **nom** en gras, l'identifiant en petit dessous, et la date en clair tant que la partie n'a pas de nom |
| *« une liste de sélection plutôt qu'un tableau »* | une **liste déroulante** ; ce qui concerne la partie choisie s'affiche dessous |
| *« pas de bouton replay »* | un bouton par partie, **et** une barre dédiée : `← back`, `next →`, `⇥ end`, `show board`, `full`. Flèches au clavier **hors des champs** |
| *« indiquer le nombre de coups … griser quand il n'y a rien »* | `5 coups` dans la liste, `coup 3 sur 5` dans la barre, et le bouton **désactivé** à 0 coup, avec la raison au survol |
| *« supprimer la partie oui »* | un bouton, et une confirmation qui **nomme la partie et son nombre de coups** |

## Le mémo — *« un dépliant pour chaque commande »*

> *« je ne veux pas une copie exhaustive du doc qui a été fait dans `Docs/commandes/` mais quelque chose qui soit pratique comme mémo, où on aurait un dépliant pour chaque commande qui expliciterait chacun des paramètres »*

Replié par défaut. Ouvert, il montre **les paramètres un par un**, une phrase, un exemple. **Cliquer l'exemple remplit la ligne de saisie** — c'est ce qui répond à *« j'ai pas envie de me rappeler exactement ce qu'il faut taper »*.

**Les explications sont en français, les exemples en anglais.** C'est une **exception à [`language.md`](../.claude/rules/language.md)**, qui dit que ce qu'un outil de développement affiche est en anglais. Elle s'écrit dans la règle, avec sa date et sa raison : *le mémo est de la documentation, et la documentation de ce dépôt est en français ; ce qu'on tape reste de l'anglais, parce que ce sont les mots du moteur.*

Les exemples sont écrits **dans la syntaxe de la page** — `replay --from <id>` —, pas celle du terminal — `npm run replay -- --from <id>` : c'est ce qu'on recopie d'un clic.

## La couleur — bleu ardoise

Un seul fichier : `apps/web/app/globals.css`. La palette est aujourd'hui **grise à 0 % de saturation partout**, `--accent` compris — donc tous les `hover:bg-accent` de l'application ne produisent rien de visible.

| Variable | Aujourd'hui | Clair | Sombre |
|---|---|---|---|
| `--primary` | `0 0% 9%` | `215 28% 27%` | `213 27% 84%` |
| `--accent` | `0 0% 96.1%` | `214 32% 91%` | `215 28% 27%` |
| `--accent-foreground` | `0 0% 9%` | `215 28% 27%` | `213 27% 84%` |
| `--ring` | `0 0% 3.9%` | `215 20% 45%` | `215 20% 65%` |
| `--muted` · `--secondary` | `0 0% 96.1%` | `210 20% 96%` | `215 25% 17%` |
| `--border` · `--input` | `0 0% 89.8%` | `214 20% 88%` | `215 20% 25%` |

**`--destructive` ne bouge pas** : le rouge des refus doit rester le seul rouge de l'écran.

## Les composants shadcn

Déjà là : `button`, `card`, `input`, `badge`, `label`, `checkbox`, `dropdown-menu`.

| À installer | Pour quoi | Ce qu'il tire |
|---|---|---|
| `accordion` | les dépliants du mémo **et** de l'index des mots | `@radix-ui/react-accordion` |
| `alert-dialog` | la confirmation de suppression | `@radix-ui/react-alert-dialog` |
| `hover-card` | ce que contient une situation de départ | `@radix-ui/react-hover-card` |

**La liste déroulante : à mesurer avant de choisir.** Radix `Select` s'appuie sur des évènements de pointeur que happy-dom ne fournit pas toujours (`hasPointerCapture`), et les tests de composants sont le **seul** garde-fou de cette page. Donc : on écrit d'abord le test qui ouvre la liste et choisit une partie, on l'essaie avec Radix, et **on relève ce que ça donne**. Si ça passe, on garde ; sinon, un `<select>` natif habillé, qui se teste avec `user-event.selectOptions`. On écrit **la commande essayée et sa sortie** dans le compte rendu — jamais *« Radix est intestable »* *(cf. [`story-workflow.md`](../.claude/rules/story-workflow.md), « la raison d'écarter un défaut se vérifie »)*.

> ⚠️ **Après chaque ajout** : les sept composants de `components/ui/` sont de l'**ancienne génération** shadcn (`forwardRef` + `displayName`). Un `npx shadcn@latest add` récent écrit la génération `data-slot` et **peut réécrire `button.tsx` et `card.tsx` au passage**. Donc `git status apps/web/components/ui/`, et rendre tout fichier qu'on n'a pas demandé.

---

# Les fichiers

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/simulation/src/verbs.ts` · `verbs.test.ts` | la liste des verbes **et `ENGINE_WORDS`**, et ce qui les empêche de rouiller |
| `apps/web/components/table/{begin,matches,replay-bar,memo,words}.tsx` | les cinq morceaux de la page |
| `apps/web/components/ui/{accordion,alert-dialog,hover-card}.tsx` | posés par shadcn |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/saved-match.ts` | les 3 verbes · `Answer` · `SavedMatch.name?` · `Standing` · `MatchListed` · `PositionSeen` · `checkedToForget` · `Context.positions` · les phrases composées |
| `packages/simulation/src/on-disk.ts` | `forgetMatch` · `keepPosition` · `standingOnDisk` · `matchesListedOnDisk` · `positionsSeenOnDisk` |
| `packages/simulation/src/home.ts` | `positionToWriteAt` — **et son commentaire d'avertissement** |
| `packages/simulation/src/index.ts` | les nouveaux exports |
| `scripts/match.ts` | câble `removed` et `wrote`, comme il câble déjà `match` |
| `scripts/engine-reference.test.ts` | lit `ENGINE_WORDS` au lieu de redéclarer son tableau de dix-sept listes |
| `scripts/documented-errors.test.ts` | les comptes, **mesurés** |
| `apps/web/lib/table.ts` | `Table` grandit · perd `playedIn` et `readLog` |
| `apps/web/components/table-of-play.tsx` | réécrit : il assemble, il ne dessine plus tout |
| `apps/web/app/table/page.tsx` | passe le mémo et l'index en props |
| `apps/web/app/globals.css` · `apps/web/package.json` | la palette · les trois dépendances |
| `Docs/commandes/{table,match,replay,README}.md` | les 3 verbes, les tables de messages, *« six cas »* → *« sept cas »* |
| `.claude/rules/language.md` | les 3 verbes au glossaire · **l'exception du mémo en français** |

> ⚠️ **Le mémo ne peut pas être importé depuis le navigateur par `@card/simulation`** : l'index du paquet réexporte `on-disk.ts`, qui importe `node:fs`. C'est donc **`app/table/page.tsx`**, composant serveur, qui lit `VERBS` et `ENGINE_WORDS` et les passe en props. Pas de ruse de bundler, et ils ne repartent pas à chaque requête. Et comme le composant client ne fait qu'afficher des données, **il ne nomme toujours aucun mot du jeu**.

---

# Les pièges

1. **`new Error(uneFonction(x))` casse `scripts/documented-errors.test.ts`.** Son expression régulière retire les `${…}` et garde **le plus long morceau littéral** ; un jet sans morceau littéral donne `uneFonction(x)`, qu'aucun document ne contient. **Tout jet composé garde un préfixe littéral** : `` `a verb is needed: ${…}` ``.
2. **Composer raccourcit les morceaux surveillés.** Aujourd'hui le plus long morceau du « a verb is needed » est `, or a match followed by` ; après composition c'est `a verb is needed:`. La ligne mot-pour-mot joue toujours le vrai code, donc le document reste l'autorité — **mais l'écrire en commentaire**, sinon quelqu'un croira que la couverture s'est améliorée.
3. **`positionAt()` ne sert pas à écrire.** `dataAt` retombe sur le paquet quand le fichier n'existe pas encore : un `save-as` dans un test écrirait dans `packages/simulation/positions/`, un dossier **commité**. D'où `positionToWriteAt`.
4. **Un dossier `positions/` détourné cache celui du paquet.** `dataAt` est tout-ou-rien par dossier : après le premier `save-as` dans un bac à sable, `positionsOnDisk()` ne liste plus que celui-ci. Comportement existant et documenté — mais un test qui attendrait les deux échouerait.
5. **`at` doit être refusé explicitement** pour `delete` et `rename`, sinon `movesKept` l'avale et `sideOf()` répond *« not a side: delete »*.
6. **`exactOptionalPropertyTypes: true`** (`tsconfig.base.json:16`) : chaque champ facultatif neuf prend l'idiome `...(x === undefined ? {} : { x })`, jamais `{ x: undefined }`.
7. **Les comptes épinglés se mesurent, ils ne se devinent pas.** L'estimation est `SENTENCES_WATCHED` 60 → ~69 et `ROWS_WRITTEN_DOWN` 84 → ~92 : **on lance le test et on lit le nombre qu'il imprime** *(cf. [`doc-du-moteur.md`](../.claude/rules/doc-du-moteur.md), « les comptes se mesurent, ils ne se recomptent pas »)*.
8. **`answer()` doit rester pure.** `removed` et `wrote` sont des *consignes* aux deux points d'entrée. Le jour où `answer` appelle `rmSync` elle-même, **chaque test d'un refus devient un test qui peut effacer un dossier**.
9. **Le test qui lit la source du composant** interdit dix mots du jeu et exige **exactement deux** `placeholder=`. La page étant découpée en **six** `.tsx`, **le test doit les lire tous les six**, sinon la garantie s'évapore au premier découpage ; et le compte de `placeholder=` devient le nombre réel, mesuré. ⚠️ Le mémo et l'index sont justement ceux qui **affichent** ces dix mots — c'est pour ça qu'ils les reçoivent en **données** et n'en écrivent aucun dans leur source.
10. **La couverture ne couvre pas les `.tsx`.** `vitest.config.ts` ne mesure `apps/web` que sur `lib/**/*.ts`. Donc tout ce qui **décide** — quelle ligne envoyer, quel bouton griser, comment écrire une date — vit dans `lib/` ou dans le paquet, et le `.tsx` ne fait qu'afficher.
11. **Le faux serveur des tests est minimal** : son objet de réponse n'a que `json()`, ni `ok`, ni `status`. Lire `response.ok` casserait les 26 cas existants sans que ce soit un vrai défaut.
12. **`↑` et `↓` sont déjà pris** par le rappel des lignes dans le champ du bas. `←` et `→` ne pilotent le rejeu **que hors des champs**, et un test le tient.

---

# Comment on sait que c'est fini

### Les mesures

```bash
npm test · npm run coverage        # 100 % sur packages/**, scripts/**, apps/web/lib/**
npm run typecheck · typecheck:engine · typecheck:web · lint · build · check-cards
```

### Les mutations — casser la ligne, compter les rouges **par leur nom**

| La ligne cassée | Ce qui doit rougir |
|---|---|
| `forgetMatch` n'efface rien | le test qui relit `matchesOnDisk()` après un `delete` |
| `checkedToForget` laisse passer `..` | le test de la traversée, par la valeur |
| `keepPosition` perd son `flag: 'wx'` | le test du refus d'écrasement |
| `save-as` accepte un nom déjà pris | le test du refus, nommément |
| `standingIn` ne serre plus le curseur | le test du curseur au-delà de la fin |
| `rename` recoupe son nom sur les blancs | le test du nom à trois mots, **des deux côtés** |
| le bouton de rejeu n'est plus grisé à 0 coup | le test de la partie vide |
| un exemple du mémo est faussé | le test qui **joue** les exemples |
| une liste disparaît de `ENGINE_WORDS` | `scripts/engine-reference.test.ts`, qui tient déjà le §8 du document |

### La recette à la main — **dans un dossier détourné, jamais dans `matches/`**

```bash
W=$(mktemp -d); CARD_SIMULATION=$W npm run dev
```

1. Commencer depuis `sample-game` ; survoler les deux situations et lire leur résumé.
2. Jouer trois lignes ; le plateau ne défile pas.
3. Renommer « le mat du PRD » ; recharger, le nom tient.
4. Rejouer avec les **boutons** : `← → ⇥`, et lire *« coup 3 sur 5 »*.
5. Choisir une partie à 0 coup : le bouton rejeu est **grisé**, et dit pourquoi.
6. `save-as mon-essai`, puis commencer une partie depuis lui **sans recharger**.
7. `save-as mon-essai` une seconde fois : **refusé**, avec le message.
8. Supprimer une partie ; la confirmation la nomme ; elle part de la liste **et du disque**.
9. Ouvrir trois dépliants du mémo, cliquer trois exemples : ils remplissent la ligne **et ils marchent**.
10. Ouvrir l'index des mots du moteur : dix-sept listes, et les comptes sont ceux du §8 de `Docs/moteur/reference.md`.
11. **Les mêmes verbes au terminal, sur le même dossier** — `CARD_SIMULATION=$W npm run match -- <id> rename …` —, pour prouver qu'il n'y a qu'une source.
12. Ranger `$W`, et vérifier que `packages/simulation/matches/` n'a rien gagné.

### La version — deux commits

[`version-bump.md`](../.claude/rules/version-bump.md) : `apps/web/app/table/`, `apps/web/app/api/table/` et `packages/simulation/` sont **l'outil de développement**, pas le jeu.

| Commit | Bump |
|---|---|
| les verbes, la page `/table`, le mémo, l'index, les docs | **aucun** |
| `feat(web): a slate blue palette` — `globals.css` seul, **visible sur `/`** | **MINOR** |

---

# Ce qui reste à trancher pendant l'écriture

Ces points ne bloquent pas, mais ils se décident avec l'utilisateur quand on y arrive :

- **Le texte exact des trois phrases imprimées** — `deleted …`, `renamed …`, `saved …`. Une fois choisi, il est épinglé par les documents.
- **Une limite de longueur sur un nom de partie** — aucune prévue ; en mettre une veut dire un refus de plus et une ligne de document de plus.
- **Refuser de supprimer une partie dont une autre dérive.** `derivedFrom` n'est qu'une étiquette — rien ne rejoue à travers —, donc supprimer le parent ne coûte qu'un nom orphelin dans un en-tête. Une barrière coûterait la lecture de tous les journaux avant chaque suppression.
- **Confronter les tables `## Toutes les commandes` des documents à la liste de verbes.** Tout à fait dans l'esprit du dépôt, et le morceau le plus susceptible de coûter une après-midi sur un `<partie>` contre `<match>`.

# Ce qui n'est pas dans cette story

- **Le vrai plateau** — stories 4.2 à 4.4, en Babylon. Cette page garde le texte pour toujours : *« quand une partie tournera mal en 3D, on voudra la relire ici »*.
- **Supprimer une situation de départ**, et **un champ `description`** dessus — tranchés, tous les deux non.
- **Une corbeille** — tranché : on efface pour de bon.
- **Les comptes et le réseau** — Epic 5. La page reste locale et sans utilisateur.
