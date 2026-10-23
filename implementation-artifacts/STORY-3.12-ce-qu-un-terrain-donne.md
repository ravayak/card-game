# STORY 3.12 · Ce qu'un terrain donne à qui le tient

## Statut : ✅ **DONE** — relecture close le 2026-10-21

*Notée dans l'[Epic 3](../planning-artifacts/EPIC-03-cartes.md) le 2026-10-08 sous le titre « Un terrain qu'on possède : la fontaine de mana ». **Élargie le 2026-10-21 à la demande de l'utilisateur** : « on peut prévoir qu'un terrain possédé puisse permettre de bénéficier au joueur d'autres bonus. Donc prévoir une mécanique dans le moteur qui est suffisamment générique pour inclure d'autres bonus à l'avenir ».*

## En une phrase

Un terrain peut **donner quelque chose au camp qui le tient** — un cristal de plus par tour pour commencer — et le mécanisme est écrit pour qu'en ajouter un autre demande une clé et un lecteur, pas une story.

## Ce que le jeu sait déjà faire, et qui porte presque tout

Trois choses existent et se recoupent. **La story n'invente pas un mécanisme : elle en branche un quatrième sur les trois.**

| Ce qui existe | Où | Ce que ça fait |
|---|---|---|
| **une pièce donne** — `Unit.gives` | `board.ts` | `speed` à ses voisins *(le Banneret)*, `crystalsIfHeroStayed` à son camp *(le Fou du Roi)*. **Relu chaque fois, écrit sur personne** — ADR-15 |
| **tenir un terrain** | `in-force.ts`, `conquered()` | une forteresse appartient **à qui s'y tient**, et ça ne s'écrit nulle part : c'est lu sur l'occupant |
| **ce qu'un camp gagne au début de son tour** | `in-force.ts`, `crystalsGained()` | un par tour, **plus ce que ses pièces donnent**, borné par le plafond. Déduit, jamais rangé |
| **un terrain donne déjà à son occupant** | `Terrain.rangeBonus` | `+1` pour une colline. **À la pièce**, pas au camp |

Donc : *« tenir un terrain »* a déjà un sens, *« gagner ce que des choses donnent »* a déjà un chemin, et *« un terrain donne »* existe déjà pour la portée. Ce qui manque est **un terrain qui donne à un camp**.

## Ce qu'on construit

### `Terrain.gives` — ce qu'il donne au camp qui le tient

Le miroir exact de `Unit.gives`, et pour la même raison : **relu à chaque question, écrit sur personne**. Le terrain change de main quand une pièce y entre, et rien n'a à être mis à jour.

```ts
readonly gives?: { readonly crystals?: number };
```

**Qui le tient** : le camp de la pièce qui s'y trouve, lu par le plateau en vigueur — exactement comme une forteresse. Une case vide ne donne rien à personne.

**Où ça se lit** : `crystalsGained()`, à côté de ce que les pièces donnent. Une ligne.

### Pourquoi cette forme est la générique

**Écrire des clés d'avance ne sert à rien** — une clé dont rien ne se sert ne fait rien, et le dépôt a déjà tranché ça pour les couleurs *(2026-10-04)*. Ce qui fera gagner du temps au bonus suivant, c'est que **les trois décisions soient déjà prises une fois pour toutes** :

| La décision | Et elle vaut pour tous les bonus à venir |
|---|---|
| **à qui** | au **camp** de qui se tient dessus. `rangeBonus` reste ce qui va **à la pièce** : deux questions, deux mots |
| **quand** | au moment où ce bonus est lu, jamais rangé. Un cristal se lit au début du tour ; une pioche se lirait à la pioche |
| **comment on le trouve** | un seul endroit répond *« que donne le terrain que ce camp tient ? »*, et un bonus neuf s'y branche |

**Ajouter un bonus demande donc trois choses** : une clé dans `gives`, un lecteur là où il s'applique, un mot au glossaire. Et aucune décision.

### Les bonus qu'on peut imaginer — ⏳ **à ne pas écrire aujourd'hui**

Nommés pour vérifier que la forme les porte, **et pas pour les livrer** :

| Le bonus | Où il se lirait |
|---|---|
| **une carte de plus par tour** | là où la pioche se compte |
| **une activation de plus** | au retour des activations |
| **un cristal qui passe au-dessus du plafond** | le PRD §8.1 le prévoit déjà pour les cartes |

## Les questions à trancher

| # | La question | Ce que je propose |
|---|---|---|
| **1** | **Qui tient le terrain ?** N'importe quelle pièce du camp, ou le héros seulement ? | **n'importe quelle pièce** — c'est déjà la règle de la forteresse, et une seconde règle de possession serait un mot de plus pour la même idée |
| **2** | **Le plafond de cristaux s'applique-t-il ?** Aujourd'hui `crystalsGained` borne tout ce qu'un début de tour rapporte | **oui, comme le reste** — le PRD prévoit qu'une **carte** passe au-dessus, pas un terrain qui rapporte chaque tour |
| **3** | **Deux fontaines s'additionnent-elles ?** | **oui** — c'est ce que fait déjà `Unit.gives`, et tenir deux cases coûte deux pièces |
| **4** | **D'où vient un tel terrain ?** Posé à l'installation comme les forteresses, ou **une carte peut-elle en créer un** ? | ⚠️ **la vraie question de la story.** Une carte qui crée du revenu permanent est d'une autre nature qu'une carte qui pose un bois — voir ci-dessous |
| **5** | **Est-ce que ça se dessine ?** La notation doit l'écrire, et la table de jeu le montrer | **oui**, comme `range-up-1` : un mot clé, `gives-crystal-1` |

### ✅ La réponse de l'utilisateur à la question 4 — le 2026-10-21

> *« à priori déjà intégré au terrain mais on peut imaginer dans le futur qu'une carte pourrait créer un terrain qui donne un bonus, pourquoi pas. donc on ne l'exclut pas »*

**Le terrain vient du plateau**, comme les forteresses. Et la porte reste ouverte : rien dans la forme n'empêche une carte d'en poser un plus tard — ce serait une clé de plus sur le terrain qu'une carte imprime, et c'est tout.

**Et il n'y a rien à ajouter à l'installation** : `setup(rules, cards, choices, ground, seed)` prend déjà **un plateau de terrain quelconque**. Une fontaine est du terrain qu'on lui donne, exactement comme un bois ou une colline.

### ✅ Et si ça devient trop fort — le contre existe déjà

> *« on pourra introduire éventuellement une carte plus tard qui pourrait détruire un terrain et donc annuler cet effet, s'il devient trop fort »*

**Cette carte s'écrit aujourd'hui, sans toucher au moteur.** L'effet `raze` détruit le terrain d'une case depuis la 3.9, et une carte qui rase **n'est pas obligée de nommer** le terrain qu'elle vise : elle exige `hasGround`, et c'est tout *(l'Incendie du Mage nomme `wood`, mais c'est son choix à elle)*.

Donc le levier d'équilibrage est déjà là, et il ne coûte qu'une carte.

### ⚠️ Ce que la question 4 laissait entendre sur le prix

**Si une carte peut poser un terrain qui rapporte, elle rapporte pour toujours.** Le terrain est permanent *(PRD §3.1)* : un cristal par tour posé au tour 3 rapporte huit cristaux d'ici la fin. C'est *Croissance* du Druide vert — 2 cristaux pour **un** de plus — mais sans plafond et sans que l'adversaire puisse rien y faire, sauf venir se poster dessus.

Trois réponses possibles :

| | Ce que ça donne |
|---|---|
| **l'installation seule** | les fontaines sont sur la carte du plateau, comme les forteresses, **tirées au sort** et vues des deux camps avant qu'on déploie. Elles deviennent un **objectif de terrain** : on se bat pour les tenir |
| **une carte peut en poser** | le Druide vert y gagnerait une carte entière, et il faudrait la borner — une durée, ou un prix très haut |
| **les deux** | le plus riche, et le plus difficile à équilibrer |

## Les pièges de cette story

- **Un terrain qui donne touche l'économie, donc le rythme de toute la partie.** Les six terrains de la 3.9 ne touchent que le mouvement, les rayons et la portée. Celui-ci change la courbe des cristaux, qui est le squelette du jeu *(PRD §8.1)*.
- **Ne rien ranger.** La tentation sera d'écrire sur le camp « tu tiens la fontaine ». Non : c'est lu sur l'occupant à chaque fois, comme une aura, comme une forteresse. C'est l'ADR-15, et c'est ce qui fait que mourir dessus suffit à tout annuler.
- **Ne pas écrire de clé qu'aucune carte n'emploie.** Une clé qui ne fait rien ment sur ce que le moteur sait faire.
- **Le plateau en vigueur lit déjà l'occupant d'une forteresse** : il faut brancher au même endroit, pas à côté.

## Les tests

| Le test | Ce qu'il prouve |
|---|---|
| une fontaine tenue | le camp gagne **un cristal de plus** au début de son tour |
| une fontaine **vide** | personne ne gagne rien |
| l'ennemi s'y tient | **c'est lui** qui gagne, et le gain change de camp **sans que rien ne soit écrit** |
| deux fontaines | le gain s'additionne |
| le plafond | le gain reste borné par `crystalCap`, comme le reste |
| la pièce meurt dessus | le tour suivant, plus rien — et aucune ligne n'a eu à être nettoyée |
| la notation | `gives-crystal-1` s'écrit, se relit, et l'aller-retour redonne la même ligne |
| la notation refuse | un bonus qui n'est pas un nombre entier, un zéro, un bonus inconnu, le mot dit deux fois |

⚠️ **Et pas le validateur de cartes** *(corrigé le 2026-10-21, relecture 3.12, constat 1 — cette ligne disait « le validateur »)*. **Aucune carte ne peut imprimer ce bonus** : le terrain qu'une carte pose est `Ground`, et lui donner la clé enfreindrait le piège écrit juste au-dessus — *« Ne pas écrire de clé qu'aucune carte n'emploie »*. La seule écriture possible est donc la notation, et c'est elle qui refuse.

## Comment on sait que c'est fini

Un terrain qui donne un cristal se pose, se tient, change de main quand l'autre camp s'y poste, et **rien n'est rangé nulle part**. La notation l'écrit, la table de jeu le montre, `npm test` est vert, la couverture à 100 %.

**Et la forme est prouvée générique par une mesure, pas par une promesse** : le compte rendu dira **combien de lignes et combien de fichiers** il a fallu toucher pour en ajouter un second — mesuré sur un bonus d'essai, écrit puis retiré.

## Ce qui n'est pas dedans

- **Les autres bonus** — une carte de plus, une activation de plus. Nommés, pas écrits.
- **La carte qui pose une fontaine**, si la question 4 l'autorise : c'est une carte, et elle a son prix à trouver.
- **Un terrain qui donne à l'occupant** plutôt qu'au camp : `rangeBonus` existe déjà et ne bouge pas.
