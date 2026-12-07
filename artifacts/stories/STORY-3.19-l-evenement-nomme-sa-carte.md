# STORY 3.19 · L'événement nomme sa carte, et le Druide tourne autour de la forêt

## Statut : ✅ **DONE** — le 2026-10-21, sa relecture close en trois passes

> ⚠️ **Cette story est écrite après coup, et c'est une faute.** Le code existait avant elle. L'utilisateur l'a relevé le 2026-10-20 — *« je t'avais dit pas de code sauvage comme ça. On doit en avoir la trace »* — et elle est écrite pour que ce lot ait la même trace que les autres : un plan, un compte rendu, une relecture. **Ce qu'elle décrit a déjà été fait** ; elle ne propose pas, elle rend des comptes.

## En une phrase

Deux choses qui n'avaient pas de story : **l'événement `triggered` dit désormais quelle carte a réagi**, et **le kit du Druide est recentré sur la forêt** — quatre cartes réécrites, une retirée, une passée du blanc au vert.

## 1. L'événement nomme sa carte

### D'où ça vient

La relecture de la [story 3.15](./STORY-3.15-les-trois-cartes-du-druide.md) avait trouvé que le rejeu imprimait une phrase fausse *(mineur 7)* :

```
lower's piece on d1 hears killed on c4
```

**Il n'y a aucune pièce sur d1 qui ait réagi.** d1 est le héros du camp bas, et c'est de sa case qu'une réaction **portée par le camp** agit — mais le héros n'a rien fait. Et il y a pire, sur la réaction que *Cycle* retient d'un cadavre :

```
lower's piece on c4 hears turnBegan on c4
```

Ici c4 est la case retenue, et **rien ne s'y tient du tout** : la phrase nomme une pièce qui n'existe pas.

La 3.15 a corrigé la phrase à moitié — elle ne nommait plus de pièce — et a laissé la vraie question ouverte, parce qu'elle demandait d'élargir l'événement.

### ✅ Élargir l'événement — tranché par l'utilisateur, le 2026-10-19

La question lui a été posée, et il a répondu : **« ajouter le nom de la carte »**.

**Sa raison, en deux temps** :

- **l'écran de l'Epic 4 voudra surligner la carte qui part**, et deux cases ne le lui permettent pas ;
- **deux réactions sur la même case sont autrement indistinguables** — et ce n'est pas une hypothèse : *Cycle* en produit, puisqu'elle retient la case d'un cadavre et y fait pousser sa créature.

⚠️ **Et j'ai perdu cette trace.** Le 2026-10-20, j'ai écrit dans le compte rendu de la 3.15 que la question restait ouverte, puis affirmé à l'utilisateur qu'il n'y avait pas répondu — **c'est lui qui m'a corrigé**. La relecture de cette story n'a rien retrouvé : elle a constaté qu'aucune trace n'existait dans le dépôt, ce qui est exactement le défaut. **La réponse vient de l'utilisateur, pas d'elle.**

C'est précisément ce que la règle du 2026-10-18 vise : une décision qui ne vit que dans une conversation est une décision perdue.

### Ce qu'on construit

`Trigger` produit deux événements, et les deux gagnent **un champ** :

| L'événement | Avant | Après |
|---|---|---|
| `triggered` | `side` · `when` · `square` · `at` | **`card`** · `side` · `when` · `square` · `at` |
| `noSquareToPick` | `side` · `when` · `square` · `at` | **`card`** · `side` · `when` · `square` · `at` |

**`at` dit d'où la réaction agit ; il n'a jamais dit ce qui agit.** C'est vrai des trois façons dont une réaction trouve sa case :

| Ce qui réagit | `at` est… | Y a-t-il une pièce dessus ? |
|---|---|---|
| une réaction imprimée sur une pièce | la case de cette pièce | oui, et c'est elle |
| une réaction que le camp porte | la case de son **héros** | oui, mais ce n'est **pas** elle |
| une réaction retenue sur une case | cette case | **non, rien du tout** |

Le champ se lit sur le porteur, qui le connaît déjà : `carrier.card.id`. Pour un objet de case, c'est ce que l'objet fait — `killer` —, parce qu'un objet est lu comme la carte qu'il est *(3.10)* ; mais un objet n'émet **jamais** `triggered`, donc il ne peut le porter que sur `noSquareToPick`.

### Ce que ça rapporte

- **Le rejeu dit la vérité** : `lower's necrosis reacts from d1 to killed on c4`.
- **L'écran de l'Epic 4 peut surligner la carte qui part.** C'est la raison de fond : sans ce mot, l'écran n'a que deux cases et aucun moyen de dire au joueur *qui* vient de réagir.

### Les tests

| Le test | Ce qu'il prouve |
|---|---|
| *« NAMES ITS CARD, because the square it acts from names nobody »* | une réaction que le camp porte nomme sa carte, et la case d'où elle agit porte **le héros**, qui n'est pas elle |
| les deux lignes de `text.test.ts` | la phrase imprimée nomme la carte |

## 2. Le Druide tourne autour de la forêt

### ✅ Les six décisions de l'utilisateur — le 2026-10-20

**Ses mots, recopiés tels qu'il les a écrits.** La première version de cette story disait *« l'utilisateur, carte par carte »* et ne citait rien : la relecture a eu raison de la refuser, parce qu'une attribution qu'on ne peut pas vérifier vaut une attribution fausse *(règle du 2026-10-18)*.

#### Décomposition et Pourriture mangent un bois

> *« Décomposition décompose plutot une forêt et fais pousser deux corps adjacents, je préfère l'idée ne générale d'axer la stratégie dudruide autour des forêts ? Pourriture agit également sur une forêt et non sur une case voisine d'une unité. »*

**La raison est dans la phrase** : le Druide doit tourner autour de la forêt, et ces deux cartes mangeaient autre chose — une de tes unités pour la première, n'importe quelle case voisine pour la seconde.

#### Terreau est trop fort, et son prix ne tient pas

> *« Terrau me parait beaucoup trop fort. 3 pour une carte qu'on tue mais l'autre créature qui devient gratuite à poser ce tour ! Si on a une créature d'une valeur 10 en main on peut la jouer gratuitement, ça ne va pas. »*

Puis, sur le remède proposé *(détruire un bois pour un rabais fixe)* :

> *« ok pour le bois par contre détruire un bois pour 3 pour qu'une créature coute 3 en moins ça n'a pas de sens. Il faudrait que ça coute 1 ou 2 »*

**La raison, et elle est double** : rien ne bornait le cadeau, et le prix annulait le rabais. **Le choix de 2 plutôt que 1 est le mien**, pas le sien : il a donné une fourchette, et le calcul qui tranche est écrit dans [`Docs/classes/druid.md`](../../Docs/classes/druid.md) — 2 cristaux et un bois contre 3 de rabais, donc zéro cristal gagné, et ce que la carte vend est du **tempo**.

#### La Futaie passe au vert

> *« Pour le druide vert, on veut faire pousser de la forêt. et futaie dans le blanc devrait se trouver dans le vert, c'est plus logique »*

#### Ramure est retirée

Il a d'abord dit ne pas la comprendre :

> *« RAmure : Une de tes unités tient désormais ses huit voisines au lieu de ses quatre, définitivement — Pourquoi au lieu de ses quatre ? comment tu sais qu'une unité controle 4 ou 5 ou 6 ou 8 ??? je ne comprends pas cette carte ? J'ai rien compris à cette carte »*

Puis, la question lui ayant été posée avec trois réponses possibles, il a choisi **« La retirer »**.

**Sa question était la bonne, et c'est elle la raison du retrait** : le moteur ne compte jamais les cases qu'une pièce tient, il lit une **forme**. Le détail est sous le tableau du vert dans [`Docs/classes/druid.md`](../../Docs/classes/druid.md).

#### L'Ancien ne marche que dans les bois

> *« Ancien elder => il ne peut marcher que dans les forêts. »*

#### Et l'ordre de les faire

> *« il faut faire toutes ces modifiations »*

### Ce qui a bougé dans le dépôt

| La carte | Ce qui change | Code touché |
|---|---|---|
| **Décomposition** `decay` | détruit **un bois** au lieu de tuer une de tes unités | document seul |
| **Pourriture** `rot` | pourrit **un bois** en bourbier, au lieu d'une case voisine d'une unité | document seul |
| **Terreau** `humus` | détruit **un bois** → **3 de moins** sur la prochaine créature du tour, et le prix passe de 3 à **2** | document seul |
| **Ramure** `canopy` | **retirée** | document seul |
| **Futaie** `grove` | passe du **blanc** au **vert** | `druid.json` · `classes.test.ts` |
| **Ancien** `elder` | il marche, mais **de bois en bois seulement** | document seul |

**Une seule ligne de donnée a bougé** : le coût de `grove`, `{"white": 4}` → `{"green": 4}`. C'est la seule des six cartes qui existe déjà en données.

### Pourquoi Ramure est retirée, et c'est le moteur qui le dit

Elle disait : *« une de tes unités tient désormais ses huit voisines au lieu de ses quatre »*. **Le moteur ne compte jamais les cases qu'une pièce tient** : il lit une **forme** — `cross:1` tient ses quatre voisines, `star:1` ses huit, `ray:4` une ligne de quatre, un Pavois ne tient rien. *« Au lieu de ses quatre »* n'a donc de sens que sur une pièce de mêlée en croix, et la carte était inécrivable.

### Ce que les cartes réécrites demanderont au moteur

Aucune n'est écrite en données, et chacune attend quelque chose :

| La carte | Ce qui manque |
|---|---|
| **Pourriture** | **rien** — `raze` puis `ground` sur la même case existent depuis la 3.16 |
| **Décomposition** | poser **deux** corps : une zone touche toutes les cases qui conviennent, jamais deux d'entre elles |
| **Terreau** | un rabais sur la prochaine carte du tour |
| **Ancien** | *« aucune case autre qu'un bois ne me reçoit »* — un mot neuf sur `UnitTemplate` |

## Les pièges de cette story

- **Le champ est neuf, donc il peut être faux sans que rien ne le dise.** Les six tests qui épinglaient `triggered` par `toEqual` l'attrapent — mais aucun ne **vise** la règle : ils portent tous sur une réaction imprimée sur une pièce, c'est-à-dire le cas où `at` nomme bien ce qui agit. Le cas qui justifie le champ est celui d'une réaction **posée**, et il lui faut son propre test.
- **Un objet de case n'a pas de carte**, et il en a une quand même : `cardOfItem(kind)` lui en fabrique une dont l'id est ce qu'il fait. Donc `card: 'killer'` — ce qui est juste, et c'est déjà la règle de la 3.10. ⚠️ **Mais seulement sur `noSquareToPick`** : un objet qui part n'émet pas `triggered`, il émet `sprung`, qui ne porte aucune carte. *(Corrigé après la première relecture, qui a relevé que la story affirmait les deux.)*
- **Changer la couleur de la Futaie change une règle visible en partie.** Ce n'est pas de la documentation : qui jouait du blanc perd une carte de son jeu.

## Comment on sait que c'est fini

Le rejeu d'une vraie partie imprime le nom de la carte ; un test nommé tient la règle sur une réaction posée ; `npm test` vert, couverture à 100 %, les deux `typecheck` à zéro, `check-cards` propre.

## Ce qui n'est pas dedans

- **Écrire les quatre cartes réécrites en données.** Elles demandent chacune quelque chose au moteur *(tableau ci-dessus)*, et ça fait au moins deux stories.
- **Le `role: "minion"` de Nécrose**, qu'aucun test ne peut attraper — expliqué dans le compte rendu de la 3.15, et inchangé ici.
