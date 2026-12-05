# Story 4.3.3 — Une partie de démonstration

## Statut : ⏳ **À VALIDER**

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

## Les décisions qui attendent l'utilisateur

| | La question | Ma recommandation |
|---|---|---|
| **A** | Une partie de démonstration peut-elle être **démarquée** ? | **oui** — sinon un clic de trop est définitif |
| **B** | Doit-elle **porter un nom** obligatoirement ? | **oui** — une liste de démonstrations sans nom ne sert à rien |
| **C** | Peut-on marquer une partie **en cours**, ou seulement une partie finie ? | **en cours aussi** — c'est le cas le plus fréquent : on vient de jouer le mat, on le garde |
| **D** | Les parties de démonstration sont-elles **effaçables** ? | **oui**, par le même verbe que les autres |

## Les pièges

- **Ne pas réemployer `shipped`.** Son déclencheur refuse *toute* modification de la ligne, donc il refuserait l'écriture qui marque la partie. Et le mot dit « le dépôt la livre », ce qui serait faux.
- **Le verbe dit sur quoi il porte** *(décision C de la story 4.3.2)*.
- **Rien ne se devine** : le marquage s'écrit dans l'environnement de la partie, et `--scope` reste obligatoire.
- **La règle des migrations** : on réécrit en place tant qu'il n'y a pas de prod, et `db:reset` après.

## Critère de fin

Depuis la page, en `local` : jouer une partie, la marquer comme démonstration, la retrouver dans sa liste sous son nom, la rejouer coup par coup, constater qu'aucun coup ne s'y ajoute, la démarquer, l'effacer. Et les mesures au vert, couverture à 100 % comprise.
