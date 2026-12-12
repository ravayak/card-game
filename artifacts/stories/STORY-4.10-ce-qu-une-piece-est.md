# STORY 4.10 — Ce qu'une pièce est : frappeur, tireur, lanceur de sorts

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-10, **une confirmation manquante**, rien n'est codé

---

## En une phrase

Donner à chaque pièce **des catégories** — elle frappe au corps à corps, elle
tire, elle lance des sorts, ou **plusieurs à la fois** — pour que des cartes
puissent les viser.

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

### ⚠️ Et un endroit l'attend déjà — la portée que donne un terrain

La story 4.9 pose cette règle : **un terrain ne donne sa portée qu'à une pièce
dont la portée imprimée vaut 2 ou plus** — `board/control.ts:46`. C'est une
approximation assumée de ce que l'utilisateur a demandé, le 2026-12-10 :

> *« la case qui doit être donnée est uniquement à celle d'un jeteur de sort ou
> archer »*

**Elle est exacte aujourd'hui** : les deux lectures donnent le même résultat sur
les seize créatures du dépôt *(mesuré, tableau dans la 4.9)*. Elle cessera de
l'être le jour où une carte écrira **un lanceur de sorts de portée 1** ou **un
frappeur de portée 2**.

**Quand cette story se fera, cette ligne est à reprendre** : la condition se
lira sur `kinds`, pas sur un chiffre. C'est le premier usage réel des
catégories, et il faut qu'il soit écrit ici pour que personne ne l'oublie.

---

## Les décisions de l'utilisateur, le 2026-12-10

### 1. ✅ **Trois catégories, et pas une de plus**

> *« archer mage frappeur? »*

Les mots du code : **`melee` · `shooter` · `caster`**. Ce que le joueur lit
reste « corps à corps », « tireur », « lanceur de sorts ».

**Pourquoi pas une quatrième pour le Pavois** : il ne frappe rien parce qu'il
n'a **aucune portée**, pas parce qu'il serait d'une autre nature. Un mot de plus
dirait deux fois la même chose, et finirait par la contredire.

### 2. ✅ **Une pièce en porte PLUSIEURS**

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

### 4. ⚠️ **Et les hybrides ont disparu le jour même**

Le Prêtre et le Druide ont été `caster` + `melee` pendant une heure, le
2026-12-10. **Ils ne le sont plus** :

> *« bon tu sais quoi on facilite les choses, druide et prêtre lanceurs de sorts
> également c'est réglé »*

**Donc plus aucune pièce du jeu n'est hybride**, et la décision 2 perd la raison
qui l'a fait naître. **La forme en liste n'est plus obligatoire** — un mot
suffirait aujourd'hui.

⚠️ **À retrancher au démarrage de cette story.** Garder la liste coûte peu et
copie la forme des couleurs, qui marche ; la réduire à un mot est plus simple à
lire et plus facile à vérifier. **Personne n'a tranché**, et la question n'est
plus urgente : aucun porteur ne demande plus d'une catégorie.

---

## ⏳ La confirmation qui manque, et qui bloque

⚠️ **Les six classes sont tranchées dans la story 4.9**, qui en a besoin pour
dire qui reçoit la portée d'un terrain. Cette table n'est donc plus qu'un rappel
— **la 4.9 fait foi.** Trois lignes y restent ma lecture :

| Classe | Ce qu'elle fait | Ma lecture |
|---|---|---|
| **Prêtre** | il endort | ✅ `caster` — **sa décision** |
| **Druide** | il immobilise | ✅ `caster` — **sa décision** |
| **Voleur** | il empoisonne au contact | ✅ `melee` — **sa décision** : *« non c'est un frappeur à la base »* |
| **Guerrier** | il charge et balaie deux pièces au contact | ⏳ `melee` |
| **Chasseur** | son arc lit une direction et porte loin | ⏳ `shooter` |
| **Mage** | Chaînes de givre | ⏳ `caster` |

**Et une question qu'aucune réponse n'a encore couverte** : une carte doit-elle
**obligatoirement** porter une catégorie ? Une pièce muette ne serait visée par
aucun choix filtré — ce qui est peut-être voulu pour un Pavois, et sûrement pas
pour un Archer. La réponse se lira en relisant les 39 cartes.

---

## Les tests attendus

| La règle | Ce qui doit la tenir |
|---|---|
| une pièce porte **les** catégories de sa carte | posée, relue sur le plateau, et écrite dans la notation — une pièce à deux catégories écrit **deux mots** |
| un héros porte celles de sa classe, et elles ne sont écrites nulle part | les six classes, une par une — dont **deux hybrides** |
| un choix filtre par catégorie, « au moins une » | les trois mots, **un cas témoin par mot**, et une pièce hybride qui répond oui aux deux |
| le validateur refuse un mot inconnu | `unknownWord` |
| la notation relit ce qu'elle a écrit, et refuse un doublon | comme `/color-green` à la 4.7 |

⚠️ **Et les trois listes de mots suivent dans le même commit** :
`Docs/moteur/reference.md` §8, son test, et l'index de la page.

---

## Critère de fin

- La confirmation ci-dessus obtenue, **avec les mots de l'utilisateur**.
- Les 39 cartes relues, chacune avec ses catégories.
- `npm test` vert, `npm run coverage` à 100 %, les deux `typecheck` sans erreur.
- Un compte rendu, et la relecture close par l'agent de relecture — **jamais par
  moi**.
