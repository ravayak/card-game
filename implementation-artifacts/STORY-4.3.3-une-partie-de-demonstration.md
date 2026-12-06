# Story 4.3.3 — Une partie de démonstration

## Statut : ✅ **DONE** — close par la relecture le 2026-12-06, à la passe 4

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

## Les quatre décisions de l'utilisateur — tranchées le 2026-12-06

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

## Les pièges

- **Ne pas réemployer `shipped`.** Son déclencheur refuse *toute* modification de la ligne, donc il refuserait l'écriture qui marque la partie. Et le mot dit « le dépôt la livre », ce qui serait faux.
- **Le verbe dit sur quoi il porte** *(décision C de la story 4.3.2)*.
- **Rien ne se devine** : le marquage s'écrit dans l'environnement de la partie, et `--scope` reste obligatoire.
- **La règle des migrations** : on réécrit en place tant qu'il n'y a pas de prod, et `db:reset` après.

## Critère de fin

Depuis la page, en `local` : jouer une partie, la marquer comme démonstration, la retrouver dans sa liste sous son nom, la rejouer coup par coup, constater qu'aucun coup ne s'y ajoute, la démarquer, l'effacer. Et les mesures au vert, couverture à 100 % comprise.
