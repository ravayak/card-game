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
| `npm run verify` | **Les quatre d'affilée** *(4.8)* — `test`, `typecheck`, `typecheck:engine`, `lint`. C'est ce que le hook d'envoi lance |
| `npm run install-hooks` | **Pose les deux hooks git** *(4.8)* — une fois par machine. Cloner ne les installe pas : `core.hooksPath` est un réglage local |
| `npm run check-cards` | Lit les cartes de `packages/cards/` et **dit tout ce qui ne va pas** — une ligne par problème, code de sortie 1 s'il y en a un |
| `npm run write-card-seed` | **Écrit la migration qui pose les cartes en base** *(4.4)* — elle lit `packages/cards/`, la source, et n'accepte que la branche `main`. Le fichier est relu et commité comme du code |
| `npm run replay -- --scope local` | **Revoit une partie déjà jouée**, coup par coup, en avant et en arrière — sans jamais jouer. Verbes : `--from <partie>`, `next`, `back`, `end`, `show` *(`board`, `board <camp>` ou `deck <camp>`)*. *(`full <partie>` écrivait la partie dans deux fichiers ; **supprimé à la 4.3.1**.)* **Il lit la base** *(4.3)* : les parties qu'on a jouées, et celles que le jeu livre — `--from mate-in-nine`, la partie du §11 du PRD. L'environnement **ne se devine pas**, `--scope local` ou `--scope prod` est obligatoire |
| `npm run match -- --scope local` | **Joue une partie** dans le terminal, un coup par commande, des deux camps. `start-game "<position>"` et `start-game-from <nom>` créent la partie et affichent son identifiant ; **toutes les autres commandes commencent par cet identifiant** *(3.8.4)* : `<partie> show …`, `<partie> <camp> deck …`, `<partie> <camp> where <carte>`, `<partie> <camp> <action>`, `<partie> at <coup> …`, et depuis la 4.1.3 `<partie> rename-game "<nom>"`, `<partie> save-position <nom>`, `<partie> delete-game`. `delete-position <nom>` efface un début de partie et ne nomme aucune partie *(2026-10-27)*. ⚠️ **Les parties et les débuts vivent dans la base** *(4.3)*, donc `--scope local` ou `--scope prod` est obligatoire sur chaque ligne |
| `npm run dev` puis **`/simulation`** | **La simulation dans le navigateur** (4.1.1) — les mêmes verbes que `match` et `replay`, sur **la même base** *(4.3)*. Une partie commencée au terminal s'y ouvre, et l'inverse, à condition que la page lise le même environnement : sa liste déroulante en haut à droite choisit `local` ou `prod` |
| `npm run db:start` | **Démarre la base locale** et les services autour, dans Docker. La première fois, elle télécharge les images — quelques minutes |
| `npm run db:stop` | Les arrête. Les données restent : un `db:start` les retrouve |
| `npm run db:reset` | **Efface tout et rejoue les migrations depuis la première** — celle du seed comprise, qui pose les deux débuts de partie et la partie du §11. À lancer après avoir écrit ou modifié une migration |
| `npm run db:test` | Les tests pgTAP de la base — **120** |
| `npm run show-board` | Affiche le plateau dans le terminal — seize affichages : `numbers`, `names`, `set <cases>`, `neighbors <case>`, `between <a> <b>`, `ray <a> <b>`, `occupied`, `movement <lower|upper>`, `homeZone <lower|upper>`, `sight`, `coverage <case> <forme:portée[:orientation]>`, `control <case>`, `reach <case>`, `escapes <case>`, `play <camp> <action[,action,…]>`, `setup <camp bas> <camp haut>` |

*(Cette ligne disait, jusqu'au 2026-12-02, que « les commandes Supabase arrivent à l'Epic 5 ». **Elles sont là depuis la story 4.2** : les cinq `db:*` ci-dessus tournent en local, dans Docker, et `npm test` en a besoin. La référence complète est [`Docs/commandes/README.md`](../../Docs/commandes/README.md#les-cinq-commandes-db).)*

## Les consignes

- ### ⚠️ `npm test` a besoin de la base — depuis la story 4.3

  Les tests de la simulation parlent à **la vraie base locale**, pas à une imitation. Donc avant `npm test` : **Docker démarré**, `npm run db:start`, et un `.env.local` à la racine qui porte `NEXT_PUBLIC_SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` — `supabase status -o env` les donne. Sans ça, **38 tests rouges** *(mesuré le 2026-12-06 ; c'était 13 à la story 4.3, et le chiffre est resté écrit pendant que la base gagnait les cartes)*, et le message dit ce qui manque.

  *(C'est la décision D de la story 4.3 : l'utilisateur ne voulait plus de deux endroits où une partie peut être, donc plus de support fichier à imiter. Le détail est dans [`Docs/commandes/README.md`](../../Docs/commandes/README.md#les-cinq-commandes-db).)*

- **Après toute modification de `packages/engine`** : `npm test` **et** `npm run typecheck:engine`. Les tests sont la seule protection de cette logique et **aucune intégration continue ne les exécute** — ils doivent passer en local avant tout commit.

  ⚠️ **Depuis la story 4.8, un hook git les lance à l'envoi** : `.githooks/pre-push` exécute `npm run verify` — les quatre vérifications — et refuse `git push` si l'une rougit. **Ça ne retire rien à la ligne ci-dessus** : le hook part à l'**envoi**, pas au commit, et `git push --no-verify` est à un mot. La règle reste de les lancer soi-même ; le hook est le filet. Et il faut l'installer, une fois par machine : `npm run install-hooks`. Le détail est dans [`branche-avant-de-coder.md`](./branche-avant-de-coder.md).

  ⚠️ **Et on ne commite plus sur `main`** *(4.8)* : `.githooks/pre-commit` le refuse, et dit quoi taper — `git switch -c ma-modif`.
- **Après toute modification de types** : `npm run typecheck`. Zéro erreur est obligatoire.
- **Avant de proposer qu'une story soit terminée** : `npm run coverage`. Le seuil est à **100 %** sur `packages/`, `scripts/` **et `apps/web/lib/`** — une fonction non exécutée par un test fait échouer la commande, et c'est la seule mesure qui vaut. **Les seules exclusions sont les points d'entrée des commandes** — `scripts/show-board.ts`, `scripts/check-cards.ts` *(ajouté le 2026-09-29)*, `scripts/match.ts` et `scripts/replay.ts` *(ajoutés le 2026-10-04)*, et `scripts/write-card-seed.ts` *(ajouté le 2026-12-06, story 4.4)* ; ils sont **cinq** *(un autre y est entré le 2026-12-01 et en est sorti le lendemain, supprimé avec la commande de seed par la story 4.3.1)* —, parce qu'une commande lancée dans un sous-processus n'est pas mesurable ; leur comportement est prouvé autrement, en les lançant pour de vrai (`scripts/show-board-command.test.ts`, `scripts/match-command.test.ts`, `scripts/replay.test.ts`, `scripts/card-report.test.ts`, `scripts/write-card-seed-command.test.ts`). *(Les deux premiers s'appelaient `board-views.test.ts` et `saved-match.test.ts` ; ils ont été séparés de ce qu'ils testaient à la story 4.1.1, quand les fichiers mesurés ont déménagé dans `packages/simulation/`.)*

  ⚠️ **Et deux autres sortes de fichiers sont exclues, qu'il faut nommer ici** *(relevé le 2026-12-02 : cette règle écrivait « seuls les points d'entrée », et c'était faux)* :

  | Ce qui est exclu, en plus | Pourquoi |
  |---|---|
  | `packages/simulation/src/db.testing.ts` *(4.3)* | **l'échafaudage des tests de la base** : il donne à un test de quoi parler à la vraie base et d'effacer ce qu'il a écrit. Ce n'est pas du code du jeu, et son nom le dit. ⚠️ **Le fichier, pas un motif** : un motif `*.testing.ts` s'élargirait tout seul |
  | `apps/web/lib/utils.ts` · `apps/web/lib/supabase/**` | **les fichiers du modèle Supabase**, livrés par `create-next-app` et que nous n'avons pas écrits. Le jour où l'un d'eux est modifié, il sort de cette liste dans le même commit |

  La liste qui fait foi est celle de `vitest.config.ts`, et [`Docs/commandes/README.md`](../../Docs/commandes/README.md#npm-run-coverage) la recopie avec ses raisons.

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
- ### ⚠️ Un agent efface les parties qu'il a créées

  > Posée le 2026-10-21 : l'utilisateur a trouvé 24 parties laissées par des agents, et `npm run match -- show board` lui a montré l'une d'elles au lieu de la sienne. Ses mots : *« C'est aux agents qui travaillent de nettoyer leur merde !!! »*
  >
  > ⚠️ **Récrite le 2026-12-01, story 4.3.** La version d'avant disait de travailler sous `CARD_SIMULATION`, dans un dossier temporaire. **Ça ne protège plus rien** : les parties et les débuts de partie sont des **lignes de la base**, et cette variable ne détourne pas la base. Un agent qui jouait sous détour écrivait quand même dans les parties de l'utilisateur.

  Les parties de l'utilisateur sont les lignes de la table `match` en `--scope local`, et un agent écrit dedans comme lui. Il n'y a **pas de bac à sable**. Donc la règle est devenue : **ce qu'on crée, on l'efface, avant de rendre la main.**

  ```bash
  # on garde l'identifiant que `start-game` affiche
  M=$(npm run match -- --scope local start-game "d1:king@lower/move-1/hero d8:queen@upper/move-1/hero" 2>/dev/null | grep '^saved ' | awk '{print $2}')
  npm run match -- --scope local $M lower consecrate:white
  # … et on l'efface
  npm run match -- --scope local $M delete-game
  ```

  **Ce que cela couvre aussi** : un `save-position` se défait par `delete-position <nom>`. Et il n'y a **plus rien d'autre à nettoyer** *(4.3.1)* : `keep-as` est supprimé, donc plus aucune commande n'écrit un dossier commité.

  **Un agent ne tape jamais `--scope prod`.**

  ⚠️ **Et les tests le font déjà tout seuls.** `npm test` parle à la vraie base locale, crée des parties, et les efface : chaque identifiant créé est retenu et supprimé dans un `afterAll`. Pour compter ce qui reste, on ouvre la page `/simulation` en `local`, ou on demande à la base :

  ```bash
  psql "$(supabase status -o env | grep DB_URL | cut -d= -f2- | tr -d '\"')" \
    -c "select count(*) from public.match where scope = 'local' and not shipped;"
  ```

  La page `/simulation` suit le même `--scope`, choisi dans sa liste déroulante en haut à droite.

  ⚠️ **Ce que `CARD_SIMULATION` détourne encore** *(récrit le 2026-12-04 : la phrase disait « `replay.json`, et **rien d'autre** », et c'est faux — mesuré sur `packages/simulation/src/home.ts`)* :

  | Ce qui est détourné | Par quoi | Écrit ou lu |
  |---|---|---|
  | le signet du rejeu, `replay.json` | `simulationHome()` | **écrit** — et c'est le seul fichier que la simulation écrive |
  | la liste des cartes en jeu, `cards.json` | `dataAt()` | lu |
  | les cartes elles-mêmes, version par version | `cardRoots()` | lues — le détour passe devant le dépôt à numéro égal |

  Trois fichiers de test s'appuient sur les deux derniers : `card-store.test.ts`, `versions.test.ts` et `on-disk.test.ts`.

- **Toute nouvelle commande ajoutée au `package.json` reçoit sa section dans [`Docs/commandes/README.md`](../../Docs/commandes/README.md), et sa ligne dans la table des matières, dans le même commit.** Sans ça la liste rouille en trois semaines. *(C'était « son fichier » jusqu'au 2026-12-06 : il y en avait seize, dont dix de vingt lignes, et les six qui comptent s'y perdaient — « je n'y comprends plus grand chose ». Tout est fondu en un seul fichier.)*
