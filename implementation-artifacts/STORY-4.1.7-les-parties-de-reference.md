# STORY 4.1.7 · Les parties de référence, commitées

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-28, pendant la recette à la main de la [story 4.1.3](./STORY-4.1.3-la-simulation-qu-on-peut-utiliser.md). **Rien n'est codé.***

## Contexte — pourquoi cette story existe

L'utilisateur a voulu rejouer une partie pour essayer `replay`, et il n'en avait aucune : `packages/simulation/matches/` est **ignoré par git** *(`.gitignore:27`)*, donc le dépôt ne livre **aucune partie**. Ses deux phrases, le 2026-10-28 :

> *« "sample-game" n'est pas un vrai match, ce n'est qu'une position avec des cartes de pioche donc c'est mal nommé. Pourrais tu concevoir un vrai match à rejouer que je puisse tester les commandes replay ? »*

puis, sur la façon de le garder :

> *« il faut conserver tout ça donc on va l'exclure du gitignore »* · *« un dossier commité à côté — packages/simulation/replays/ — que la simulation lit en plus de matches/ : ok go »*

Et la contrainte d'interface, dans ses mots :

> *« attention la simulation dans l'interface doit faire la différence entre "Vos parties" et les replay prêts à jouer »*

**Ce qu'on livre** : un dossier commité de parties de référence, lu en plus du bac à sable ; l'interface qui sépare les deux ; un verbe pour en fabriquer une ; et **une vraie partie dedans**, celle du §11 du PRD, qui se termine par un mat.

⚠️ **Le `.gitignore` n'est pas touché.** Un dossier à part n'y est pas, donc il est commité tout seul — et `matches/` reste ignoré. L'alternative que l'utilisateur proposait d'abord, sortir `matches/` du `.gitignore`, aurait commité aussi chacune de ses parties d'essai.

---

## Les trois arbitrages de l'utilisateur — 2026-10-28

| Question | Sa réponse |
|---|---|
| avant ou après la [4.1.4](./STORY-4.1.4-les-cartes-versionnees.md) ? | **après** — la partie de référence est écrite une seule fois, au format final |
| un verbe pour fabriquer une partie de référence ? | **oui**, `keep-as <nom>` |
| le nouveau nom de `sample-game` | **`armies-deployed`** — ✅ **fait le 2026-10-28**, hors story : le fichier, son test, le §11 du PRD et `Docs/commandes/match.md` |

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

**C'est la seule qui mérite d'être commitée** : neuf tours, des cartes jouées, et elle **se termine par un mat**. Elle est déjà jouée coup par coup par `packages/cards/armies-deployed.test.ts` *(story 3.20)*, donc les coups ne s'inventent pas — ils se recopient d'un test qui passe.

| | |
|---|---|
| le nom | `mate-in-nine` |
| d'où viennent les coups | `packages/cards/armies-deployed.test.ts`, rejoués par `npm run match` ligne à ligne |
| ce qu'on vérifie | la dernière ligne imprime le mat, et `played.length` est le nombre de coups du test |

⚠️ **Et un test l'épingle** : il rejoue `replays/mate-in-nine/match.json` en entier et vérifie que la partie **finit sur `checkmate`**. Sans lui, un changement de règle du moteur casserait la partie commitée **en silence** — et c'est précisément ce qu'une partie de référence doit attraper. C'est le même garde-fou que *« plays every file of positions/, for real »*, étendu aux parties.

## 7bis. ⚠️ Le défaut trouvé le 2026-10-28 — **un clic a effacé un fichier commité**

`packages/simulation/positions/armies-deployed.json` — alors nommé `sample-game.json` — a disparu du disque à 13:06, pendant que l'utilisateur essayait la page. Ses mots : *« j'ai rien supprimé du tout ?? c'est quoi cette histoire »*. Le fichier est commité, donc `git restore` l'a ramené — mais il a bien été effacé.

**La cause n'est pas un mystère, c'est le garde-fou lui-même.** `checkedToBeHere` *(`saved-match.ts:902-908`)* refuse d'effacer une situation *« qui appartient au paquet pendant que cette exécution écrit ailleurs »* — **et « ailleurs » n'existe que si `CARD_SIMULATION` est posé.** Le serveur de développement de l'utilisateur tourne sans. Pour lui, le dossier d'écriture **est** le paquet, la porte s'ouvre, et le bouton *supprimer la situation* efface un fichier du dépôt.

> **Le garde-fou protège les agents, pas l'utilisateur.** C'est l'inverse de ce qu'on veut.

### Le remède — **la même doctrine que `replays/`, retournée**

Cette story pose déjà la règle : **ce qui est commité n'est jamais écrit par l'application.** Les positions l'enfreignent, parce que `save-as` et `delete-position` écrivent dans le dossier commité quand il n'y a pas de détour.

| | d'où ça se lit | où ça s'écrit |
|---|---|---|
| **aujourd'hui** | `positions/` *(détour, sinon paquet)* | `positions/` **du dossier d'écriture — le paquet s'il n'y a pas de détour** ❌ |
| **après** | `positions/` **et** le dossier de l'utilisateur | **uniquement** le dossier de l'utilisateur ✅ |

- **`positions/` devient lecture seule**, comme `replays/` : commité, livré, jamais touché par un clic.
- Ce que l'utilisateur garde avec `save-as` va dans un dossier **ignoré par git**, lu en plus — exactement la paire `replays/` + `matches/`, dans l'autre sens.
- `delete-position` ne peut alors effacer **que** ce que l'utilisateur a écrit lui-même. La porte ne dépend plus d'une variable d'environnement.
- Un nom déjà pris par une situation commitée reste **refusé** à `save-as` : on ne masque pas une donnée du dépôt.

⚠️ **Et le message de la boîte de confirmation ment** aujourd'hui : *« le dossier est commité, donc git la ramène »* dit la vérité **et** fait passer la destruction d'un fichier versionné pour un détail. Après le remède, il n'y aura plus rien à dire : la situation effacée est celle de l'utilisateur.

> **Si ce remède déborde**, la parade minimale est de **refuser** `delete-position` sur une situation que le paquet livre, détour ou pas — une ligne, et le bouton disparaît pour ces deux-là. Mais elle laisse `save-as` écrire dans le dépôt, donc elle ne ferme que la moitié du trou.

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
| `Docs/commandes/match.md` · `replay.md` · `.claude/rules/language.md` | le verbe et le dossier |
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

## Critère de fin

- `packages/simulation/replays/mate-in-nine/match.json` est **commité**, et un test le rejoue jusqu'au mat.
- La simulation lit les deux dossiers ; `matches/` passe devant, et une collision de noms est impossible.
- **Aucune ligne n'écrit jamais dans `replays/`**, sauf `keep-as` — curseur et rejeu complet compris.
- `/simulation` montre **deux cartes**, et la barre de rejeu dit de quel groupe vient la partie.
- **Aucun clic n'efface ni n'écrase un fichier commité**, `CARD_SIMULATION` posé ou non — vérifié en effaçant une situation depuis la page, serveur lancé **sans détour**.
- Les mesures sont vertes, couverture à 100 % comprise.
