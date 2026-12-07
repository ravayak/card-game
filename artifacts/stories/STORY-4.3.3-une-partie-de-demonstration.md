# Story 4.3.3 — Une partie de démonstration

## Statut : ✅ **DONE** — close par la relecture à la **passe 9**, le 2026-12-07

> Ouverte le 2026-12-04, à la demande de l'utilisateur, en faisant la recette de la page.

## En une phrase

Depuis la page, on garde une partie jouée **comme partie de démonstration** : elle se retrouve dans sa propre liste, on la rejoue coup par coup, et **plus personne ne joue dessus**.

## Pourquoi

L'utilisateur a demandé, le 2026-12-04 :

> *« est ce qu'il y a une manière -tjrs à partir de l'interface - de sauvegarder une partie comme "partie de démonstration" »*

La réponse était non. Puis :

> *« on devrait pouvoir le faire »*

Aujourd'hui une partie jouée se mélange aux autres dans « jouer vos parties », sans nom et sans protection. Pour remontrer un mat, il faut retrouver son identifiant parmi les autres, et un clic de trop ajoute un coup à ce qu'on voulait garder intact.

## Ce que c'est, et ce que ce n'est pas

| | |
|---|---|
| **une partie de démonstration** | une **ligne de la base**, marquée depuis la page, dans l'environnement où elle a été jouée |
| **une partie livrée avec le jeu** | écrite en SQL dans le fichier de seed, la même pour tout le monde, versionnée avec le code |

Les deux sont **finies et protégées**, et c'est tout ce qu'elles ont en commun. La page ne peut pas écrire dans le dépôt, donc une partie marquée depuis la page n'est **jamais** une partie livrée.

## Ce qu'on construit

1. **Une colonne** sur `match`, et un déclencheur qui refuse qu'on joue dessus — le même raisonnement que `shipped`, et le même message.
2. **Un verbe** qui la marque, et un qui la démarque — un clic de trop ne doit pas être définitif.
3. **Un bouton sur la page**, qui porte le mot de ce qu'il fait *(story 4.3.2)*.
4. **Sa propre liste**, à côté de « jouer vos parties ».
5. **Le mot au glossaire**, dans le même commit.

## Les quatre premières décisions de l'utilisateur — tranchées le 2026-12-06

**Les quatre recommandations ont été retenues telles quelles.**

| | La question | Ce qui est décidé |
|---|---|---|
| **A** | Une partie de démonstration peut-elle être **démarquée** ? | **oui** — sinon un clic de trop est définitif |
| **B** | Doit-elle **porter un nom** obligatoirement ? | **oui** — le bouton demande le nom avant de marquer ; une liste qui n'affiche que des uuid ne sert à rien |
| **C** | Peut-on marquer une partie **en cours** ? | **oui** — c'est le cas le plus fréquent : on vient de jouer le mat, on le garde tout de suite, et marquer la gèle là où elle en est |
| **D** | Les parties de démonstration sont-elles **effaçables** ? | **oui**, par `delete-game`, comme les autres — pas besoin de la démarquer d'abord |

## Une cinquième décision, le 2026-12-06 — le nom d'une partie dérivée

*Trouvée par la relecture, passe 1, constat 9 : une partie tirée d'une démonstration par `at <n>` héritait de son nom. Comme une démonstration **porte toujours un nom** (décision B), chaque dérivation fabriquait deux lignes du même nom — ce que `rename-game` refuse depuis la 4.3.4, et que la dérivation ne regardait pas.*

**Les mots de l'utilisateur, entiers :**

> *« elle prend le nom suivi d'une marque (« le mat du PRD (2) ») oui »*

**La règle que ça pose :** une partie dérivée d'une démonstration nommée porte le nom de celle-ci, **suivi d'un numéro entre parenthèses**.

⚠️ **Et ce qui suit est MA lecture, pas sa décision** — la question du numéro exact ne lui a pas été posée :

| | |
|---|---|
| **le numéro est celui de la source, augmenté de un** | `le mat du PRD` donne `le mat du PRD (2)`, et dériver de celle-là donne `(3)`. Une chaîne de dérivations se numérote donc toute seule |
| **ce n'est pas « le premier numéro libre »** | le calculer demanderait la liste de toutes les parties, que `answer()` n'a pas et ne doit pas avoir : elle est synchrone, et la lire est une requête. **Ce que ça laisse passer** : dériver **deux fois de la même partie** donne deux `(2)`. Les noms ne sont pas uniques en base — l'index ne l'est pas, et c'est voulu *(4.3.4)* |
| **seule la dérivation d'une démonstration est marquée** | une partie ordinaire nommée passe son nom tel quel à ce qu'on en dérive, et c'est le comportement décidé à la 4.1.3, épinglé par `is inherited by a match derived from it`. Le changer n'a pas été demandé |

## Une sixième décision, le 2026-12-06 — deux démonstrations ne portent pas le même nom

*Trouvée par la relecture, passe 2, constat 10 : `demo-game` ne consultait pas la porte des noms, donc deux démonstrations pouvaient s'appeler pareil. La question a été posée à l'utilisateur, qui a tranché.*

**Ses mots, entiers :**

> *« Ca ne doit pas être possibile... Je ne vois pas pourquoi tu ne l'as pas pris en compte, tu me fais perdre du temps en fait... c'est insupportable. »*

**La règle que ça pose :** `demo-game` **refuse un nom qu'une autre partie porte déjà** — qu'elle soit une des vôtres ou une démonstration. Même refus que `rename-game`, mot pour mot : *« there is already a match called X: pick another name »*.

⚠️ **Et ça ne contredit pas la 4.3.4**, où l'utilisateur avait accepté les doublons de nom *(« on va se retrouver avec 36 parties du meme nom donc »)*. Ce qu'il avait accepté là, c'est que **la base** ne rende pas le nom unique ; ici ce sont **les deux verbes qui posent un nom** qui refusent, et pour une raison écrite dans cette story depuis le début : le nom d'une démonstration est obligatoire **pour que sa liste soit lisible**, et deux lignes du même nom la rendent illisible.

## Une septième décision, le 2026-12-06 — le bouton sur la partie en cours

**Ses mots, entiers, dans le même message :**

> *« Aucun bouton pour mettre la partie en cours en démonstration? encore un loupé »*

**La règle que ça pose :** la **partie ouverte** porte son propre bouton 🎬, à côté de « rejouer ». C'était le cas que la décision C appelle le plus fréquent — *on vient de jouer le mat, on le garde* — et le seul que la page ne servait pas : il fallait rouvrir une liste pour marquer la partie qu'on avait sous les yeux.

⚠️ **Et il ne s'affiche que sur une partie qu'on joue** — ni sur une démonstration, ni sur une partie livrée avec le jeu. Les deux cartes dessinent la même ligne pour la partie ouverte, donc sans garde le bouton proposait de marquer une partie déjà marquée. Relevé à l'œil par l'utilisateur le même jour : *« dans le card regarder une partie de démonstration […] j'ai ce bouton "en faire une démonstration" ? »*

## Une huitième décision, le 2026-12-06 — un refus se lit devant le joueur

**Ses mots, entiers :**

> *« Le message "there is already a match called test: pick another name" apparait dans l'écran de partie quand on veut faire d'une partie une partie de démonstration alors que ça devrait être dans une modale qui s'affiche »*

**La règle que ça pose :** quand `demo-game` est refusé, la page montre le refus **dans une fenêtre**, et **laisse le champ ouvert avec le nom tapé** — il n'y a qu'un mot à changer. La phrase reste **aussi** dans le journal : c'est l'historique de ce qu'on a envoyé, et il ne se trie pas.

**Ce que ça a demandé au code** : la fonction qui joue une ligne **rend le refus** au lieu de ne rien rendre. Elle ne pouvait pas le savoir avant.

## Une neuvième décision, le 2026-12-06 — un bouton ne répète pas celui qui l'a ouvert

**Ses mots, entiers :**

> *« Bug quand je clique sur en fairte une démonstration, j'ai un input qui apparait avec à nouveau un bouton qui m'indique "en faire une démonstration" bref n'importe quoi »*

**La règle que ça pose :** le bouton qui **ouvre** un champ et celui qui **valide** ce qu'on y a tapé ne portent pas le même mot. Le premier dit ce qu'il va faire — « en faire une démonstration » —, le second dit **enregistrer**.

Les deux formulaires de la fenêtre et celui de la carte 2 suivaient tous le même défaut.

## Les pièges

- **Ne pas réemployer `shipped`.** Son déclencheur refuse *toute* modification de la ligne, donc il refuserait l'écriture qui marque la partie. Et le mot dit « le dépôt la livre », ce qui serait faux.
- **Le verbe dit sur quoi il porte** *(décision C de la story 4.3.2)*.
- **Rien ne se devine** : le marquage s'écrit dans l'environnement de la partie, et `--scope` reste obligatoire.
- **La règle des migrations** : on réécrit en place tant qu'il n'y a pas de prod, et `db:reset` après.

## Critère de fin

Depuis la page, en `local` : jouer une partie, la marquer comme démonstration, la retrouver dans sa liste sous son nom, la rejouer coup par coup, constater qu'aucun coup ne s'y ajoute, la démarquer, l'effacer. Et les mesures au vert, couverture à 100 % comprise.
