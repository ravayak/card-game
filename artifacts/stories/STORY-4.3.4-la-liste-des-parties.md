# Story 4.3.4 — La liste des parties, qu'on peut lire et où on peut faire le ménage

## Statut : ✅ **DONE** — le 2026-12-05, review close à la passe 3

> Ouverte le 2026-12-05, pendant la recette de la page. L'utilisateur a cru qu'un renommage créait une entrée en double ; il n'en créait pas, mais **rien dans la liste ne permettait de s'en assurer**.

## En une phrase

La liste des parties dit **de quelle partie elle parle**, et on en supprime **plusieurs d'un coup**.

## Ce qui ne va pas

Trois choses, vues en utilisant la page.

**1 · Une partie renommée perd son identifiant.** La liste n'affiche plus que `test · 0 coups`. Si deux parties portent le même nom — et **rien ne l'interdit**, mesuré — la liste montre deux lignes identiques. L'utilisateur a conclu, logiquement, que le renommage avait fabriqué un doublon. **Ses mots, le 2026-12-05**, trois fois de suite :

> *« le "renommer" est complètement buggé, il créé une autre entrée avec 0 coups au lieu de renommer la partie et remplacer l'UUID »*

> *« le renommage ne marche pas il créé des entrée supplémentaires... »*

> *« j'ai renommé la partie 01a24105... en test et ca m'a créé une entrée supplémentaire dans la liste déroulante, au lieu de renommer cette partie, c'est buggé »*

⚠️ **Le renommage, lui, était juste** — vérifié en base le même jour : une seule ligne, son nom changé, son identifiant intact. Les deux parties qu'il voyait existaient déjà toutes les deux, et **rien à l'écran ne permettait de s'en assurer**. C'est la liste qui était en cause, pas le verbe.

**2 · Une partie sans nom n'affiche qu'un identifiant brut.** `01a24105-ca05-7a6f-bb2a-cce01c90024b · 0 coups` ne dit ni quand elle est née, ni ce qu'il y a dessus. Deux parties à 0 coup sont indiscernables.

**3 · On supprime une partie à la fois.** Après une séance d'essais, il en reste dix : dix sélections, dix clics, dix confirmations.

Et au-dessus des trois, le mot de l'utilisateur : *« cette liste déroulante est pauvre en option »*.

## Ce qu'on construit

### A · L'identifiant en complément, sur une partie renommée

**Décidé par l'utilisateur le 2026-12-05** : *« d'afficher l'uuid en complément de manière optionnel sur une partie renommée »*.

Donc une ligne de la liste montre **le nom ET l'identifiant** quand les deux existent :

```
test · 01a2457b-a4e2 · 0 coups
01a24105-ca05 · 0 coups
```

✅ **Tranché le 2026-12-05 : l'identifiant est TOUJOURS là, en plus pâle** — pas de réglage à basculer. Un réglage pour deux lignes de texte coûte plus qu'il ne rapporte, et l'identifiant est ce qu'on recopie pour taper une commande au terminal.

⚠️ **Et l'identifiant est raccourci** — `01a2457b-a4e2` — parce que ses douze premiers caractères sont **la milliseconde de naissance** : deux parties ne peuvent pas les partager, et trente-six caractères ne tiennent pas dans une liste.

### B · Supprimer plusieurs parties d'un coup

**Demandé par l'utilisateur le 2026-12-05** : *« on doit sélectionner plusieurs parties pour les supprimer et pas une à la fois »*.

Une case à cocher par partie, un bouton **« supprimer les N parties choisies »**, **une seule confirmation** qui les nomme toutes.

⚠️ **Ce qui ne change pas** : chaque suppression reste un `delete-game` envoyé au serveur, un par partie. La page ne gagne pas un verbe neuf — elle envoie les lignes l'une après l'autre et dit ce qui a été effacé. Une partie livrée avec le jeu n'est pas dans cette liste, donc rien à protéger de plus.

### C · Une vraie fenêtre, en plus de la liste déroulante

L'utilisateur, le 2026-12-05 : *« peut être faut il créer une modale plus adéquate pour les parties, cette liste déroulante est pauvre en option »*.

Une fenêtre qui s'ouvre sur un bouton **« mes parties »**, et qui porte un tableau :

| | la partie | coups | née le | |
|---|---|---|---|---|
| ☐ | **test** · `01a2457b-a4e2` | 0 | 05/12 09:14 | ouvrir · renommer · supprimer |
| ☐ | `01a24105-ca05` | 0 | 04/12 12:27 | ouvrir · renommer · supprimer |

**Ce que la fenêtre apporte et que la liste ne peut pas donner** : la date, les cases à cocher, et de la place pour les boutons — aujourd'hui ils sont quatre, à côté d'une liste déroulante, et ils débordent.

✅ **Tranché le 2026-12-05 : la fenêtre s'AJOUTE, elle ne remplace pas.** La liste déroulante sert à changer vite de partie ouverte ; la fenêtre sert à lire, comparer et faire le ménage.

### D · Un nom ne se prend pas deux fois — **tranché le 2026-12-05**

`save-position` refuse un nom déjà utilisé — *« there is already a start of a match called x: pick another name »*. `rename-game` ne refusait rien : **mesuré**, deux parties pouvaient s'appeler `essai-b`.

J'avais recommandé de laisser faire, en disant qu'une fois l'identifiant affiché les deux lignes se distinguaient. **L'utilisateur a renvoyé l'argument, et il a raison** :

> *« on va se retrouver avec 36 parties du meme nom donc »*

Trente-six lignes `test` sont indiscernables **même avec l'identifiant à côté** : personne ne lit une empreinte pour choisir sa partie. L'identifiant sert à *vérifier* qu'on a la bonne, pas à *trouver* laquelle.

**Donc `rename-game` refuse un nom déjà porté par une autre partie du même environnement**, et imprime la phrase de son jumeau :

```
there is already a match called test: pick another name
```

⚠️ **Renommer une partie avec le nom qu'elle porte déjà passe** : ce n'est pas un conflit, c'est une ligne qui ne change rien.

⚠️ **Et c'est le verbe qui refuse, pas la base.** L'index de `match` sur `(scope, name)` n'est pas unique, et on ne le rend pas unique : le joueur doit lire une phrase qui parle de son jeu, pas une violation de contrainte. *(Même raisonnement que `checkedToWrite` pour une partie livrée — story 4.3.1.)*

## Les pièges

- **La date n'est pas dans ce que la page reçoit.** `MatchListed` portait `id`, `played` et `name` — il fallait y ajouter la date de naissance, **ou** la lire de l'identifiant, dont les douze premiers caractères sont la milliseconde.

  ✅ **Tranché en écrivant le code, le 2026-12-05 : c'est la colonne `created_at` qui est lue.** Elle existe déjà, elle porte `not null default now()`, et la lire est plus honnête que de décoder un identifiant — qui dirait la même chose d'une façon que personne ne peut vérifier. `timeOfMatchId`, supprimé le 2026-11-30 faute d'appelant, **n'est donc pas ressuscité**.

  ⚠️ **Et la porte tenue en mémoire doit répondre pareil** : elle pose la date à la première écriture, et **son horloge se donne** — sans quoi la date ne pourrait se comparer à aucune valeur écrite en clair, et la comparaison des deux supports devrait l'écarter *(relecture du 2026-12-05, constat 2)*.
- **Les deux écrans, pas un.** `matches.tsx` sert **vos parties** et **les parties de démonstration** : une case à cocher sur les secondes n'aurait aucun sens, puisqu'on ne les efface pas.
- **Tout ce qui s'affiche est mesuré** : ce qui décide vit dans `apps/web/lib/`, à 100 %, jamais dans le composant.

## Critère de fin

1. Une partie renommée montre son nom **et** son identifiant court ; une partie sans nom montre son identifiant et sa date.
2. Renommer une partie avec un nom déjà porté par une autre est **refusé**, avec la phrase du jeu — et un test le tient.
3. On coche trois parties, on clique une fois, une seule confirmation les nomme, les trois s'en vont.
4. `npm test`, `npm run coverage` à 100 %, les deux `typecheck`, `lint` au vert.
5. La recette au clic : reconnaître sa partie dans la liste **sans ouvrir un terminal**.
