# STORY 3.8.1 · La table de jeu — jouer une partie à deux camps, coup par coup

## Statut : ⏳ **À VALIDER**

*Écrite le 2026-10-02. Rien n'est codé.*

## En une phrase

Une commande qui **garde une partie en cours** entre deux appels, pour poser une position, puis la jouer **coup par coup, des deux camps**, et lire ce que le moteur répond à chaque fois.

## Pourquoi

`npm run show-board play` existe, et elle a une limite qui la rend inutilisable pour ce qu'on veut faire : **toutes les actions d'une liste sont du même camp**. Elle fabrique une partie, joue la liste, imprime, et oublie tout.

Conséquence concrète : **on ne peut pas lui faire montrer un mat.** Le mat se lit quand l'attaquant passe la main — il faut donc que les deux camps aient joué. Aujourd'hui, pour voir un mat, il faut écrire un fichier de test. C'est ce que j'ai fait le 2026-10-02 pour répondre à une question, et ça n'est pas une façon d'explorer son propre jeu.

## Ce qu'on construit

Une commande, `npm run match`, qui **se souvient**. Trois choses à savoir faire :

```bash
npm run match -- start "<position>"      poser le plateau et commencer
npm run match -- lower consecrate:white  jouer, pour le camp nommé
npm run match -- show                    revoir où on en est, sans rien jouer
```

Chaque partie est gardée dans son propre fichier, sous **`parties/`** à la racine — un dossier ignoré par git. Le fichier porte **l'identifiant de la partie**, que `start` imprime :

```
parties/
  2026-10-02-mat-du-coin.json
  2026-10-02-essai-du-piege.json
```

On peut donc en garder plusieurs et y revenir. `start` sans nom en invente un à partir de la date et de l'heure ; `start <nom>` prend celui qu'on lui donne. La dernière partie touchée est celle sur laquelle les coups tombent, sauf si on en nomme une autre.

### La partie que j'ai jouée, rejouée à la main

C'est la position du mat que tu m'as demandé de montrer. Les trois pièces hautes ferment presque tout ; la tour de `h1` regarde au **nord**, donc `b1` reste libre et le héros bas n'est pas en échec.

```bash
npm run match -- start "a1:king@lower/move-1/hero a3:bow@upper/ray:1:s c3:pike@upper/star:1 h1:rook@upper/ray:7:n e8:queen@upper/move-1/hero"
```

```
 3   ×  .  P  .            H   le héros bas
 2   ×  ×  .  .            ×   tenue par le camp haut
 1   H  .  .  .  … R       R   la tour, qui regarde au nord
     a  b  c  d      h     P   le pique
```

Puis, un appel par coup :

```bash
npm run match -- lower consecrate:white    le camp bas donne sa couleur
npm run match -- lower endTurn             il passe la main
npm run match -- upper consecrate:white
npm run match -- upper face:h1:w           la tour se tourne vers l'ouest
npm run match -- upper endTurn             ← le moteur lit la position ici
```

Et le dernier appel imprime :

```
upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate
```

### Ce que chaque coup imprime

La même chose que `show-board play`, mais pour un seul coup : **ce que le moteur a répondu**, puis **l'état d'après** — la position, les cristaux, la main, le deck, les activations des deux camps, et de qui c'est le tour.

Un coup refusé imprime son refus et **ne change rien** : la partie reste où elle était, on peut rejouer autre chose.

## Ce qu'il faut que tu tranches

**Comment on choisit qui ouvre ?**

Le camp bas ouvre par défaut *(PRD)*. Je propose `npm run match -- start "<position>" upper` pour le changer, le camp étant facultatif.

## Ce que tu as tranché — le 2026-10-02

| Question | Ta réponse |
|---|---|
| **Où vit la partie en cours ?** | Dans un **dossier à elle**, `parties/`, un fichier par partie, nommé par son identifiant. Ignoré par git |
| **Revenir en arrière ?** | **Non**, pas pour le moment. Si on se trompe, on relance |
| **Le point d'entrée hors de la mesure** | **Oui, et sans avoir à le redemander** : *« c'est du script, on ne couvre pas les scripts par du test »*. La règle est réécrite dans `build-test-dev-commands.md` — ce qu'une commande **calcule** reste mesuré, c'est le fichier qui lit la ligne de commande qui ne l'est pas |

## Les pièges de cette story

**Une partie gardée dans un fichier n'est plus une partie du moteur.** Le moteur ne connaît que des valeurs figées ; écrire une partie en JSON et la relire doit rendre **exactement** la même — sinon la commande ment sur ce qu'elle montre. C'est un aller-retour, et c'est le premier test : poser une position, l'écrire, la relire, et retrouver la même chose au caractère près.

**Un fichier qui traîne entre deux séances.** Lancer un coup sans avoir fait `start` doit le dire clairement, pas planter. Et une partie finie doit le dire aussi, au lieu d'accepter des coups dans le vide.

**Deux commandes qui divergent.** `show-board play` et `match` liront les mêmes actions et imprimeront les mêmes phrases. Si les deux lecteurs d'action se mettent à diverger, on aura deux syntaxes pour une seule chose — donc **une seule lecture d'action, partagée**, et un test qui le vérifie.

**Ce que la commande calcule reste mesuré.** `scripts/match.ts` ne lira que les arguments et imprimera ; **tout ce qui réfléchit** — poser une partie, l'écrire, la relire, jouer un coup — vit à côté, dans un fichier à 100 % comme le reste du dépôt. C'est le défaut de la story 1.3 qui l'impose : une constante utilisée avant sa déclaration était passée à travers parce que `scripts/` était hors mesure.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **l'aller-retour** | une position posée, écrite, relue : la même partie, au caractère près — plateau, cristaux, mains, decks, tour, phase |
| **la partie du mat, rejouée** | les cinq coups ci-dessus, un par un, et `over — upper wins by checkmate` au dernier |
| **chaque camp joue à son tour** | un coup du mauvais camp est refusé, et la partie ne bouge pas |
| **sans `start`** | un coup joué sans partie en cours le dit en une phrase, et sort en code 1 |
| **une partie finie** | un coup de plus le dit, et ne change rien |
| **une seule lecture d'action** | la même chaîne `face:h1:w` donne la même action dans les deux commandes |
| **les messages d'erreur** | chacun dans `Docs/commandes.md`, et le test qui les y confronte les couvre |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **La partie du mat se rejoue à la main**, les cinq coups, et le dernier annonce le mat.
- **`Docs/commandes.md` l'explique**, avec cette partie-là de bout en bout, et dit en une phrase ce que `show-board play` sait faire et ce que `match` sait faire — pour qu'on sache laquelle prendre.
- Le fichier de la partie est dans `.gitignore`.

## Ce qui n'est pas dedans

- **Revenir en arrière**, si tu choisis (a).
- **Plusieurs parties à la fois.** Une seule, écrasée.
- **Une interface.** C'est du terminal, pour regarder le moteur travailler — l'écran de jeu est l'Epic 4.
- **Les douze sorts** — la story 3.8, qui passe **avant** celle-ci.
