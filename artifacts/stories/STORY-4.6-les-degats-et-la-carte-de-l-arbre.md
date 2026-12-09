# STORY 4.6 — Les dégâts, et la carte de l'Arbre

## Statut : ✅ **DONE** — écrite le 2026-12-08, validée puis **close le 2026-12-09** par la relecture, à sa sixième passe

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
| le validateur : des `damage` entiers et **au moins 2** | `damage: 0` serait une pièce qui frappe sans rien retirer, donc un `doesNothing` déguisé — et `damage: 1` écrirait **la règle**, pas ce qui s'en écarte. ⚠️ **Cette ligne disait « au moins 1 », et le code exige 2** : c'est **moi** qui l'ai tranché, le 2026-12-09, et personne ne me l'a demandé — voir l'encadré juste en dessous |
| l'événement `armorLost` | il porte déjà `left` ; vérifier qu'il n'a pas à dire **combien** le coup a pris |
| la phrase du joueur, dans les deux langues | l'étiquette « **Dégâts 3** », à côté de « Armure 3 » — tranché le 2026-12-08 |
| le prix : la formule du §6.3 | elle ne compte pas les dégâts, et c'est elle qui fixera le prix de l'Arbre |

#### ⚠️ Les dégâts à **deux** au minimum — tranché par le développeur, pas par l'utilisateur

*Le 2026-12-09, pendant le lot. **Personne ne l'a demandé**, et c'est écrit ici
pour qu'on puisse le renverser.*

**La règle.** Une carte ne peut pas imprimer `damage: 1`. Un coup retire un
jeton **sans l'écrire**, donc `1` serait une carte qui écrit une règle qu'elle ne
change pas — comme une carte qui imprimerait « cette pièce peut marcher ». Et
`0` serait une pièce qui frappe sans rien retirer.

⚠️ **Et l'argument que j'avais écrit était faux** : j'invoquais *« la symétrie
avec l'armure »*, et il n'y en a aucune. **Le défaut de l'armure est "aucune"**,
donc `armor: 1` dit quelque chose de réel ; **le défaut des dégâts est "un"**,
donc `damage: 1` ne dit rien. La règle est bonne, l'argument ne l'était pas
*(mineur 11 de la passe 1)*.

**Ce qu'on perd**, et c'est pour ça que ça se discute : une carte ne peut pas
écrire `1` **exprès**, pour dire au joueur qu'elle ne frappe pas plus fort qu'une
autre. Si l'utilisateur veut ce droit, le minimum descend à 1 et la ligne du
validateur tombe.

---

### 2. La carte de l'Arbre

L'Arbre n'existe pas. C'est aujourd'hui une `UnitTemplate` imprimée **dans** `packages/cards/awaken/2.json`, sans identifiant, sans nom et sans fichier. **Rien ne peut donc le désigner** — ni une carte qui ferait pousser des arbres, ni la carte de feu qui doit les tuer *(PRD §12)*.

Ce qu'il lui faut :

- un dossier `packages/cards/tree/1.json`, avec son `id`, son `heroClass: druid`, son prix et son `unit` ;
- son nom et son genre dans `packages/card-text/src/languages/fr.ts`, son nom dans `en.ts` ;
- sa ligne dans [`Docs/classes/druid.md`](../../Docs/classes/druid.md), avec son `id` à côté — une carte sans `id` dans un document de conception est une carte incomplète *(règle `language.md`)* ;
- le lien depuis l'Animation : **`Card.brings`** existe exactement pour ça — *« une carte qui en invoque une autre, absente des pioches »*. L'Animation amènera `tree`, et `packages/simulation` chargera ce qu'elle nomme ;
- le seed : `npm run write-card-seed` depuis `main`, donc **42 versions** au lieu de 39 — trois cartes neuves, `tree/1`, `hardwood/2` et `awaken/3`.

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

## Les questions à trancher avant de coder — **les quatre sont tranchées, et QUATRE de plus sont apparues**

> ✅ **L'utilisateur a dit « go » le 2026-12-09**, après avoir tranché **D** et
> **E** ci-dessous. E n'était pas dans cette story : elle est sortie en lisant le
> moteur avant de coder, et elle **change la taille du lot**.

| | La question | Ce que je recommande |
|---|---|---|
| ~~**A**~~ | ✅ **TRANCHÉE le 2026-12-08 : le mot est « dégâts ».** Ses mots : *« non on garde dégats »*. J'avais proposé *« la force d'un coup »*, il l'a refusé. Donc **dégâts** en français, `damage` dans le code, et la ligne va au glossaire de [`language.md`](../../.claude/rules/language.md) dans le même commit | — |
| ~~**B**~~ | ✅ **TRANCHÉE le 2026-12-08 : la règle ne change pas.** Ses mots : *« 3 - 3 = 0 armure il manque bien un coup pour tuer la créature on reste à là dessus »*. Un coup qui retire exactement ce que la pièce porte la laisse **debout à zéro**, et il en faut un second pour la tuer. C'est la règle du PRD §6.1 depuis le début, et la bénédiction du Prêtre a été conçue dessus | — |
| ~~**C**~~ | ✅ **TRANCHÉE le 2026-12-08 : l'étiquette est « Dégâts 3 ».** Ses mots : *« non dégats 3 »*. J'avais proposé « Coup 3 » | — |
| ~~**D**~~ | ✅ **TRANCHÉE le 2026-12-09 : 3 cristaux VERTS, son chiffre.** Mesuré avant de lui soumettre : les cartes du Druide sont **blanches pour quatre sur sept** — l'Animation 6, l'Écorce 2, le Cycle 3, le Bois dur 1 ; deux sont **noires**, la Nécrose 2 et la Vieille souche 4 — et **la Futaie est la seule verte**, à 4. *(Cette phrase a dit « presque toutes blanches » jusqu'au 2026-12-09, en omettant les deux noires. Ce qui porte l'argument ne change pas : la Futaie était la seule verte.)* Le vert rattache donc l'Arbre à la carte qui **plante le bois**, et c'est cohérent. ⚠️ **Et la mesure a sorti un fait qui change la question** : si l'Arbre n'arrive **que** par l'Animation, son prix **n'est jamais payé par personne** — il est décoratif aujourd'hui, et juste le jour où une autre carte le fera pousser. Il a choisi en le sachant | — |
| **E** | ✅ **TRANCHÉE le 2026-12-09 : une clé sur l'effet.** ⚠️ **Cette question n'était pas dans la story, et c'est elle qui rend le lot plus gros que « petit »** — voir la section juste en dessous | — |
| **F** | ✅ **TRANCHÉE le 2026-12-09 : l'Animation et le Bois dur passent au VERT.** ⚠️ **Celle-ci non plus n'était pas dans la story**, et c'est une **règle de jeu** — elle change ce qu'un deck doit consacrer. Section dédiée plus bas | — |
| **G** | ✅ **TRANCHÉE le 2026-12-09 : toute carte qui invoque une créature montre ses **dégâts** et son **armure**.** ⚠️ **Une règle générale**, pas un arbitrage sur l'Animation. **Faite le 2026-12-09**, à la passe 2 — cette ligne a dit *« ce lot ne la fait pas encore »* pendant deux passes après le travail *(constats 23 puis 29)*. Section dédiée plus bas | — |
| **H** | ✅ **TRANCHÉE le 2026-12-09 : les cartes qui impriment leur propre unité le disent aussi**, défauts compris — *« 1 dégât et aucune armure »*. C'est la seconde moitié de G, et elle est venue d'une **raison fausse de ma part** : j'avais écarté ces trois cartes en écrivant que leurs étiquettes montraient déjà ces chiffres, ce que la mesure contredit. ⚠️ **Avec une exception, tranchée le même jour** : une carte qui pose une **copie** d'une autre créature n'affiche rien, parce que les chiffres sont ceux de la copiée. Section dédiée plus bas | — |

### ⚠️ E — `raise` ne sait poser que l'unité de la carte qu'on joue

*Trouvé le 2026-12-09, en lisant le moteur avant de coder. **La story se
contredisait**, et c'est le genre de trou qu'une lecture évite et qu'une
supposition laisse passer.*

**Ce que la story annonçait** *(§3)* : *« l'Animation cesse d'imprimer sa
créature et **amène** l'Arbre »*. **Ce que le moteur fait** : `raise` et `summon`
appellent `summoned(card, square, side, …)` — `match/spell.ts` — et `card` est
**la carte qu'on joue**. L'unité posée est donc toujours celle que cette carte
**imprime**, et rien ne permet d'en poser une autre.

**Et `brings` ne le fait pas non plus.** Mesuré : il est **vérifié** par
`cards/problems.ts` et **lu** par `packages/simulation/src/card-store.ts:125`,
qui charge les cartes nommées pour qu'une partie les ait en main. **Le moteur ne
le lit jamais.** `brings` fait exister la carte dans la partie ; il ne la pose
pas sur le plateau.

**Donc trois sorties, et l'utilisateur a choisi la première** — ⚠️ **sans un mot
de lui, et c'est la seule des sept décisions dans ce cas** *(mineur 12 de la
passe 1)*. Les trois options lui ont été présentées écrites, avec un exemple de
code chacune, et il a choisi celle intitulée **« Une clé sur l'effet
(recommandé) »**, dont le texte disait :

> *« `raise` et `summon` gagnent de quoi nommer la carte dont ils posent
> l'unité. L'Arbre est défini une seule fois, la carte de feu peut le viser, et
> toute carte future pourra invoquer une créature nommée. C'est un changement du
> moteur, avec son validateur, sa notation et ses tests. »*

**C'est son choix, pas ses mots** — la différence compte, et c'est elle qui est
écrite ici. Les deux autres sorties, qu'il a écartées, sont dans le tableau
ci-dessous.

**Les trois sorties :**

| | Ce que ça donne |
|---|---|
| ✅ **une clé sur l'effet** | `summon` et `raise` gagnent de quoi **nommer la carte** dont ils posent l'unité. L'Arbre est défini **une** fois, la carte de feu du §12 pourra le viser, et toute carte future pourra invoquer une créature nommée. C'est un changement du **moteur**, avec son validateur et ses tests |
| l'Arbre défini **deux** fois | la carte `tree` pour le nommer, et l'Animation qui continue d'imprimer sa créature. Aucun changement du moteur, **deux vérités à tenir d'accord à la main**, et rien ne verrait leur dérive sans un test écrit exprès |
| **pas de carte Arbre** dans ce lot | les dégâts seuls, l'arbre reste imprimé dans l'Animation, et la carte de l'Arbre part dans une story à elle |

⚠️ **Ce que ça ajoute au lot, et la story ne le disait pas** : une clé de plus
sur deux effets, sa vérification *(la carte nommée existe, elle imprime une
unité, et la partie la porte)*, un nom de problème, la phrase du joueur quand
une carte invoque une créature **nommée**, et les comptes du §8 de
[`Docs/moteur/reference.md`](../../Docs/moteur/reference.md).

---

### ⚠️ F — l'Animation et le Bois dur passent du blanc au vert

*Demandé par l'utilisateur le 2026-12-09, pendant le lot. **Ses mots, dans
l'ordre où il les a dits :***

> *« animation devrait être vert en fait , oon a dit druide vert croissance,
> invocation voir @artifacts/etudes/piste-classes-couleurs.md tu en penses
> quoi? »*

> *« futaie aussi »*

> *« ah mais futaie est déjà vert »*

**Et il a tranché les deux cartes qui restaient**, en choisissant *« Animation +
Bois dur »* parmi trois options qui lui ont été présentées, ainsi que le
découpage : **dans le lot de la 4.6**, puisqu'il créait déjà `awaken/3.json`.

**La raison, qui est la sienne.** L'axe de
[`piste-classes-couleurs.md`](./../etudes/piste-classes-couleurs.md) donne au
Druide **vert** *« Croissance, invocation »* et au Druide **blanc** *« Symbiose,
régénération »*. Planter du bois et en lever des créatures sont tous deux de la
croissance et de l'invocation.

| La carte | Avant | **Après** | Ce qu'elle fait |
|---|---|---|---|
| **Animation** `awaken` | 6 blanc | **6 vert** | lève les bois en créatures — *invocation* |
| **Bois dur** `hardwood` | 1 blanc | **1 vert** | plante un bois — *croissance* |
| **Futaie** `grove` | 4 vert | 4 vert, inchangée | plante neuf bois |
| **Arbre** `tree` | — | **3 vert** | la créature qui en sort |
| **Écorce** `bark` · **Cycle** `cycle` | blanc | **blanc, inchangées** | armer, repousser — *symbiose, régénération* |

#### ⚠️ Cette décision en renverse une autre, prise exprès le 2026-10-20

`packages/cards/classes.test.ts` portait, dans un commentaire :

> *« planter en nombre est une récolte, qui appartient au Druide vert ; le blanc
> plante un abri. Qui veut les deux joue deux couleurs. »*

**La raison tenait**, et l'utilisateur a tranché autrement. Le renversement est
écrit à trois endroits : ce commentaire, [`Docs/classes/druid.md`](../../Docs/classes/druid.md)
et ici. ⚠️ **Je ne lui ai montré cette décision antérieure qu'APRÈS avoir
appliqué la sienne**, et c'est l'ordre inverse du bon : une décision qu'on
renverse se montre **avant**.

#### ⚠️ Et une erreur de raisonnement de ma part, pendant cette décision

J'ai affirmé à l'utilisateur que *« deux cartes de couleurs différentes ne
peuvent jamais être dans le même deck »*, et j'en ai tiré que la Futaie et
l'Animation ne pouvaient pas cohabiter. **C'est faux**, et le §9.1 du PRD dit
l'inverse en une ligne : *« Le filtre est économique, jamais réglementaire. Rien
n'interdit de glisser dans son deck une carte qu'on aura du mal à lancer. »*

Je l'avais tiré d'un `grep` au lieu de lire la section. Ce que le §9.1 interdit
est que **deux classes** convergent vers le même deck. Et les cartes bicolores le
confirmaient déjà : une carte à 2 blanc + 2 noir serait injouable si un deck
était verroué sur une couleur.

**Rien dans le code n'en dépendait** — mais mon argument sur le prix de
l'Animation s'en servait, donc il était faux pendant une heure. L'utilisateur
m'a reprise deux fois.

---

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

**Lue correctement, la grille donne un arbre ≈ 4 cristaux**, et neuf arbres ≈ 36. Ce qui garde l'Animation jouable à 6 n'est donc **pas** une armure qui ne coûterait presque rien : c'est son **montage** — une Futaie à 4 verts un tour plus tôt, une activation par tour, l'adversaire jouant entre les deux, et un cas réaliste à un ou deux arbres.

**La leçon, et c'est pour ça que l'erreur reste écrite** : deux cartes au même prix ne forment une mesure que si tout le reste est égal. Ici il manquait un cristal par tour, et il suffisait de lire le fichier.

---

### ✅ G — toute carte qui invoque une créature montre ses dégâts et son armure

*Tranché par l'utilisateur le 2026-12-09. **Ses mots, entiers :***

> *« j'ai rien compris à ton méli mélo. D'abord animation a tjrs été un sort, tu
> le découvres maintenant?? c'est grave !!! Ensuite la carte indique qu'elle
> invoque des arbres 3/3 3 attaque 3 armure. point final. l'arbre reste une
> carte créature séparée, et chaque fois qu'on invoquera une créature via un
> sort on indiquera attaque/armure de cette manière. Et si le sort ne désigne
> pas une carte créature précise, on indiquera de la meme manière attaque /
> armure, sur le text de la carte on rajoutera des petites icones adéquates
> épéé / armure pour indiquer de quoi on parle en terme d'attaque et d'armure »*

**Ce que ça dit, et c'est une règle générale, pas un arbitrage sur l'Animation :**

| | La règle |
|---|---|
| **1** | **Toute carte qui invoque une créature montre ses dégâts et son armure.** Pas seulement l'Animation |
| **2** | **L'Arbre reste une carte créature séparée** — ce qui est déjà le cas |
| **3** | **Et ça vaut aussi quand le sort ne nomme aucune carte** : une carte qui imprime sa créature les montre de la même façon |
| **4** | **Des icônes épée et bouclier** diront lequel est lequel. ⚠️ **C'est l'écran, pas les feuilles** : `cards.fr.txt` est du texte pour un terminal, et **aucun caractère n'y est inventé**. Les icônes sont à l'interface de l'[Epic 5](../epics/EPIC-05-ecran-de-jeu.md) |
| **5** | **Le mot reste « Dégâts »** — sa décision **C** de la veille, tranchée deux fois. Il écrit « attaque » ici **en parlant**, et une décision ne se récrit pas sur une tournure orale. La relecture le lui signale ; s'il veut « Attaque », il le dira |

#### ⚠️ Et la question lui a été MAL POSÉE — il faut que ça se sache

La relecture lui a présenté le sujet en écrivant que *« l'Animation est devenue
un Sort »*. **C'est faux** : elle l'a **toujours** été — une carte est une
créature quand elle imprime une unité, et l'Animation n'en a jamais imprimé pour
elle-même ; ce qui a changé est que sa **créature** est devenue une carte à part.
C'est ce qui lui a fait répondre *« tu le découvres maintenant?? c'est grave »*.

**Un relecteur qui lira cette story doit savoir que la question était mal
posée**, sans quoi il lira sa réponse comme un reproche sur le code alors
qu'elle répond à un exposé faux.

#### ✅ Comment G est appliquée — **faite le 2026-12-09**

*Cette section disait, jusqu'à cette date, « ce que ce lot ne fait PAS
encore », et montrait l'Animation **sans** sa dernière ligne. Le travail était
fait et la story disait le contraire — mineur 19 de la passe 2, d'un cran
au-dessus à la passe 3 (constat 23).*

L'Animation dit maintenant :

```
Animation (awaken) — Sort — 6 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Animez vos bois sur cette case et ses voisines.
  Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.
  Chaque Arbre a 3 dégâts et 3 jetons d’armure.
```

**Et cette ligne est engendrée, pas écrite à la main** : les chiffres sont lus
sur la carte de l'Arbre à chaque lecture, donc elle **ne peut pas mentir** le
jour où ils changent. C'est la raison de ne pas l'avoir ajoutée à la phrase
dictée : une phrase à la main ne se recalcule pas, et c'est ce qui a coûté la
moitié des passes de la story 4.5.

`cardText(card, words, brought)` reçoit pour cela un **troisième paramètre** :
les cartes à lire, données comme la langue est donnée. Le paquet ne sait pas où
les cartes vivent *(ADR-20)*, et il ne l'apprend pas ici.

### ✅ La décision H — **les cartes qui impriment leur unité le disent aussi**

*Soumise à l'utilisateur par la relecture et **tranchée par lui le
2026-12-09** : il a choisi, parmi trois options qu'on lui a montrées avec leur
rendu, **« Ils affichent leurs défauts aussi »**. C'est la formulation de la
relecture, pas ses mots à lui — comme pour la décision E.*

**Ce qu'elle veut dire** : la règle de G s'applique **sans exception**. Un sort
qui pose une créature écrit ses dégâts et son armure, qu'il **nomme** une carte
ou qu'il **imprime** sa propre unité, et que la créature porte ces chiffres ou
qu'elle n'en ait aucun.

**Pourquoi il a fallu la poser.** Quatre cartes du dépôt posent une créature.
Les trois qui n'en nomment aucune — le **Cycle**, la **Nécrose**, la **Vieille
souche** — impriment leur propre unité, et **aucune ne porte `damage` ni
`armor`**. Elles avaient d'abord été écartées de G avec cette raison : *« leurs
étiquettes montrent déjà leurs chiffres »*. **C'était faux**, et la relecture
l'a mesuré sur les feuilles *(constat 22)* : l'étiquette des dégâts ne s'écrit
que quand la carte porte `damage`, celle de l'armure que quand elle porte
`armor`. Les trois ne disaient donc **ni l'un ni l'autre**, là où le chemin
nommé écrivait ces mêmes défauts en clair. Deux traitements opposés des mêmes
chiffres.

Ce que les **deux qui l'écrivent** disent maintenant — le Cycle, lui, n'écrit
rien, par l'exception de la section suivante :

```
Nécrose (necrosis) — Créature — 2 cristaux noirs
  Obstacle
  Jusqu’à la fin du tour adverse, chaque fois qu’un minion ennemi meurt :
    Un spore pousse sur une case libre qu’occupait ce minion : il bloque le passage et ne bougera jamais.
  Chaque spore a 1 dégât et aucune armure.
```

**Le nom de la créature, et comment il a été choisi.** Le glossaire dit que le
spore n'a **pas de mot à lui** — c'est une `UnitTemplate` vide. Plutôt
qu'inventer un nom, la ligne reprend **le mot que la carte emploie déjà dans sa
propre phrase** : *« un spore »* pour la Nécrose, *« une souche »* pour la
Vieille souche. Ces deux mots vivent dans la langue — `CardName.creature` —,
jamais sur la carte : un nom est du français, comme un genre.

**Absent, c'est le nom de la carte qui sert** — jamais son identifiant. ⚠️ **Et
aucune carte du dépôt n'est dans ce cas** : le **Cycle** n'en porte pas, et il
n'écrit **aucune ligne de chiffres**, par l'exception de la section suivante.
Ce paragraphe a donné le Cycle en exemple pendant une passe, *« la ligne reprend
alors le nom de la carte — Chaque Cycle a 1 dégât et aucune armure »*, **huit
lignes au-dessus de la section qui la retire** *(relecture du 2026-12-09,
constat 32 — et c'est le constat 29 une passe plus tard, pour la raison exacte
qu'il énonçait : la section écrite, le paragraphe du dessus oublié)*.

**Et le chemin est le même pour les deux sortes de cartes**, comme la relecture
l'a demandé : une seule fonction écrit la phrase, un seul modèle de langue
*(`summons.stats`)*. Deux codes qui écrivent la même phrase se contrediraient un
jour.

### ⛔ L'exception à H — **une carte qui pose une COPIE n'affiche aucun chiffre**

*Tranchée par l'utilisateur le 2026-12-09, après que la ligne engendrée a mis le
Cycle sous ses yeux. Ses mots sur la ligne elle-même :*

> *« ca n'a absolument aucun sens »*

*et sa raison, dans la même réponse :*

> *« on n'a pas besoin d'afficher sur cette carte les points de dégâts et
> d'armure puisque ce sont ceux de la créature ciblée »*

**La règle qui en sort** : une carte qui pose **une copie** d'une autre créature
n'écrit aucune ligne de chiffres, parce qu'ils sont ceux de la créature copiée
et qu'ils sont **inconnus au moment où la carte s'écrit**. H continue de
s'appliquer aux trois autres : l'Animation, la Nécrose, la Vieille souche.

#### ⚠️ Et ce que la relecture a demandé : la règle qui distingue les deux

**Mesuré, pas devine** — et c'est un test qui porte la mesure, pas cette
section : *« counts the cards that pose a creature, and which of them says its
numbers »*, dans `every-card.test.ts`.

| Ce que la carte fait | Combien | Dit-elle les chiffres ? |
|---|---|---|
| elle **nomme** la carte posée *(l'Animation nomme l'Arbre)* | **1** | oui, lus sur la carte nommée |
| elle **imprime** le corps qu'elle pose *(la Nécrose, la Vieille souche)* | **2** | oui, lus sur elle-même |
| elle pose une **copie** d'une autre créature *(le Cycle)* | **1** | **non** |

**Ce que j'ai choisi : une liste d'un seul nom dans le lecteur**, `COPIES`, avec
sa raison écrite à côté. **Et ce que j'ai écarté, avec pourquoi :**

| Ce que j'ai écarté | Pourquoi ça ne marche pas |
|---|---|
| **une règle lue sur la carte** — *« la carte identifie-t-elle ce qu'elle pose ? »* | c'est la bonne règle, et **le Cycle la passe** : son `summon` est écrit sans nommer personne, donc la donnée dit *« pose le corps que j'imprime »* — exactement ce que disent la Nécrose et la Vieille souche. **Rien dans le fichier ne dit « une copie »**, parce que le moteur n'a pas ce mot. Une règle lue sur la carte ne pourrait que se tromper |
| **un mot dans la langue** *(`CardName`)* | ce n'est pas du français : qu'une carte pose une copie est un **fait de jeu**, et une langue qui en déciderait ferait dire deux choses différentes à la même carte selon qu'on la lit en anglais ou en français |
| **un mot neuf sur l'effet du moteur** | c'est **la bonne réponse**, et c'est le travail de la story 4.7 — pas de celle-ci. L'écrire ici reviendrait à coder une story que l'utilisateur n'a pas encore validée |

⚠️ **Donc cette liste est datée, et elle a une condition de sortie écrite** : le
jour où le moteur sait dire *« une copie de la créature ciblée »*, le lecteur le
lit sur la donnée et la liste disparaît. C'est écrit sur elle, dans
`packages/card-text/src/text.ts`.

#### ⚠️ Et le défaut que cette ligne a révélé n'est PAS de cette story

Le `summon` du Cycle ne nomme personne, donc **le moteur pose aujourd'hui une
copie du Cycle lui-même**, et non une copie de la créature ciblée. C'est un
défaut du jeu qui dort depuis la story 3.15, et l'utilisateur l'a tranché le
2026-12-09 :

> *« La créature qui repousse est bien une créature identique à celle qui est
> morte !!! »*

**Il a sa story** — `STORY-4.7-invoquer-une-copie-d-une-creature.md`, écrite par
la relecture, en ⏳ **À VALIDER**. Rien n'en est codé ici.

---

### ✅ Le prix de l'Animation — **TRANCHÉ : 6 cristaux verts**

*Mesuré le 2026-12-09, puis proposé à l'utilisateur sous la forme de trois
options. **Il a choisi « Garder 6 verts », le 2026-12-09.** C'est sa décision,
mais ce ne sont pas ses mots — l'intitulé de l'option est de nous, comme pour la
décision E. Les six autres décisions de cette story, elles, le citent.*

⚠️ **Et la relecture a chiffré l'argument « monocolore » que j'avais avancé sans
le chiffrer.** Avant la décision F, *Futaie puis Animation* demandait **4 verts
puis 6 blancs** : deux couleurs, et un cristal gagné n'en prend qu'**une** par
tour, donc la ligne était un pari sur la consécration. Depuis F, c'est
**4 + 6 = 10 verts**, soit exactement `crystalCap`. **La ligne devient
mécaniquement sûre, pour environ un cristal d'écart.** C'est peu, et c'est réel.

Formule du §6.3 du PRD —
`2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement)` :

| La carte | La formule | Armure | Dégâts | Son prix |
|---|---|---|---|---|
| **Arbre** | **13** | **3** | **3** | 3 verts |
| **Cycle** *(le même corps)* | **13** | 0 | 1 | **3 blancs** |
| **Pavois** | 3 | **3** | 1 | 2 gris |
| **Cavalier** *(le plus cher)* | 27 | 0 | 1 | 4 gris |

**Ce que la mesure donne, et ma conclusion :**

1. **Les dégâts de 3 ne valent presque rien aujourd'hui.** Mesuré : **deux**
   créatures du dépôt portent une armure imprimée — le Pavois et l'Arbre
   lui-même. Contre tout le reste, un coup tue déjà en un. Leur valeur est pour
   **plus tard**, quand il y aura des cartes à armure.
2. **Un Arbre vaut donc ≈ 4 cristaux** : le corps du Cycle *(3 blancs)*, plus une
   armure de 3.
3. **Et l'Animation en lève jusqu'à neuf**, pour **6**.

**Ma proposition : garder 6 verts.** C'est l'argument de l'utilisateur lui-même,
du 2026-12-08, et la couleur ne le change pas — *« c'est une carte tres lente,
donc elle ne doit pas couter 9 et elle est dépendante des bois qu'aura fait
pousser le druide »*. Son prix réel est **1 ou 4 verts de bois, puis 6**, sur
deux tours au moins, avec une activation par tour.

⚠️ **Mais une chose a changé depuis qu'il a dit ça, et il doit le savoir** : le
Bois dur et la Futaie sont **de la même couleur** que l'Animation depuis la
décision F. Le montage ne demande donc plus de partager ses cristaux entre deux
couleurs, et un Druide tout vert dispose de ses dix cristaux pour n'importe
laquelle de ses cartes. **C'est plus souple, donc un peu plus fort.** S'il veut
corriger, le levier le plus propre reste **le nombre d'arbres**, qu'aucun effet
du moteur ne sait **limiter** aujourd'hui.

---

## Les tests attendus

- **Les dégâts** : un coup de 3 sur une armure de 5 laisse 2 jetons · sur une armure de 3 laisse la pièce debout à zéro *(question B)* · sur une armure de 2 la tue.
- **Et la bénédiction s'ajoute** : un Arbre béni retire **4**. ⚠️ **Avec un cas témoin** : le même Arbre sans Prêtre retire 3, sinon le test ne prouve pas que la bénédiction a servi.
- **Absent, c'est un** : toute pièce sans `damage` retire un jeton, comme avant. **Et un test qui casse `?? ONE_TOKEN` doit rougir nommément.**
- **La notation** : `/damage-3` s'écrit et se relit, et une position sans ce mot ne porte pas la clé.
- **Le validateur** : `damage: 0`, `damage: 1`, `damage: -1` et `damage: 1.5` sont refusés, chacun avec son nom de problème.
- **L'Arbre** : sa carte se lit dans les deux langues, son nom est confronté à `Docs/classes/druid.md`, et l'Animation l'amène — une partie où on joue l'Animation pose bien des `tree`.
- **Le seed** : **42 versions**, reproductible, et les trois versions d'`awaken` y sont.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %**, `npm run typecheck` et `typecheck:engine` à zéro, `npm run lint` à zéro, `npm run check-cards` sans problème, `npm run db:test` à 120.
- `Docs/moteur/reference.md` §2 porte `damage` et la notation `/damage-3`, **et le compte de §8 est mesuré, pas recompté**.
- Le glossaire de `language.md` porte **dégâts** → `damage`.
- Les deux feuilles `cards.en.txt` et `cards.fr.txt` sont refabriquées, et **l'Arbre s'y lit**.
- Le prix de l'Animation est **remesuré** et soumis à l'utilisateur.
