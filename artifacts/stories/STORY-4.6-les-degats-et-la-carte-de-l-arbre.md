# STORY 4.6 — Les dégâts, et la carte de l'Arbre

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-08, rien n'est codé

> Elle naît d'une question posée par l'utilisateur pendant la relecture de la story 4.5, et de ce que la mesure du moteur a répondu. **Aucune ligne de code n'est écrite** : la story se discute d'abord, et l'utilisateur tranche les quatre questions de la fin.

---

## Pourquoi cette story existe

En fixant le prix de l'**Animation**, l'utilisateur a demandé comment le moteur calculait les dégâts contre une créature qui porte de l'armure. La réponse mesurée l'a fait trancher deux fois. **Ses mots, le 2026-12-08 :**

> *« Il n'y a pas de dégâts dans ce jeu, donc rien à calculer. L'armure est un nombre de jetons, et un coup en retire un. Donc c'est un manque.*
> *Et non, aucune carte ne peut retirer de l'armure aujourd'hui.=> ca c'est un bug. Une créature doit pouvoir retirer de l'armure a une autre créature et on doit choisir le nombre de points d'armure en fonction de la créature. Un arbre qui tape fait plus mal qu'un humain avec un coup d'épée...*
> *L'arbre doit être créé comme carte, et pourrait estimer son cout à 3 verts : arbre qui inflige 3 points de dégats et à 3 points d'armure*
> *S'il faut créer une story juste après celle-ci pour la prise en compte des dégats et la création de la carte alors il faut le faire »*

**Deux choses, donc, et elles sont liées** : un coup doit infliger des **dégâts** propres à la créature qui le porte, et l'**Arbre** doit devenir une carte au lieu d'être une créature anonyme imprimée dans une autre.

---

## Ce que le moteur fait aujourd'hui — mesuré, pas supposé

| Ce qui existe | Où |
|---|---|
| **Un coup retire un jeton.** Toujours un, quelle que soit la pièce qui frappe | `packages/engine/src/match/in-force.ts:298` — `blowTakes(unit, board)` |
| **Sauf un cas** : une pièce **bénie** par un Prêtre de son camp en retire **deux** *(3.18)* | la même ligne : `ONE_TOKEN + (blessed(unit, board) ? ONE_TOKEN : NO_ARMOR)` |
| **Un seul appelant**, et un seul endroit où l'armure est consommée | `packages/engine/src/match/activation.ts:527` |
| **Aucune carte ne peut retirer de l'armure** : l'effet `armor` n'en donne que, et le validateur refuse un `count` négatif ou nul | `packages/engine/src/cards/problems.ts:1000-1007` |
| **`kill` ignore l'armure** — il tue, quel que soit le nombre de jetons | `LEAVES_BEHIND`, `activation.ts:515` : *« a token saves nobody from it »* |

**Et le commentaire du validateur dit déjà pourquoi la porte est fermée** : *« a negative one would take armour away, which is a blow's business (PRD 6.2) »*. Le dépôt avait donc **déjà tranché que retirer de l'armure est l'affaire d'un coup** — il n'avait simplement jamais donné de dégâts à une créature.

### La bonne nouvelle : le changement est petit

`blowTakes(unit, board)` reçoit **la pièce qui frappe**, pas celle qui est frappée, et c'est son **seul** lecteur. Donner des dégâts à une créature se fait donc à un seul endroit, et compose tout seul avec la bénédiction du Prêtre.

### ⚠️ Et une subtilité qu'il faut voir avant de choisir les chiffres

Aujourd'hui, `activation.ts:532` écrit : **un coup qui retire exactement ce que la pièce porte ne la tue pas.** Elle reste debout à zéro jeton, et c'est la règle du PRD §6.1, écrite en clair dans le code : *« One for one leaves it standing at zero, which is the rule a blow has always had »*.

**Donc un arbre qui frappe à 3 ne tue pas un minion à 3 jetons** : il le dépouille, et il faudra un second coup.

✅ **C'est bien ce que l'utilisateur veut, et il l'a tranché le 2026-12-08** : *« 3 - 3 = 0 armure il manque bien un coup pour tuer la créature on reste à là dessus »*. **La règle ne change pas**, et un Arbre à `damage: 3` dépouille sans tuer. Ça vaut pour toutes les pièces du jeu, et la bénédiction du Prêtre reste lue par-dessus.

---

## Des dégâts, et toujours pas de points de vie

⚠️ **Le mot est « dégâts », et c'est l'utilisateur qui l'a tranché le 2026-12-08** — contre ma proposition, « la force d'un coup », qu'il a refusée deux fois : *« non dégats 3 »* et *« non on garde dégats »*. Donc **« dégâts » sur la carte, « dégâts » dans le glossaire**, et `damage` dans le code.

**Et le §6.1 du PRD reste entier** — ce n'est pas une contradiction, parce que *« pas de points de vie »* ne parle pas des dégâts : il dit que le héros meurt **par position**, et qu'aucune pièce n'a de barre de santé qu'on grignote. Rien de ça ne change :

- le **héros** meurt toujours par le mat, jamais par des coups accumulés ;
- un **minion** meurt toujours en un coup s'il n'a pas d'armure — l'immense majorité des cartes ;
- l'armure reste **un nombre de jetons**, pas une réserve de points de vie : rien ne la régénère, et elle se compte sur les doigts.

**Ce que les dégâts changent, et rien d'autre** : un coup peut retirer plus d'un jeton. Le jeu le fait déjà, pour la bénédiction du Prêtre.

---

## Ce qu'on construit

### 1. Les dégâts — une clé sur la créature, un lecteur

```ts
// packages/engine/src/cards/card.ts, dans UnitTemplate
/**
 * Combien de jetons d'armure son coup retire. Absent : un, ce que tout coup a
 * toujours retiré. L'Arbre en retire trois.
 */
readonly damage?: number;
```

```ts
// packages/engine/src/match/in-force.ts, dans blowTakes — le seul lecteur
export function blowTakes(unit: Unit, board: Board): number {
  return (unit.damage ?? ONE_TOKEN) + (blessed(unit, board) ? ONE_TOKEN : NO_ARMOR);
}
```

**Ce que ça entraîne, et qui est à faire dans le même lot :**

| Ce qu'il faut | Pourquoi |
|---|---|
| `Unit.damage?` et sa lecture par `boardInForce` | une carte pourra un jour augmenter les dégâts d'une créature, comme elle allonge une portée |
| la notation d'une position : `/damage-3` | sans ça une position ne se relit pas, et aucun test ne peut poser un arbre |
| le validateur : des `damage` entiers et au moins 1 | `damage: 0` serait une pièce qui frappe sans rien retirer, donc un `doesNothing` déguisé |
| l'événement `armorLost` | il porte déjà `left` ; vérifier qu'il n'a pas à dire **combien** le coup a pris |
| la phrase du joueur, dans les deux langues | l'étiquette « **Dégâts 3** », à côté de « Armure 3 » — tranché le 2026-12-08 |
| le prix : la formule du §6.3 | elle ne compte pas les dégâts, et c'est elle qui fixera le prix de l'Arbre |

### 2. La carte de l'Arbre

L'Arbre n'existe pas. C'est aujourd'hui une `UnitTemplate` imprimée **dans** `packages/cards/awaken/2.json`, sans identifiant, sans nom et sans fichier. **Rien ne peut donc le désigner** — ni une carte qui ferait pousser des arbres, ni la carte de feu qui doit les tuer *(PRD §12)*.

Ce qu'il lui faut :

- un dossier `packages/cards/tree/1.json`, avec son `id`, son `heroClass: druid`, son prix et son `unit` ;
- son nom et son genre dans `packages/card-text/src/languages/fr.ts`, son nom dans `en.ts` ;
- sa ligne dans [`Docs/classes/druid.md`](../../Docs/classes/druid.md), avec son `id` à côté — une carte sans `id` dans un document de conception est une carte incomplète *(règle `language.md`)* ;
- le lien depuis l'Animation : **`Card.brings`** existe exactement pour ça — *« une carte qui en invoque une autre, absente des pioches »*. L'Animation amènera `tree`, et `packages/simulation` chargera ce qu'elle nomme ;
- le seed : `npm run write-card-seed` depuis `main`, donc **40 versions** au lieu de 39.

**Le chiffre que l'utilisateur propose** : *« 3 verts : arbre qui inflige 3 points de dégats et à 3 points d'armure »*. Donc `damage: 3`, `armor: 3`, et un prix de **3 cristaux verts**.

⚠️ **Et c'est à confronter à la mesure.** La couleur de l'Animation est le **blanc** ; la Futaie, qui plante le bois, est **verte**. Un Arbre vert amené par une carte blanche est possible — `brings` ne regarde pas la couleur — mais il faut le dire exprès. C'est la question **D**.

### 3. Ce que l'Animation devient

Elle cesse d'imprimer sa créature et **amène** l'Arbre. Sa phrase ne change pas : *« Animez vos bois sur cette case et ses voisines. Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer. »*

⚠️ **Une nouvelle version, jamais une modification** : `awaken/3.json`. `1.json` et `2.json` restent intactes, et le seed porte les trois.

---

## Ce que cette story ne fait pas

- **La faiblesse à un élément** — le feu, la foudre. Elle reste la question ouverte du **§12 du PRD**, tranchée sur le principe le 2026-12-08 *(la faiblesse s'écrit sur la créature)* et pas encore conçue. ⚠️ Elle devient **plus simple** avec cette story, parce que l'Arbre aura enfin un nom à viser — mais elle demande un mot de plus, que rien ici n'apporte.
- **Changer le prix de l'Animation.** Il est fixé dans la story 4.5, et bouger la définition de l'Arbre le rouvrira : à remesurer **dans cette story**, avec la formule du §6.3.
- **Une carte qui retire de l'armure sans frapper.** L'utilisateur dit *« une créature doit pouvoir retirer de l'armure a une autre créature »* : c'est bien **un coup**, pas un sort. La porte fermée par le validateur reste fermée.

---

## Les questions à trancher avant de coder — **A, B et C sont tranchées, D reste**

| | La question | Ce que je recommande |
|---|---|---|
| ~~**A**~~ | ✅ **TRANCHÉE le 2026-12-08 : le mot est « dégâts ».** Ses mots : *« non on garde dégats »*. J'avais proposé *« la force d'un coup »*, il l'a refusé. Donc **dégâts** en français, `damage` dans le code, et la ligne va au glossaire de [`language.md`](../../.claude/rules/language.md) dans le même commit | — |
| ~~**B**~~ | ✅ **TRANCHÉE le 2026-12-08 : la règle ne change pas.** Ses mots : *« 3 - 3 = 0 armure il manque bien un coup pour tuer la créature on reste à là dessus »*. Un coup qui retire exactement ce que la pièce porte la laisse **debout à zéro**, et il en faut un second pour la tuer. C'est la règle du PRD §6.1 depuis le début, et la bénédiction du Prêtre a été conçue dessus | — |
| ~~**C**~~ | ✅ **TRANCHÉE le 2026-12-08 : l'étiquette est « Dégâts 3 ».** Ses mots : *« non dégats 3 »*. J'avais proposé « Coup 3 » | — |
| **D** | **La couleur et le prix de l'Arbre.** 3 cristaux **verts** est son chiffre ; l'Animation qui l'amène est **blanche**, la Futaie qui plante le bois est **verte** | mesurer la formule du §6.3 d'abord, et lui soumettre le chiffre. Un Arbre à `damage: 3` et `armor: 3` est une grosse créature : 3 est peut-être bas |

### ⚠️ Et une question de prix que cette story ouvre sans la fermer

*Relevée le 2026-12-08, en fixant le prix de l'Animation, puis **corrigée le même jour** — voir l'avertissement à la fin.*

**Des dégâts de 3 valent exactement trois jetons d'armure : ils les annulent.** Donc le jour où une créature frappe à 3, ce que l'armure 3 rapporte à qui l'achète diminue — et la formule du §6.3 ne le sait pas. C'est cette story qui crée l'écart, d'où cette note.

**Ce n'est pas à cette story de refaire la formule.** Le §6.3 dit lui-même que ses coefficients sont *« arbitraires par construction »* et que c'est *« le premier réglage à revoir après de vraies parties »*. Mais personne ne retrouvera ce point en lisant la formule, donc il est écrit ici.

⚠️ **Et une erreur de raisonnement, gardée exprès parce qu'elle est instructive.** La première version de cette note affirmait que **« la grille actuelle ne fait presque rien payer à l'armure »**, sur cette comparaison :

| La carte | Son armure | Son prix |
|---|---|---|
| **Pavois** | **3 jetons** | 2 cristaux gris |
| **Bouffon** — annoncé comme *« le même corps, sans armure »* | aucune | 2 cristaux gris |

**La conclusion était fausse, parce que la comparaison n'était pas contrôlée** — relevé par la passe 6 de la relecture :

1. **le Bouffon n'est pas le corps du Pavois sans armure.** `jester/1.json` imprime `gives: { crystalsIfHeroStayed: 1 }` — **un cristal par tour**. La paire mesure donc *« trois jetons d'armure ≈ un cristal par tour »*, et non *« ≈ rien »* ;
2. **six cartes du dépôt sont à la formule 3** et coûtent **2, 2, 2, 3, 3, 4** cristaux gris : à formule égale, l'écart est porté par les **effets**, donc « même prix » ne prouve rien ;
3. le dépôt ne porte que **deux** créatures à armure imprimée, dont celle qu'on juge. Il reste **un** point de comparaison : on ne tire pas une règle de prix d'un point.

**Lue correctement, la grille donne un arbre ≈ 4 cristaux**, et neuf arbres ≈ 36. Ce qui garde l'Animation jouable à 6 n'est donc **pas** une armure bon marché : c'est son **montage** — une Futaie à 4 verts un tour plus tôt, une activation par tour, l'adversaire jouant entre les deux, et un cas réaliste à un ou deux arbres.

**La leçon, et c'est pour ça que l'erreur reste écrite** : deux cartes au même prix ne forment une mesure que si tout le reste est égal. Ici il manquait un cristal par tour, et il suffisait de lire le fichier.

---

## Les tests attendus

- **Les dégâts** : un coup de 3 sur une armure de 5 laisse 2 jetons · sur une armure de 3 laisse la pièce debout à zéro *(question B)* · sur une armure de 2 la tue.
- **Et la bénédiction s'ajoute** : un Arbre béni retire **4**. ⚠️ **Avec un cas témoin** : le même Arbre sans Prêtre retire 3, sinon le test ne prouve pas que la bénédiction a servi.
- **Absent, c'est un** : toute pièce sans `damage` retire un jeton, comme avant. **Et un test qui casse `?? ONE_TOKEN` doit rougir nommément.**
- **La notation** : `/damage-3` s'écrit et se relit, et une position sans ce mot ne porte pas la clé.
- **Le validateur** : `damage: 0`, `damage: -1` et `damage: 1.5` sont refusés, chacun avec son nom de problème.
- **L'Arbre** : sa carte se lit dans les deux langues, son nom est confronté à `Docs/classes/druid.md`, et l'Animation l'amène — une partie où on joue l'Animation pose bien des `tree`.
- **Le seed** : 40 versions, reproductible, et les trois versions d'`awaken` y sont.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %**, `npm run typecheck` et `typecheck:engine` à zéro, `npm run lint` à zéro, `npm run check-cards` sans problème, `npm run db:test` à 120.
- `Docs/moteur/reference.md` §2 porte `damage` et la notation `/damage-3`, **et le compte de §8 est mesuré, pas recompté**.
- Le glossaire de `language.md` porte **dégâts** → `damage`.
- Les deux feuilles `cards.en.txt` et `cards.fr.txt` sont refabriquées, et **l'Arbre s'y lit**.
- Le prix de l'Animation est **remesuré** et soumis à l'utilisateur.
