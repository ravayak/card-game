# Le Druide — *faire pousser* · **PROPOSITION**

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **il traverse les forêts sans rien payer**

*(Tranché par l'utilisateur le 2026-10-17. Il **remplace** « il pose une créature à côté d'un de ses minions », qui n'a jamais été codé.)*

**Une forêt ne le retient pas.** Là où n'importe qui met plusieurs tours à sortir d'un sous-bois, lui en sort pour **rien** — zéro activation.

| | |
|---|---|
| **Ce qu'il coûte** | **rien**, et il n'y a **rien à activer** : le sol sous ses pieds ne le retient pas, c'est tout |
| **Où** | sur les cases de **forêt** — le terrain que ses propres cartes font pousser |
| **Codé ?** | **oui**, story 3.18 — le crochet dit *« ce héros sort gratuitement d'un terrain qui s'appelle `wood` »*, et le mot vit dans la table des classes, jamais dans une règle. ⚠️ **Un bois sans nom le retient comme tout le monde** : tous ceux écrits avant la story 3.16 sont anonymes |

> **Rappel de la règle qu'il contourne** *(PRD §3.1, actée le 2026-09-26)* : certaines cases sont **dures à quitter**, et plus elles le sont, plus la pièce y reste longtemps. Mesuré sur une case difficile à 3, avec une activation par tour :
>
> ```
> tour 1 : il essaie de partir → il ne bouge pas
> tour 2 : il essaie encore    → il ne bouge pas
> tour 3 : il part enfin
> ```
>
> **Le Druide, lui, part au premier.**

**C'est son kit qui fait sa carte.** Il fait pousser du bois — *Bois dur* en blanc, *Futaie* en vert —, et il est le seul à y circuler. Il façonne le plateau et il en devient le propriétaire : ses forêts gênent l'autre et pas lui.

**Et c'est un trait entièrement passif** : rien à cliquer, rien à déclencher. Le joueur le voit parce que des cases s'allument pour lui qui ne s'allumeraient pour personne d'autre.

## Son pouvoir — **il immobilise**

Il ne tue pas : il **immobilise** — un *root*. L'unité visée **ne peut plus marcher**, et rien d'autre : elle frappe toujours, et **elle tient toujours ses cases**.

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Sa portée** | **une étoile de portée 2 — 16 cases** *(tranché le 2026-10-15)* |
| **Combien de temps** | **la pièce ne joue pas son prochain tour** *(ACTÉ le 2026-10-17)* — la même durée que l'endormissement du [Prêtre](priest.md) : ce qui sépare les deux est leur force, pas leur durée |
| **Ce qu'il tient** | **ces 16 cases** — un héros tient exactement ce que son pouvoir atteint |

> ⚠️ **Il était à 24, il descend à 16** *(le 2026-10-15)*. Une étoile de portée 3 ferme **24 cases**, plus d'un tiers du plateau — mesuré le jour où la portée du pouvoir est devenue aussi ce que le héros tient. C'était trop pour un héros qui ne tue personne.
| **Codé ?** | **oui**, story 3.13 — une étoile de 2, et le changement qui manquait existe : `cannotWalk` retire **le pas seul**, **jusqu'à son prochain tour**. *(Pas `snare` : ce mot est la carte du Chasseur.)* |

> ### Immobiliser n'est pas endormir
>
> Le Druide immobilise, le [Prêtre](priest.md) endort, et **c'est le contrôle qui les sépare** :
>
> | | Ce que la pièce ne peut plus faire | Tient-elle encore ses cases ? | Force |
> |---|---|---|---|
> | **immobiliser** *(le Druide)* | **marcher**, et rien d'autre | **oui** — elle gêne encore | le **moins** fort |
> | **endormir** *(le Prêtre)* | marcher **et** frapper | **non — elle ne ferme plus rien** | le **plus** fort |
>
> **Donc l'échange est juste** : le Druide a le plus faible des deux, à la plus longue portée ; le Prêtre le plus fort, à la plus courte.

⚠️ **Le Druide ne peut tuer personne avec son pouvoir.** Donc il ne peut jamais achever le héros d'en face d'un coup : il gagne **par le mat**, ou par la sanction de fin de tour qu'il provoque.

---

## Ses cartes

### Druide blanc — *ce qui pousse tient*

Il fait pousser du **bois**, et le bois tient : il arrête les projectiles, il **abrite** ce qui s'y tient, et il ne s'en va pas. Au bout, il se lève et il marche.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Racines** `roots` | 1 blanc | Une unité **ennemie** ne peut plus avancer jusqu'à ton prochain tour. **Elle frappe toujours, et elle tient toujours ses cases** : on la cloue au sol, on ne l'endort pas |
| **Écorce** `bark` | 2 blanc | Chacune de tes unités sur une case que tu choisis **et sur ses voisines** gagne un jeton d'**armure** — **le héros compris**, s'il est dans le carré |
| **Gardien du bosquet** `grove-warden` | 4 blanc | **Une créature** : 1 d'armure, elle tient ses quatre voisines — et **une fois par tour, gratuitement, elle fait pousser un bois** sur une case vide voisine |

> **Ce que fait un bois, exactement** *(mesuré dans le moteur le 2026-10-03)*. Il fait **deux** choses, et la seconde est la plus forte : le rayon ne passe pas derrière, **et celui qui se tient dedans n'est pas atteignable de loin** — le rayon s'arrête *avant* la case. Seule une unité **voisine** l'atteint. C'est la différence avec un corps : un corps arrête aussi le rayon, mais **sa case est atteinte**, parce qu'on tire *sur* l'obstacle.

> ⛔ **Le Cycle a changé de classe, de couleur, de prix et de règle — story 4.7, le 2026-12-09.** Il était **blanc à 3** et il est **vert à 4** : il ne recycle que des créatures **à mana vert**, donc une carte blanche qui agit sur du vert aurait obligé à consacrer deux couleurs pour en profiter.
>
> **Et la carte a été refaite, pas corrigée.** L'ancienne disait *« une créature identique à celle-ci pousse sur sa case au début de ton tour suivant »*, et l'utilisateur l'a relue le 2026-12-09 : *« Bref tout est faux et extremement mal concu. »* Quatre fautes, une seule cause — **elle imprimait un corps dont elle ne se servait que comme modèle**, donc elle s'affichait « Créature », avec la portée et le déplacement de ce qu'elle faisait pousser. Le moteur, lui, posait une copie **du Cycle lui-même**.
>
> **Les trois paragraphes qui suivent parlent de cette carte-là**, celle d'avant, et ils sont gardés parce que son défaut d'auto-alimentation reste une leçon. *(Cette ligne renvoyait à une section « ce que l'ancien Cycle a appris » qui n'a jamais été écrite — relecture du 2026-12-10, mineur 6.)*

> ✅ **L'ancien Cycle veillait deux de tes tours** *(tranché le 2026-10-19, avec la relecture de la story 3.15)*. Ce document ne lui donnait **aucune durée**, alors que ses deux voisines du même trio en ont une — et c'est ce document qui était incomplet, pas la donnée.
>
> *« Cycle veille deux de tes tours, et reste à 3 cristaux blancs. »* Le raisonnement : *Nécrose* vaut **2** pour **un** de tes tours ; un cristal de plus achète un tour de plus. *Vieille souche*, à **4**, troque la date contre la vie d'une pièce. L'échelle des trois reste lisible.
>
> **Sans date, la carte se nourrissait d'elle-même.** La créature qu'elle pose est une de tes unités : sa mort relance la carte, qui en repose une au tour suivant. Jouée telle quelle, elle a produit **une créature par tour pendant douze tours** pour trois cristaux payés une fois, et la seule réponse d'en face était de ne plus tuer ce qu'elle posait.

> **Le kit est un seul plan, pas six cartes** *(ACTÉ le 2026-10-03, revu le 2026-10-20 quand la Futaie est passée au vert)*. *Bois dur* plante un bois et le *Gardien* en pousse un par tour gratuitement — et l'**Animation** les lève tous et les fait marcher. C'est le combo du blanc du Druide, et il se voit venir pendant des tours : les bois sont sur le plateau, visibles, avant que la carte qui les anime ne sorte.
>
> **Et l'Animation se borne elle-même** : tes bois t'aveuglaient l'adversaire ; en les levant, **tu perds ton écran**. Tu échanges une forêt qui coupe les lignes de tir contre des corps qui tiennent des cases. Ce n'est pas un gain gratuit, c'est un changement de nature.

> **Trois boutons de réglage, nommés d'avance.**
>
> - ✅ **Bois dur reste à 1** *(confirmé par l'utilisateur le 2026-10-12, à l'essai)*. Le monter à 2 rendrait la *Futaie* — passée au vert depuis — cinq fois plus efficace par bois, et Bois dur ne se jouerait plus. Le levier de débit n'est pas là : c'est le prix de l'**Incendie**, qui détruit un bois — et il est à **1 rouge** depuis la 3.16.
> - ✅ **Futaie passe de 3 à 4** *(tranché par l'utilisateur le 2026-10-11, confirmé à l'essai le 2026-10-12)*. À 3, huit bois d'un coup pour trois cristaux écrasait Bois dur et toutes les autres façons de planter. **Elle est passée au vert le 2026-10-20** — planter en nombre est une récolte, pas un abri — et son prix n'a pas bougé.
> - ✅ **La zone de l'Animation : la case et ses huit voisines** *(tranché par l'utilisateur le 2026-10-12)*. Donc neuf arbres debout au plus, et le prix de 6 reste **à l'essai** — la *Futaie* plante huit bois pour 4, donc les deux cartes ensemble font 10 cristaux sur deux tours, **et il faut désormais jouer deux couleurs pour les avoir**. On le regarde en jouant, et c'est un chiffre de données qui se change sans toucher au moteur.
> - **L'inertie des arbres animés** est acquise *(ACTÉ le 2026-10-03)* : ils ne frappent pas le tour où ils se lèvent. Sans ça, la carte gagne la partie d'un coup.

> ~~**Ce kit n'est pas jouable tant que la story 3.9 n'est pas faite.**~~ ✅ **La dette est payée** *(le 2026-10-12)*. Elle disait : un plateau couvert de bois permanents est imbattable pour un adversaire à longue portée, et rien n'y répond. Il fallait **détruire un terrain** et **atteindre ce qui s'abrite** — la [`STORY-3.9`](../../artifacts/stories/STORY-3.9-le-terrain.md) a livré les deux, et la [`STORY-3.16`](../../artifacts/stories/STORY-3.16-un-terrain-porte-son-nom.md) a livré la carte qui s'en sert : l'**Incendie** du Mage rouge, qui brûle un bois pour 1.

> **Racines et les Chaînes de givre du Mage ne font pas la même chose, et ne coûtent pas pareil** *(ACTÉ le 2026-10-02)*.
>
> | | Ce qu'on retire à l'unité | Ce qui lui reste | Coût |
> |---|---|---|---|
> | **Chaînes de givre** *(Mage blanc)* | avancer **et** frapper | elle tient toujours ses cases | **2** |
> | **Racines** *(Druide blanc)* | avancer | elle frappe, et elle tient ses cases | **1** |
>
> **Le moins fort coûte un de moins**, et c'est la règle générale : deux cartes qui se ressemblent se départagent par ce qu'elles laissent à l'adversaire, et l'écart de prix suit l'écart d'effet.
>
> ⚠️ **Et c'est exactement l'échange des deux pouvoirs**, Prêtre contre Druide : *Racines* est à la carte ce que le pouvoir du Druide est au héros.

> **Écorce et l'Onction du Prêtre donnent le même jeton, et ce ne sont pas les mêmes cartes** *(ACTÉ le 2026-10-03)*. L'*Onction* touche **une** unité pour 1 ; l'*Écorce* touche **tout un carré de trois sur trois** pour 2. Elles se départagent par la forme et par le prix, pas par une restriction.
>
> **Et l'Écorce touche le héros** *(ACTÉ le 2026-10-03)*. Le Prêtre avait un privilège depuis le 2026-10-02 — *lui seul protège le héros* — et il **tombe**. L'ADR-17 interdit la même carte dans deux jeux, pas deux cartes qui touchent la même chose.

> **Trois cartes ont été retirées**, et chacune pour une raison qui vaut d'être gardée :
>
> - **Symbiose** *(le 2026-10-03)* coûtait **2** pour donner, **plus tard** et **sous condition**, un jeton d'armure que *Bois dur* donnait alors pour 1. Payer le double pour un effet conditionnel, retardé et moins fort — personne ne la met dans son deck.
> - **Grand chêne** *(le jour où il a été proposé, le 2026-10-03)* : une case qui devenait un terrain donnant +1 de portée — autrement dit **une colline**, que le Druide aurait fait pousser pour grimper dedans. La fiction ne tient pas, et le +1 de portée appartient déjà au Druide vert.
> - **Enracinement** *(le 2026-10-02)* coûtait 3 pour protéger tout un camp du **déplacement forcé**. Une seule carte du jeu fait ça aujourd'hui, Repousser : une carte entière qui ne répond qu'à **une** autre carte est une carte morte la plupart des parties. **L'idée de se protéger d'un sort adverse, elle, reste bonne** — il faut une carte qui protège d'un effet **quel qu'il soit**. **À concevoir** *(PRD §12)*.

### Druide noir — *pourrir pour pousser*

Ce qui meurt nourrit ce qui pousse.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Décomposition** `decay` | 2 noir | **Détruit un bois** : deux corps poussent sur des cases vides voisines de lui |
| **Nécrose** `necrosis` | 2 noir | Jusqu'à ton prochain tour, chaque **minion ennemi** qui meurt fait pousser un **spore** à toi **sur sa case** |
| **Pourriture** `rot` | 2 noir | **Un bois pourrit** et devient un bourbier : **en sortir coûte 3**. Le bois s'en va — on n'y est plus à l'abri —, et le bourbier, lui, reste |
| **Terreau** `humus` | 2 noir | **Détruis un bois** : la prochaine créature que tu poses ce tour coûte **3 de moins** |
| **Ronces** `brambles` | 3 noir | Jusqu'à ton prochain tour, **toutes les cases voisines d'une de tes unités sont contrôlées** |
| **Vieille souche** `old-stump` | 4 noir | Choisis une de tes créatures. **Chaque fois qu'une unité meurt** — **des deux camps** — un **spore** pousse sur une case vide voisine d'elle. **Tant que la créature vit** |

> ✅ **Nécrose, Vieille souche et Cycle sont écrites en données** *(le 2026-10-19, [story 3.15](../../artifacts/stories/STORY-3.15-les-trois-cartes-du-druide.md))*. Les trois sont dans `packages/cards/druid.json`, elles se jouent pour de vrai, et chacune a son test. Il leur manquait une seule chose : **une réaction que rien sur le plateau ne porte**. Elle vit maintenant sur la partie.
>
> ⚠️ **Une chose que ce document ne disait pas, et qu'il a fallu trancher pour écrire la carte.** La créature de *Cycle* : le texte dit *« une petite, qui occupe la case et ne tire pas »*, elle est donc écrite comme une créature de mêlée — elle tient ses quatre voisines et marche d'une case. Ce n'est **pas** un spore, qui est un corps immobile et que ce document nomme autrement. Les deux chiffres se changent en données, sans toucher au moteur.

> ### ✅ Le noir aussi tourne autour de la forêt *(tranché par l'utilisateur le 2026-10-20)*
>
> *« Je préfère l'idée générale d'axer la stratégie du Druide autour des forêts. »* Deux cartes changent de matière première : elles ne mangent plus tes unités, elles mangent **tes bois**.
>
> *(Les mots exacts des six décisions de ce jour-là sont dans [`STORY-3.19`](../../artifacts/stories/STORY-3.19-l-evenement-nomme-sa-carte.md).)*
>
> | La carte | Avant | Maintenant |
> |---|---|---|
> | **Décomposition** | tue une de tes unités | **détruit un bois** |
> | **Pourriture** | une case voisine d'une de tes unités | **un bois**, qui pourrit en bourbier |
>
> **Ce que ça fait du kit.** Le blanc plante *(Bois dur, Gardien du bosquet)*, le vert récolte *(Futaie, Sous-bois)*, et le noir **consomme** : chaque bois est un corps de plus ou un piège de plus. Les trois couleurs lisent la même ressource, et c'est elle qui tient la classe ensemble.
>
> ### ✅ Terreau mange un bois lui aussi, et il descend à 2 *(le 2026-10-20, [STORY-3.19](../../artifacts/stories/STORY-3.19-l-evenement-nomme-sa-carte.md))*
>
> **Le prix s'est décidé en deux temps, et il faut les distinguer.** L'utilisateur a donné la **fourchette** : *« ok pour le bois par contre détruire un bois pour 3 pour qu'une créature coute 3 en moins ça n'a pas de sens. Il faudrait que ça coute 1 ou 2 »*. **C'est moi qui ai choisi 2** dans cette fourchette, sur le calcul ci-dessous — et **il l'a ratifié le 2026-10-20**. ⚠️ *Cette ratification est **relayée**, pas citée : ses mots à lui sur ce prix sont la fourchette ci-dessus, et rien d'autre. Si 1 valait mieux, le chiffre se change en données.*
>
> Il disait : *« tue une de tes unités : la prochaine créature que tu poses ce tour est **gratuite** »*. **Rien ne le bornait** — une créature à 10 posée pour rien, en échange du corps le moins cher du plateau.
>
> Il détruit maintenant **un bois**, comme ses deux voisines, et il rend **3 de moins** au lieu de tout.
>
> **Et son prix descend de 3 à 2**, parce qu'à 3 la carte ne voulait plus rien dire : *« détruire un bois pour 3 afin qu'une créature coûte 3 de moins »* ne rapporte rien. À 2 :
>
> | Ce qu'on donne | Ce qu'on reçoit |
> |---|---|
> | 2 cristaux **et** un bois *(qui en valait 1)* | 3 de rabais sur une créature, **ce tour-là** |
>
> Donc zéro cristal gagné, et **un bois perdu**. Ce que la carte vend n'est pas de la ressource, c'est du **tempo** : elle laisse poser au tour 5 une créature qui en demande 6. C'est pour ça qu'elle tient à 2 et pas à 3. *(L'autre bouton, si elle ne se joue jamais : **1**.)*

> ⚠️ **Et le prix de Décomposition est à revoir à l'essai.** Elle coûtait 2 **et une de tes unités** ; elle coûte maintenant 2 **et un bois**, qui vaut 1 — donc 3 au total pour deux corps, le prix de *Prolifération*, en détruisant du terrain par-dessus. C'est à peu près juste sur le papier ; c'est le genre de chiffre qui se corrige en données.
>
> **Ce que Pourriture demande au moteur : rien.** Un choix qui exige une case portant un bois, puis `raze` et `ground` sur la même case — les deux effets existent depuis la 3.16. C'est la carte la plus proche d'être écrivable des quatre qui manquent.
>
> **Ce que Décomposition demande : deux corps, et le moteur n'en pose qu'un par case nommée.** Une zone touche **toutes** les cases qui conviennent, jamais deux d'entre elles. Il faudra donc deux choix cliqués — comme *Prolifération*, qui attend la même chose.

> **Un spore** *(nouveau mot, le 2026-10-03)* : un **corps qui ne peut pas bouger**. Il occupe sa case, il arrête les rayons, il ferme le passage, et il ne marchera jamais. Deux cartes en posent — *Nécrose* et *Vieille souche*.
>
> **Il ne demande rien au moteur** : une unité sans vitesse est déjà immobile *(`MOTIONLESS`, qui vaut 0)*, comme le Pavois des cartes communes.

> **Décomposition est passée de 1 à 2** *(ACTÉ le 2026-10-03)*, et deux mesures le disent.
>
> | Carte | Coût | Ce qu'elle donne | Ce qu'elle demande |
> |---|---|---|---|
> | **Prolifération** *(Druide vert)* | **3** | deux corps | deux de tes unités **vivantes** |
> | **Décomposition** *(Druide noir)*, avant | **1** | deux corps | une de tes unités **à tuer** |
>
> Dans la même classe, deux corps coûtaient 3 d'un côté et 1 de l'autre : Décomposition était strictement meilleure. Et *Carnivorous Cube*, la même carte chez Hearthstone, y coûte **5**.
>
> **Le défaut de fond, lui, reste** : un sacrifice qu'on **choisit** n'est pas un sacrifice. On nourrit toujours la carte avec sa pièce la moins chère. Si 2 ne suffit pas, le remède est celui du *Cube* : **repousser le gain**. *(Piste, pas une décision.)*

> **Ronces ne tue plus rien** *(ACTÉ le 2026-10-03)*. Elle coûtait 3 **et** une unité pour fermer les cases autour d'elle ; elle ferme désormais les cases voisines d'une unité **vivante**. Le prix se tient : c'est prêter une **étoile de portée 1** à une pièce pendant un tour. *(La comparaison d'origine portait sur *Ramure*, retirée du vert le 2026-10-20 ; ce qui la remplace, c'est qu'aucune autre carte du Druide ne ferme huit cases, même pour un tour.)*

> **Spores est devenue Nécrose** *(le 2026-10-03)*. *Spores* rendait une unité ennemie « inerte » pendant un tour — ce que font déjà les **Chaînes de givre** du Mage, au même prix. La nouvelle carte ne ressemble à rien d'autre : **le cadavre ennemi nourrit ton champignon**, et le mot « spore » désigne maintenant la pièce, pas la carte.

> **Vieille souche est devenue un râle d'agonie** *(ACTÉ le 2026-10-03)*. Elle donnait +1 de portée définitif à une créature à chaque mort amie — une carte de croissance de portée de plus, sur le levier le plus dangereux du jeu. Elle fait pousser des spores à la place, **à chaque mort des deux camps**, ce qui double la cadence et en fait un moteur dans une bataille. On l'arrête en tuant la souche.

> **Pourriture, ce que « coûte 3 à quitter » veut dire.** Quitter une case nue coûte **1** point de déplacement. Une case à 3 oblige une unité de vitesse 1 à **mettre de côté** un point par tour sans bouger, jusqu'à avoir payé les trois : **trois tours sur place**. C'est la boue — elle retient à la sortie, elle ne gêne pas à l'entrée *(PRD §3.1)*.

### Druide vert — *croître*

Il grossit : son revenu, son nombre, et l'emprise de ses pièces. **Il ne touche jamais à la portée** — c'est au Chasseur et au Mage *(ACTÉ le 2026-10-03)*.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Pousse** `sprout` | 1 vert | Fais pousser un corps sur une case vide **voisine d'un de tes minions** |
| **Croissance** `growth` | 2 vert | **Ton maximum de cristaux monte de un, une fois pour toutes** : au tour 7 tu en as 8 au lieu de 7, et ça ne monte pas davantage les tours suivants |
| **Prolifération** `proliferation` | 3 vert | Fais pousser un corps voisin de **chacune de deux** de tes unités |
| **Bois dur** `hardwood` | 1 vert | Une case vide voisine d'un de tes minions devient un **bois**. Les flèches ne le traversent pas, **les unités si** — on y marche comme sur une case normale —, et **il reste là** : seule une carte qui détruit du terrain l'enlève |
| **Futaie** `grove` | 4 vert | **Toutes** les cases vides voisines d'un de tes minions deviennent des bois — le même bois que *Bois dur*, huit d'un coup |
| **Animation** `awaken` | 6 vert | Choisis une case : **chaque bois sur cette case et sur ses voisines se lève**, et devient un **Arbre** à toi — et sa case n'est plus un bois |
| **Arbre** `tree` | 3 vert | **Une créature** : armure 3, **dégâts 3**, elle marche d'une case et tient ses quatre voisines. ⚠️ **Elle ne se pioche pas** : c'est l'*Animation* qui la fait pousser |
| **Cycle** `cycle` | 4 vert | Choisis une case : jusqu'au début de ton tour suivant, chacune de **tes créatures à mana vert** qui meurt sur cette case **ou sur une case voisine** repousse **aussitôt sur sa case** |
| **Sous-bois** `undergrowth` | 4 vert | **Un corps pousse sur chaque bois libre du plateau** — les tiens, ceux d'en face, et ceux que la carte du plateau portait déjà |
| **Ancien** `elder` | 4 vert | Une créature : armure 3, elle tient ses **huit** voisines, et **elle ne marche que de bois en bois** — aucune autre case ne la reçoit |

> ### ⚠️ Le Bois dur et l'Animation sont passés du blanc au vert — **ACTÉ le 2026-12-09**
>
> *Les mots de l'utilisateur : « animation devrait être vert en fait, on a dit druide vert croissance, invocation », puis « futaie aussi ».*
>
> L'axe de [`piste-classes-couleurs.md`](../../artifacts/etudes/piste-classes-couleurs.md) donne au Druide vert **« croissance, invocation »** : planter du bois et en lever des créatures sont tous deux de là. Le blanc du Druide garde **« symbiose, régénération »** — l'Écorce qui arme, le Cycle qui repousse.
>
> ⚠️ **Cette décision en renverse une autre, prise exprès le 2026-10-20** et écrite dans `packages/cards/classes.test.ts` : *« planter en nombre est une récolte, qui appartient au Druide vert ; le blanc plante un abri. Qui veut les deux joue deux couleurs »*. La raison tenait ; l'utilisateur a tranché autrement, et le paquet vert est désormais entier — planter, faire pousser, animer.
>
> **Et l'Animation cesse d'imprimer sa créature** : elle **nomme** l'Arbre, qui est une carte à lui *(story 4.6)*. Sans ça rien ne pouvait désigner un arbre — ni une seconde carte qui en fait pousser, ni la carte de feu qui doit les tuer *(PRD §12)*.

> **Le vert a perdu la portée, et il a gagné le revenu** *(ACTÉ le 2026-10-03)*. Trois cartes donnaient de la portée — *Croissance*, *Ramure*, *Saison* — sur le levier que l'invariant n°6 désigne comme le cadran d'équilibrage du jeu. Elles n'en donnent plus aucune : **grandir en portée est au Chasseur et au Mage**, grandir en nombre et en revenu est au Druide.

> **Croissance est le *Wild Growth* de Hearthstone**, et c'est voulu : 2 cristaux pour **un** cristal de plus, gagné une seule fois et gardé jusqu'à la fin de la partie. Elle ne se cumule pas d'elle-même — au tour *n* on a *n* cristaux *(PRD §8.1)*, et avec elle *n+1*, point. Le plafond de 10 borne le gain **ordinaire** d'un début de tour, pas ce qu'une carte ajoute par-dessus.
>
> C'est aussi la seule carte du document qui **paie plus tard** : jouée au tour 2 elle rapporte huit tours, jouée au tour 8 elle ne rapporte presque rien. Une carte dont la valeur dépend du moment où on la joue est une bonne carte.

> ### ❌ Ramure est retirée *(par l'utilisateur, le 2026-10-20)*, et la raison est dans le moteur
>
> *(La décision et la question qui l'a provoquée sont dans [`STORY-3.19`](../../artifacts/stories/STORY-3.19-l-evenement-nomme-sa-carte.md).)*
>
> Elle disait : *« une de tes unités tient désormais ses **huit** voisines au lieu de ses quatre, définitivement »*.
>
> **Le moteur ne compte jamais les cases qu'une pièce tient** : il lit une **forme**. `cross:1` tient ses quatre voisines, `star:1` ses huit, `ray:4` une ligne de quatre, un Pavois ne tient rien. Donc *« au lieu de ses quatre »* n'a de sens que sur une pièce de mêlée en croix — sur un archer la phrase ne veut rien dire, et écrite quand même elle **remplacerait** son rayon par une étoile de 1, ce qui est une perte.
>
> Elle n'est pas remplacée : la **Futaie** arrive du blanc et prend sa place. Le vert garde six cartes, et plus aucune ne parle de forme ni de portée — ce qui est exactement ce que la couleur promet depuis le 2026-10-03.
>
> *(L'intention d'origine, gardée au cas où quelqu'un veuille la reprendre : l'arbre ne grandit pas, il se ramifie. Et la comparaison qui la bornait : *Ronces* ferme huit cases pour 3 pendant **un** tour ; Ramure l'aurait fait pour toujours.)*

> ### ✅ L'Ancien marche, mais seulement de bois en bois *(tranché par l'utilisateur le 2026-10-20, [STORY-3.19](../../artifacts/stories/STORY-3.19-l-evenement-nomme-sa-carte.md))*
>
> Il était **immobile**. Il marche désormais, et **aucune case autre qu'un bois ne le reçoit** : il va d'arbre en arbre et nulle part ailleurs.
>
> **Ce que ça change pour lui** : il n'est plus un mur planté, il est une pièce que la forêt transporte. Sans forêt il ne bouge pas du tout, donc le kit qui plante est ce qui le rend mobile — et une *Incendie* d'en face peut le clouer sur place en brûlant la case où il allait.
>
> **Ce qu'il demande au moteur** : une restriction de déplacement par **nom de terrain** sur une pièce. Le héros Druide a déjà `walksFreelyIn`, mais ce n'est pas la même question — celui-là dit *« ce sol ne me retient pas »*, l'Ancien dit *« aucun autre sol ne me reçoit »*. C'est un mot neuf sur `UnitTemplate`.

> **L'Ancien, ce qu'il est.** Un **arbre** qui marche. Il encaisse trois coups et il tient tout ce qui l'entoure. C'est le bout de la croissance — la chose dans laquelle on grandit.
>
> **Son prix se lit sur les cartes communes, et 6 était trop cher** *(corrigé le 2026-10-03)*. Le Hallebardier tient ses huit voisines **et marche**, pour **3** ; le Pavois encaisse trois coups et ne tient rien, pour **2**. L'Ancien fait les deux, donc 5 — moins l'immobilité, qui est un vrai défaut : il ne suit pas son héros, il ne va pas fermer une case, il ne tient que le sol où il est planté. **4.**

> **Les bois ne sont pas réservés au blanc** *(ACTÉ le 2026-10-03)*. Un Druide vert sans aucun rapport avec une forêt ne tient pas debout. Ce qui sépare les deux couleurs n'est pas la forêt, c'est ce qu'on en fait :
>
> | | La forêt est… |
> |---|---|
> | **Druide blanc** | **un abri qu'il plante** — elle arrête les projectiles, elle cache ses pièces, et au bout elle se lève et marche |
> | **Druide vert** | **une récolte** — chaque bois est un corps de plus, d'où qu'il vienne |
>
> *Sous-bois* récolte **tous** les bois libres du plateau. C'est la carte qui dit le mieux *« en avoir plus »*, et elle ne demande **aucun déclencheur**.
>
> **Son prix est un pari.** Sur un plateau sans forêt elle ne fait rien ; sur une carte boisée elle peut poser six corps pour 4 cristaux. Les deux boutons si ça dérape : **la borner à trois corps**, ou ne récolter que les bois **voisins de tes unités**.

---

## Notes de conception

- **Le vert n'a pas de sortie de secours.** Un Druide mono-vert compte sur son trait et sur **Pousse** à 1 — c'est peu cher, et c'est voulu : la vraie condition, c'est **d'avoir un minion au bon endroit**, ce qui se prépare plusieurs tours à l'avance. Même logique que le [Voleur](thief.md).
- **Une carte définitive, et c'est celle à surveiller** : *Croissance*. C'est la seule du document qui change quelque chose **pour toujours**, et rien ne la borne par le haut — deux *Croissance* montent le maximum de deux. Son prix et le tour où on la joue sont tout ce qui la tient. *(Elles étaient deux jusqu'au 2026-10-20 : *Ramure* a été retirée.)*
- **Sous-bois est la carte la plus variable.** Son rendement ne dépend ni de son prix ni de son tour, mais **du plateau** : rien sur une plaine, six corps dans une forêt. C'est intéressant et c'est risqué — à relire dès qu'on aura des cartes de plateau boisées.
