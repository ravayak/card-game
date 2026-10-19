# Commandes de build, de test et de développement

> **La référence complète — chaque commande, chaque option, avec des exemples — est dans [`Docs/commandes.md`](../../Docs/commandes.md).** Ce fichier ne porte que les consignes : quand lancer quoi.
>
> **Et tout ce que le moteur accepte et renvoie — actions, refus, événements, mots d'une position — est dans [`Docs/moteur/reference.md`](../../Docs/moteur/reference.md).**
>
> **Pour jouer une partie dans le terminal, c'est [`Docs/moteur/simulation.md`](../../Docs/moteur/simulation.md)** : poser un plateau, donner leurs cartes aux deux camps, faire défiler les coups, lire ce que le moteur répond, et rejouer une partie enregistrée.

## Résumé

| Commande | Ce qu'elle fait |
|---|---|
| `npm test` | Lance tous les tests, une fois |
| `npm run test:watch` | Relance les tests à chaque enregistrement |
| `npm run coverage` | Mesure la couverture des tests, seuil à 100 % |
| `npm run typecheck` | Vérifie les types de tout le dépôt |
| `npm run typecheck:engine` | Vérifie l'isolation du moteur (ni DOM, ni Node) |
| `npm run check-cards` | Lit les cartes de `packages/cards/` et **dit tout ce qui ne va pas** — une ligne par problème, code de sortie 1 s'il y en a un |
| `npm run replay` | **Rejoue une partie enregistrée**, coup par coup et dans les deux sens — six verbes : `--from <partie>`, `next`, `back`, `end`, `show` *(`board` ou `deck <camp>`)*, `full <partie>` *(toute la partie dans deux fichiers)* |
| `npm run match` | **La table de jeu** : garde une partie entre deux appels, pour la jouer coup par coup **des deux camps** — six verbes : `start`, `start-from <nom>`, `show` *(`board` ou `deck <camp>`)*, `<camp> deck`, `<camp> where <carte>`, `<camp> <action>` |
| `npm run show-board` | Affiche le plateau dans le terminal — seize affichages : `numbers`, `names`, `set <cases>`, `neighbors <case>`, `between <a> <b>`, `ray <a> <b>`, `occupied`, `movement <lower|upper>`, `homeZone <lower|upper>`, `sight`, `coverage <case> <forme:portée[:orientation]>`, `control <case>`, `reach <case>`, `escapes <case>`, `play <camp> <action[,action,…]>`, `setup <camp bas> <camp haut>` |

*(`npm run dev`, `npm run build`, `npm run lint` arrivent à l'Epic 4 ; les commandes Supabase à l'Epic 5.)*

## Les consignes

- **Après toute modification de `packages/engine`** : `npm test` **et** `npm run typecheck:engine`. Les tests sont la seule protection de cette logique et **aucune intégration continue ne les exécute** — ils doivent passer en local avant tout commit.
- **Après toute modification de types** : `npm run typecheck`. Zéro erreur est obligatoire.
- **Avant de proposer qu'une story soit terminée** : `npm run coverage`. Le seuil est à **100 %** sur `packages/` **et `scripts/`** — une fonction non exécutée par un test fait échouer la commande, et c'est la seule mesure qui vaut. **Seuls les points d'entrée des commandes sont exclus** — `scripts/show-board.ts`, `scripts/check-cards.ts` *(ajouté le 2026-09-29)*, `scripts/match.ts` et `scripts/replay.ts` *(ajoutés le 2026-10-04)* —, parce qu'une commande lancée dans un sous-processus n'est pas mesurable ; leur comportement est prouvé autrement, en les lançant pour de vrai (`scripts/board-views.test.ts`, `scripts/card-report.test.ts`, `scripts/saved-match.test.ts`, `scripts/replay.test.ts`).

  **Un point d'entrée de commande n'a pas à être couvert, et il n'y a plus à le demander** *(tranché le 2026-10-02 : « c'est du script, on ne couvre pas les scripts par du test »)*. Toute commande neuve y a droit du moment qu'elle remplit les trois conditions ci-dessous. La règle a d'abord dit *« un seul fichier exclu »*, puis *« deux, et une troisième demande un arbitrage »* : elle ne dit plus ni l'un ni l'autre.

  ⚠️ **Mais ce qu'une commande calcule reste mesuré.** `scripts/board-views.ts` et `scripts/card-report.ts` sont du code comme un autre et sont à 100 %. C'est le défaut de la story 1.3 qui l'impose : une constante utilisée avant sa déclaration était passée à travers **parce que `scripts/` était hors mesure**. L'exclusion porte sur le fichier qui lit `process.argv` et imprime, et sur lui seul.

  **Pour rejoindre cette liste, trois conditions, et rien d'autre** : être le fichier qu'un script du `package.json` appelle, ne porter **aucune logique** — lire des arguments ou un fichier de données, imprimer, rendre un code de sortie —, et être lancé pour de vrai par un test. Ce qu'une commande calcule vit à côté, dans un fichier mesuré. Un `grep` qui trouve un nom dans un fichier de test ne prouve rien.
- **Compter les tests avec vitest, jamais avec `grep`.** `grep -c "^\s*it("` rate les tests engendrés dans une boucle — deux, à la story 1.7, d'où une ventilation fausse dans un compte rendu. La vraie :

  ```bash
  npx vitest run --reporter=json --outputFile=/tmp/v.json
  ```

  et lire `assertionResults` par fichier. **Les mesures d'un compte rendu se prennent en dernier**, après la dernière modification.
- **Ne jamais laisser une suite de tests rouge** derrière soi.
- ### ⚠️ Une règle neuve se teste avant d'être vérifiée à la main

  > Posée le 2026-10-18, après la story 3.17. Deux passes de relecture y ont trouvé **six** lignes qu'on pouvait casser sans qu'aucun test ne s'en aperçoive. Les six étaient aux **six endroits où cette story posait une règle neuve**, et nulle part ailleurs.

  **Avoir vu une règle marcher est exactement ce qui fait sauter son test.** On joue la règle neuve à la main, on la voit marcher, on le note dans le compte rendu — et cette certitude remplace la preuve. Les règles **anciennes**, elles, sont couvertes : personne ne les a jamais vérifiées à la main.

  À la seconde passe de la 3.17, les deux seules lignes qui restaient cassables étaient **les deux seules** dont le tableau du développeur disait *« mesuré »* au lieu de *« un test »*. Sa propre conclusion disait déjà : **une mesure faite une fois n'est pas un test.**

  Donc, pour chaque règle qu'une story pose :

  - **Le test d'abord**, la vérification à la main ensuite — et pas l'inverse.
  - **Casser la ligne qui la tient**, et relever *combien* de tests échouent. Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture : une branche **exécutée** n'est pas une branche **éprouvée**.
  - **Dire qui s'en aperçoit** — un test, ou le compilateur. Ce n'est pas la même preuve *(cf. [`parler-clair.md`](./parler-clair.md))*.
  - Dans un compte rendu, **« mesuré » n'est jamais une réponse** à *« qu'est-ce qui tient cette règle ? »*. La réponse est le nom d'un test.

  #### Et un test peut mentir — c'est pire qu'un test qui manque

  > Ajouté le 2026-10-19, après la story 3.18 : **deux** de ses tests passaient pour la mauvaise raison, et les deux avaient **exactement la même forme**.

  | Le test | Ce qu'il annonçait | Ce qu'il vérifiait vraiment |
  |---|---|---|
  | le héros empoisonné | que le poison le tue | il était **en échec** et mourait de la sanction — poison ou pas |
  | *« blesses nobody once he is dead »* | que le Prêtre mort ne bénit plus | que `killed` est dans les événements, que la partie est finie, et que le mot `priest` a quitté le plateau. **Rien sur la bénédiction** |

  Les deux assertions étaient **vraies**. Elles portaient sur des faits **voisins** de la règle, et c'est pour ça qu'elles trompent : la couverture les compte, le compilateur les accepte, et une relecture sur deux les laisse passer.

  **La question à se poser pour chaque test, et il n'y en a qu'une** :

  > **Cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ?**

  Si oui, le test ne prouve rien. La seule façon de le savoir est de **casser la règle et de regarder si ce test-là échoue** — pas la suite entière, **ce test nommément**.

  Et deux formes à reconnaître, parce qu'elles reviennent :

  - **une cause voisine qui suffit** — le héros meurt, mais d'autre chose que ce qu'on teste. Le remède est un **cas témoin** : la même position sans la règle, qui doit donner l'autre résultat.
  - **une assertion qui regarde à côté** — on vérifie qu'une pièce a disparu du plateau au lieu de vérifier ce qu'elle donnait. Le remède est de **nommer la grandeur** que la règle change, et de la lire.
- **Toute nouvelle commande ajoutée au `package.json` est documentée dans [`Docs/commandes.md`](../../Docs/commandes.md) dans le même commit.** Sans ça la liste rouille en trois semaines.
