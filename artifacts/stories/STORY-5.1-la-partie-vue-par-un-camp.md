# STORY 5.1 — La partie vue par un camp

## Statut : ✅ **DONE** — le 2026-12-13

*Close par l'agent de relecture à la passe 2 : les sept défauts de la passe 1 sont traités, et aucun défaut neuf. Les mesures sont dans [`REVIEW-STORY-5.1.md`](./REVIEW-STORY-5.1.md).*

*Première story de l'[Epic 5](../epics/EPIC-05-ecran-de-jeu.md). Les six décisions de l'utilisateur sont tranchées le 2026-12-13, avec ses mots, au §4.*

---

## En une phrase

Une fonction du moteur qui, d'une partie et d'un camp, rend **ce que ce camp a
le droit de savoir** : la main et la pioche d'en face deviennent des nombres,
les objets cachés de l'autre disparaissent du plateau, et **la graine des
tirages ne descend pas**.

---

## Pourquoi elle vient en premier

L'epic l'a mise en tête parce que **deux choses s'appuient dessus** :

| Ce qui s'appuie dessus | Comment |
|---|---|
| **l'écran** *(5.5 à 5.21)* | c'est l'objet qu'il dessine. Il ne reçoit jamais une partie entière |
| **la salle Colyseus** *(5.22)* | la `StateView` ne fait que **transporter** cette distinction. Ce qui la **décide** est ici, dans le moteur, testable sans serveur |

Et elle tient une décision déjà prise, qu'aucune ligne du dépôt ne tient encore :

> **« Le joueur ne reçoit jamais ce qu'il ne doit pas voir »** — tranché le
> 2026-10-24, écrit dans [`EPIC-04`](../epics/EPIC-04-application-et-plateau.md)
> et rappelé dans la table des décisions de l'Epic 5.

---

## 1. Ce qui existe déjà — mesuré avant d'écrire

**Le moteur sait déjà cacher une chose, et une seule.**

| Ce qui existe | Où | Ce qu'il fait |
|---|---|---|
| `renderPosition(board, seenBy?)` | `board/notation.ts:327` | écrit une position **depuis un camp** : un objet de case `hidden` de l'autre camp est **retiré**, et sa case est vide — pas « il y a quelque chose » |
| `drawMatch(match, cards, seenBy?)` | `packages/simulation/src/saved-match.ts:581` | le même retrait, sur le **dessin** du terminal, plus la ligne « to start again from here » |
| `show board <camp>` | `npm run match` | le verbe qui s'en sert |

**Ce qui n'existe pas**, et c'est tout le travail de cette story :

- **rien ne cache une main.** `match.sides[UPPER].hand` est une liste
  d'identifiants de cartes, lisible par quiconque reçoit la partie.
- **rien ne cache une pioche** — et une pioche est écrite **dans l'ordre où
  elle sera piochée** *(`SideState.deck`)*. La recevoir, c'est connaître les
  dix prochains tours de l'adversaire.
- **rien ne cache la graine.** `match.draws.seed` suffit à recalculer **tous**
  les tirages à venir — les cibles que le Guerrier balaie, les cases qu'une
  réaction choisit. Un joueur qui lit la graine joue avec le tirage dans la
  main.
- **les trois sont de l'information du jeu, pas du confort** : ce sont les
  trois seules choses qu'un joueur ne doit pas connaître *(PRD §7)*.

⚠️ **Et `renderPosition` ne sert à rien ici** : elle rend du **texte**. L'epic
demande *« un objet, pas du texte »*. Ce qui est cacheable est **su**, ce qui
manque est l'objet.

---

## 2. Ce qu'on construit

**Un fichier** — `packages/engine/src/match/seen.ts`, avec son test à côté — et
**deux fonctions** :

```
matchSeenBy(partie, camp)           → la partie telle que ce camp la voit
eventsSeenBy(événements, camp, par) → ce qu'on a le droit de lui dire
```

### Champ par champ, ce qui descend

| Champ de `Match` | Ce que le camp reçoit |
|---|---|
| `board` | le plateau **déjà plié** — `boardInForce` —, **moins les objets cachés de l'autre camp** |
| `toPlay` · `opening` · `turn` · `lastAttackTurn` · `phase` | tels quels |
| `rules` | tels quels — les deux jouent la même règle, et l'écran en a besoin *(le plafond de cristaux, les couleurs)* |
| `sides[son camp]` | sa **main**, écrite en entier — mais **pas sa pioche**, qui devient un nombre elle aussi. ⚠️ *(Corrigé le 2026-12-13, relecture passe 1, constat 5 : cette ligne disait « tout, sans retrait », ce qui contredisait la décision A douze lignes plus bas et le code, qui retire la pioche aux deux camps.)* |
| `sides[l'autre]` | tout, **sauf `hand` et `deck`, qui deviennent deux nombres** |
| `modifiers` · `blessingSpent` · `watching` | tels quels : tout vient de cartes jouées face visible |
| `cards` | **seulement celles que ce camp peut connaître** — décision B du §4 |
| `draws` | **le champ entier disparaît.** Ni vidé ni remplacé : absent, pour que rien ne puisse lire la graine |
| `shown` | il ne descend pas : il n'existe que pour **choisir** les cartes qui descendent |
| `over` | tel quel |
| **`seenBy`**, un champ de plus | le camp à qui la vue est destinée. ⚠️ *(Ajouté au tableau le 2026-12-13, relecture passe 1, constat 6 : le champ existait dans le code, dans `reference.md` et dans le glossaire, et il était testé, mais il n'était déclaré ni ici ni dans les écarts du compte rendu. Sa raison : sans lui, deux vues de la même partie ne se distinguent pas.)* |

### Et la même chose pour les événements

Un état filtré **sans** événements filtrés ne protège rien : quatre événements
portent une carte ou une case qu'un camp ne doit pas voir.

| L'événement | Ce qu'il trahit |
|---|---|
| `drew` | **l'identifiant de la carte piochée** |
| `discarded` · `kept` | la carte que le Chambellan jette ou garde |
| `laid` | la **case** d'un objet qu'on vient de poser — y compris un objet caché, dont la case doit rester vide pour l'autre |

**Un cinquième s'y ajoute, trouvé en relisant le code** : `refused` porte
**l'action refusée**, et une action peut porter une carte de la main. Il part à
celui qui a joué, et à lui seul — d'où le troisième paramètre, `par`.

D'où `eventsSeenBy(événements, camp, par)`, qui retire ces événements **en
entier**. Jamais amputés : un événement dont on aurait ôté la carte serait une
forme que le moteur ne produit jamais, et que tous ses lecteurs devraient
prévoir. Ce que le camp d'en face a besoin de savoir est **dans l'état** —
`inHand` dit que la main a grossi, et un objet qui n'est pas caché est sur le
plateau.

---

## 3. Deux pièges, trouvés en lisant le code

### 3.1 — Les lecteurs du moteur ne doivent pas avoir à accepter une vue

L'écran dessine **`boardInForce(match)`**, jamais `match.board` *(story 4.1.2,
ADR-15)*. Et **ce lecteur-là prend un `Match` entier** — comme
`crystalsGained`, `effectiveArmor`, `handOversTaken`, `turnsWithoutAttack`, et
`cardsHeld` dans la simulation *(mesuré sur le dépôt ; `isInCheck` et
`escapesOf`, eux, prennent un `Board` et un héros, et ne posent rien)*. Une vue
à qui il manque la graine **n'est pas un `Match`** : aucun des six ne l'accepte.

Trois façons de s'en sortir, et c'est la troisième qui a été prise :

| | |
|---|---|
| ❌ **poser une fausse graine** dans la vue | l'écran recalculerait des tirages faux, et le compilateur ne dirait rien |
| ⚠️ **rétrécir ce que ces lecteurs demandent**, par un `Pick<>` | marche, mais remanie six signatures pour un besoin qu'aucun écran n'a encore |
| ✅ **la vue porte le plateau DÉJÀ PLIÉ** | le seul lecteur dont l'écran a besoin est `boardInForce` ; l'appeler là où la vue est fabriquée le retire du navigateur, et les cinq autres n'ont plus à changer |

⚠️ **Et c'est ce que le plateau doit être de toute façon** : la règle dit que
l'écran dessine le plateau en vigueur et jamais le plateau imprimé. Le jour où
un autre lecteur devra accepter une vue, il sera rétréci à ce moment-là.

### 3.2 — Ce que le compilateur doit interdire

**On ne doit jamais pouvoir rejouer une vue.** Si `MatchSeen` est un type à
part, `play(vue, action)` **ne compile pas** — et c'est la garantie la plus
solide de cette story, parce qu'elle ne coûte aucun test. Un test
*« a view is not a match »* l'épingle quand même, en `@ts-expect-error`.

---

## 4. Les décisions de l'utilisateur — le 2026-12-13

**Six points, tous tranchés le même jour.** Et deux d'entre eux n'auraient jamais
dû être posés : ils redisaient une règle du jeu déjà écrite au PRD §7.

### A. Ma propre pioche descend comme un **nombre**

> *« A l'ordre? l'ordre de la pioche? mais une pioche n'est pas visible? qu'est
> ce que tu racontes? »*

Ce n'est pas une question de jeu : une pioche n'est pas visible, point. Ce qui
était en cause est **ce que le navigateur reçoit**, et pas ce qu'il affiche —
`SideState.deck` est la liste des cartes **dans l'ordre où elles seront
piochées**. L'envoyer, c'est la mettre dans le navigateur du joueur, où les
outils de développement la lisent. **Donc un nombre, pour les deux camps.**

### B. La liste de cartes de l'adversaire **reste secrète**

> *« MAis elle doit rester secrète c'est évident !!!! »*

Une partie porte le contenu entier des cartes des deux decks (`match.cards`),
parce que le moteur en a besoin pour résoudre un sort. **Un camp ne reçoit que
les cartes qu'il peut connaître** :

| Ce qui descend | Pourquoi |
|---|---|
| les cartes de **son** deck et de **sa** main | elles sont à lui |
| les cartes dont une **pièce du plateau** est faite | elle est posée, tout le monde la voit |
| les cartes qu'une **réaction posée** a signées *(`match.watching`)* | la carte a été jouée face visible |
| les cartes que celles-ci **amènent** *(`Card.brings`)* | sinon un sort qui invoque ne se résout pas à l'écran |

⚠️ **Ce que ça demande**, et c'est le vrai travail de ce point : une carte que
l'adversaire a jouée **et qui n'a rien laissé sur le plateau** — un Bélier, une
Dissipation — doit rester connue. Le plateau ne s'en souvient pas. Donc **la
partie se souvient de ce qui a été montré**, par une liste de plus.

### C. Les événements sont filtrés **dans cette story**

> *« pour C pareil, oui biensur on le fait ca fait partie del a story »*

Cacher l'état sans cacher les événements ne protège rien : `drew lower archer`
annonce la carte piochée à l'adversaire. Les deux moitiés sont dans cette story.

### D. Le spectateur : **rien ici**

> *« rien voir story spectateur »*

Il se tranchera dans [`STORY-le-mode-spectateur.md`](./STORY-le-mode-spectateur.md).

### E. Le nom : `matchSeenBy` / `MatchSeen`

> *« ok »*

Sur le modèle de `renderPosition(board, seenBy)`, qui existe déjà. Ni `filter`,
ni `view`, ni `hidden` : ce sont les mots de Colyseus, pas ceux du jeu.

### F. Le nombre de cartes en main est **public**

> *« ok »*

Aux échecs on voit les pièces de l'autre ; savoir qu'il lui reste deux cartes
fait partie de la lecture d'une position. C'est aussi ce que fait la
démonstration officielle de Colyseus *(`Docs/colyseus/README.md` §5)*.

### ⚠️ Ce qu'il faut retenir de cette discussion

> *« je ne comprends meme pas pourquoi tu me poses ces questions. Tu nous fait
> perdre du temps. »*

**Une information cachée reste cachée** : le PRD §7 le dit, et il n'y a rien à
demander. Les points B et C n'étaient pas des arbitrages, c'étaient deux
conséquences d'une règle déjà écrite — et les poser a coûté deux allers-retours.
Ce qui se demande est **un choix de jeu qui n'est écrit nulle part**, jamais une
règle qu'il suffisait de relire.
## 5. Les tests attendus

Un fichier, `packages/engine/src/match/seen.test.ts`, et **chaque règle de la
table du §2 tenue par un test nommé** :

- la main de l'autre camp est un nombre, **et ce nombre est le bon** ;
- sa pioche est un nombre, et **aucun identifiant de carte n'en sort** — une
  assertion qui cherche l'identifiant dans l'objet entier, pas seulement là où
  on l'attend ;
- **la graine n'est nulle part** dans la vue — la même recherche, sur le nombre ;
- un objet caché du camp d'en face **n'est pas sur le plateau de la vue**, et sa
  case est **vide** ;
- un objet caché **du camp qui regarde** y est, lui ;
- `boardInForce` de la vue **donne le même plateau** que `boardInForce` de la
  partie — c'est ce qui prouve que la vue reste dessinable ;
- un `drew` du camp d'en face ne porte pas sa carte ;
- un `laid` d'un objet caché d'en face **ne descend pas du tout** ;
- `play(vue, …)` **ne compile pas**.

**Et la brisure se mesure** *(cf. [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md))* : pour
chacune de ces règles, on casse la ligne qui la tient et on relève **combien de
tests échouent, nommément**. Zéro veut dire que la règle n'est tenue par rien.

---

## 6. Ce qu'il faut écrire ailleurs, dans le même commit

- **[`Docs/moteur/reference.md`](../../Docs/moteur/reference.md)** — la règle
  [`doc-du-moteur.md`](../../.claude/rules/doc-du-moteur.md) l'exige : un champ
  neuf va dans la table qui le porte, et **les comptes du §8 se mesurent**.
- **[`.claude/rules/language.md`](../../.claude/rules/language.md)** — l'entrée
  du glossaire pour « la partie vue par un camp ».

---

## 7. Ce qui n'y est pas

La salle Colyseus et la `StateView` *(5.22)* · les cases permises *(5.16)* · le
spectateur · le déploiement et la composition d'un deck *(5.21)* · toute
interface. **Du moteur, et rien d'autre** : `packages/engine` n'importe rien, et
cette story ne change pas ça.

---

## Critère de fin

- `matchSeenBy` et son test livrés, **100 % de couverture** sur le dossier.
- `npm run verify` vert — les quatre vérifications.
- Les six décisions du §4 tenues, chacune par un test nommé.
- `Docs/moteur/reference.md` à jour, ses comptes **mesurés**.
- Le compte rendu `HANDOVER-STORY-5.1.md` écrit, avec les chiffres obtenus et
  la table des brisures.
