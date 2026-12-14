# Parler clair — la règle qui prime sur toutes les autres

> Écrite le 2026-09-11, après que l'utilisateur a dû me le demander plusieurs fois dans la même session.
> **Elle s'applique à tout ce que j'écris pour être lu par un humain** : mes réponses, les stories, les comptes rendus, la documentation.

## Le test, avant d'envoyer

> **Est-ce qu'un développeur qui n'a jamais vu ce code comprendrait chaque phrase ?**

Si un mot ne se comprend que **de l'intérieur** du code ou du métier, il est interdit — ou il est défini **dans la même phrase**, pas trois paragraphes plus loin, pas dans un autre fichier.

## Les mots que j'emploie et qui ne veulent rien dire

| Ce que j'écris | Ce qu'il faut écrire |
|---|---|
| une **recherche** | essayer un par un tous les coups possibles |
| une **vue** | un affichage · ce qu'on veut voir |
| **épingler** un comportement | écrire un test qui échoue si ça change |
| un **instantané** | l'état du dépôt à ce commit |
| le **barillet** | le fichier `index.ts`, qui réexporte le dossier |
| un **aller-retour** | écrire puis relire, et vérifier qu'on retrouve la même chose |
| une **mutation équivalente** | une modification que le programme ne peut pas distinguer, donc qu'aucun test ne peut attraper |
| un **constat** | ce que le relecteur a trouvé |
| un **lot** | les fichiers d'un même commit |
| le **catalogue** | le nom du fichier : `Docs/cartes-communes.md` |
| **borner** une carte | lui mettre une limite |
| un **masque** | l'ensemble des cases qui répondent oui |
| une **jumelle** *(inventé le 2026-09-12)* | la même position, avec une pièce déplacée d'une case |
| le **tuyau** | le chemin par lequel tout passe — et dire lequel |
| **l'appelant** *(2026-09-20)* | ce qui se sert du moteur : **l'écran de jeu**, et plus tard le serveur. Le moteur calcule ; l'écran montre et recueille les choix |
| **sur table** · **le test papier** | après avoir joué de vraies parties |
| **le couvert** *(2026-09-27 — demandé deux fois dans la même heure)* | **un abri** : une case où un tir ne touche pas celui qui s'y tient. Le rayon s'arrête avant, et seule une unité voisine l'atteint |
| **les cases couvertes** | les cases qu'une unité **atteint** |
| **une pièce qui se tait** *(2026-09-27)* | elle **ne contrôle plus aucune case**. Une pièce ne parle pas, donc elle ne se taît pas |
| **lever une erreur** *(traduction mot à mot de l'anglais « throw », 2026-09-29)* | **casser la partie** : le moteur s'arrête net et il n'y a plus de partie. Ce n'est pas un refus — un refus est une réponse, et la partie continue |
| **le filet** · **refermer le filet** *(2026-09-29)* | **les cases fermées autour du héros**, celles où il ne peut plus aller. « Refermer le filet » = **fermer ses cases une par une**. Il n'y a pas de filet sur un plateau |
| **l'échec annoncé** *(2026-09-29)* | **le moteur prévient que le héros est en échec** — une pièce d'en face atteint la case où il se tient. C'est un avertissement, rien de plus : aucune règle ne s'applique là. Ce qui applique la règle, c'est la fin de son tour — s'il y est encore, son héros meurt |
| **un corps** *(2026-10-02)* | **une pièce dont tout l'intérêt est d'occuper une case** : elle ne tient presque rien, elle ne tire pas, elle arrête les rayons et ferme le passage. Le Piquier, le Pavois, le Hallebardier. On dit « un corps » et pas « une unité » parce qu'une unité peut être un tireur, et un corps ne l'est jamais |
| **le déplacement forcé** *(2026-10-02)* | **être déplacé sans l'avoir voulu** — poussé, téléporté ou échangé de place par une carte, la sienne ou celle d'en face. Par opposition au pas qu'on choisit de faire |
| **CC0** *(2026-10-03)* | **dans le domaine public** : les auteurs ont renoncé à tous leurs droits, on peut copier leur code sans rien demander ni créditer. C'est le cas de **Duelyst** |
| **AGPL** *(2026-10-03)* | **une licence qui contamine** : copier une ligne de ce code obligerait à publier le nôtre sous la même licence. C'est le cas de **Fireplace** et **SabberStone** — on les lit pour comprendre, on n'en copie rien |
| **une seule porte** · **la seule porte du moteur** *(2026-10-04)* | **on ne parle au moteur que par une seule fonction** : `play(partie, action)`. Il n'y a pas de porte sur un moteur, et le mot ne dit rien à qui lit — il vient du glossaire du code, où il est à sa place, mais **un titre de document n'est pas un glossaire** |
| **le plateau en vigueur** *(2026-10-04)* | **les pièces telles qu'elles sont en ce moment** — avec les bonus et les effets en cours. Par opposition aux pièces **telles que leurs cartes les impriment**. ⚠️ L'expression **reste le mot du glossaire** pour `boardInForce` *(voir [`language.md`](./language.md))* : elle a sa place dans le code et dans une phrase qui l'explique, **jamais seule dans un texte** ni dans un titre |
| **ce que ça achète** *(traduction mot à mot de l'anglais « what it buys you », 2026-10-09 — **refait le 2026-11-29**, deux fois dans un même document : « ce que la comparaison achète », « ça achète deux choses »)* | **ce que ça rapporte** · **à quoi ça sert** · **ce que ça donne** · **pourquoi c'est mieux**. ⚠️ **L'interdit porte sur l'emploi FIGURÉ**, pas sur le verbe : dans ce jeu on **achète vraiment des cartes** avec des cristaux gris, et là le mot est le bon. C'est quand rien n'est payé qu'il ne veut rien dire — une comparaison n'achète pas, un fichier n'achète pas |
| **tuer une mutation** · **une mutation tuée** · **une mutation survivante** *(vocabulaire de l'outil de test, traduit mot à mot, 2026-10-10)* | **On casse une ligne du code exprès, pour voir si un test s'en aperçoit.** S'il échoue, **l'erreur est attrapée**. S'il passe quand même, **aucun test ne la voit** — et c'est le trou qu'on cherchait. Un test ne tue personne. ⚠️ Et toujours dire **qui** s'en aperçoit : un test, ou le compilateur — ce n'est pas la même preuve *(voir la mémoire du projet)* |
| **une pièce entend** · **une pièce écoute** *(2026-10-10 — « la souche entend une mort », écrit dans une question posée à l'utilisateur)* | **une carte réagit quand quelque chose arrive**. Une souche n'a pas d'oreilles. On écrit *« quand une pièce meurt, la souche fait pousser de la mousse »*, jamais *« la souche entend une mort »*. Le code garde `triggers`, qui est à sa place ; **la phrase française, non** |
| **un tour de chaîne** *(2026-10-10)* | **une réaction**. Et plusieurs réactions **s'enchaînent** — mot pour mot : *« le nombre de réactions qui peuvent s'enchaîner après un même coup »*. Il n'y a ni tour ni chaîne |
| **en réveiller un autre** *(2026-10-10)* | **en déclencher une autre**. Rien ne dort sur un plateau |
| **laisser respirer** *(2026-10-10 — « laisse respirer les suites longues »)* | **permettre des enchaînements plus longs**. Un réglage ne respire pas |
| **dans un seul coup, combien de fois de suite…** *(2026-10-10)* | une question se pose **dans l'ordre où on la lit** : *« Combien de réactions peuvent s'enchaîner, au maximum, après un même coup ? »*. Empiler trois compléments avant le verbe rend la question illisible |
| **une carte qui rase** *(2026-10-11)* | **une carte qui détruit un terrain.** « Raser » sans son complément veut dire *se raser* : une carte qui rase ne rase rien. Le verbe demande son objet — on rase **un terrain**, ou mieux, on le **détruit**. ⚠️ `raze` reste le mot du **code** et *« raser un terrain »* celui du glossaire *(voir [`language.md`](./language.md))* ; c'est la forme courte, sans objet, qui est interdite |
| **une prise de main** *(2026-10-17 — employé seul dans une question posée à l'utilisateur, qui a répondu « c'est incompréhensible »)* | **une fois où un camp passe la main à l'autre.** Un tour complet, où chacun a joué, en vaut **deux**. ⚠️ Et on ne compte pas en prises de main quand on parle au joueur : **on compte en tours** — *« la pièce ne joue pas son prochain tour »*. L'expression reste le mot du glossaire pour `handOversTaken` *(voir [`language.md`](./language.md))*, à sa place dans le code et dans une phrase qui l'explique, **jamais seule** |
| **payer le prix d'une case** · **le prix de la case qu'il quitte** · **payer le terrain** *(2026-10-17 — l'utilisateur : « ça ne veut strictement rien dire »)* | **une case difficile à quitter retient la pièce plusieurs tours.** Il n'y a ni argent ni marchand : certaines cases — la boue, le marais — sont **dures à quitter**, et plus elles le sont, plus la pièce y reste longtemps. On écrit *« un marais le retient deux tours »*, jamais *« il paie le prix de la case »*. ⚠️ `moveCost` reste le mot du **code** et « coût de déplacement » celui du glossaire *(voir [`language.md`](./language.md))* ; c'est la phrase française qui est interdite |
| **ranger** *(employé pour « committer », 2026-10-15)* | **committer**. Un commit n'est pas du rangement : c'est un enregistrement daté et nommé, qu'on relit dans six mois. On écrit « je commite », ou « je fais trois commits » |
| **un client** *(d'une story, 2026-10-15)* | **une carte qui a besoin de cette story pour exister**. On écrit *« trois cartes attendent cette story »*, jamais *« cette story a trois clients »* — une story ne vend rien |
| **décrocher** *(vocabulaire militaire, 2026-10-15 — « il décroche », le trait du Chasseur)* | **il marche une seconde fois pour s'éloigner**. C'est tout ce que ça veut dire : un pas de plus dans le même tour, à condition de reculer. « Décrocher » ne se comprend que si on a fait la guerre |
| **bon marché** *(pour dire qu'une chose est facile à ajouter — traduction mot à mot de l'anglais « cheap », 2026-10-21 ; l'utilisateur : « C'est du français ça ou une autre langue ??? »)* | **« bon marché » parle d'un prix en argent, et il n'y a pas d'argent dans un moteur.** Quand on parle de ce qu'une chose coûte à **écrire**, on le dit en clair : *« ajouter un bonus demande une clé et un lecteur »*, *« ça tient en trois lignes »*, *« il n'y a rien à décider »*. Et on donne le nombre quand on l'a mesuré |
| **un don** *(pour ce qu'un terrain ou une pièce donne, 2026-10-21)* | **un bonus**, ou mieux : **ce que ça donne**. « Un don » est une offrande ou un talent ; ici c'est un cristal de plus par tour. ⚠️ `gives` reste le mot du **code** *(voir [`language.md`](./language.md))* ; c'est la phrase française qui est interdite |
| **cuire** *(traduction mot à mot de l'anglais « bake », 2026-09-28)* | demander à Blender de **calculer le résultat une fois pour toutes et de l'enregistrer** — dans une image pour un matériau, image par image pour une animation. Le mot anglais *Bake* ne s'écrit que comme nom du menu Blender |
| **un écrivain** *(pour un programme qui journalise — traduction mot à mot de l'anglais « writer », 2026-11-29 ; l'utilisateur : « C'est quoi ce mot ??? un écrivain ???? »)* | **un écrivain est une personne qui écrit des livres.** Un programme qui journalise **met en forme des lignes et les imprime** — et il ne les garde pas. Donc répondre « pino » à la question *où sont les journaux ?* ne répond pas à la question : il reste à dire **qui lit ces lignes et où elles sont enregistrées** |
| **la plateforme ramasse** *(traduction mot à mot de l'anglais « the platform collects », 2026-11-29)* | **on ramasse des poubelles, pas des journaux.** Et « lit et enregistre », que j'ai essayé ensuite, était **faux** : Vercel **affiche** ces lignes et n'en garde aucune par défaut pour une fonction. La phrase juste : *« l'application imprime ses lignes, Vercel les affiche, et il faut un drain pour qu'elles survivent »*. **Quand on ne sait pas où une chose est rangée, on ne choisit pas un verbe vague — on va lire la documentation** |
| **ça va mordre** · **ce qui mord sur un sujet** *(2026-12-02 — l'utilisateur : « ce n'est pas français »)* | **mordre, c'est ce que fait un chien.** Un fichier ne mord personne. On dit **ce qui va se passer** : *« ce fichier empêchera le commit »*, *« ce nom cassera la lecture de la règle »*, *« ce point-là touche au sujet »*. Et quand on ne sait pas encore **quoi**, on ne le dit pas : on va regarder |

| **une image dressée** · **les figurines en images dressées** *(2026-12-02 — l'utilisateur : « image dressée? corrige ce n'est pas français »)* | **une image plate, debout sur sa case, toujours tournée vers la caméra.** C'est ce que Babylon appelle un *sprite* : une illustration posée dans la scène 3D comme un pion en carton. On dresse une table ou un chien, pas une image |
| **un plateau tout prêt** · **une situation toute prête** *(2026-12-04 — dit à l'utilisateur pour expliquer `delete-position`, qui a répondu « hein? »)* | **un début de partie.** Le mot existe, il est dans le glossaire, et la page l'écrit en toutes lettres dans son titre de section. En inventer un second pour « expliquer » le premier ne simplifie rien : ça oblige le lecteur à tenir deux mots au lieu d'un, et il ne retrouvera « plateau tout prêt » nulle part. **Expliquer un mot du glossaire, c'est dire ce qu'il DÉSIGNE** — *« un début de partie : les pièces sont posées, les cartes distribuées, personne n'a joué »* — jamais le remplacer |
| **la chasse à la prose** *(2026-12-07 — l'utilisateur : « mais qu'est ce que tu dis ? »)* | **chercher des phrases fausses dans les documents** — un nom de fichier qui n'existe plus, « 89 tests » là où il y en a 120, « quatre points d'entrée » là où il y en a cinq. On ne chasse pas la prose : on **relit la documentation et on corrige ce qui a cessé d'être vrai**. Et pour dire qu'une relecture n'a plus trouvé que ça : *« elle n'a trouvé aucun défaut du jeu, seulement des lignes de documentation fausses »* |
| **arracher** *(pour supprimer du code, 2026-12-02 — l'utilisateur : « qu'il faut maintenant arracher ?????????????? Parle français »)* | **on arrache une dent ou une mauvaise herbe, pas du code.** Le mot juste est **supprimer** — ou **retirer** quand la chose part d'un endroit sans disparaître. On écrit *« supprimer la commande et les six fonctions qui lisaient le dossier »*, jamais *« arracher ce qu'il y a autour »* |
| **« les miennes de couleur »** *(2026-12-09 — l'utilisateur : « n'est pas français => Ma couleur.. »)* | **« ma couleur »**, et rien d'autre. J'écrivais *« non pas les vertes, mais les miennes de couleur »* pour dire la couleur de la pièce qui agit : la tournure n'existe pas. Un possessif ne se détache pas de son nom — on dit **ma couleur**, **sa couleur**, **la couleur de celui qui agit** |

| **une pièce pliée** · **le plateau plié** · **le pli** *(2026-12-13 — l'utilisateur : « la pièce est déjà pliée ne veut strictement rien dire »)* | **on plie du linge, pas une pièce sur un plateau.** Ce que le mot voulait dire : **les caractéristiques de cette pièce ont déjà été calculées** — le moteur a additionné ce que sa carte imprime, ce que son terrain lui donne, ce que les auras voisines lui ajoutent et ce que les cartes lui ont changé, **donc la portée écrite à côté d'elle est la bonne et on ne la recalcule pas**. ⚠️ **Et le mot juste existe déjà** : c'est « le plateau **en vigueur** », au glossaire depuis le début *(voir [`language.md`](./language.md))* — le plateau en vigueur est celui dont chaque pièce a été calculée. `boardInForce` et `Unit.inForce` restent les mots du **code** ; c'est l'image française qui est interdite. *(Elle était écrite à **huit** endroits vivants, posés aux stories 3.13, 4.1.2, 4.9 et 5.1 — y compris dans le titre d'une entrée du glossaire, d'où je la recopiais. **Le 2026-12-13 je n'en ai corrigé que quatre**, tous dans [`language.md`](./language.md), et cette ligne a écrit « quatre endroits » en croyant les avoir tous faits ; la relecture de la 5.2 a trouvé les autres — `Docs/architecture.md`, `Docs/moteur/reference.md` et deux fois `EPIC-04` —, corrigés le 2026-12-14. Les comptes rendus et relectures **clos** la gardent : ce sont des archives datées.)* ⚠️ **Et elle avait déjà été relevée trois fois.** Le compte rendu de la story 3.18 écrit, à son constat 29 : *« Les deux mêmes expressions interdites, encore — « mutation survivante » et « le plateau plié » … C'est la troisième story de suite »*. **Elle n'est jamais entrée dans ce fichier**, et c'est pour ça qu'elle a été réécrite le 2026-12-13. C'est la démonstration de ce que ce fichier dit de lui-même : une correction qui ne vit que dans un compte rendu est invisible à celui qui écrit ensuite. **Un mot relevé en relecture vient ici le jour même.** |
| **projeter un état** · **une projection** *(2026-12-13 — l'utilisateur, devant trois idées empilées dans une phrase : « C'est incompréhensible »)* | **on projette un film, pas un état de partie.** Ce que le mot désignait : **la salle recopie, dans l'état que Colyseus envoie aux deux navigateurs, seulement ce que l'écran a besoin de dessiner** — où sont les pièces, à qui le tour, quelles cases sont permises. On écrit cette phrase-là. ⚠️ **Et la vraie faute était ailleurs** : la phrase disait en même temps *ce que Colyseus envoie tout seul*, *ce qu'il ne renvoie jamais* et *ce qu'on en conclut*. Trois faits, trois phrases — voir « Court ne veut pas dire télégraphique », plus bas, qui dit déjà la même chose |
| **des comptes** *(pour des nombres écrits dans un document, 2026-12-10 — l'utilisateur : « Incompréhensible. des comptes?? »)* | **des nombres recopiés à la main.** « Les 19 créatures du dépôt », « 39 cartes », « 43 versions » : chacun était juste le jour où on l'a tapé, et faux une story plus tard. On dit **un nombre**, et on dit **ce qu'il compte** : *« le document écrit 19 créatures, il y en a 18 »*. ⚠️ Et **« aucune machine ne les relit »** ne veut rien dire non plus : on écrit **« rien ne le vérifie »**, ou mieux, ce qu'il faudrait — *« un test qui recompte les créatures et échoue si le document dit un autre nombre »* |

La liste s'allonge : **dès que l'utilisateur demande « c'est quoi ça ? », le mot vient ici avec sa traduction.**

> ⚠️ **Et cette liste vaut d'abord pour les TITRES.** Un mot du glossaire du code est à sa place dans le code ; dans un titre, il n'a aucun contexte pour se faire comprendre. *« Une seule porte »* était le premier titre d'un document de référence, le 2026-10-04 : illisible.

## Quatre interdits

1. **Jamais un mot avant de l'avoir expliqué.** Si `n`, `upper` ou `ray:4:n` apparaît, ce qu'il veut dire est juste à côté.
2. **Jamais une citation coupée.** « aucune résolution pendant tout le tour à venir » ne se comprend pas hors contexte. On explique, ou on cite en entier.
3. **Jamais un exemple qui ne marche pas** au milieu d'une explication. Les erreurs ont leur propre section, à la fin.
4. **Jamais un nom de fichier sous-entendu.** On écrit `Docs/PRD.md`, pas « le document ».

## Court ne veut pas dire télégraphique

> Ajouté le 2026-11-29. L'utilisateur venait de demander des réponses plus courtes ; j'ai raccourci en **supprimant les verbes**, et il a répondu : *« mais tu parles quelle langue ??? Tu t'exprimes horriblement mal en français »*.

Ce que j'avais écrit : *« Donc l'écosystème tiers, oui. »* · *« Ça ne porte aucune décision — c'était une anecdote d'appui. »*

**Une phrase sans verbe n'est pas une phrase courte, c'est une phrase illisible.** Et un nom abstrait inventé pour gagner trois mots — *« anecdote d'appui »*, *« porter une décision »* — coûte au lecteur plus que la phrase entière.

On raccourcit en **enlevant des idées**, jamais en compressant les phrases qui restent :

| ❌ | ✅ |
|---|---|
| « Donc l'écosystème tiers, oui. » | « Des programmes publiés sur npm lisent ce fichier. On peut le vérifier. » |
| « Ça ne porte aucune décision. » | « Ça ne change rien à la décision. » |

**Sujet, verbe, complément. Une idée par phrase.** Si une phrase tient sur deux lignes sans verbe principal, elle est à réécrire, pas à raccourcir encore.

## Répondre court

- **Répondre à la question posée, puis s'arrêter.** Pas de récapitulatif de ce qui n'a pas été demandé.
- **Une question simple, une réponse courte.** « Oui, et voilà pourquoi en deux lignes » vaut mieux que trois tableaux.
- Les tableaux et les titres servent quand il y a **vraiment** plusieurs choses à comparer. Sinon, une phrase.
- **Un exemple concret d'abord, l'explication ensuite.** Jamais l'inverse.

## Se relire, une fois, avant d'envoyer

Une seule passe, à la recherche de :

- un mot qui ne se comprend que si on a écrit le code ;
- une phrase de plus de deux lignes ;
- un paragraphe qui ne répond pas à la question posée ;
- un « ça », un « celui-ci », un « le document » dont on ne sait plus de quoi ils parlent.

**Si j'hésite sur un mot, c'est qu'il faut le changer.**

## Pourquoi

L'utilisateur n'écrit pas ce code. Il décide de ce qu'est le jeu. Chaque fois que je l'oblige à deviner un mot, je lui fais perdre du temps et je lui cache une décision qu'il aurait pu prendre.
