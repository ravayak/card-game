# STORY 4.10 — Frappeur, tireur, lanceur de sorts : la catégorie s'écrit sur la carte

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-10, **remise à jour le 2026-12-12 après la 4.9**, rien n'est codé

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

## ⏳ Les deux questions qui bloquent, et il n'y en a plus que deux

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

Restent deux questions, et elles sont pour l'utilisateur.

### Question A — un mot, ou une liste de mots ?

**Ma recommandation : un mot.** Aucune pièce du jeu n'est hybride, les héros en
portent déjà un seul, et une seule forme veut dire une seule fonction de lecture
et un seul mot dans la notation. Le jour où une carte voudra deux catégories, on
passera à une liste — ce sera une story à elle, et elle touchera un endroit.

**Ce que coûterait la liste tout de suite** : elle copie la forme de
`Unit.colors`, qui marche, mais elle oblige à écrire deux lectures de la même
notion et à les garder d'accord.

### Question B — une carte doit-elle obligatoirement porter une catégorie ?

Une créature muette ne serait visée par **aucun** choix filtré. C'est peut-être
voulu pour un **Pavois**, qui ne frappe rien ; sûrement pas pour un **Archer**.

**Ma recommandation : obligatoire pour toute créature qui a une portée, interdite
pour celle qui n'en a pas** — et le validateur de cartes le refuse dans les deux
sens. Ça se vérifie sans rien deviner, et ça empêche la seule faute possible :
une carte neuve qu'on oublie de catégoriser et qu'aucune carte ne peut plus
viser, en silence.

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

## Critère de fin

- **Les deux questions A et B tranchées**, avec les mots de l'utilisateur, écrits
  dans cette story.
- **`SHOOTING_RANGE` supprimé du moteur**, et la condition lue sur la catégorie —
  le constat 9 de la relecture de la 4.9 clos.
- Les 39 cartes relues, chacune avec ses catégories.
- `npm test` vert, `npm run coverage` à 100 %, les deux `typecheck` sans erreur.
- Un compte rendu, et la relecture close par l'agent de relecture — **jamais par
  moi**.
