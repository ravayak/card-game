# STORY 4.10 — Frappeur, tireur, lanceur de sorts : la catégorie s'écrit sur la carte

## Statut : ✅ **DONE** — close le 2026-12-13 par l'agent de relecture, à la passe 3

*Écrite le 2026-12-10, remise à jour et validée le 2026-12-12. Trois passes de
relecture : 14 défauts à la passe 1, 4 à la passe 2, tous traités ; la passe 3 n'a
trouvé que deux mineurs, consignés et écartés avec leur raison dans
[`REVIEW-STORY-4.10.md`](./REVIEW-STORY-4.10.md). Les sept critères de fin sont
tenus : `npm test` 2957/2957, couverture 100 %, les deux `typecheck` à zéro.*

*⚠️ **Et un ajout est venu après la clôture, le 2026-12-13** — la décision **F**,
le mot refusé sur un héros. Il a été relu à part, à la demande de l'utilisateur,
et ne rouvre pas la story. Le dépôt en porte **2959 tests**, et le compte rendu
tient le détail.*

> ⚠️ **Renommée le 2026-12-12.** Le fichier s'appelait `STORY-4.10-ce-qu-une-piece-est.md`,
> et l'utilisateur a tranché que ce nom ne dit rien : *« dont il faut modifier le nom qui ne
> veut rien dire non plus »*. Le même jour, cette phrase a donné
> [`nom-des-branches-et-des-pull-requests.md`](../../.claude/rules/nom-des-branches-et-des-pull-requests.md).

---

## En une phrase

Écrire sur chaque carte **ce que la créature qu'elle pose est** — elle frappe au
corps à corps, elle tire, ou elle lance des sorts — pour que des cartes puissent
viser une catégorie, et pour que le moteur cesse de la **deviner** sur un
chiffre.

---

## D'où elle vient

Elle était la moitié de **[STORY-4.9](./STORY-4.9-la-forteresse-s-expose.md)**,
où les catégories devaient servir à la forteresse : *le tireur garde ses cases
voisines, le frappeur non.*

**Cette raison-là a disparu.** L'utilisateur a tranché le 2026-12-10 que
**personne** ne frappe au corps à corps depuis une forteresse, archer compris :
la règle est redevenue une question de **distance**, que le moteur sait lire
sans savoir ce qu'une pièce est. Il a demandé le découpage le même jour — *« oui
ok »*.

**Il reste donc la raison d'origine, et elle tient toujours** :

> *« pouvoir mettre en place un système de détection des minions (archer / mage
> / frappeur au corps à corps etc) afin de pouvoir controler l'effet des
> créatures »* — 2026-12-10

⚠️ **Aucune carte du dépôt n'en a besoin aujourd'hui.** Cette story prépare
celles à venir ; elle ne corrige rien. C'est à prendre en compte pour décider
quand la faire.

### ⚠️ La 4.9 a livré la moitié de cette story — ce qui reste est écrit ici

**Le vocabulaire existe déjà dans le moteur**, posé par la
[4.9](./STORY-4.9-la-forteresse-s-expose.md), qui en avait besoin pour dire qui
reçoit la portée d'un terrain :

| Ce qui est **déjà livré** | Où |
|---|---|
| les trois mots `MELEE` · `SHOOTER` · `CASTER`, et leur liste `PIECE_KINDS` | `packages/engine/src/classes/hero-class.ts` |
| **les six classes de héros**, tranchées et écrites — `KIND_OF` | le même fichier |
| la question posée sur un héros — `kindOf(hero)` | le même fichier |

**Ce qui reste, et qui est l'objet de cette story** : une **créature** n'a
aucune catégorie écrite sur sa carte, donc le moteur la devine.

### ⛔ Et la devinette est un défaut connu, écarté à la 4.9

`packages/engine/src/board/control.ts` porte ceci :

```ts
/** Below this a printed reach is arm's length, and nothing else (4.9). */
const SHOOTING_RANGE = 2;
```

C'est une approximation assumée de ce que l'utilisateur a demandé, le 2026-12-10 :

> *« la case qui doit être donnée est uniquement à celle d'un jeteur de sort ou
> archer »*

**Elle est exacte aujourd'hui**, mesuré sur toutes les créatures du dépôt : lire
le chiffre ou lire la catégorie donne le même résultat. Elle cessera de l'être
le jour où une carte écrira **un lanceur de sorts de portée 1** ou **un frappeur
de portée 2**.

⚠️ **C'est le seul défaut de la story 4.9 qui ait survécu à sa clôture** — le
constat **9** de sa relecture, écarté avec sa raison : un nombre de règle de jeu
dans le moteur, ce que l'[ADR-04](../../Docs/architecture.md) interdit, et que la
même story invoquait pour en refuser un autre. **Le remplacer par la catégorie
est donc le premier travail de cette story, et son premier usage réel.**

---

## Les décisions de l'utilisateur, le 2026-12-10

### 1. ✅ **Trois catégories, et pas une de plus**

> *« archer mage frappeur? »*

Les mots du code : **`melee` · `shooter` · `caster`**. Ce que le joueur lit
reste « corps à corps », « tireur », « lanceur de sorts ».

**Pourquoi pas une quatrième pour le Pavois** : il ne frappe rien parce qu'il
n'a **aucune portée**, pas parce qu'il serait d'une autre nature. Un mot de plus
dirait deux fois la même chose, et finirait par la contredire.

### 2. ⏳ **Une pièce en porte-t-elle PLUSIEURS ? — la question est ouverte**

> *« prêtre il peut faire les 2 actuellement druide pareil en fait ce sont des
> classes hybrides. Si on y réfléchit ils doivent pouvoir lancer certains sorts
> sur les ennemis (debuff pour le prêtre par exemple, un root pour le druide)
> mais ils peuvent tous 2 frapper au corps à corps. »*

**Ça n'a pas répondu à la question posée, ça l'a remplacée.** Je demandais dans
quelle catégorie ranger le Prêtre et le Druide ; la réponse est qu'**aucune ne
suffit**.

Donc `kinds` est **une liste**, et c'est exactement la forme de `Unit.colors`,
posée à la story 4.7 : une carte bicolore touche les deux couleurs, un choix
répond oui si la pièce en **partage au moins une**. **Le code de la 4.7 se
recopie, question comprise** — `wears()` devient le modèle de la fonction qui
répond ici.

| | |
|---|---|
| sur la carte | `UnitTemplate.kinds?` — une liste de mots d'une liste fermée |
| sur la pièce posée | `Unit.kinds?`, recopiée à l'invocation, comme `Unit.colors` |
| dans la notation | `/kind-shooter /kind-melee` — **un mot par catégorie**, comme `/color-green` |
| sur un choix de carte | `Target.kind?` — vrai si la pièce en partage **au moins une** |
| sur le héros | lu sur sa **classe**, **jamais écrit sur lui** — comme `facingOfSide` tombe du camp |

### 3. ✅ **Elle s'écrit sur la carte**

> *« La catégorie de la créature s'écrit sur la carte »*

Pas déduite de la portée. Une catégorie déduite d'un chiffre ne sert qu'au
moteur ; l'utilisateur les veut **pour que des cartes les visent**, et une carte
ne peut pas viser « les mages » si le moteur confond un mage de portée 1 avec un
piquier.

⚠️ **C'est le vrai coût de cette story, et il est devant, pas dans le moteur** :
**les 39 cartes sont à relire une par une** pour leur donner leurs catégories.

### 4. ⚠️ **Et les hybrides ont disparu le jour même — la liste perd sa raison**

Le Prêtre et le Druide ont été `caster` + `melee` pendant une heure, le
2026-12-10. **Ils ne le sont plus** :

> *« bon tu sais quoi on facilite les choses, druide et prêtre lanceurs de sorts
> également c'est réglé »*

**Donc plus aucune pièce du jeu n'est hybride**, et la décision 2 perd la raison
qui l'a fait naître.

⚠️ **Et la 4.9 a déjà tranché dans l'autre sens, pour les héros.** `PieceKind`
y est **un mot, jamais une liste** : les six classes portent chacune un seul
mot. Garder une liste sur les cartes voudrait dire **deux formes pour la même
notion** — un mot sur un héros, une liste sur une créature, et une fonction qui
doit savoir laquelle elle lit.

---

## Les six classes de héros ne sont plus une question

**Les six classes de héros ne sont plus une question** : la story 4.9 les a
tranchées **et** livrées. C'est écrit dans le moteur, pas dans un document —
`KIND_OF`, dans `packages/engine/src/classes/hero-class.ts` :

| Classe | Ce qu'elle fait | Ce que le moteur dit **aujourd'hui** |
|---|---|---|
| **Guerrier** | il charge et balaie deux pièces au contact | `MELEE` |
| **Voleur** | il empoisonne au contact | `MELEE` |
| **Chasseur** | son arc lit une direction et porte loin | `SHOOTER` |
| **Mage** | Chaînes de givre | `CASTER` |
| **Prêtre** | il endort | `CASTER` |
| **Druide** | il immobilise | `CASTER` |

Restaient deux questions ; elles sont tranchées ci-dessous.

## ✅ Les deux décisions de l'utilisateur, le 2026-12-12

### A — ✅ **Une LISTE de mots**, contre ma recommandation

> *« une liste ? si jamais une créature est hybride, il faut pouvoir prévoir le
> cas »* — 2026-12-12

**Je recommandais un mot** : plus aucune pièce n'est hybride depuis qu'il a mis
le Prêtre et le Druide en lanceurs de sorts, et les six classes de héros portent
déjà un mot unique. **Il a tranché l'inverse, et pour une raison qu'il faut
écrire** : la forme doit pouvoir accueillir une créature hybride **le jour où il
en écrira une**, sans qu'il faille alors reprendre les cartes, la notation, les
choix et le validateur.

**Conséquence, et c'est le prix de cette décision** : il y aurait deux formes
pour la même notion — une liste sur une créature, un mot sur un héros, dont la
classe donne `KIND_OF`. On ne les laisse pas se séparer : **le moteur ne pose
qu'une seule question**, qui rend une liste dans les deux cas. Pour un héros,
c'est une liste d'un seul élément.

| | |
|---|---|
| sur la carte | `UnitTemplate.kinds` — une liste de mots d'une liste fermée |
| sur la pièce posée | `Unit.kinds?`, recopiée à l'invocation, comme `Unit.colors` |
| dans la notation | `/kind-shooter /kind-melee` — **un mot par catégorie**, comme `/color-green` |
| sur un choix de carte | `Target.kind?` — vrai si la pièce en partage **au moins une** |
| **la seule lecture du moteur** | `kindsOf(unit)` — la classe pour un héros, `unit.kinds` pour une créature |

### B — ✅ **Toujours obligatoire**

> *« Toujours obligatoire »* — 2026-12-12

**Toute carte qui pose une créature écrit sa catégorie. Sans exception, et le
validateur la refuse sinon.**

⚠️ **Y compris le Pavois**, qui n'a aucune portée et ne frappe donc rien. Il est
`melee`, et c'est cohérent avec la décision 1 ci-dessus : *il ne frappe rien
parce qu'il n'a aucune portée, pas parce qu'il serait d'une autre nature.*

⚠️ **Ce que « toujours » ne veut pas dire** : une carte qui ne pose **aucune**
créature — un sort, Foudre, Piège — n'a rien à écrire. Il n'y a pas de créature
dont parler. L'obligation porte sur `UnitTemplate`, pas sur `Card`.

---

## ✅ Les deux arbitrages du 2026-12-13 — quelle catégorie pour quatre cartes

> **D'où ils viennent.** La relecture de la passe 1 a relevé que j'avais classé
> quatre cartes **sans le déclarer nulle part** *(son constat 8)*. Elle a posé
> les deux questions à l'utilisateur, et il a tranché. Les deux questions sont
> écrites ici telles qu'elles lui ont été posées : un relecteur lira la décision
> sans voir la conversation.

### C — ✅ **Le Héraut, le Confesseur et le Chambellan sont `caster`**

**La question posée** :

> *« Comment classer le Héraut, le Confesseur et le Chambellan ? Aucun des trois
> ne frappe ni ne tire : ils ont un pouvoir qu'on déclenche, et rien d'autre. »*
> — en décrivant ce que chacun fait : le Héraut donne une activation à une pièce
> amie voisine, le Confesseur libère une case voisine deux tours, le Chambellan
> laisse jeter la carte piochée. **Aucun des trois n'a de portée.**

**Sa réponse** : *« Lanceurs de sorts »*.

⚠️ **Une première formulation a été refusée**, et c'est à noter parce qu'elle
dit comment poser la question : *« une créature dont le pouvoir a la forme d'un
sort »* → *« j'ai absolument rien compris. Une créture dont le pouvori a la
forme d'un sort??? reformule c'est incompréhensible »*. **On décrit ce qu'une
carte fait, jamais la forme de sa donnée.**

### ⚠️ Et la règle que cet arbitrage pose — elle vaut pour toute carte à venir

**On lit ce que la carte FAIT, jamais ce qui lui manque.** `melee` n'est pas un
défaut par défaut : je l'avais donné aux trois **parce qu'elles n'ont pas de
portée**, ce qui est un raisonnement par l'absence. Elles agissent, et elles
agissent à distance d'elles-mêmes : elles lancent des sorts.

**Ce qui sépare le Pavois de ces trois-là n'est donc pas la portée** — aucun des
quatre n'en a. Le Pavois **ne fait rien** : il occupe sa case, il arrête les
rayons, il ferme le passage. `melee` est ce qu'il **est**, un corps, et non ce
qui lui reste.

### D — ✅ **La Sentinelle reste `shooter`**

**La question** : la Sentinelle porte une croix de 2 — elle atteint les cases à
deux pas en croix, sans direction à tourner. Tireur, ou frappeur ?

**Sa réponse** : *« Tireur (comme écrit) »*.

---

## Les tests attendus

| La règle | Ce qui doit la tenir |
|---|---|
| une pièce porte la catégorie de sa carte | posée, relue sur le plateau, et écrite dans la notation |
| un héros porte celle de sa classe, et elle n'est écrite nulle part | les six classes, une par une — **déjà tenu par la 4.9**, à ne pas réécrire |
| un choix filtre par catégorie | les trois mots, **un cas témoin par mot** — une pièce d'une autre catégorie que celle demandée répond non |
| **le terrain qui élève ne lit plus un chiffre** | la ligne qui remplace `SHOOTING_RANGE` cassée, et les tests qui rougissent nommés |
| le validateur refuse un mot inconnu | `unknownWord` |
| le validateur refuse une créature à portée **sans** catégorie *(question B)* | un nom de problème, et un cas témoin par sens du refus |
| la notation relit ce qu'elle a écrit | comme `/color-green` à la 4.7 |

⚠️ **Et les trois listes de mots suivent dans le même commit** :
`Docs/moteur/reference.md` §8, son test, et l'index de la page.

---

## ✅ E — Le seed des cartes a été écrit **hors de `main`**, une fois, sur autorisation

> Écrit ici à la demande de la relecture *(passe 2, constat 17)* : une décision
> qui ne vit que dans un compte rendu est, pour le relecteur suivant,
> indistinguable d'une décision inventée.

**Le fichier `supabase/migrations/20261206120100_seed_data_cards.sql` est
engendré**, jamais tapé, par `npm run write-card-seed` — et cette commande
**refuse toute branche autre que `main`**, décision de l'utilisateur du
2026-12-06 : *« uniquement à partir de la branche main »*.

Cette story modifie les 21 cartes qui posent une créature, donc le seed devait
être réécrit. **Depuis une branche, c'était impossible.** La question lui a été
posée, avec les deux sorties : fusionner puis lancer la commande sur `main`, ou
autoriser une régénération depuis la branche.

**Sa réponse, le 2026-12-13** :

> *« ou tu me dis de le faire depuis la branche, et je le commite avec le reste.
> vas y »*

**Ce qui a donc été fait, et c'est tout ce qui a été fait** : un fichier jetable
à la racine du dépôt a appelé `cardSeed(everyVersionOnDisk())` — **la fonction
même que la commande appelle, sur les mêmes cartes qu'elle lit** —, puis il a été
supprimé. Le fichier écrit est donc celui que `main` aurait produit.

⚠️ **Le garde-fou n'a pas été touché.** `scripts/write-card-seed.ts` refuse
toujours toute branche autre que `main`. C'est une exception **ponctuelle,
autorisée et datée**, pas une règle changée.

---

## ✅ F — Le mot est **refusé sur un héros** *(2026-12-13, après la clôture)*

> **D'où ça vient.** La relecture de la passe 3 l'a relevé comme son mineur
> **20**, sans le trancher, et elle a eu raison : un refus est une règle de jeu,
> donc une décision de l'utilisateur.

**Ce qui se passait** : `e1:king@lower/hero:warrior/kind-shooter` était
**accepté**, **réaffiché tel quel**, et **jamais lu** — `kindsOf` répond par la
classe d'un héros. Le mot affirmait donc qu'un Guerrier tire, le moteur lui
renvoyait son affirmation, et il continuait de le traiter en frappeur.

**La question posée** : on documente que la classe l'emporte, ou le moteur
refuse le mot ?

**Sa réponse** : *« refuse le mot sur un héros »*.

**Donc la notation le refuse**, avec ou sans classe écrite — un héros sans classe
ne dit rien de ce qu'il est, et ce mot serait la seule chose dite de lui, ce qui
est précisément la lecture que le refus supprime.

⚠️ **La règle derrière** : un mot qu'on accepte sans jamais le lire finit par
faire croire à quelqu'un qu'il a changé quelque chose. C'est la même raison qui
fait refuser une direction sur une croix — `nothingToTurn` — depuis la 3.8.

---

## Critère de fin

- **Les deux questions A et B tranchées**, avec les mots de l'utilisateur, écrits
  dans cette story.
- **`SHOOTING_RANGE` supprimé du moteur**, et la condition lue sur la catégorie —
  le constat 9 de la relecture de la 4.9 clos.
- Les 39 cartes relues, chacune avec ses catégories.
- `npm test` vert, `npm run coverage` à 100 %, les deux `typecheck` sans erreur.
- Un compte rendu, et la relecture close par l'agent de relecture — **jamais par
  moi**.
