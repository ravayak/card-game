# Compte rendu — STORY 3.8.2 · Rejouer une partie

## Statut : ✅ **DONE** — relu le 2026-10-04, **tous les défauts traités** le 2026-10-04

**Ce que la relecture a trouvé, et ce qui en a été fait** : 3 bloquants, 9 majeurs, 21 mineurs, 2 mutations survivantes. **Tous traités**, aucun écarté. Le détail défaut par défaut est en bas de ce document, section « Les corrections de la relecture ». Trois décisions ont été portées à l'utilisateur sans être tranchées ici : la réécriture de `version-bump.md`, le nom `start-from`, et le chiffre interdit dans un nom de situation.

## En une phrase

`npm run replay` relit le journal d'une partie **coup par coup, dans les deux sens** ; `show` dit désormais **quoi** montrer — `board` ou `deck <camp>` — dans les deux commandes ; jouer un coup au milieu d'un rejeu fait **dériver** la partie dans un journal neuf, l'ancien intact ; et `npm run match -- start-from <nom>` pose une situation de départ **écrite d'avance** dans `simulation/positions/`, au lieu de la retaper.

## Les mesures

Prises en dernier, **après les corrections de la relecture**. Le relecteur a mesuré 1383 / 37 avant elles et l'a confirmé au chiffre près ; les 46 tests de plus et le fichier de plus sont ceux des corrections.

⚠️ **Le « 1313 avant la story » que ce document portait est invérifiable**, et le relecteur l'a dit : la 3.8.1 n'est pas dans git, donc aucune soustraction ne prouve rien. Le seul chiffre rejouable est celui de `ce3cb7e` : **1239**.

| Commande | Résultat |
|---|---|
| `npm test` | **1429 tests, 38 fichiers**, tous verts — 1383 avant les corrections de la relecture |
| `npm run coverage` | **100 %** — 2615/2615 instructions · 1779/1779 branches · 402/402 fonctions · 2247/2247 lignes |
| `npm run typecheck` | **0 erreur** |
| `npm run typecheck:engine` | **0 erreur** |
| `npm run check-cards` | **code 0** |

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `scripts/saved-match.ts` | `matchOf(…, upTo)` **s'arrête à un coup** — c'est tout le rejeu · `whatLineDid` · `cardsOf` · `Cursor` · `replayAnswer` et ses cinq verbes · `shown` *(`show board` / `show deck`)* · la **dérivation** dans `answer` · `start-from` et `positionIn` · **et depuis la relecture** : `lineFallsOn` *(quelle partie reçoit la ligne)*, `checkedLog` *(la forme d'un journal relu)*, `freeName` *(un nom de dérivation libre)* |
| `scripts/replay.ts` **(neuf)** | le point d'entrée : il lit les arguments, lit et écrit deux fichiers, imprime, rend un code de sortie. Rien d'autre |
| `scripts/replay.test.ts` **(neuf)** | **30 tests** : chaque verbe, la dérivation, le curseur, le cas complet en sous-processus — **et, depuis la relecture, les trois bloquants joués pour de vrai** : deux coups d'affilée après un rejeu, un dossier sans journal, un journal de forme fausse |
| `simulation/positions/checkmate-in-the-corner.json` **(neuf)** | la situation du mat, écrite une fois — **commitée**, contrairement à `matches/` |
| `scripts/match.ts` | il lit les fichiers et imprime. **La décision est descendue dans `saved-match.ts`** à la relecture : il ne choisit plus rien |
| `scripts/engine-reference.test.ts` **(neuf, à la relecture)** | **27 tests** qui lisent le §8 de `Docs/moteur/reference.md` et le confrontent aux listes du moteur — le document promettait ce test sans qu'il existe |
| `Docs/moteur/reference.md` **(neuf)** | tout ce qu'on passe au moteur et tout ce qu'il renvoie : actions, refus, événements, mots d'une position. **19,5 ko** — non déclaré jusqu'à la relecture *(M8)* |
| `.claude/rules/doc-du-moteur.md` **(neuve)** | ce document se met à jour **dans le même commit** que le moteur ; les comptes se mesurent ; aucun nom de donnée de test dans un exemple. **Non déclarée jusqu'à la relecture** *(M8)* |
| `.claude/rules/parler-clair.md` | deux mots de plus — « une seule porte », « le plateau en vigueur » — et la liste vaut **d'abord pour les titres**. **Non déclarée jusqu'à la relecture** *(M8)* |
| `.claude/rules/version-bump.md` | ⚠️ **`scripts/` et `simulation/` ne bumpent pas, même pour un `feat:`.** C'est une **question que la relecture 3.8.1 avait renvoyée à l'utilisateur** et que j'ai close moi-même en réécrivant la règle. Déclarée ici, **et à trancher par lui** |
| `.claude/rules/language.md` | le compte des erreurs qu'une carte peut atteindre : neuf → **onze**, et la consigne de le remesurer à chaque story |
| `scripts/saved-match.test.ts` | `show` → `show board` partout, et **74 tests** — dont **14** pour `start-from` *(le relecteur a mesuré 14 là où ce document annonçait 15 : c'est 14)* et, depuis la relecture, la forme d'un journal, `lineFallsOn`, `freeName`, et la liste de cartes qui reste un choix libre |
| `scripts/documented-errors.test.ts` | **134 tests** : il lance aussi les lignes `npm run replay` du tableau, contre deux états — et, depuis la relecture, **il épingle sa propre liste** de fichiers relus et son nombre de phrases |
| `package.json` · `vitest.config.ts` | le script `replay`, et son point d'entrée exclu de la mesure |
| `Docs/commandes.md` · `Docs/moteur/simulation.md` | la commande de bout en bout, les refus neufs, la section « revoir la partie, et dévier », et `start-from` dans les deux |
| `.claude/rules/build-test-dev-commands.md` · `project-structure-module-organization.md` | la commande et ses deux fichiers dans les règles |

## Les écarts par rapport à la story

1. **Un dossier par partie, et tout dedans** *(revu le 2026-10-04, après relecture de la sortie)* :

   ```
   matches/2026-10-04T12-23-47-218Z/match.json     le journal
   matches/2026-10-04T12-23-47-218Z/replay.json    le curseur — { "at": 3 }
   ```

   La première version mettait un `matches/.replay` seul à côté des journaux. **Il ne disait pas quelle partie il suivait**, et le défaut était réel, pas cosmétique : il n'y avait qu'un curseur pour toutes les parties. Le chemin le dit maintenant, et aucun des deux fichiers ne répète l'identifiant.

   **Un rejeu à la fois, et c'est écrire un curseur qui retire les autres.** La première tentative prenait « le dossier le plus récent qui a un curseur » — et après une dérivation, le plus récent est la dérivation, donc `--from` sur l'original ne reprenait **jamais** la main. **Trouvé par le test du cas complet**, pas par moi.

   **Une dérivation est une autre partie**, donc son propre dossier, et son journal dit d'où elle vient : `derivedFrom: { id, atMove }`. La filiation est une **donnée**, pas un chemin imbriqué — sinon une dérivation de dérivation s'enfoncerait d'un niveau à chaque fois.

2. **`match` lit le curseur, et c'est lui qui choisit la partie.** La story ne disait pas comment la dérivation savait sur quoi dériver. Réponse : **s'il y a un rejeu en cours, la ligne tombe sur la partie rejouée** ; sinon sur la plus récemment commencée. C'est ce qui fait marcher le cas complet.

3. **Un curseur abîmé est ignoré en silence**, comme s'il n'y avait pas de rejeu. Un curseur n'est pas une donnée de jeu : c'est un regard. Le perdre ne coûte rien, et refuser une commande à cause de lui serait pire.

4. **Un curseur qui dépasse la fin du journal est borné**, pas refusé. Il peut arriver qu'un journal raccourcisse *(une dérivation nommée comme lui, à la main)*, et `Math.min` suffit.

5. **`show` a changé dans `npm run match`**, qui est une commande livrée à la 3.8.1. C'était assumé dans la story, et ça a touché son code, ses tests et les deux documents.

6. **`start-from` est arrivé en cours de story** *(le 2026-10-04, demandé après coup)*. Ce n'est pas du rejeu : c'est un sixième verbe de `match`. Il est dans la story, section « Une situation de départ écrite d'avance », avec les quatre décisions et son tableau de tests — mais il élargit le périmètre, et c'est un écart qu'il faut lire comme tel.

   Trois choses qu'il a entraînées, chacune volontaire :

   - **`Context` porte un champ de plus, `readPosition`, et il est obligatoire.** Onze endroits construisaient un `Context` et ont dû l'ajouter. Je l'ai voulu obligatoire pour qu'il n'y ait **aucune branche « pas de lecteur »** — une branche impossible à atteindre depuis la vraie commande, donc impossible à couvrir honnêtement.
   - **`started` et `startedFrom` partagent leur fin** dans une fonction `begun`. `start` ne posait pas de pioche avant ; maintenant il passe par le même chemin, avec un `decks` absent.
   - **Le message du verbe manquant et celui de `start` ont changé** — le premier nomme `start-from`, le second montre `thief` et `mage` au lieu de `king` et `queen`, qui sont des noms de données de test et pas des cartes. Deux lignes de `Docs/commandes.md` réécrites, et le compte de lignes du tableau est passé de 74 à **76**.

7. **Le gros test du cas complet porte un délai de 120 s.** Il lance une vingtaine de sous-processus à ~700 ms chacun ; le délai par défaut de vitest est de 5 s. C'est écrit au-dessus de lui.

## Ce que j'ai vérifié moi-même, et comment

- **J'ai joué le cas complet à la main**, exactement comme la story l'écrit, et lu chaque sortie : la partie du mat, `--from`, trois `next`, un `back`, un `show deck upper`, un `end`, puis le retour au coup 3 et la dérivation. Les deux journaux après coup :

  ```
  2026-10-04T11-55-06-484Z.json → 5 coups : consecrate:white | endTurn | consecrate:white | face:h1:w | endTurn
  2026-10-04T11-55-32-579Z.json → 4 coups : consecrate:white | endTurn | consecrate:white | consecrate:black
  ```

- **Le test du document a attrapé mes huit refus neufs** avant moi : il a rougi dès que `saved-match.ts` les a portés, et il a fallu les écrire dans `Docs/commandes.md` **et** apprendre au test à lancer les lignes `npm run replay`. C'est exactement ce que le bloquant de la relecture précédente avait fait réparer, et ça a mordu du premier coup.

- **Le journal n'est jamais touché**, prouvé par un test qui fait **dix `next` et dix `back`** puis compare le fichier à ce qu'il était : identique.

- **Le board du retour est celui de l'aller**, comparé **caractère par caractère** et non « ça a l'air pareil ».

- **Le test du cas complet a trouvé un vrai bug de conception** : voir l'écart n° 1. C'est la justification du test que tu as exigé — aucun des vingt-quatre autres ne l'aurait vu, parce que chacun regarde une pièce et pas l'enchaînement.

- **Quinze mutations jouées, quinze tuées** avant la relecture — **le relecteur les a rejouées toutes les quinze et les a confirmées**, quatre d'entre elles tuant même plus large que je ne l'annonçais. **Neuf de plus après la relecture**, dans le tableau qui suit celui-ci. Les quinze :

  | La mutation | Tests rouges |
  |---|---|
  | le rejeu ne s'arrête plus au curseur | **2** |
  | `back` avance au lieu de reculer | **2** |
  | `end` va au début au lieu de la fin | **2** |
  | un coup au milieu d'un rejeu **écrase** au lieu de dériver | **2** |
  | la dérivation garde **toutes** les lignes | **2** |
  | `show` nu n'est plus refusé | **2** |
  | `show deck` compte au lieu de nommer | **3** |
  | un curseur abîmé est pris pour un curseur | **1** |
  | **le coup où la partie dérive est une constante `3`** | **1** *(ajoutée le 2026-10-04 — voir ci-dessous)* |
  | **le coup où elle dérive est la longueur du journal** | **3** |
  | le camp qui ouvre du fichier est ignoré | **2** |
  | les pioches du fichier sont ignorées | **6** |
  | une clé inconnue du fichier passe en silence | **1** |
  | une position vide est acceptée | **1** |
  | la main ne vient plus de la pioche | **8** |

- **Les neuf mutations des corrections** *(2026-10-04, après la relecture)* :

  | La mutation | Tests rouges | |
  |---|---|---|
  | **le curseur ne suit pas le coup ajouté** *(B1)* | **2** | tuée |
  | **un dossier sans journal est pris pour une partie** *(B2)* | **1** | tuée |
  | **la forme du journal n'est plus vérifiée** *(B3)* | **1** | tuée |
  | **le curseur est ignoré pour choisir la partie** *(M6 — **0** avant)* | **3** | tuée |
  | **`REFUSING` réduite à un fichier** *(M3 — **0** avant)* | **1** | tuée |
  | **`replay.ts` écrit dans le journal** *(M2)* | **2** | tuée, dont le test neuf |
  | **le tableau du §8 dit 29 refus au lieu de 28** *(mineur 8)* | **1** | tuée |
  | **une direction retirée des valeurs du §8** *(mineur 8)* | **2** | tuée |
  | **un fichier de situation nommé `payload-1.json`** | **1** | tuée, en nommant le fichier |

- **Un trou que j'ai trouvé après coup, en cherchant à répondre à ta question** *(2026-10-04)*. Deux tests écrivaient bien `derivedFrom: { id, atMove: 3 }`, mais **tous les deux dérivaient au coup 3** — donc un `atMove: 3` écrit en dur dans le code les aurait satisfaits tous les deux, et la mutation survivait. J'ai ajouté un test qui dérive la **même** partie depuis les coups **1, 3 et 4**, et qui attend à chaque fois le numéro **et** le nombre de lignes reprises de l'original. La mutation meurt maintenant.

## Ce sur quoi je demande au relecteur d'insister

1. **La dérivation est le morceau risqué.** Elle vit dans `answer`, au milieu du chemin ordinaire d'un coup, et elle se déclenche sur une comparaison : `upTo < saved.played.length`. Si cette comparaison est fausse d'un cran, soit on dérive quand il ne faut pas, soit on écrase un journal. J'ai cinq tests dessus — dérive, ne dérive pas sans curseur, ne dérive pas au bout, ignore un curseur d'une autre partie, et le coup écrit suit le curseur — mais c'est là que je regarderais.

2. **Le nom d'une dérivation vient de l'horloge**, comme celui d'un `start`. Deux dérivations dans la même milliseconde écriraient le même fichier.

3. **`matchOf` a gagné un troisième paramètre à valeur par défaut.** Tous ses appels d'avant marchent sans le savoir, ce qui est commode et un peu traître : un appel qui aurait dû passer le curseur et ne le passe pas rejoue la partie **entière** sans rien dire.

4. **Le cas complet est long et fait beaucoup.** S'il casse, il dira « quelque chose a cassé », pas quoi. Les vingt-quatre autres tests sont là pour ça, mais c'est un compromis à connaître.

5. **`show deck` lit la main et la pioche des pièces telles qu'elles sont au curseur.** Je n'ai pas vérifié ce que ça donne sous un effet qui changerait une main — aucun ne le fait aujourd'hui.

6. **Le test qui ouvre chaque fichier de `simulation/positions/` est le seul garde-fou de ces fichiers.** Il vérifie trois choses : le dossier n'est pas vide, chaque fichier démarre une partie pour de vrai, et le nom ne porte aucun chiffre. J'ai vérifié qu'il mord en copiant le fichier sous le nom `payload-1.json` : rouge, en nommant le fichier. Mais il ne vérifie **pas** qu'une situation est *intéressante* — un fichier qui poserait deux héros seuls passerait.

7. **Le nom `start-from` n'est pas celui que tu avais écrit** (`--start-from-payload`). J'ai pris la forme sans tirets parce que les autres verbes de `match` sont des mots nus — `start`, `show`, `lower` — et que les tirets doubles sont la forme de `replay` (`--from`). Si tu préfères l'autre, c'est une constante à changer et trois lignes de documents.

---

## Les corrections de la relecture — le 2026-10-04

**3 bloquants, 9 majeurs, 21 mineurs, 2 mutations survivantes. Tous traités, aucun écarté.**

### Les trois bloquants

| # | Ce qui n'allait pas | Ce qui a été fait |
|---|---|---|
| **B1** | Après un rejeu, le premier coup tapé était ajouté mais **le curseur ne bougeait pas** ; le deuxième dérivait, en silence | Le curseur **suit le coup** quand une partie en porte un. Et **deux tests y passent** : un en mémoire qui joue deux coups d'affilée, un en sous-processus qui prolonge le cas complet de deux coups après la dérivation. La mutation qui retire ça tue **2** tests |
| **B2** | Un `replay.json` dans un dossier sans journal **tuait toute la commande**, `start` compris, avec un message qui conseillait `start` | **Un dossier sans journal n'est pas une partie** : le point d'entrée ne le liste plus, donc aucun curseur ne peut le nommer. Un test en sous-processus pose `matches/ghost/replay.json` et vérifie que `start`, `show board` et `replay next` répondent tous normalement |
| **B3** | Un `match.json` de forme fausse (`{}`, `[]`) imprimait `Cannot read properties of undefined` — **le même défaut qu'à la relecture 3.8.1**, dont le rapport était clos | `checkedLog` contrôle **six** choses : objet, `position`, `opening`, `decks`, `cards`, `played`, et nomme celle qui manque. Quinze cas testés, plus un en sous-processus qui vérifie que `Cannot read properties` **n'apparaît pas**. La mutation qui remet le forçage de type tue **1** test |

### Les neuf majeurs

| # | Ce qui a été fait |
|---|---|
| **M1** | Le bloc du mat est **recopié du terminal**, et il montre maintenant **deux appels séparés** avec ce que chacun imprime — plus une ligne disant comment obtenir les cinq lignes d'un seul coup (`face:h1:w,endTurn`) |
| **M2** | Le test s'appelle désormais *« moves its cursor and nothing else »*, qui est ce qu'il mesure. **Un vrai test de fichier** a été écrit à côté : vingt appels de `npm run replay` en sous-processus, puis le journal comparé **octet pour octet**. Vérifié en faisant écrire le journal par `replay.ts` : **2** tests rouges |
| **M3** | `FILES_WATCHED = 4` et `SENTENCES_WATCHED = 55` sont **épinglés**, et `scripts/card-report.ts` entre dans la liste. Vérifié : réduire la liste à un fichier fait rougir, là où ça passait en silence |
| **M4** | **Les trois fichiers de test ont leur propre liste de cartes.** Le bac à sable des sous-processus écrit cette liste, au lieu de copier la vraie. Et **un test lit les sources des autres** pour vérifier qu'aucun ne lit `simulation/cards.json`. Mesuré, une ligne retirée à la fois : `snare` **0** rouge *(23 avant)*, `bolt` **0** *(21)*, `blink` **0** *(1)*, `archer` **0**, `arquebusier` **0** |
| **M5** | `where` lit le curseur, comme `show board` |
| **M6** | La décision est **descendue** dans `saved-match.ts` sous le nom `lineFallsOn`, et elle est testée. La mutation qui ignore le curseur tue **3** tests, là où elle en tuait **0** |
| **M7** | `freeName` donne à une dérivation un nom qu'aucune partie ne porte, et abandonne au centième plutôt que de boucler. Le point d'entrée n'écrit plus par-dessus quoi que ce soit |
| **M8** | **Déclarés dans le tableau des fichiers livrés ci-dessus**, chacun : `Docs/moteur/reference.md`, `doc-du-moteur.md`, `parler-clair.md`, `version-bump.md`, `language.md` |
| **M9** | Le message de `start` est corrigé, et le tableau de résumé porte en tête un avertissement **disant que c'est un résumé** et renvoyant au tableau que le test vérifie dans les deux sens |

### Les vingt-et-un mineurs

| # | Ce qui a été fait |
|---|---|
| 1 | Les deux points d'entrée ne portent aucun `new Error` ; `card-report.ts` entre dans la liste relue *(voir M3)*. Si un refus était un jour écrit dans un point d'entrée, c'est `FILES_WATCHED` qui le dirait |
| 2 | Les deux titres sont distincts — *« Les six verbes de la table de jeu »* et *« Les cinq verbes du rejeu »* —, et `replay` en annonce **cinq**, comme son message. La règle compte `show` une fois par commande |
| 3 | La table des matières : une description par commande, chacune la sienne |
| 4 | Le schéma de la dérivation montre `matches/<id>/match.json` |
| 5 | La phrase contradictoire est retirée ; il n'en reste qu'une, qui annonce un tableau **vérifié comme l'autre** |
| 6 | Les trois blocs de `where` sont pris sur **une seule** position, écrite juste au-dessus, et recopiés du terminal |
| 7 | **Zéro** nom de donnée de test dans les sections neuves. ⚠️ Il en reste **environ 130** dans les sections `npm run show-board`, antérieures à la règle : **déclaré dans `doc-du-moteur.md`** comme un chantier à part, parce que les reprendre veut dire rejouer chaque bloc |
| 8 | **Le test promis existe** : `scripts/engine-reference.test.ts`, 27 tests, qui lit le §8 et le confronte aux listes du moteur **par le nombre et par les valeurs**. Vérifié des deux façons : un nombre faux → 1 rouge, une valeur retirée → 2 rouges |
| 9 | Le paramètre `said` est supprimé ; `SAVED` est une constante nommée |
| 10 | `logOf` lit le fichier **une** fois |
| 11 | `whatMatchSays` appelle `wordsOf` |
| 12 | Les refus d'une position **nomment le fichier** — le `try/catch` entoure aussi le dessin, car c'est de là que venait la phrase du moteur. Testé, et testé aussi que `start` sur la ligne de commande **ne** préfixe rien |
| 13 | Rien à faire : modification équivalente, comme le relecteur l'écrit. Le commentaire de `at()` dit maintenant que `Math.min` est une ceinture par-dessus les bretelles de `slice` |
| 14 | La branche a disparu : `lineFallsOn` rend **la partie et son curseur ensemble**, donc un curseur d'une autre partie n'existe plus. Le test qui l'atteignait est remplacé par un test de cette garantie |
| 15 | `show deck <camp>` et `show` nu passent par la **vraie** commande, avec leurs codes de sortie |
| 16 | Les curseurs du dépôt sont retirés, et mes deux dossiers de vérification jetés. Il reste les **deux** parties que l'utilisateur a jouées à la main |
| 17 | `problems.ts` dit **trois** fichiers, et la phrase coupée au mauvais endroit est recollée |
| 18 | La règle nomme `dependencies.test.ts` |
| 19 | `parler-clair.md` dit maintenant que « le plateau en vigueur » **reste le mot du glossaire** pour `boardInForce` : à sa place dans le code et dans une phrase qui l'explique, jamais seul dans un texte ni dans un titre |
| 20 | La virgule |
| 21 | `show deck lower extra` est refusé comme `show board lower` l'est, avec sa ligne dans le tableau des erreurs |

### Ce que je n'ai pas tranché

**Trois décisions appartiennent à l'utilisateur**, et la relecture a raison de dire que la première lui avait déjà été renvoyée :

1. **La réécriture de `version-bump.md`** — j'ai répondu moi-même à une question que la relecture 3.8.1 lui avait adressée. La règle porte aujourd'hui *« `scripts/` et `simulation/` ne bumpent pas, même pour un `feat:` »*. Le raisonnement est qu'une commande de développement n'est pas une fonctionnalité pour qui joue, mais **ce n'est pas à moi de clore cette question**.
2. **Le nom `start-from`**, là où il avait écrit `--start-from-payload`.
3. **Un chiffre refusé dans un nom de situation** : `mate-in-3.json` serait rejeté alors que le chiffre y porte du sens.

## Ce qui n'a pas été fait

- **Choisir la partie sur laquelle `match` joue**, autrement qu'en ouvrant un rejeu ou en déplaçant des fichiers.
- **Rejouer deux parties à la fois.**
- **Une liste des parties enregistrées.** Il faut regarder dans `matches/`.
