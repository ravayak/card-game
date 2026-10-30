# Commandes de build, de test et de développement

> **La référence complète — chaque commande, chaque option, avec des exemples — est dans [`Docs/commandes/`](../../Docs/commandes/README.md).** Ce fichier ne porte que les consignes : quand lancer quoi.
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
| `npm run replay` | **Revoit une partie déjà jouée**, coup par coup, en avant et en arrière — sans jamais jouer. Verbes : `--from <partie>`, `next`, `back`, `end`, `show` *(`board`, `board <camp>` ou `deck <camp>`)*, `full <partie>` *(toute la partie dans deux fichiers)*. **Il cherche dans deux dossiers** *(4.1.7)* : `matches/`, les vôtres, puis `replays/`, les parties de référence que le dépôt livre — `mate-in-nine`, la partie du §11 du PRD |
| `npm run match` | **Joue une partie** dans le terminal, un coup par commande, des deux camps. `start "<position>"` et `start-from <nom>` créent la partie et affichent son identifiant ; **toutes les autres commandes commencent par cet identifiant** *(3.8.4)* : `<partie> show …`, `<partie> <camp> deck …`, `<partie> <camp> where <carte>`, `<partie> <camp> <action>`, `<partie> at <coup> …`, et depuis la 4.1.3 `<partie> rename "<nom>"`, `<partie> save-as <nom>`, `<partie> delete` ; depuis la 4.1.7 `<partie> keep-as <nom>`, qui garde la partie **entière** comme partie de référence du dépôt. `delete-position <nom>` efface une situation de départ et ne nomme aucune partie *(2026-10-27)* |
| `npm run dev` puis **`/simulation`** | **La simulation dans le navigateur** (4.1.1) — les mêmes verbes que `match` et `replay`, sur **les mêmes fichiers**. Une partie commencée au terminal s'y ouvre, et l'inverse |
| `npm run show-board` | Affiche le plateau dans le terminal — seize affichages : `numbers`, `names`, `set <cases>`, `neighbors <case>`, `between <a> <b>`, `ray <a> <b>`, `occupied`, `movement <lower|upper>`, `homeZone <lower|upper>`, `sight`, `coverage <case> <forme:portée[:orientation]>`, `control <case>`, `reach <case>`, `escapes <case>`, `play <camp> <action[,action,…]>`, `setup <camp bas> <camp haut>` |

*(`npm run dev`, `npm run build`, `npm run lint` arrivent à l'Epic 4 ; les commandes Supabase à l'Epic 5.)*

## Les consignes

- **Après toute modification de `packages/engine`** : `npm test` **et** `npm run typecheck:engine`. Les tests sont la seule protection de cette logique et **aucune intégration continue ne les exécute** — ils doivent passer en local avant tout commit.
- **Après toute modification de types** : `npm run typecheck`. Zéro erreur est obligatoire.
- **Avant de proposer qu'une story soit terminée** : `npm run coverage`. Le seuil est à **100 %** sur `packages/`, `scripts/` **et `apps/web/lib/`** — une fonction non exécutée par un test fait échouer la commande, et c'est la seule mesure qui vaut. **Seuls les points d'entrée des commandes sont exclus** — `scripts/show-board.ts`, `scripts/check-cards.ts` *(ajouté le 2026-09-29)*, `scripts/match.ts` et `scripts/replay.ts` *(ajoutés le 2026-10-04)* —, parce qu'une commande lancée dans un sous-processus n'est pas mesurable ; leur comportement est prouvé autrement, en les lançant pour de vrai (`scripts/show-board-command.test.ts`, `scripts/match-command.test.ts`, `scripts/replay.test.ts`, `scripts/card-report.test.ts`). *(Les deux premiers s'appelaient `board-views.test.ts` et `saved-match.test.ts` ; ils ont été séparés de ce qu'ils testaient à la story 4.1.1, quand les fichiers mesurés ont déménagé dans `packages/simulation/`.)*

  **Un point d'entrée de commande n'a pas à être couvert, et il n'y a plus à le demander** *(tranché le 2026-10-02 : « c'est du script, on ne couvre pas les scripts par du test »)*. Toute commande neuve y a droit du moment qu'elle remplit les trois conditions ci-dessous. La règle a d'abord dit *« un seul fichier exclu »*, puis *« deux, et une troisième demande un arbitrage »* : elle ne dit plus ni l'un ni l'autre.

  ⚠️ **Mais ce qu'une commande calcule reste mesuré.** `packages/simulation/src/` tout entier et `scripts/card-report.ts` sont du code comme un autre et sont à 100 %. C'est le défaut de la story 1.3 qui l'impose : une constante utilisée avant sa déclaration était passée à travers **parce que `scripts/` était hors mesure**. L'exclusion porte sur le fichier qui lit `process.argv` et imprime, et sur lui seul.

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

  #### Et une partie que le PRD raconte se joue pour de vrai

  > Ajouté le 2026-10-21, après la story 3.20. Jouer la partie type du PRD a trouvé **trois** faux tests. Les trois étaient **verts**, dans un dépôt à **100 %** de couverture, sur un moteur dont chaque règle neuve avait été éprouvée en cassant sa ligne. **Aucun des trois n'était atteignable en cassant une ligne.**

  | Le faux test | Ce qu'il annonçait | Pourquoi il passait |
  |---|---|---|
  | le mat du §11 | que cette position mate | son héros n'avait **pas de classe** ; le récit fait mater un **Mage**, qui marche de deux cases depuis la 3.17 et s'en échappe par cinq cases |
  | *« joue toutes les positions »* | que les positions commitées sont jouables | il les jouait avec une **petite liste de cartes propre aux tests**, en ignorant **six** cartes de celle qu'il prétendait jouer |
  | le camp qui ouvre | que le bas ouvre *« comme dans la partie type »* | l'assertion était juste, **le titre faux** : dans le récit c'est le camp **haut** qui ouvre |

  **Pourquoi aucun garde-fou ne pouvait les voir.** Tous les nôtres vérifient que **le code fait ce que le code dit** — la couverture, les lignes cassées, les comptes du §8. Celui-ci vérifie que **le code fait ce que le PRD dit**, et c'est une question qu'aucune mesure du dépôt ne pose.

  Donc, pour tout récit que [`Docs/PRD.md`](../../Docs/PRD.md) tient — une partie type, une position de mat, une suite de tours :

  - **On le joue**, coup par coup, contre le moteur. Pas une position fabriquée qui ressemble au récit : **le récit**.
  - **Chaque chiffre se mesure** — les tours, le budget, les cases de fuite, les prix, ce qui est tiré au sort. Un chiffre du PRD qu'on n'a pas mesuré est une promesse, pas une règle.
  - ⚠️ **Et les pièces du test sont celles du document.** Un héros **sans classe** là où le document écrit « Mage » est **une autre position** : il marche d'une case au lieu de deux, donc il faut lui fermer huit cases au lieu d'onze. C'est ce qui a rendu le premier faux test invisible pendant trois jours.
  - **Quand le moteur et le récit divergent, le récit est réécrit sur le moteur** — et on dit **ce qui a changé et pourquoi**. Mais on vérifie d'abord qu'on n'efface pas une règle **actée** en passant : le §11 réécrit avait perdu la main de 4 et le mulligan.

  **Un test qui rejoue un récit du PRD porte son numéro de section dans son titre.** Sans ça, personne ne saura qu'il faut le rejouer le jour où le récit change.
- ### ⚠️ Un agent ne laisse aucune partie dans `packages/simulation/matches/`

  > Posée le 2026-10-21 : l'utilisateur a trouvé 24 parties laissées par des agents, et `npm run match -- show board` lui a montré l'une d'elles au lieu de la sienne. Ses mots : *« C'est aux agents qui travaillent de nettoyer leur merde !!! »*
  >
  > ⚠️ **Récrite le 2026-10-25, story 4.1.1.** Le lien symbolique qu'elle décrivait ne marche plus : les chemins ne sont plus relatifs au dossier où l'on tape, ils sont ancrés sur `packages/simulation/`. **C'est `CARD_SIMULATION` qui les détourne.**

  `packages/simulation/matches/` appartient à l'utilisateur. Un agent qui joue avec `npm run match` ou `npm run replay` pour vérifier quelque chose le fait **dans un dossier temporaire** :

  ```bash
  W=$(mktemp -d)
  CARD_SIMULATION=$W npm run match -- start "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero"
  CARD_SIMULATION=$W npm run match -- <partie> lower consecrate:white
  ```

  **Un dossier vide suffit.** Ce que la variable ne contient pas est lu dans le paquet : les vraies cartes, les vraies positions **et les parties de référence** *(4.1.7)* sont là, et seules les **parties écrites** sont détournées. Pour jouer avec une autre liste de cartes, on pose un `cards.json` dans ce dossier — il passe devant.

  ⚠️ **Et `packages/simulation/replays/` est commité, lui.** Un `keep-as` sous `CARD_SIMULATION` écrit dans le bac à sable, et les parties de référence du dépôt **restent visibles** à côté — les deux dossiers sont lus, pas l'un à la place de l'autre. Le curseur de rejeu suit la même variable : il vit à la racine de la simulation, donc un rejeu lancé sous détour ne salit pas `git status`.

  La page `/simulation` suit la même variable : `CARD_SIMULATION=$W npm run dev`.

  Si une partie a quand même été créée dans `packages/simulation/matches/`, l'agent la supprime avant de rendre la main.
- **Toute nouvelle commande ajoutée au `package.json` reçoit son fichier dans [`Docs/commandes/`](../../Docs/commandes/README.md), et sa ligne dans le tableau de son `README.md`, dans le même commit.** Sans ça la liste rouille en trois semaines.
