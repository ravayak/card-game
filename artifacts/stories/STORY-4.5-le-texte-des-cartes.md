# STORY-4.5 — Le texte des cartes, relu par l'utilisateur

## Statut : ✅ **DONE** — écrite le 2026-12-07 **après** le code, close le 2026-12-08

> ⚠️ **Elle est écrite après coup, et c'est un défaut assumé.** Le lot a été fait
> au fil d'une relecture de `packages/card-text/cards.fr.txt` par l'utilisateur,
> carte par carte, sans story ouverte. La relecture du lot l'a relevé — son
> bloquant 5 : *« Aucune ligne du lot B n'est écrite dans une story »*, et
> [`story-workflow.md`](../../.claude/rules/story-workflow.md) l'interdit
> nommément : **un commentaire de code ne compte pas.** Ce fichier existe donc
> pour que ses décisions soient **vérifiables** ailleurs que dans ma mémoire.

## En une phrase

L'utilisateur a relu les 38 cartes rendues en français, en a refusé trois, et
**treize** décisions en sont sorties — dont **trois** qui changent la même carte,
`awaken/2.json` *(D6, D7, D11)*. Le lot a reçu **trois** corrections de plus, de
moi, que la relecture a demandées : **seize** sections en tout, et le tableau
juste en dessous dit qui a tranché chacune.

*(Ce compte a été faux **quatre** fois, en quatre nombres différents — « six »,
« huit », « sept », « trois sur dix ». **Il ne s'écrit plus qu'ici et dans le
tableau**, et les deux se lisent d'un coup d'œil l'un sous l'autre.)*

## Les seize sections ci-dessous, et qui a tranché chacune

> ⚠️ **Ce compte a été faux quatre fois, en quatre nombres différents** —
> « six » ici, « huit » puis « sept » dans le compte rendu, « trois sur dix »
> dans ses doutes, et neuf titres dans le fichier *(mineurs 16, 39 et 74, aux
> passes 1, 3 et 9)*. Il est donc écrit une fois, en entier, et les deux colonnes
> disent **qui** a tranché : un arbitrage de l'utilisateur et une correction du
> développeur ne se valent pas, et les mélanger dans un seul nombre est ce qui
> rendait le compte impossible à vérifier.

| | **Tranchée par l'utilisateur** — treize | **Corrigée par le développeur** — trois |
|---|---|---|
| **D1** | la portée est une étiquette | |
| **D2** | les cartes sans portée n'en disent rien | |
| **D3** | « à N cases ou moins », en incise | |
| **D3 bis** | un choix long dans sa propre phrase | |
| **D3 ter** | | trois phrases qui disaient un mot du moteur |
| **D3 quater** | | l'incise en anglais, et une ligne morte |
| **D4** | une carte peut écrire son sort à la main | |
| **D4 bis** | | la phrase du Confesseur |
| **D5** | les deux phrases de l'Animation, dictées | |
| **D6** | `awaken/2.json` — l'Animation change de règle | |
| **D7** | les arbres marchent et encaissent, phrase récrite *(révisée par D11)* | |
| **D8** | tout sort de zone dit sa zone sur la carte | |
| **D9** | l'Incendie brûle, il ne détruit pas | |
| **D10** | un sort de zone s'active dès un seul bois | |
| **D11** | zone complète, armure 3, prix inchangé | |
| **D12** | l'Arbre devient une carte, un coup aura une force | |

*(Les noms ne sont pas renumérotés : `en.ts`, `fr.ts`, `text.ts` et
`dictionary.ts` renvoient à **D3**, **D3 ter**, **D3 quater** et **D4 bis** par
ces noms-là, et renuméroter ferait mentir quatre commentaires à la fois.)*

## Les décisions, et ses mots

### D1 — La portée est une étiquette, et elle n'a plus de phrase

Chaque créature imprimait **deux** lignes pour la même chose : l'étiquette
`Portée croix 1`, et une phrase censée l'expliquer. Trois formulations ont été
essayées et refusées :

| Ce qui était écrit | Ce qu'il a répondu |
|---|---|
| « A une portée de 1 case dans les quatre directions. » | *« a une portée de 1 case dans les 4 directions??? hein??? de quoi?? »* |
| « Tient ses 4 cases voisines. » | *« VIRE MOI Tiens ses 4 cases voisines !!! ca veut dire quoi ce charabia »* |
| « Frappe ses 4 cases voisines. » | *« MAIS CA VEUT DIRE QUOI???????? VIRE MOI Cette phrase »* |

**La règle que ça pose** : une portée se dit **comme un déplacement et une
armure** — une étiquette, sur la même ligne qu'eux. Les six modèles `reach.*`
sont **supprimés** des deux langues et de `PHRASES` : des modèles que personne
n'imprime seraient du code mort que le test de complétude ferait passer pour
vivant *(majeur 9 de la relecture)*.

⚠️ **Une citation attribuée à l'utilisateur a été supprimée du code à cette
occasion.** `fr.ts` et `text.ts` lui prêtaient, au 2026-11-13, d'avoir demandé
lui-même cette phrase explicative. Il ne reconnaît pas l'attribution : *« elle
vient pas de moi, elle vient de toi »*. La règle des stories dit qu'une phrase
non reconnue **sort de partout**, donc elle n'est reproduite nulle part, pas même
ici : c'est l'attribution qui est consignée, pas ses mots.

### D2 — Les cartes sans portée n'en disent rien

Six cartes n'impriment aucune portée : le Pavois, le Banneret, le Chambellan, le
Confesseur, le Héraut, le Fou du Roi. Elles perdaient donc la seule ligne qui le
disait. Question posée, sa réponse :

> *« ca va de soi qu'elles n'aient pas de portée non ou pas ? et certaines de
> ces cartes indiquent une portée comme le héraut "Une fois par tour,
> gratuitement : Donnez une activation à une unité amie jusqu'à portée 1 de
> cette pièce." et le confesseur : "Une fois par tour, gratuitement : Une case
> libre jusqu'à portée 1" celles qui n'ont pas besoin d'indiquer une portée
> n'ont pas besoin de le préciser »*

**La règle** : l'absence d'étiquette dit l'absence de portée. Et une carte dont
le **pouvoir** a une portée la dit déjà dans sa phrase — le Héraut écrit
« à 1 case ou moins de cette pièce » *(c'était « jusqu'à portée 1 » le jour où il
l'a écrit ; D3 l'a changé depuis)*.

### D3 — une distance se dit « à N cases ou moins », en incise

**Tranchée deux fois le même jour.** D'abord parce qu'« à portée 4 » annonce une
distance exacte là où c'est un maximum :

> *« C'est pas à portée X c'est jusqu'à une portée X »*

Cinq modèles français ont donc reçu « jusqu'à portée X ». **Et ça a abîmé cinq
phrases que personne n'avait relues** — la relecture les a trouvées : *« une case
libre que l'autre camp ne tient pas jusqu'à portée 3 de votre héros »* se lit
« ne tient pas jusqu'à une distance de 3 ». La question lui a été reposée avec
l'exemple, et il a choisi :

| | |
|---|---|
| **la tournure** | « à 3 cases ou moins de votre héros » — le maximum est dit, et sans le mot « portée » |
| **la place** | **en incise, entre deux virgules**, pour qu'elle ne coupe plus le groupe qu'elle qualifiait par erreur |

La seconde virgule tombe quand la phrase s'arrête là, et **c'est le point qui
la mange** : `sentence()` efface une virgule posée devant une ponctuation
*(`.replace(/,(\s*[.,;:])/gu, '$1')`)*, à un seul endroit.

*(Cette ligne disait, le 2026-12-07, que la virgule finale tombait par une règle
de **fin de chaîne**, `.replace(/,$/u, '')`. C'était faux, et cette règle-là
était du code mort — voir **D3 quater**.)*

*(Cette section affirmait aussi que **l'anglais n'était pas touché**. C'était un
jugement du développeur, écrit sans essai, et il était faux sur quatre cartes —
voir **D3 quater**.)*

### D3 bis — un choix long se dit dans sa propre phrase

Deux cartes restaient illisibles pour une raison de longueur, pas de mots : *Bois
dur* enchaînait **deux distances** dans un même groupe, *Piège* mettait **27
mots** avant son verbe. Question posée, avec l'exemple ; sa réponse : **« Oui, en
deux phrases »**.

**La règle, et elle se lit sur la donnée** : un choix est annoncé dans sa propre
phrase quand **un autre choix compte sa distance depuis lui**, ou quand il porte
**plus d'une** condition. La suite le reprend par « ce minion », « cette case ».
C'était déjà la forme de la *Vieille souche*, qui se lisait bien.

```
AVANT  Une case libre jusqu'à portée 1 d'un minion ami jusqu'à portée 4
       de votre héros devient un bois qui arrête les tirs.

APRÈS  Choisissez un minion ami, à 4 cases ou moins de votre héros.
       Une case libre, à 1 case ou moins de ce minion, devient un bois
       qui arrête les tirs.
```

### D3 ter — trois phrases qui disaient un mot du moteur, ou le contraire du jeu

Relevées par la relecture en jugeant les 38 cartes, et corrigées sans arbitrage
parce que ce sont des **fautes**, pas des tournures :

| Où | Ce qui était écrit | Pourquoi c'est faux |
|---|---|---|
| **Nécrose**, les deux langues | *« une case **libre** où **se tient** ce minion »* | une case où quelqu'un se tient n'est pas libre. Le moteur désigne la case du mort, **maintenant vide** : la phrase dit *« qu'occupait ce minion »* |
| **Nécrose** et **Vieille souche**, en anglais | *« **Summon Necrosis** on a square… »* | un verbe du code et un nom de carte donnés comme instruction, là où le français disait ce qui pousse. L'anglais est la **première** langue, il ne peut pas être plus pauvre que sa traduction |
| **Piège**, les deux langues | *« qui n'abrite personne »* · *« sheltering nobody »* | c'est `protectsNobody`, le mot du moteur — `board.sheltering()`, `rules.shelterRanks`, `shelterName` sont au glossaire. La phrase dit *« hors d'une forteresse »* et *« outside a fortress »* |

⚠️ **La troisième n'a d'abord été corrigée QU'EN FRANÇAIS**, et annoncée
entière dans le compte rendu : `en.ts` a gardé *« sheltering nobody »* une passe
de plus, dans la **langue de base** *(majeur 32 de la passe 3)*. Rien ne pouvait
le voir : le filtre des mots interdits de `every-card.test.ts` ne connaît ni
`shelter` ni `protect`.

### D3 quater — l'incise vaut pour l'anglais, et une ligne était morte

Deux corrections du développeur, toutes deux relevées par la passe 3 de la
relecture, et toutes deux des **fautes** : l'une dit le contraire de ce qui est,
l'autre décrit comme un mécanisme une ligne qui ne s'exécute jamais.

#### a) Quatre cartes anglaises portaient exactement la collision que D3 répare

D3 affirmait que l'anglais n'avait pas besoin de l'incise. **C'est faux** : la
collision n'est pas une affaire de langue, c'est un **ordre des mots** — une
condition **niée** ou **comparative** suivie d'une distance se lit de travers
dans les deux langues.

| La carte | Ce que l'anglais disait | Ce qu'un joueur lisait |
|---|---|---|
| **Blink** | *« empty and **not held by the other camp within 3 of your hero** »* | « pas tenue jusqu'à une distance de 3 » |
| **Retreat** | *« **further from every enemy within 2 of your hero** »* | « plus loin de chaque ennemi qui se trouve à 2 cases » |
| **Ram** · **Wildfire** | *« **carrying a fortress within 4 of your hero** »* | « une forteresse à 4 cases ou moins » |

`en.ts` porte donc la même incise que le français, et **nomme son unité** comme
lui : `', within {range, plural, one {# square} other {# squares}} of {from},'`.
« Choose a square that is empty and not held by the other camp, within 3 squares
of your hero. »

⚠️ **Ce n'est pas une décision de l'utilisateur, et ce n'en avait pas besoin.**
Il a tranché la **tournure** française sur un exemple français ; appliquer le
même ordre des mots à la langue de base est la **même** correction, pas un
second arbitrage. Et le critère de fin de cette story dit *« les 38 cartes se
lisent en français **et en anglais** »*.

**Trois modèles de plus ont suivi**, parce qu'ils disaient encore une distance
avec la tournure que D3 venait d'abandonner — `zone.shape.square`,
`zone.shape.unit` et `trigger.within` disaient *« jusqu'à portée N »*
*(mineur 41)*. **Aucune des 38 cartes ne les imprime aujourd'hui** ; c'était une
incohérence du dictionnaire, qui serait sortie le jour où une carte porterait
une zone en croix ou un déclencheur à portée.

**Et deux phrases françaises difficiles sont finies** *(mineur 38)* :

| La carte | Ce qu'elle disait | Ce qu'elle dit |
|---|---|---|
| **Repousser** | *« Repoussez une unité ennemie, à 4 cases ou moins de votre héros, d'une case. »* — le complément du verbe à onze mots de lui | *« Repoussez **d'une case** une unité ennemie, à 4 cases ou moins de votre héros. »* |
| **Retraite** | *« une case libre **plus loin de chaque ennemi** »* — plus loin **que quoi** ? | *« plus loin de chaque ennemi **que la case quittée** »*, ce que `awayFromEnemies` veut dire au glossaire |

#### b) `.replace(/,$/u, '')` ne s'exécutait jamais

`sentence()` portait deux nettoyages : effacer une virgule posée **devant une
ponctuation**, et effacer une virgule **en fin de chaîne**. D3 décrivait le
second comme le mécanisme qui ferme l'incise. **C'est le premier qui le fait**,
parce que `sentence()` reçoit toujours le point.

| Ce qui a été mesuré, suite entière | Résultat |
|---|---|
| casser `.replace(/,(\s*[.,;:])/gu, '$1')` | **8** rouges nommés, dont les deux feuilles commitées |
| supprimer `.replace(/,$/u, '')` | **0** rouge sur 2782 |
| poser un `throw` qui part si la chaîne finit par une virgule | **il ne part jamais** |

La ligne est donc **supprimée**, et le commentaire de `sentence()` dit pourquoi
elle n'a pas à revenir. ⚠️ **La couverture ne pouvait pas la voir** : un
`.replace` qui ne trouve rien s'exécute quand même, donc v8 la comptait à 100 %.
*« Une branche exécutée n'est pas une branche éprouvée. »* C'est le second code
mort de ce lot, après `target.range.of`, et le premier des deux que la relecture
a trouvé avant moi.

### D4 bis — la phrase du Confesseur dit ce que la carte achète

*(Cette décision était annoncée à tort comme faisant partie de D3 dans une
première version du compte rendu. Elle a la sienne — relecture, bloquant 19.)*

Le changement `freed` s'écrivait *« n'est plus tenue par l'autre camp »* : c'est
ce que le **moteur** fait, et ça ne dit pas au joueur à quoi ça sert. Or
contrôler une case veut dire une seule chose — **le héros adverse ne peut pas y
mettre les pieds** *(PRD §4.1)*. Donc ce que la carte achète est **une case où
votre héros peut aller**, et c'est ce qu'elle dit :

> « Une case libre, à 1 case ou moins de cette pièce, devient **accessible à
> votre héros** jusqu'à la fin du tour adverse, même si l'ennemi la tient. »

**Une seule carte pose ce changement**, le Confesseur, donc le modèle générique a
été récrit plutôt que de lui donner une phrase à elle.

### D4 — Une carte peut écrire son sort à la main

Deux cartes ont été jugées incompréhensibles pour une raison de **forme**, pas
de mots :

| Carte | Ce que les modèles du moteur donnaient | Son verdict |
|---|---|---|
| **Cycle** | trois conditions emboîtées, une par niveau | *« Ca ne veut strictement rien dire, on est d'accord.. Personne n'est capable de comprendre ce que fait cette carte »* |
| **Animation** | une phrase de vingt mots avant son verbe | *« Illisible également, à simplifier / corriger »* |

D'où **`CardName.spellSays`** : une phrase écrite à la main qui remplace **tout**
le sort d'une carte, dans chaque langue. Elle existe parce qu'un modèle du
moteur est générique et qu'une carte à tiroirs ne l'est pas — même raison
qu'`instead`, un cran plus haut.

⚠️ **Son prix est qu'elle peut mentir** : la phrase ne se recalcule pas quand la
carte change. **Plusieurs garde-fous le paient**, et c'est la relecture qui les a
fait écrire, un par passe : les littéraux des phrases *(bloquant 1)*, chaque
chiffre confronté à la donnée *(bloquant 1)*, la **forme** et les **mots** du
plateau *(majeur 22 de la passe 2 : neuf changements d'une seule clé ne faisaient
rougir personne, et `shape: star → cross` donnait **0** rouge sur 2781)*, la
**créature** que la carte imprime *(majeur 43 de la passe 4)*, et **la liste des
cartes** qui en portent une *(majeur 48 de la passe 5)*.

⚠️ **Leur compte n'est pas écrit ici.** Il l'a été, et il s'est fauxé **cinq
fois** dans cette seule story — « trois », « quatre », « deux cartes », « une
seule carte ». Il est désormais écrit **une fois**, avec le titre de chaque
garde-fou, dans [`Docs/moteur/lire-une-carte.md`](../../Docs/moteur/lire-une-carte.md),
et la **liste** est tenue par un test.

### D5 — Les deux phrases de l'Animation, dictées

> ⚠️ **La phrase a été récrite deux fois depuis** — **D8** lui fait dire sa
> zone, **D11** choisit la branche du patron. Ce qui est livré est le bloc
> plus bas, et la table du critère de fin le redit.

> *« choisissez une case jusqu'à portée 4 du héros , les bois voisins non
> occupés autour de cette case se transforment en créature (précise quelle
> créature) »*

Elles sont écrites telles quelles, à **trois** écarts près, tous les trois
demandés par la relecture :

| L'écart | Pourquoi |
|---|---|
| **« de votre héros »** et non « du héros » | dans un jeu à deux camps, « le héros » ne dit pas lequel |
| **les chiffres de la créature ne sont pas répétés** | ils sont déjà sur l'étiquette, juste au-dessus |
| **« à 4 cases ou moins » et non « jusqu'à portée 4 »** | la dictée précédait D3 ; sa tournure a changé après, et une phrase écrite à la main ne suit pas les modèles toute seule |

*(Le troisième n'était pas déclaré dans la première version de cette story, et il
est juste : c'est pour ça qu'il fallait le dire — relecture, mineur 27.)*

### D6 — ⚠️ L'Animation change de règle : `awaken/2.json`

> ⚠️ **Les valeurs de cette carte ont bougé après cette section** — D7, puis
> **D11**. La table du critère de fin dit lesquelles font foi.

**Avant**, la carte obligeait à cliquer **sur un bois** — son choix portait
`must: [hasGround]` et `name: wood`. Ni le validateur du moteur ni
[`Docs/classes/druid.md`](../../Docs/classes/druid.md) ne le demandaient : le
document dit *« Choisis une case »*, et avec une zone c'est **la zone** qui exige
le terrain, pas le choix.

**La conséquence a été mesurée par la relecture, et présentée à l'utilisateur
avant de trancher** :

> toute case à portée 4 devient cliquable ; sur une case nue, la zone ne touche
> rien, et le moteur **dépense les cristaux avant** de le constater
> *(`spell.ts` paie avant d'émettre `noSquareToTouch`)*. **Un clic raté coûte
> donc 6 cristaux blancs**, là où la version 1 le refusait gratuitement par
> `badChoice`.

Trois options lui ont été présentées — revenir à la version 1, garder la
version 2, ou garder la version 2 et faire refuser le coup par le moteur. **Sa
réponse : « Garder la version 2 ».**

**La règle que ça pose** : on choisit une case, pas un bois, et **un clic qui ne
lève rien est payé**. C'est la première carte du dépôt à porter une **deuxième
version** — une carte ne se modifie jamais —, donc le seed des cartes passe de 38
à 39 versions.

### D7 — ⚠️ Les arbres marchent, encaissent des coups, et la phrase est récrite

> ⚠️ **RÉVISÉE PAR D11, le même jour.** Cette section a fixé trois valeurs, et
> **deux ont changé dans la journée** : la zone *(croix → étoile)* et l'armure
> *(5 → 3)*. Elle est gardée parce qu'elle explique pourquoi l'historique du
> dépôt porte trois valeurs de zone. **Ce qui fait foi est la table du
> critère de fin**, en bas de ce fichier.

*Tranchée le 2026-12-08, après que la relecture a trouvé que la carte se
contredisait — son majeur 43.*

**Le défaut.** La phrase écrite à la main de D5 promettait des *« arbres qui
marchent »*, et `awaken/2.json` n'imprimait **aucun** `speed` : mesuré sur le
moteur, un arbre levé n'atteignait **aucune** case. Les deux lignes de la carte
se contredisaient à une ligne d'intervalle — l'étiquette n'affichait pas de
Déplacement, la phrase en promettait un.

**Les mots de l'utilisateur, en entier :**

> *« les arbres peuvent marcher d'une case, c'est un minion qui peut se déplacer.
> le texte de la carte n'est pas tres bon en soi. Il faut réécrire la phrase:
> Lève une futaie en arbres n'a pas de sens, une futaie est composée d'arbres, je
> voulais m'inspirer du seigneur des anneaux en utilisant le mot ent, transforme
> votre futaie en "ent" mais ca sonne mal. J'ai trouvé: "anime votre bois. Les
> arbres sont désormais des créatures qui peuvent désormais se déplacer et
> attaquer". par ailleurs Il faut leur donner 5 points d'armure au passage mais
> ils sont sensibles au feu, je ne sais pas comment on pourra implémenter ça mais
> il faudra pouvoir les faire mourir sur une boule de feu par exemple du
> magicien. Mais je pense que ce n'est pas implémenté encore dans le moteur
> cependant il faut noter l'idée au passage!! »*

**Et la phrase qu'il a confirmée ensuite**, après avoir retiré lui-même le
*« désormais »* qu'il avait tapé deux fois :

> *« anime votre bois. Les arbres sont désormais des créatures qui peuvent se
> déplacer et attaquer »*

**Donc c'est la CARTE qui a changé, pas la phrase.** Elle disait vrai avant la
donnée, et la donnée l'a rejointe :

| `awaken/2.json` | Avant | Après |
|---|---|---|
| `unit.speed` | **absent** — l'arbre n'atteint aucune case | **1** |
| `unit.armor` | 1 | **5** — ⚠️ **ramené à 3 le même jour, voir D11** |
| `unit.coverage` | croix 1 | croix 1, inchangé |

**Sa raison pour le verbe, et elle explique les deux mots du titre** : *« Lever
une futaie en arbres n'a pas de sens, une futaie est composée d'arbres »*. D'où
**animer**, et **bois** à la place de futaie. Il a essayé **ent**, du *Seigneur
des anneaux*, et l'a écarté lui-même : *« ca sonne mal »*.

**Ce qui part dans les deux langues**, après son arbitrage du 2026-12-08 sur les
deux écarts que j'avais déclarés :

```
Animation (awaken) — Créature — 6 cristaux blancs
  Portée croix 1 · Déplacement 1 · Armure 3
  Choisissez une case, à 4 cases ou moins de votre héros.
  Animez vos bois sur cette case et ses voisines.
  Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer.
```

*(L'étiquette et la première phrase ont changé après cette décision : **D8** fait
dire sa zone à la carte, **D11** rend l'armure à **3**. Le bloc ci-dessus porte
l'état livré.)*

| L'écart que j'avais pris | Ce qu'il a tranché |
|---|---|
| **la ligne du choix gardée** — *« Choisissez une case, à 4 cases ou moins de votre héros »* | **gardée.** Sans elle le joueur ne sait pas où cliquer, et les trente-sept autres cartes impriment la leur |
| **un complément qui décrivait la zone** — *« : celui qui se trouve sur cette case et autour d'elle, là où personne ne se tient »* | **retiré ce jour-là**, puis **remis sous une autre forme** : *« sur cette case et ses voisines »*. ⚠️ **D8 dit l'inverse de ce que cette case a annoncé pendant une journée** — *« une zone se montre, elle ne se décrit pas »* était ma lecture, et l'utilisateur l'a refusée : **tout sort de zone dit sa zone sur la carte**. Ce qu'il refusait était le détail des conditions, pas la zone |

**Et il a corrigé le nombre** : *« vos bois »*, au pluriel, parce que plusieurs
arbres se lèvent.

**L'anglais n'est pas une traduction mot pour mot** — la langue de base dit la
même règle avec ses propres mots : *« Bring your woods to life **on that square
and on its neighbours**. »* puis *« The trees are now creatures that can move and
strike. »* Le pluriel y est déjà dans *woods*.

*(Cette phrase a été citée sans sa zone — *« Bring your woods to life. »* —
pendant une journée : c'était son état avant **D8**. Trouvé par mon propre
balayage, le 2026-12-08.)*

#### ⚠️ Et le prix de la carte est à rejuger — une proposition, pas une décision

Un corps immobile à un jeton d'armure et un minion qui marche, frappe et encaisse
**cinq** coups — l'armure que D7 posait, **ramenée à 3 par D11** — ne valent pas
le même nombre de cristaux. **Mesuré le 2026-12-08
sur le moteur**, un carré de trois sur trois de bois libres sous le point visé :

| Ce qui a été mesuré | Le chiffre |
|---|---|
| arbres levés d'un seul coup, au mieux | **9** *(la case et ses huit voisines)* |
| ce que chacun portait **ce matin-là** | `{"coverage":{"shape":"cross","range":1},"speed":1,"armor":5}` — ⚠️ **`"armor":3` depuis D11** |
| la **seule** autre carte du dépôt qui imprime de l'armure | le **Pavois** : **2** cristaux gris pour armure **3**, déplacement 1, et il ne tient **aucune** case |
| ce que l'Animation coûte aujourd'hui | **6** cristaux blancs |

**Donc un seul arbre vaut déjà plus que le Pavois** — plus d'armure, et il tient
ses quatre voisines — et la carte peut en donner **neuf** pour six cristaux. Le
chemin existe dans le dépôt : la **Futaie** *(`grove`, 4 cristaux verts, même
classe)* plante du bois sur les huit voisines libres d'un minion, et le **Bois
dur** *(`hardwood`, 1 cristal blanc)* en plante un.

**Ma proposition était de monter le prix à 9 cristaux blancs. Il a choisi la
troisième sortie : rétrécir la zone.** Tranché le 2026-12-08.

| | Avant | Après |
|---|---|---|
| `spell.effects[0].zone.shape` | `star` — la case et ses **huit** voisines | **`cross`** — la case et ses **quatre** voisines |
| arbres levables d'un seul coup | **9** | **5** |
| le prix | 6 cristaux blancs | **6 cristaux blancs, inchangé** |
| l'armure | 5 | **5, inchangée** |

⚠️ **RÉVISÉE LE MÊME JOUR — voir D11, qui change DEUX des trois lignes
ci-dessus.** L'utilisateur est revenu à l'étoile quelques heures plus tard :
*« retire la forme de la croix finalement, il faut que ce soit une zone complète
autour, on réhaussera le prix de la carte s'il le faut »*, **et il a ramené
l'armure à 3** : *« Un arbre doit être solide donc 3 armure minimum »*.

| La ligne du tableau | Ce qui est **livré** |
|---|---|
| `zone.shape` — « `cross` » | **`star`** — jusqu'à **9** arbres |
| l'armure — « 5, inchangée » | **3** |
| le prix — « 6, inchangé » | **6, et c'est la seule ligne qui a tenu** |

Le tableau ci-dessus dit donc **ce qui a été essayé**. D7 est gardée parce
qu'elle explique pourquoi l'historique du dépôt porte trois valeurs de zone et
deux d'armure. **La table du critère de fin dit ce qui fait foi.**

#### 📌 Une idée notée, pas implémentée : les arbres sont sensibles au feu

*Ses mots, le 2026-12-08 — « il faut noter l'idée au passage!! » :*

> *« mais ils sont sensibles au feu, je ne sais pas comment on pourra implémenter
> ça mais il faudra pouvoir les faire mourir sur une boule de feu par exemple du
> magicien. Mais je pense que ce n'est pas implémenté encore dans le moteur
> cependant il faut noter l'idée au passage!! »*

**Le moteur ne sait pas le faire**, et il n'a même pas le mot : rien n'y
distingue un coup *de feu* d'un autre, et l'armure encaisse tous les coups de la
même façon. Il faudrait **une nature de coup** et **une faiblesse à cette
nature**, qui ferait sauter l'armure. C'est une story du moteur, et elle n'existe
pas.

✅ **Et l'idée est dans [`Docs/PRD.md`](../../Docs/PRD.md), §12** — portée par la
session de relecture le 2026-12-08, après que l'utilisateur l'y a autorisée :
*« tu peux éditer le fichier également maintenant je n'y touche pas »*. Je n'ai
rien écrit dans ce fichier moi-même.

**Et il a tranché où la faiblesse s'écrit : sur la créature, pas sur le sort qui
frappe.** Ses mots :

> *« le but est de créer des matchs up intéressants donc on aura des cartes
> sensibles au feu, donc on indiquera sur les cartes "sensible au feu / à la
> foudre ou ce qu'on veut" et on l'implémentera »*

> *« Ici les arbres sont sensibles au feu pour le moment »*

**Quatre choses y restent ouvertes** : la liste des éléments, ce que la faiblesse
fait exactement, comment une carte dit qu'elle frappe par le feu, et le prix.
Rien de tout ça n'est dans cette story : c'est une story du moteur.

### D8 — ⚠️ Tout sort de zone dit sur la carte qu'il est un sort de zone

> **Tranchée le 2026-12-08.** La règle n'a pas bougé depuis ; **ce que les
> cartes en disent, oui** — la zone de l'Animation a changé trois fois le même
> jour *(D7, puis **D11**)*, et sa phrase avec. Le tableau plus bas porte sa
> date.

*Tranchée le 2026-12-08, en **trois** temps. Ce qui compte est la règle finale,
écrite en premier ; le chemin est en bas, parce qu'il explique l'historique.*

#### La règle

> **Tout sort de zone dit sa zone sur la carte. Aucune exception.**
>
> La phrase commence par la ligne du choix, puis l'effet, puis la zone :
>
> ```
> Choisissez une case[, à X cases ou moins de votre héros].
> <ce que l'effet fait> … sur cette case et ses voisines
>                       … ou sur cette case et la zone représentée
> ```
>
> **Et la fin dépend de la forme** : *« ses voisines »* quand la zone est
> l'**étoile de 1**, donc les huit voisines ; *« la zone représentée »* sinon,
> parce qu'alors *« ses voisines »* serait faux.

**Ses mots, en entier :**

> *« Tu racontes n'importe quoi. ca cible rien. Relis la phhraese. Ca ne cible
> pas la zone. je pense que tuas rien compris non? LEs sorts de zone doivent
> préciser qu'ils sont des sorts de zone sur la carte, c'est pourtant clair.*
> *donc ca commence par " Choisissez une case, [à X cases ou moins de votre
> héros si nécessaire]. Anime vos bois .... sur cette case et ses voisines (si ce
> sont toutes les cases voisines) ou sur cette case et la zone représentée »*

**Et sa première phrase sur le sujet**, qui dit où le joueur voit la zone :

> *« je ne comprends pas, c'est un sort à effet de zone non? Donc animez vos
> bois non? la zone sera dessinée sur le board »*

#### Ce que les trois cartes à zone disent — état du **2026-12-08, après D11**

> ⚠️ **Ce tableau a porté trois lignes fausses pendant une journée**, parce que
> **D11** a ramené la zone de l'Animation à l'étoile après que D7 l'avait
> rétrécie. Il dit l'état **livré**.

**Mesuré** : `grep -rl '"zone"' packages/cards/` rend **quatre fichiers, trois
cartes**, **toutes les quatre en `star 1`**, et **aucune** carte ne porte de zone
sur un `summon` ni sur un `raze`.

| La carte | Sa forme | Sa phrase |
|---|---|---|
| **Écorce** *(`bark`)* | **étoile** de 1 — les huit voisines | *« Donnez un jeton d'armure à chaque unité amie **sur cette case et sur ses voisines**. »* — **inchangée** |
| **Futaie** *(`grove`)* | **étoile** de 1 | *« Chaque case libre parmi la case de ce minion **et ses voisines** devient un bois qui arrête les tirs. »* — **inchangée** |
| **Animation** *(`awaken/2`)* | **étoile** de 1 *(D11 — elle a porté une croix quelques heures sous D7)* | *« Animez vos bois **sur cette case et ses voisines**. »* — **récrite**, puis récrite une seconde fois quand la zone est revenue |

**Les trois cartes disent donc la première branche du patron**, puisque les trois
zones sont des étoiles de 1. **Aucune carte du dépôt n'emploie la seconde** —
*« et la zone représentée »* — et ce sont deux modèles et quatre assertions qui
la gardent vivante pour la première carte qui portera une autre forme.

⚠️ **L'Animation a été le seul cas où « ses voisines » aurait été faux**, le
temps qu'elle porte une croix : quatre voisines sur huit. Ce n'est plus vrai
depuis D11, et c'est pour ça que sa phrase a changé deux fois dans la journée.

#### ⚠️ Et le mot « zone » sort de la liste des mots interdits

`every-card.test.ts` refusait *« zone »* dans toute phrase de carte, avec
*« cible 1 »* et *« surveille »* : c'était un mot du code, et la première version
du lecteur en était pleine *(refusée le 2026-11-03)*. **Il n'en est plus un** :
l'utilisateur l'emploie lui-même comme mot du joueur, deux fois — *« c'est un
sort de zone !!! »* et *« la zone représentée »*. Le filtre le laisse passer
depuis le 2026-12-08 ; **les six autres mots restent interdits**.

#### ⚠️ Et le mot « touchée » est écarté

Pour remplacer la géométrie, on avait proposé *« chaque unité amie touchée »*.
Ses mots : *« Le mot touchée ne veut strictement rien dire »*. C'est le reproche
exact de [`parler-clair.md`](../../.claude/rules/parler-clair.md), et il vaut
aussi pour « visée », « concernée » et « désignée » : une phrase garde son
complément ou s'en passe, elle ne le déguise pas.

#### Le chemin, et deux consignes fausses

> ⚠️ Écrit ici parce que l'historique du dépôt montrera `bark` et `grove`
> touchées puis rendues, et six modèles supprimés puis remis. **Ce qu'une story
> garde est la règle de l'utilisateur, pas le chemin** — mais sans ce
> paragraphe, la relecture ne peut pas lire cet historique.

La session de relecture a relayé **deux** consignes qui n'étaient pas les
siennes, et les deux fois c'est l'utilisateur qui a rétabli :

| Ce qui a été relayé | Ce qu'il en a dit |
|---|---|
| *aucune carte ne décrit sa zone* — appliqué à l'Écorce et à la Futaie, six modèles supprimés | *« pourquoi tu veux retirer ça … c'est un sort de zone !!! »* — **tout rendu** |
| *la règle ne vaut que pour l'Animation, dont la phrase nomme déjà sa cible* | *« ca cible rien … LEs sorts de zone doivent préciser qu'ils sont des sorts de zone sur la carte »* — **une seule règle, sans exception** |

**Et ce qui restait à mesurer l'a été** : *faut-il un sixième modèle pour « la
zone représentée » ?* **Non** — `zone.shape.square` et `zone.shape.unit`
existaient déjà, et c'est **leur phrase** qui a changé : ils disent désormais
*« et la zone représentée »* / *« and the zone shown »*, la **seconde branche**
du patron, et **quatre assertions** les tiennent.

**Aucune carte du dépôt ne les atteint** — mesuré le 2026-12-08 : les **quatre**
fichiers à zone sont en `star 1`, donc les trois cartes disent la **première**
branche. Ils sont gardés pour la première carte qui portera une autre forme,
comme le mineur 45 l'a établi : un chemin vivant se garde et se tient par un
test.

> ⚠️ **Ce paragraphe a dit l'inverse pendant une journée**, au présent et trois
> fois : *« la seule carte à zone non étoilée est l'Animation »*, *« ils disent
> encore "et les cases en croix à 2 cases ou moins" »*, *« je ne les ai pas
> touchés »*. Les trois étaient vrais avant **le mineur 53 de la passe 5** *(qui
> les a fait récrire)* et avant **D11** *(qui a rendu l'Animation à l'étoile)*.
> C'est le **majeur 57 corrigé à un seul de ses deux endroits** — majeur 71 de
> la passe 9.

### D9 — ⚠️ L'Incendie brûle, il ne détruit pas

*Tranchée le 2026-12-08. **Ses mots :***

> *« bien sinon Choisissez une case qui porte un bois, à 4 cases ou moins de
> votre héros.*
> *Détruisez ce bois. => Brulez ce bois. »*

**Ce qui part :**

```
Incendie (wildfire) — Sort — 1 cristal rouge
  Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros.
  Brûlez ce bois.
```

En anglais, avec son propre verbe : *« Choose a square carrying a wood, within 4
squares of your hero. »* puis *« Burn that wood. »*

**L'accent circonflexe est de moi** : il ne l'a pas tapé, et le français le
demande. *« qui porte »* est **son** mot, là où le modèle générique dit *« qui
contient »*.

#### ⚠️ Et c'est `spellSays`, pas `instead` — mesuré, contre la consigne reçue

La session de relecture demandait un `instead` sur `raze`, comme le Mur de force.
**Essayé, et la carte perdait sa ligne du choix** : `instead` remplace le modèle
de `raze`, et ce modèle **porte le choix à l'intérieur de sa phrase** —
`'Détruisez le terrain {vowel}{where}.'`. La carte entière tombait à une seule
ligne, *« Brûlez ce bois. »*, et le joueur ne savait plus où cliquer. Or sa
dictée porte **deux** phrases. Seul `spellSays` les écrit.

**Donc l'Incendie est la troisième carte à écrire son sort à la main**, avec le
Cycle et l'Animation — et elle en paie le prix comme elles : ses chiffres et ses
mots sont épinglés dans les garde-fous de `every-card.test.ts`, nommés un par un dans [`Docs/moteur/lire-une-carte.md`](../../Docs/moteur/lire-une-carte.md).

#### ⚠️ Et deux comptes étaient faux, dont un AVANT ce lot

| Le compte | Ce qui était écrit | Ce qu'il en est |
|---|---|---|
| les cartes qui portent un `instead` | *« une seule carte … le Mur de force »*, dans `language.md` **et** `lire-une-carte.md` | **trois** : le **Mur de force** *(`unground`)*, la **Nécrose** et la **Vieille souche** *(`summon`)*. **Faux depuis le 2026-11-05**, sans aucun rapport avec ce lot |
| les cartes qui écrivent leur sort à la main | *« deux »* | **trois**, avec l'Incendie |

**Et un test les tient désormais**, parce que trois documents les recopiaient à la
main : `every-card.test.ts`, *« names every card that writes its own sentence, and
every card that replaces one word »*, épingle les **deux** listes dans les
**deux** langues. **Il a trouvé la faute dans la minute où il a été écrit** —
j'épinglais `['force-wall']` d'après les documents, et il a rendu
`['force-wall', 'necrosis', 'old-stump']`.

### D10 — ⚠️ Un sort de zone s'active dès qu'**un seul** bois est dans la zone

*Tranchée le 2026-12-08, en réponse à un constat de la relecture — **le 54 de la
passe 5**, qu'elle écarte sur cette décision.*

**Le constat.** Depuis D5, la phrase de l'Animation ne dit plus ses deux
conditions — la case doit être **libre** et **porter du terrain**. Le relecteur
notait qu'un clic raté coûte **six cristaux** et que le joueur ne peut pas le
prévoir depuis le texte.

**Sa réponse, en entier :**

> *« je ne suis pas d'accord, c'est un sort de zone, est ce que tu vas te le
> mettre dans le crane .? S'il y a au moins un bois dans la zone ca l'active! »*

**Donc la phrase ne bouge pas.** Un sort de zone s'active dès qu'**un seul** bois
libre se trouve dans la zone, et c'est assez clair pour lui : il n'y a pas de clic
raté à craindre dès qu'il y a du bois autour de la case visée.

⚠️ **Le constat 54 est donc écarté sur sa décision, pas sur un avis de
développeur**, et il ne se rouvre pas.

### D11 — ⚠️ La zone redevient complète, l’armure tombe à 3, et le prix reste à 6

> ✅ **C'est la dernière décision sur les valeurs de cette carte**, au
> 2026-12-08. Elle **révise D7** sur la zone et sur l'armure, et ne touche ni
> la vitesse ni la portée des arbres. La table du critère de fin la recopie.

*Tranchée le 2026-12-08. **Elle révise D7**, qui avait rétréci cette zone le même
jour ; D7 est gardée parce qu'elle explique pourquoi l'historique porte trois
valeurs.*

**Ses mots :**

> *« et retire la forme de la croix finalement, il faut que ce soit une zone
> complète autour, on réhaussera le prix de la carte s'il le faut »*

| `awaken/2.json` | D7, essayé | **D11, livré** |
|---|---|---|
| `spell.effects[0].zone.shape` | `cross` — quatre voisines | **`star`** — les **huit** voisines |
| arbres levables d'un seul coup | 5 | **9** |
| `unit.coverage.shape` *(la portée d'un arbre)* | `cross` 1 | **`cross` 1, inchangée** |
| `unit.armor` | 5 | **3** — *« Un arbre doit être solide donc 3 armure minimum »*, voir ci-dessous |
| `unit.speed` | 1 | **1, inchangé** |
| `cost` | 6 blancs | **6 blancs, inchangé** — voir ci-dessous |

⚠️ **Deux fois le mot `cross` dans ce fichier, et un seul a changé.** La
**zone** est celle du sort — combien de bois s'animent ; la **portée** est celle
d'un arbre — ce qu'il tient autour de lui, l'étiquette *« Portée croix 1 »*. Il
parle de la zone : *« une zone complète autour »*. Toucher l'autre donnerait des
arbres qui tiennent huit cases chacun, ce qu'il n'a jamais demandé.

**Et la phrase retombe dans le cas général** *(D8)* : une étoile de 1 **est**
toutes les cases voisines, donc la première branche de son patron s'applique, comme
pour l'Écorce et la Futaie. *« Animez vos bois **sur cette case et ses
voisines**. »* — elle a dit *« la zone représentée »* le temps qu'elle porte une
croix.

**`awaken/1.json` est intacte**, `armor: 1` et sa zone comprises : une carte ne se
modifie pas. Et **v2 reste une version distincte de v1**, mesuré clé par clé —
trois différences : `unit.armor` *(1 → **3**)*, `unit.speed` *(absent → 1)* et
`spell.choices[0]` *(v1 exige `hasGround` et `name: wood`, v2 n'exige rien)*.

#### ⚠️ L'armure tombe à 3, et le prix reste à 6 — ses deux arbitrages

*Le même jour, après que j'ai proposé **9 cristaux blancs**. **Il refuse le
chiffre, et il retourne mon propre argument contre lui.** Ses mots :*

> *« c'est une carte tres lente, donc elle ne doit pas couter 9 et elle est
> dépendante des bois qu'aura fait pousser le druide. On va générer des arbres
> qu'il faut définir. Un arbre doit être solide donc 3 armure minimum. au
> passage. »*

**Mon argument était que le montage retient la carte SOUS le plafond ; le sien est
que cette lenteur interdit de la payer le haut de l'échelle.** Une carte qui
demande une à deux cartes et autant de tours avant de se jouer ne peut pas, en
plus, coûter 9. **Et il pose un plancher pour l'arbre** : *« 3 armure
minimum »*.

| | Avant | **Après** |
|---|---|---|
| `unit.armor` | 5 | **3** |
| `cost` | 6 blancs | **6 blancs, inchangé** |

#### La mesure refaite sur l'état livré — étoile de 1, armure 3

Formule du §6.3 du PRD —
`2 × (cases contrôlées) + 2 × (portée max) + 3 × (déplacement)` — sur les
**19 créatures du dépôt** :

| La carte | La formule | Son armure | Son prix |
|---|---|---|---|
| **un arbre de l'Animation** | **13** | **3** | — |
| **Cycle** *(le même corps, sans armure)* | **13** | 0 | **3 blancs** |
| **Pavois** | 3 | **3** | **2 gris** |
| **Bouffon** | 3 | 0 | **2 gris** |
| **Cavalier** *(le plus cher de la formule)* | 27 | 0 | 4 gris |

**Un arbre vaut le corps du Cycle plus de l'armure** — vrai clé par clé — et la
grille le met **autour de 4 cristaux**. L'Animation en lève jusqu'à **neuf**, soit
**≈ 36**.

> ⚠️ **Ce paragraphe a conclu l'inverse pendant une journée** : *« l'armure 3 ne
> coûte presque rien dans le dépôt — le Pavois et le Bouffon ont le même corps
> et le même prix »*, et un arbre à ≈ 3. **La relecture l'a mesuré faux**
> *(passe 6)*, et la leçon vaut plus que le chiffre : **deux cartes au même prix
> ne forment une mesure que si tout le reste est égal.**
>
> | Pourquoi la paire ne mesure rien | Le fait |
> |---|---|
> | le Bouffon **n'est pas** le Pavois sans armure | `jester/1.json` imprime `gives: { crystalsIfHeroStayed: 1 }` — **un cristal par tour**, et la formule porte un terme `+ effets` |
> | « même prix » n'est pas une comparaison contrôlée | **six** cartes sont à la formule 3 et coûtent **2, 2, 2, 3, 3, 4** gris |
> | un point ne fait pas une règle | le dépôt n'a que **deux** créatures à armure imprimée, dont celle qu'on juge |

#### ⚠️ Ma réponse : **6 tient**, et ce n'est pas le prix qu'il faudrait borner

**Oui, 6 tient** — c'est une mesure, pas un soulagement, et voici ce qu'elle
donne exactement :

| Le cas | Ce que la carte rend | Ce que ça vaut |
|---|---|---|
| **sans préparation** — un ou deux bois traînent près de la case | 1 à 2 arbres | **4 à 8** cristaux : 6 est **juste** |
| **après une Futaie** *(4 verts, un tour plus tôt)* | jusqu'à **9** arbres | **≈ 36** : 6 est **très bon marché** |

**La carte se paie sur son cas réaliste**, et c'est exactement son argument : son
prix réel est **4 verts + 6 blancs sur deux tours**, avec une activation par
tour et l'adversaire qui joue entre les deux. Les arbres arrivent **inertes**
*(`spell.ts`)*, et le Druide **détruit son propre abri** pour les obtenir — une
case qui portait un bois n'abrite plus personne, et un tir y touche de nouveau
qui s'y tient.

*(Cette dernière phrase disait « un bois qui n'arrête plus les tirs », et
c'était faux — mineur 61 de la passe 6 : la case **arrête toujours les rayons**,
puisqu'un arbre s'y tient et que toute unité les arrête. Ce qu'elle perd est son
**abri**. Les deux mots sont au glossaire.)*

⚠️ **Et mon verdict tient sur le montage, pas sur l'armure.** C'est la
correction de la passe 6 : *« 6 tient »* reste vrai, mais la raison est le prix
**total** de la manœuvre et sa lenteur, pas une armure bon marché — elle ne
l'est pas.

⚠️ **Mais le levier qu'il n'a pas encore employé n'est pas le prix : c'est le
NOMBRE d'arbres.** Il a refusé de monter le prix *(D11)* et de rétrécir la zone
*(D11 révise D7)* ; la troisième sortie serait de **borner le nombre d'arbres
qu'un seul sort lève**, indépendamment de la taille de la zone. **Aucun effet du
moteur ne sait le faire aujourd'hui** — une zone touche toutes les cases qui
remplissent ses conditions, et rien ne compte. C'est une question de jeu, et je ne
l'ai pas tranchée : **le `cost` n'est pas touché.**

### D12 — ⚠️ L'Arbre doit devenir une carte, et un coup doit avoir une force — **story 4.6**

*Tranché le 2026-12-08. **Ses mots :***

> *« Il n'y a pas de dégats dans ce jeu, donc rien à calculer. L'armure est un
> nombre de jetons, et un coup en retire un. Donc c'est un manque.*
> *Et non, aucune carte ne peut retirer de l'armure aujourd'hui.=> ca c'est un
> bug. Une créature doit pouvoir retirer de l'armure a une autre créature et on
> doit choisir le nombre de points d'armure en fonction de la créature. Un arbre
> qui tape fait plus mal qu'un humain avec un coup d'épée...*
> *L'arbre doit être créé comme carte, et pourrait estimer son cout à 3 verts :
> arbre qui inflige 3 points de dégats et à 3 points d'armure*
> *S'il faut créer une story juste après celle-ci pour la prise en compte des
> dégats et la création de la carte alors il faut le faire »*

**C'est la story
[4.6](./STORY-4.6-les-degats-et-la-carte-de-l-arbre.md)**, écrite le
2026-12-08 par la session de relecture, en ⏳ **À VALIDER**. **Rien n'en est fait
dans ce lot**, et rien n'en est décrit ici : deux descriptions divergeraient.

## Ce qui n'est pas dans cette story

- **le prix du Héraut** : 4 cristaux gris pour donner une activation gratuite
  chaque tour, dans un jeu à **une** activation par tour. À mon avis il est trop
  **bas**, pas trop haut. L'utilisateur n'a pas tranché, et aucune ligne du dépôt
  ne bouge d'ici là.
- **le moteur** : faire refuser un sort dont la zone est vide, au lieu de le
  payer, est la troisième option qu'il a écartée aujourd'hui. Si elle revient,
  c'est une story du moteur, pas du texte.

## Critère de fin

Les 38 cartes se lisent en français et en anglais, `cards.fr.txt` et
`cards.en.txt` sont à jour, les chiffres, la **créature**, la **forme** et **la
liste** des phrases écrites à la main sont tenus par des tests, le seed des cartes
suit la donnée, et la relecture du lot est close.

### Les six valeurs de l'Animation — **ce qui fait foi**, au 2026-12-08

> ⚠️ **Six valeurs de jeu ont changé dans la journée**, trois pour la zone et
> deux pour l'armure, et c'est ce qui a rendu cinq phrases de cette story fausses
> l'une après l'autre *(passes 5 et 6 de la relecture)*. Ce tableau est l'endroit
> où l'on regarde, et chaque décision ci-dessus porte sa date.

| Ce que la carte porte | Sa valeur | La dernière décision qui l'a fixée |
|---|---|---|
| `spell.effects[0].zone.shape` · `range` | **`star` 1** — la case et ses huit voisines, jusqu'à **9** arbres | **D11** — elle révise D7, qui l'avait mise en croix |
| `unit.armor` | **3** | **D11** — *« 3 armure minimum »* ; D7 l'avait mise à 5 |
| `unit.speed` | **1** | **D7** — inchangée depuis |
| `unit.coverage.shape` · `range` | **`cross` 1** — la portée d'un arbre | **jamais changée** ; ce n'est pas la zone, et aucune décision ne l'a touchée |
| `cost` | **6 blancs** | **D11** — il a refusé les 9 proposés : *« c'est une carte tres lente »* |
| sa phrase | *« Animez vos bois sur cette case et ses voisines. »* | **D8** pour la règle, **D11** pour la branche — une étoile de 1 **est** toutes les voisines |

✅ **Le prix est tranché** *(D11)* : la mesure a été faite — neuf arbres d'un seul
coup, un arbre ≈ 4 cristaux —, j'ai proposé **9**, et l'utilisateur a **refusé**,
parce que la carte est lente et dépend du bois que le Druide a planté. Elle garde
ses **6** cristaux blancs.

✅ **Les trois cartes à zone sont tranchées** *(D8)* : l'Écorce et la Futaie
gardent leur phrase, l'Animation reprend la sienne, et les trois disent la
**première** branche du patron puisque les trois zones sont des étoiles de 1.

✅ **Et `zone.shape.square` et `zone.shape.unit` sont récrits** sur la seconde
branche — *« et la zone représentée »* — et tenus par **quatre** assertions
*(mineur 53 de la passe 5)*. **Aucune carte ne les atteint**, mesuré : les quatre
fichiers à zone sont en `star 1`. Ils sont gardés pour la première carte qui
portera une autre forme.

*(Cette section a dit le contraire des deux lignes ci-dessus pendant une journée :
« l'utilisateur a choisi de rétrécir la zone à la croix », et « je ne les ai pas
touchés ». Les deux étaient faux — majeur 57 de la passe 6.)*
