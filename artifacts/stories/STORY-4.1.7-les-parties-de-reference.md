# STORY 4.1.7 · Les parties de référence, commitées

## Statut : ✅ **DONE** — 2026-10-30, review close

*Écrite le 2026-10-28, pendant la recette à la main de la [story 4.1.3](./STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md). **Validée par l'utilisateur le 2026-10-28** — ses mots, une fois la [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md) close : *« allez prochaine story go »*.*

---

## Contexte — pourquoi cette story existe

L'utilisateur a voulu rejouer une partie pour essayer `replay`, et il n'en avait aucune : `packages/simulation/matches/` est **ignoré par git** *(`.gitignore:27`)*, donc le dépôt ne livre **aucune partie**. Ses deux phrases, le 2026-10-28 :

> *« "sample-game" n'est pas un vrai match, ce n'est qu'une position avec des cartes de pioche donc c'est mal nommé. Pourrais tu concevoir un vrai match à rejouer que je puisse tester les commandes replay ? »*

puis, sur la façon de le garder :

> *« il faut conserver tout ça donc on va l'exclure du gitignore »* · *« un dossier commité à côté — packages/simulation/replays/ — que la simulation lit en plus de matches/ : ok go »*

Et la contrainte d'interface, dans ses mots :

> *« attention la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*

**Ce qu'on livre** : un dossier commité de parties de référence, lu en plus du bac à sable ; l'interface qui sépare les deux ; un verbe pour en fabriquer une ; et **une vraie partie dedans**, celle du §11 du PRD, qui se termine par un mat.

⚠️ **`replays/` n'est pas ajouté au `.gitignore`**, et c'est tout l'intérêt : un dossier qui n'y est pas est commité tout seul, et `matches/` reste ignoré. L'alternative que l'utilisateur proposait d'abord, sortir `matches/` du `.gitignore`, aurait commité aussi chacune de ses parties d'essai.

> ⚠️ **Mais le `.gitignore` EST touché, et cette phrase disait d'abord le contraire** *(corrigé le 2026-10-30, constat 1 de la relecture)*. Le §2 déplace le curseur de rejeu à la racine du paquet, **qui n'est pas ignorée** : sans une ligne `packages/simulation/replay.json`, cette story **dégradait** le code d'avant, dont le curseur vivait dans `matches/`. Les deux phrases se contredisaient, l'une écrite avant l'autre. La ligne est posée, et **un test demande à git** si ce chemin est ignoré — avec son cas témoin, qui exige que la partie de référence commitée, elle, ne le soit pas.

---

## Les trois arbitrages de l'utilisateur — 2026-10-28

| Question | Sa réponse |
|---|---|
| avant ou après la [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md) ? | **après** — la partie de référence est écrite une seule fois, au format final |
| un verbe pour fabriquer une partie de référence ? | **oui**, `keep-as <nom>` |
| le nouveau nom de `sample-game` | **`armies-deployed`** |

---

## Position et partie — la distinction qui existait déjà, poussée d'un cran

| | `positions/` | `matches/` | **`replays/`** *(neuf)* |
|---|---|---|---|
| git | commité | **ignoré** | **commité** |
| ce que le fichier porte | un **départ** : plateau, camp qui ouvre, pioches, graine | le départ **plus `played`**, les lignes tapées | idem `matches/` |
| ce qu'on en fait | on en **commence** une partie | on la **joue** | on la **rejoue**, on n'y joue pas |
| l'identifiant | un nom tapé | l'horloge | **un nom tapé** |

**Un match est déjà entièrement dans un seul JSON** — c'est le constat de l'utilisateur, et il est juste. Il n'y a donc **aucun format à inventer** : `replays/<nom>/match.json` est un `match.json` ordinaire, à un autre endroit.

---

# Ce qu'on construit

## 1. Le dossier, et la façon dont il est lu

```
packages/simulation/
  replays/
    mate-in-nine/
      match.json          ← un SavedMatch ordinaire, COMMITÉ
```

**La lecture passe par `dataAt()`**, comme les positions et les cartes *(`home.ts:92-99`)* : le détour `CARD_SIMULATION` d'abord, **sinon le paquet**. C'est ce qui rend les parties de référence visibles depuis un dossier temporaire vide — un agent, un test et la page web les voient toutes.

⚠️ **C'est l'inverse exact de `matchesAt()`** *(`home.ts:102`)*, qui n'a **aucun recours** : `join(simulationHome(), MATCHES, …)`. Les parties de l'utilisateur ne doivent jamais retomber sur le paquet, et c'est voulu.

```ts
// home.ts — à ajouter, dans la forme des positions
export const REPLAYS = 'replays';
export const replaysAt = (): string => dataAt(REPLAYS);
export const replayAt = (name: string): string => dataAt(REPLAYS, name, LOG);
export const replaysToWriteAt = (): string => join(simulationHome(), REPLAYS);   // ⚠️ pour ÉCRIRE
export const replaysNamed = (): string => named(replaysAt());
```

⚠️ **`replaysToWriteAt` n'est pas `replaysAt`**, et c'est le piège déjà payé deux fois dans ce paquet *(`positionAt` / `positionToWriteAt`, `positionsNamed` / `positionsToWriteNamed`, relecture 4.1.3)* : `dataAt()` retombe sur le paquet quand le fichier n'existe pas encore — c'est-à-dire exactement le cas d'un fichier qu'on crée.

### Trouver une partie, où qu'elle soit

Le `Context` de `answer()` porte `read: (id) => string` *(`saved-match.ts:614-646`)*, et `Replaying` le même *(`:1179-1185`)*. **Les deux closures changent au même endroit**, dans `on-disk.ts` :

```ts
const readMatch = (id: string): string =>
  existsSync(matchesAt(id, LOG)) ? readFileSync(matchesAt(id, LOG), 'utf8') : readFileSync(replayAt(id), 'utf8');
```

**`matches/` passe devant**, et la raison est qu'une partie à soi ne doit jamais être masquée par une du dépôt.

> ⚠️ **Et une collision ne peut pas arriver par accident** : `nameForNow()` nomme une partie avec l'horloge *(`on-disk.ts:57-58`)*, une référence porte un nom tapé. Mais `freeName` doit quand même regarder les deux dossiers, sinon `keep-as 2026-10-28T11-17-54-595Z` fabriquerait une référence qui masque une vraie partie à la lecture suivante.

## 2. ⚠️ Le curseur de rejeu — **le vrai piège de cette story**

`keepCursor` écrit `replay.json` **dans le dossier de la partie** *(`on-disk.ts:124-128`)*, et efface celui de toutes les autres. Sur une partie de référence, ça écrirait **dans un dossier commité** — et `git status` se salirait à chaque `replay --from`.

**Donc le curseur déménage : un seul fichier, à la racine de la simulation.**

```
<simulationHome()>/replay.json      ← { "id": "mate-in-nine", "at": 3 }
```

**Ce n'est pas un contournement, c'est une simplification.** Il n'y a **qu'un rejeu à la fois** depuis toujours — c'est ce que la boucle d'effacement de `keepCursor` fabrique à la main. Un fichier unique le rend **structurel** : il n'y a plus de second curseur possible, donc plus rien à effacer.

| Ce qui disparaît | Ce qui le remplace |
|---|---|
| la boucle `for (const other of matchesOnDisk()) rmSync(…CURSOR)` *(`on-disk.ts:125`)* | rien — écrire le fichier suffit |
| `openCursor(cursors)` *(`saved-match.ts:1074-1083`)*, qui choisissait parmi plusieurs | la lecture d'un fichier, tolérante comme elle l'est déjà |

⚠️ **Et les curseurs déjà sur le disque ?** Ils sont dans `matches/<id>/replay.json`. **On ne migre rien** : un curseur est un signet, pas une donnée — le code le dit déjà. Le premier `replay --from` en repose un au nouvel endroit. Les anciens fichiers deviennent inertes ; `delete` les emporte avec leur dossier.

## 3. `keep-as <nom>` — fabriquer une partie de référence

```
$ npm run match -- 2026-10-28T11-17-54-595Z keep-as mate-in-nine
kept as packages/simulation/replays/mate-in-nine/ — 18 moves
commit it, or it stays on this machine only
```

| | |
|---|---|
| ce qu'il écrit | **le même `SavedMatch`**, avec `id` remplacé par le nom — c'est le nom du dossier, et les deux ne peuvent pas diverger |
| ce qu'il n'écrit pas | ni `replay.json`, ni `full-replay.*` : un signet et un rendu ne sont pas la partie |
| le nom permis | `/^[a-z0-9][a-z0-9-]*$/`, **la même règle que `save-as`** |
| nom déjà pris | **refusé, jamais écrasé** — comme `save-as`, et pour la même raison : ces fichiers sont commités |
| la ligne du bas | `commit it…` — parce que l'écrire ne suffit pas à le garder |

⚠️ **Pourquoi un verbe plutôt qu'un `cp -r`.** Le dossier porte le nom, et `match.json` porte **aussi** la clé `id`. Copier à la main laisse les deux en désaccord, et la partie ne se lit plus. Le verbe les pose ensemble.

⚠️ **`keep-as`, pas `keep`.** `keep` est **une action du moteur** — la réponse au Chambellan, `<partie> <camp> keep`. Le trait d'union le range avec `save-as`, `start-from` et `delete-position`, qui sont tous des verbes de la simulation et non des actions.

## 4. Ce qu'une partie de référence refuse

**La règle tient en une phrase : tout ce qui écrirait la partie est refusé.** Une référence est commitée ; la réécrire ferait d'un `git status` sale la conséquence d'un clic.

| La ligne | Sur une référence |
|---|---|
| `replay --from <nom>`, `next`, `back`, `end`, `show`, `full` | ✅ — c'est tout l'objet |
| `<nom> show board`, `<nom> <camp> where <carte>` | ✅ — lectures |
| `<nom> save-as <position>` | ✅ — ça écrit une **position**, pas la partie |
| `<nom> <camp> <action>`, `<nom> <camp> deck …` | ❌ |
| `<nom> rename`, `<nom> delete`, `<nom> keep-as` | ❌ |

```
mate-in-nine is a reference match: it can be replayed, not played
```

**Le garde-fou vit à côté de ses deux frères**, dans un fichier surveillé par `documented-errors.test.ts` :

```ts
// saved-match.ts, près de checkedToForget (:921) et checkedToBeHere (:902)
export function checkedToPlay(id: string, references: readonly string[]): void { … }
```

⚠️ **Et il est appelé AVANT l'écriture, par les deux points d'entrée** — `scripts/match.ts:40-47` et `apps/web/lib/simulation.ts:onMatch`. `answer()` reste **pure** : elle ne sait pas ce qui est commité, elle dit seulement ce qu'il faudrait écrire. C'est la doctrine de la 4.1.3, et elle ne bouge pas.

⚠️ **Sans ce garde-fou, le défaut est silencieux** : `keepMatch` écrit dans `matchesAt(id)`, donc jouer un coup sur une référence créerait `matches/<même nom>/` — une **copie** qui, dès la lecture suivante, passe devant l'original. L'utilisateur croirait jouer la partie du dépôt.

## 5. L'interface — deux cartes, jamais une liste mélangée

> *« la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*

```
┌─ Vos parties ───────────────────┐   ┌─ Les parties de référence ──────┐
│ jouées sur cette machine        │   │ commitées dans le dépôt         │
│ ┌─────────────────────────────┐ │   │ ┌─────────────────────────────┐ │
│ │ le mat du PRD · 18 coups  ▾ │ │   │ │ mate-in-nine · 18 coups   ▾ │ │
│ └─────────────────────────────┘ │   │ └─────────────────────────────┘ │
│ 2026-10-28T11-17-54-595Z        │   │                                 │
│ [rejouer][renommer][save-as]    │   │ [ rejouer ]                     │
│ [supprimer]                     │   │ on les rejoue, on n'y joue pas  │
└─────────────────────────────────┘   └─────────────────────────────────┘
```

- `Simulation` gagne **`references: readonly MatchListed[]`**, à côté de `matches` *(`apps/web/lib/simulation.ts`)*. Deux listes, deux cartes — **jamais un drapeau sur une liste commune**, qui obligerait chaque lecteur à refaire le tri.
- Le composant est **le même**, `SimulationMatches`, avec son titre, sa phrase et ses boutons en props. Une seconde copie du fichier divergerait au premier correctif.
- La barre de rejeu *(`replay-bar.tsx:53-56`)* affiche l'identifiant nu : elle dira **de quel groupe** il vient, sinon `mate-in-nine` et une partie à soi se ressemblent.
- `screen.tsx` met l'identifiant ouvert devant chaque ligne *(`:152-156`)* : **inchangé**, il marche pour les deux groupes puisque la lecture cherche dans les deux dossiers.

## 6. La partie de référence qu'on livre — **celle du §11 du PRD**

**C'est la seule qui mérite d'être commitée** : neuf tours, des cartes jouées, et elle **se termine par un mat**. Elle est déjà jouée coup par coup par `packages/cards/armies-deployed.test.ts` *(story 3.20 ; le fichier s'appelait `sample-game.test.ts` quand cette story a été écrite, et il a été renommé le 2026-10-28 par le commit `73b4a4e`)*, donc les coups ne s'inventent pas — ils se recopient d'un test qui passe.

| | |
|---|---|
| le nom | `mate-in-nine` |
| d'où viennent les coups | `packages/cards/armies-deployed.test.ts`, rejoués par `npm run match` ligne à ligne |
| ce qu'on vérifie | la dernière ligne imprime le mat, et `played.length` est le nombre de coups du test |

⚠️ **Et un test l'épingle** : il rejoue `replays/mate-in-nine/match.json` en entier et vérifie que la partie **finit sur `checkmate`**. Sans lui, un changement de règle du moteur casserait la partie commitée **en silence** — et c'est précisément ce qu'une partie de référence doit attraper. C'est le même garde-fou que *« plays every file of positions/, for real »*, étendu aux parties.

## 7. `sample-game` → `armies-deployed`

Le fichier est une **position avec deux pioches**, pas une partie — l'utilisateur a raison, et le nouveau nom le dit. Ce qui bouge :

| | |
|---|---|
| `packages/simulation/positions/sample-game.json` | → `armies-deployed.json` |
| `packages/cards/sample-game.test.ts` | → `armies-deployed.test.ts` *(il lit le fichier depuis la 3.20)* |
| `Docs/PRD.md` §11 | l'encadré qui nomme le fichier et la commande |
| `Docs/commandes/match.md` | trois messages d'exemple le citent *(`:532`, `:534`, `:546`)* |

⚠️ **Les archives ne bougent pas** : `REVIEW-STORY-3.20.md`, `STORY-3.20`, `HANDOVER-STORY-3.20` gardent le vieux nom — ce sont les mots d'un relecteur et le récit d'une journée *(la règle est déjà écrite dans [`language.md`](../../.claude/rules/language.md), encadré « Où le vieux mot survit »)*.

---

# Les fichiers

### Nouveaux

| Fichier | Son rôle |
|---|---|
| `packages/simulation/replays/mate-in-nine/match.json` | **la partie de référence, commitée** |
| `packages/simulation/src/__tests__/…` *(ou à côté)* | le test qui rejoue les parties de `replays/` et exige le mat |

### Modifiés

| Fichier | Ce qui change |
|---|---|
| `packages/simulation/src/home.ts` | `REPLAYS`, `replaysAt`, `replayAt`, `replaysToWriteAt`, `replaysNamed` · **le curseur à la racine** |
| `packages/simulation/src/on-disk.ts` | la lecture dans les deux dossiers · `keepReference` · `replaysOnDisk` · `referencesListedOnDisk` · `keepCursor`/`replayingOnDisk` sur un seul fichier |
| `packages/simulation/src/saved-match.ts` | le verbe `keep-as` · `checkedToPlay` · `freeName` qui regarde les deux · `openCursor` retiré |
| `packages/simulation/src/verbs.ts` | `keep-as` dans `MATCH_VERBS`, **avec sa forme et son exemple joué** |
| `scripts/match.ts` · `apps/web/lib/simulation.ts` | câblent `kept`, et appellent `checkedToPlay` avant d'écrire |
| `apps/web/components/simulation/{matches,replay-bar,screen}.tsx` | les deux cartes, et le groupe dans la barre |
| `packages/simulation/positions/armies-deployed.json` · `packages/cards/armies-deployed.test.ts` | renommés |
| `Docs/commandes/match.md` · `replay.md` · `Docs/PRD.md` §11 · `.claude/rules/language.md` | le verbe, le dossier, le nouveau nom |
| `scripts/documented-errors.test.ts` · `scripts/measured.test.ts` | les comptes et la liste de fichiers, **mesurés** |

---

# Les pièges

1. **`replaysAt` n'est pas `replaysToWriteAt`** — le piège de `dataAt`, déjà payé deux fois *(§1)*.
2. **Le curseur ne doit jamais atterrir dans `replays/`.** Un test le prouve en rejouant une référence puis en lisant `git status` — ou, plus simplement, en vérifiant qu'aucun fichier n'est apparu sous `replaysAt()`.
3. **`checkedToPlay` est appelé avant `keepMatch`, dans les DEUX points d'entrée.** En oublier un laisse le défaut silencieux du §4 dans la moitié de l'application.
4. **`measured.test.ts:33-70` code en dur la liste des fichiers** : un fichier neuf dans `packages/simulation/src/` l'y ajoute, sinon la mesure échoue.
5. **`documented-errors.test.ts:180` garde le plus long morceau littéral** de chaque message jeté : tout message neuf garde un préfixe littéral.
6. **`verbs.test.ts` joue chaque `example` pour de vrai.** L'exemple de `keep-as` écrirait donc une référence — il doit viser un dossier détourné, comme les autres.
7. **`exactOptionalPropertyTypes: true`** : `references` et tout champ neuf prennent `...(x === undefined ? {} : { x })`.
8. **La couverture ne mesure pas les `.tsx`** : le tri des deux listes vit dans `apps/web/lib/simulation.ts`, pas dans le composant.
9. **Ne pas bumper la version** : tout est l'outil de développement *(`.claude/rules/version-bump.md`)*.
10. ⚠️ **La 4.1.4 doit migrer `replays/` comme `matches/`** — une ligne à ajouter à sa story §6, dans le même commit que celle-ci.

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
| la lecture ne regarde plus que `matches/` | le test qui rejoue `mate-in-nine` |
| `matches/` ne passe plus devant | le test de la partie à soi qui porte le nom d'une référence |
| `checkedToPlay` laisse passer | le test qui joue un coup sur une référence, **et** celui qui vérifie qu'aucun `matches/mate-in-nine/` n'est né |
| le curseur revient dans le dossier de la partie | le test qui liste `replaysAt()` après un `replay --from` |
| `keep-as` écrase un nom pris | le test du refus, nommément |
| `keep-as` ne récrit pas la clé `id` | le test qui relit la référence qu'il vient d'écrire |
| une règle du moteur change | le test du mat de `mate-in-nine` — **c'est pour ça qu'il existe** |

### La recette à la main — **dans un dossier détourné**

```bash
W=$(mktemp -d); CARD_SIMULATION=$W npm run dev
```

1. `/simulation` : **deux cartes**, et `mate-in-nine` dans la seconde alors que `$W` est vide.
2. `replay --from mate-in-nine`, puis `next` ×5, `back`, `end` : la barre dit *coup n sur 18*.
3. `replay full mate-in-nine` : les deux fichiers de rejeu partent dans `$W`, **pas dans le paquet**.
4. Essayer `lower endTurn` dessus : **refusé**, et aucun `matches/mate-in-nine/` n'est né.
5. Essayer `delete` et `rename` dessus : refusés.
6. `save-as depuis-la-reference` : **accepté** — ça écrit une position.
7. Jouer une partie à soi, `keep-as mon-essai`, la rejouer depuis la seconde carte.
8. `git status` : **propre**, hors la partie commitée elle-même.
9. Ranger `$W`, et vérifier que `packages/simulation/matches/` n'a rien gagné.

---

# Ce qui n'est PAS dans cette story

- **Plusieurs rejeux ouverts à la fois.** Il n'y en a jamais eu qu'un ; le fichier unique le rend définitif *(§2)*.
- **Dériver une partie depuis une référence.** `at <n>` + une action le fait déjà sur une partie à soi ; sur une référence, c'est refusé, et la sortie dit quoi faire à la place.
- **Livrer plusieurs parties de référence.** Une suffit à prouver le mécanisme ; `keep-as` permet d'en ajouter sans story.
- **Le format de `match.json`** — c'est la [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md), et cette story vient après elle.

---

## Les écarts par rapport au plan

*Écrits le 2026-10-28, à la fin de l'implémentation. Chacun porte sa raison, et chaque raison a été **essayée** avant d'être écrite.*

| L'écart | Pourquoi |
|---|---|
| **`checkedToPlay` s'appelle `checkedToWrite`**, et c'est **une seule** porte qui tient les **deux** refus — jouer sur une référence, et garder sous un nom pris | Le plan donnait les références à `answer()` par son `Context`, puis disait l'inverse deux paragraphes plus loin : *« `answer()` reste pure : elle ne sait pas ce qui est commité »*. La seconde phrase est la bonne, donc les références n'entrent pas dans `Context` — elles sont données à la porte, que les deux points d'entrée passent avant la première écriture. Elle reçoit l'`Answer`, donc l'entrée garde **une ligne** |
| **`freeName` n'a pas été touché** | Le plan craignait qu'un `keep-as 2026-10-28T11-17-54-595Z` fabrique une référence masquant une partie. **C'est impossible** : un nom de référence ne porte que `[a-z0-9-]`, et une horloge porte un `T` et un `Z`. Y ajouter un regard dans `replays/` serait une branche qu'aucun test ne peut atteindre. Tenu par un test qui le dit — *« cannot take the name of a match, because a clock holds T and Z »* |
| **`replayRoots()` lit les DEUX dossiers**, là où le plan voulait `dataAt()` | `dataAt()` choisit **un** dossier. Mesuré : dès le premier `keep-as` dans un bac à sable, le dossier du détour existe et **toutes** les parties commitées disparaissent de la liste. Les cartes règlent le même problème de la même façon (`cardRoots()`). Cassé la ligne : **6 tests rouges** |
| **`openCursor` a changé de forme**, et `replayOpen` est né | Le plan ne voyait que le déménagement du curseur. En le faisant, un désaccord est apparu : la page disait « aucun rejeu » quand la partie montrée n'était plus là, et la commande allait la lire et répondait *« there is no match called … »*. **Deux lecteurs, deux réponses pour un même disque.** `replayOpen` est la question, posée une fois |
| **La carte des références porte DEUX boutons**, pas un | Le croquis du §5 n'en dessine qu'un ; le tableau du §4 — celui qui pose la règle — autorise `save-as`, et c'est la seule chose utile qu'on fasse d'une référence à part la rejouer : partir de la position du mat du PRD pour en jouer une autre. Renommer et supprimer, eux, ne sont **pas dessinés du tout** : la porte les refuserait, et montrer un bouton qu'on refusera est une promesse qu'on ne tient pas |
| **`keep-as` refuse `at <n>`** | Le plan ne tranchait pas. Une référence se rejoue **en entier**, c'est à ça qu'elle sert ; en garder un début ferait une seconde chose portant le nom de la première. Qui veut un début dérive, et garde la branche |
| **Le piège 4 était faux** : `measured.test.ts` n'a rien demandé | Ce fichier ne code pas en dur « la liste des fichiers » : il nomme les **trois** que la story 4.1.1 a déménagés, et rien d'autre. Un fichier neuf dans `packages/simulation/src/` n'y entre pas |
| **Le piège 6 était faux lui aussi** *(ajouté le 2026-10-30, constat 6 de la relecture)* : l'exemple de `keep-as` n'avait aucun dossier à détourner | `verbs.test.ts` joue chaque exemple **par `answer()`**, qui est **pure** et n'écrit rien. Vérifié : après la suite entière, `packages/simulation/replays/` ne porte que `mate-in-nine`. Il se ferme tout seul, exactement comme les pièges 4 et 10 — et il manquait à cette liste, ce qui fait ressembler un piège disparu à un piège oublié |
| **Le piège 10 était faux** : la story 4.1.4 n'a besoin d'aucune ligne | `replays/` est né **après** la 4.1.4, donc au format versionné dès le premier fichier : il n'y a rien à migrer. Et le §6 de la 4.1.4 ne dit rien de faux — il parle de `matches/`, qui existait avant elle. Une story close n'a pas été touchée |
| **Le §7 était déjà fait** | `sample-game` → `armies-deployed` a été commité le 2026-10-28, avant cette story *(commit `73b4a4e`)* |
| **`full` sur une référence écrit dans `matches/<nom>/`** | Trouvé à la recette, pas prévu par le plan. C'est le bon endroit : un rejeu complet est un **affichage** de la partie, pas la partie, et `matches/` est ignoré par git — donc le dossier commité ne gagne rien. Tenu par un test qui le dit |

### Ce qui n'a PAS pu être fait comme le plan le décrit

**La recette du navigateur n'a pas été cliquée.** Deux empêchements, dans cet ordre : Chrome n'a pas voulu se connecter à l'outil qui le pilote, et le **serveur de développement de l'utilisateur tient le port 3000** — Next refuse d'en lancer un second, et il n'était pas question de tuer le sien.

Ce qui a été fait à la place : la page a été **servie** sous `CARD_SIMULATION` *(`next start -p 3137`, sur la version construite)*, et ce qu'elle rend a été lu — les deux cartes y sont, avec leurs deux titres, leurs deux phrases, leurs **deux étiquettes distinctes**, la référence du dépôt sous son nom libre, et la référence du bac à sable à côté d'elle. Les chemins qu'on clique, eux, sont tenus par les **65 tests de composants**, dont six écrits par cette story.

**Ce que ça laisse non vérifié à l'œil** : l'apparence des deux cartes l'une sous l'autre, et le fait que le choix d'une référence referme les boutons de l'autre carte. Le second est tenu par un test ; le premier ne l'est pas, et il demande un regard.

## Critère de fin

- `packages/simulation/replays/mate-in-nine/match.json` est **commité**, et un test le rejoue jusqu'au mat.
- La simulation lit les deux dossiers ; `matches/` passe devant, et une collision de noms est impossible.
- **Aucune ligne n'écrit jamais dans `replays/`**, sauf `keep-as` — curseur et rejeu complet compris.
- `/simulation` montre **deux cartes**, et la barre de rejeu dit de quel groupe vient la partie.
- `sample-game` s'appelle `armies-deployed`, partout sauf dans les archives.
- Les mesures sont vertes, couverture à 100 % comprise.
