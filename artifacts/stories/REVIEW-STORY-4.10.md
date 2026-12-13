# Review — STORY 4.10 : Frappeur, tireur, lanceur de sorts : la catégorie s'écrit sur la carte

*Relu le 2026-12-13 — **passe 3**. Les passes 2 et 1 sont en annexe, à la fin de ce fichier.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-13

Les quatre mineurs de la passe 2 *(15 à 18)* sont vérifiés un par un et réellement traités : la table des bloquants du compte rendu dit ✅ et porte un encadré qui avoue ce qu'elle a affirmé de faux, la ligne « le lot » annonce **52 / 768 / 284** — exactement ce que `git diff --shortstat` me donne —, l'autorisation de l'utilisateur sur le seed écrit hors de `main` est dans la story *(décision **E**)* avec ses mots et sa date, et le fichier de seed des parties porte vingt-trois lignes de commentaire qui disent pourquoi une seule de ses quatre positions ne porte pas de catégorie, **avec trois chiffres que j'ai revérifiés sur la donnée des cartes**. Avant la passe 3 : 0 bloquant, 0 majeur, 4 mineurs. Après : **0 bloquant, 0 majeur, 2 mineurs consignés et écartés**, nommés plus bas avec leur raison — un nombre dans un compte rendu, et une clause de documentation sur un comportement qui est juste.

## Verdict : ✅ CONFORME

**Le cœur de la story est juste, mesuré, et tenu par des tests dont les titres annoncent les règles.** Le nombre que le moteur devinait — `SHOOTING_RANGE = 2`, le seul défaut que la story 4.9 ait laissé derrière elle — a disparu, la catégorie est écrite sur les 21 cartes qui posent une créature, recopiée **aux deux endroits** qui posent une pièce *(un sort et un déploiement)*, lue par une seule question, écrite dans la notation, filtrable par un choix et exigée par le validateur. Les sept critères de fin sont tenus, chiffres à l'appui.

## Les mesures

**Toutes prises par moi, et les deux dernières lignes reprises après ma dernière brisure et sa restauration.** Les cinq fichiers que j'ai cassés sont restaurés et vérifiés par `cmp` — `setup.ts`, `target.ts`, `problems.ts`, `spell.ts`, `control.ts`.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | ✅ **2957 verts sur 2957**, 91 fichiers, **0 rouge** *(compté par vitest, `assertionResults`, jamais par `grep`)* |
| `npm run coverage` | ✅ **100 %** — instructions **4750/4750** · branches **3342/3342** · fonctions **874/874** · lignes **4014/4014** |
| `npm run typecheck` | ✅ 0 erreur |
| `npm run typecheck:engine` | ✅ 0 erreur |
| `npm run lint` | ✅ 0 erreur |
| `npm run check-cards` | ✅ `check-cards — no problem in 39 cards` |
| les tests du fichier neuf | ✅ **31** dans `packages/engine/src/match/piece-kinds.test.ts` |
| les mots du moteur, **mesurés** *(`tsx`, les dix-neuf listes importées du moteur et sommées)* | ✅ **19 listes · 187 mots** — ce que `Docs/moteur/reference.md` §8 et `.claude/rules/language.md` annoncent. `PIECE_KINDS` = `melee shooter caster`. **Aucune liste ni aucun mot n'est ajouté par cette story** : les trois mots viennent de la 4.9, et les refus du validateur réemploient `missingKey`, `wrongType` et `unknownWord` |
| le seed des cartes | ✅ **42** lignes portant `kinds` *(21 versions × 2 environnements)* ; **`md5sum` inchangé avant et après quatre exécutions complètes de `npm test`** — la suite ne le réécrit pas |
| le seed des cartes, confronté à ce que `main` produirait | ✅ **identique octet pour octet** au fichier que la passe 2 avait engendré elle-même par `cardSeed(everyVersionOnDisk())` ; et deux tests verts le tiennent — *« is the one file the repository ships, and matches it line for line »* et *« writes the seed, under the one name, and exactly what the repository ships »*, le second lançant la **vraie commande** dans un dossier temporaire puis vérifiant que la migration du dépôt n'a pas bougé d'un octet |
| le garde-fou de la branche | ✅ **non touché** — `git diff` est vide sur `scripts/write-card-seed.ts` **et** sur `scripts/card-seed.ts` ; le refus *« the card seed is written from main, not from … »* est toujours là, et son test aussi |
| la table `card`, relue en base | ✅ `archer → ["shooter"]` · `chamberlain → ["caster"]` · `herald → ["caster"]` · `pavise → ["melee"]` · `sentinel → ["shooter"]`, en `local` **et** en `prod` |
| le seed des parties, relu en base | ✅ `armies-deployed` et `le mat du §11 du PRD` portent `kind-shooter` dans les deux environnements ; `checkmate-in-the-corner` n'en porte pas, dans les deux — ce qui est le choix déclaré |
| les cartes du dépôt | ✅ **39 cartes, 43 versions** ; **21** versions impriment une unité, et les **21** portent `kinds`. Aucune carte sans unité ne porte la clé |
| parties laissées en base par moi | ✅ `select count(*) from public.match where scope='local' and not shipped` → **0**. Je n'ai créé aucune partie et n'ai jamais tapé `--scope prod` |
| état du lot | ✅ **52 fichiers suivis / 768 insertions / 284 suppressions**, + 3 non suivis *(`HANDOVER-STORY-4.10.md`, ce rapport, `piece-kinds.test.ts`)* |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Les deux questions A et B tranchées, avec les mots de l'utilisateur, écrites dans la story | ✅ | `STORY-4.10` §A *(l. 173-189)* et §B *(l. 199-212)*, citations datées du 2026-12-12 — *« une liste ? si jamais une créature est hybride… »* et *« Toujours obligatoire »* |
| `SHOOTING_RANGE` supprimé du moteur, la condition lue sur la catégorie — constat 9 de la 4.9 clos | ✅ | `grep -rn SHOOTING_RANGE` : **aucune occurrence** hors documents d'archive. `shootsOrCasts(unit)` lit `kindsOf()`. Cassé en `return true`, **6 tests rougissent** dans trois fichiers *(voir la table des brisures)* |
| Les 39 cartes relues, chacune avec ses catégories | ✅ | 43 versions lues une par une ce jour *(table des 21 plus bas)* ; les quatre arbitrages du 2026-12-13 sont appliqués |
| `npm test` vert | ✅ | 2957/2957 |
| `npm run coverage` à 100 % | ✅ | 100 % sur les quatre mesures |
| les deux `typecheck` sans erreur | ✅ | 0 et 0 |
| Un compte rendu | ✅ | `HANDOVER-STORY-4.10.md`, et il ne se contredit plus |

## Ce que j'ai cassé moi-même à cette passe, et qui s'en est aperçu

**Les trois chiffres de la passe 2 sont reproduits à l'identique**, et j'en ai ajouté deux.

| La règle | La ligne cassée | Qui s'en aperçoit |
|---|---|---|
| **une pièce DÉPLOYÉE porte la catégorie de sa carte** *(la correction du constat 5)* | la ligne `...(template.kinds === undefined ? {} : { kinds: template.kinds })` retirée d'`unitOf()`, `match/setup.ts` | **7 tests**, suite entière : `piece-kinds.test.ts` *« carries what its card says it is, exactly as one a spell puts down »* et *« is lengthened by a hill it was deployed on »* · `setup.test.ts` ×4 · `armies-deployed.test.ts` *« puts both armies down… »*. **Les deux premiers titres annoncent la règle** |
| un choix filtre par catégorie | la ligne `target.kind` d'`allows()`, `cards/target.ts` | **5 tests**, et **seulement** ceux-là sur 2957 : les trois témoins par mot, l'hybride, le héros. Aucune cascade |
| `kinds` est **obligatoire** sur toute unité imprimée *(décision B)* | la branche `MISSING_KEY` de `naturesOf` rendue à `[]`, `cards/problems.ts` | **1 test**, et son titre est la règle : *« refuses a printed unit that says nothing of what it is »* |
| **une pièce INVOQUÉE porte la catégorie de sa carte** | la même ligne retirée de `summoned()`, `match/spell.ts` | **1 test** : *« carries the categories its card printed, and writes them on the board »* |
| **le terrain qui élève lit la catégorie, et plus un chiffre** | `shootsOrCasts` rendu à `return true`, `board/control.ts` | **6 tests** dans trois fichiers, dont le témoin de régression *« arms a shooter that says so, and leaves a long-reaching piece that says nothing alone »*, deux de `control.test.ts` et deux de `shelter.test.ts` |

## Les 21 cartes, reprises une par une sous la règle du constat 8

> **La règle de l'utilisateur, le 2026-12-13** : *on lit ce que la carte FAIT, jamais ce qui lui manque.*

**Le classement est une fonction, sans exception ni cas d'espèce** — c'est ce que je cherchais, et c'est ce que j'ai trouvé :

| Ce que la carte fait | Combien | La catégorie | Les cartes |
|---|---|---|---|
| elle porte un **pouvoir** qu'on déclenche | **3** | `caster` | Chambellan, Confesseur, Héraut |
| elle imprime une **portée de 2 ou plus** | **4** | `shooter` | Archer *(rayon 4)*, Arquebusier *(cône 2)*, Sentinelle *(croix 2)*, Fronde *(diagonales 3)* |
| elle imprime une **portée de 1** | **9** | `melee` | Animation 1 et 2, Cycle, Escorte, Hallebardier, Piquier, Cavalier, Éclaireur, Arbre |
| elle n'imprime **rien qu'elle puisse faire** | **5** | `melee` | Pavois, les deux spores *(Nécrose, Vieille souche)*, Banneret, Fou du Roi |

**Aucune carte n'est restée classée sur une absence au sens que la règle interdit.** Les trois que l'utilisateur a nommées ont bien changé, et les cinq « corps » n'agissent pas : le Pavois et les deux spores n'impriment rien du tout, le Banneret et le Fou du Roi ne portent **qu'une aura** — une valeur relue en permanence, jamais un geste qu'on déclenche. `melee` y est ce qu'ils **sont**, un corps, exactement le raisonnement que l'arbitrage C a écrit.

⚠️ **Une étroitesse de rédaction, et je n'en fais pas un défaut** : la story et le glossaire ne nomment que **le Pavois** comme la pièce qui « ne fait rien », alors que quatre autres sont dans le même cas. Ni l'un ni l'autre n'écrit qu'il est le seul, donc aucune phrase n'est fausse.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 19 | 🟡 mineur *(consigné, écarté)* | `HANDOVER-STORY-4.10.md`, mineur 13 et doute 3 | Il annonce **« 67 appels renommés »**. Mesuré : le fichier d'avant portait **71** occurrences de `kinds(` et celui d'aujourd'hui **71** de `problemNames(` — 70 appels et une déclaration. **Aucune lecture ne donne 67.** La passe 2 avait excusé l'écart en l'attribuant à « quatre tests neufs de la passe » : c'est faux, aucun test neuf n'appelle cette aide, les 71 sont les mêmes des deux côtés | Un nombre que le dépôt ne donne pas, dans le document qui sert à confronter. Il ne porte sur rien du jeu : **l'affirmation qu'il accompagne, elle, est exacte** — aucune chaîne de caractères n'a été renommée au passage *(voir mon jugement sur le doute 3)* |
| 20 | 🟡 mineur *(consigné, écarté)* | `packages/engine/src/board/notation.ts` · `Docs/moteur/reference.md` §2 | Un `/kind-shooter` écrit **sur un héros** dans une position tapée à la main est **accepté, réécrit tel quel, et ignoré** : `kindsOf` lui répond la catégorie de sa classe. Mesuré : `d4:priest@lower/move-1/hero:priest/kind-shooter` donne `unit.kinds = ["shooter"]`, `kindsOf = ["caster"]`, et se réaffiche avec le mot. Aucun test ne décrit ce cas | **Rien dans le jeu** : aucune carte ne peut produire une telle pièce, et le comportement **suit un précédent déjà écrit** — le même document dit déjà, du héros, *« sur un héros, la classe l'emporte sur la forme écrite »*. Ce qui manque est **une clause** dans la ligne `kind-shooter` de §2, qui dit « sans ce mot » sans dire « avec » |

**Et rien d'autre.** Les quatre mineurs de la passe 2 sont traités, et les trois chiffres du commentaire SQL sont justes sur la donnée : la carte Archer imprime `ray 4` là où la position écrit `ray:1` et `ray:7`, la carte Piquier imprime `cross 1` là où la position écrit `star:1`.

### Pourquoi je clos avec deux mineurs consignés plutôt que d'ouvrir une passe 4

**La boucle n'a pas de limite de passes** *(l'utilisateur, le 2026-12-12)*, et je n'invoque pas leur nombre. J'écarte ces deux-là sur leur **contenu**, et avec leur raison écrite, ce que les règles du dépôt autorisent explicitement :

- le **19** est un nombre dans un compte rendu non suivi par git, **et le nombre juste est écrit ici** — dans le document qui clôt la story. Rien ne s'appuie dessus ;
- le **20** décrit un comportement **correct** et déjà précédé ; ce qui manque est une phrase de documentation sur un chemin qu'aucune carte n'atteint. Le réparer demanderait soit un refus neuf dans la notation *(une décision de jeu, donc une question à l'utilisateur)*, soit une clause de documentation.

Aucun des deux ne touche le moteur, les cartes, la base ou une décision de l'utilisateur. Les faire corriger coûterait une passe pour deux phrases, et les cacher serait pire : ils sont écrits, datés, et **l'utilisateur peut me contredire** — s'il veut le refus dans la notation, c'est une story d'une ligne.

## Mon jugement sur les trois doutes du développeur

### 1 — La décision E : ✅ **elle ne promet rien de plus que ce que l'utilisateur a dit**

**J'ai confronté ses quatre affirmations à l'arbre de travail, et les quatre tiennent** :

| Ce que la décision E affirme | Ce que j'ai constaté |
|---|---|
| la citation — *« ou tu me dis de le faire depuis la branche, et je le commite avec le reste. vas y »*, 2026-12-13 | reproduite **entière**, avec sa date, et conforme à ce que la session appelante m'a transmis comme ses mots exacts |
| les deux sorties lui ont été posées | ✅ retrouvable **dans le dépôt** : la section d'avant du compte rendu les énumère, écrite avant la réponse |
| ce qui a été fait est `cardSeed(everyVersionOnDisk())`, par un fichier jetable supprimé | ✅ aucun fichier jetable ne traîne ; le fichier écrit est **identique octet pour octet** à celui que j'avais engendré moi-même à la passe 2 avec cette fonction, et deux tests verts le confrontent à ce que la vraie commande produit |
| le garde-fou n'a pas été touché | ✅ `git diff` vide sur les deux fichiers de la commande ; le refus de toute branche autre que `main` est intact, et son test aussi |

**Un seul mot mérite d'être noté, et il ne dépasse pas** : l'utilisateur écrit *« je le commite avec le reste »*, donc **c'est lui qui commitera**. Rien n'est commité — le lot entier est en attente. La décision E ne s'autorise rien là-dessus, et elle ne transforme pas une exception en règle : elle écrit, en toutes lettres, *« une exception ponctuelle, autorisée et datée, pas une règle changée »*.

### 2 — La règle du constat 8 : ✅ **appliquée partout, et c'est vérifié carte par carte**

Les 21 cartes sont dans la table ci-dessus. **Aucune autre n'a à changer de catégorie.** Le classement se lit comme une fonction de ce que la carte **fait** — un pouvoir, une portée longue, une portée d'un pas, ou rien —, et les cinq pièces sans portée du tout sont des **corps** : ni le Pavois, ni les deux spores, ni le Banneret, ni le Fou du Roi ne portent le moindre geste qu'on déclenche. Le doute du développeur était le bon doute, et la réponse est non.

### 3 — Le renommage des 67 *(en vérité 71)* appels : ✅ **aucune chaîne de caractères n'a été touchée**

Mesuré, et pas relu : j'ai extrait **tous** les littéraux entre apostrophes des deux versions du fichier et comparé les deux ensembles. **987 littéraux avant, 1052 après ; un seul mot est nouveau — `'melee'` — et aucun n'a disparu.** Les 65 littéraux de plus sont les `'melee'` ajoutés aux cartes d'essai et les phrases des tests neufs. Le renommage n'a donc atteint que des identifiants. Son **nombre**, lui, est faux : c'est le constat 19.

## Les écarts entre le compte rendu et ce que j'ai constaté

| Ce que le compte rendu affirme | Ce que j'ai constaté |
|---|---|
| `npm test` **2957 / 2957**, 91 fichiers, 0 rouge | ✅ exact, à l'unité |
| `npm run coverage` **100 %** — 4750 · 3342 · 874 · 4014 | ✅ exact, aux quatre nombres |
| `typecheck` 0 · `typecheck:engine` 0 · `lint` 0 · `check-cards` « no problem in 39 cards » | ✅ exact |
| le lot : **52 fichiers, 768 insertions, 284 suppressions**, + 3 neufs | ✅ **exact** — mesuré trois fois, dont une en toute dernière commande. La ligne a enfin été prise en dernier, ce que les mineurs 15 et 16 reprochaient |
| **42** lignes portant `kinds` dans le seed des cartes | ✅ exact, et le fichier n'a pas bougé pendant quatre exécutions de la suite |
| la catégorie relue **en base** : `archer`, `chamberlain`, `pavise` | ✅ exact, et je l'ai élargi à `herald` et `sentinel`, dans les deux environnements |
| **31** tests neufs dans `piece-kinds.test.ts` | ✅ exact, `assertionResults` |
| « les 14 défauts de la passe 1 et les 4 mineurs de la passe 2 sont traités » | ✅ exact — les 4 de la passe 2 vérifiés un par un cette passe, les 14 de la passe 1 l'ayant été à la passe 2 |
| « `SHOOTING_RANGE` cassé : **11 tests rougissent**, mesuré par la relecture de la passe 1 et non par moi » | ✅ **honnête, et c'est la bonne façon de l'écrire.** Ma propre brisure équivalente *(`shootsOrCasts` → `true`)* n'en touche que 6 sur trois fichiers : ce n'est pas la même mutation, et aucune des deux ne contredit l'autre |
| « **67** appels renommés » | ❌ **faux** — 71 occurrences des deux côtés, soit 70 appels et une déclaration. Constat 19 |
| le récit d'intendance : le fichier de seed remis en arrière par la relecture de la passe 2, et son mauvais diagnostic corrigé | ✅ exact, et il est écrit dans les deux documents. **Rien n'a bougé sous moi à cette passe** : `git diff --shortstat` donne le même 52 / 768 / 284 au début et à la fin, et les cinq fichiers que j'ai cassés sont revenus identiques *(`cmp`)* |

## Ce qui est bien fait

- **Les règles neuves sont tenues par des tests dont les titres les annoncent**, et les cinq brisures que j'ai faites rougissent **nommément** — jamais seulement « la suite ». Le témoin de régression *« arms a shooter that says so, and leaves a long-reaching piece that says nothing alone »* est exactement le test que l'ancien nombre aurait fait passer : une portée de 4 **sans le mot** n'est plus armée.
- **Le filtre d'un choix est tenu par un témoin par mot**, engendré en bouclant sur `PIECE_KINDS` — donc un quatrième mot ne pourrait pas entrer sans son témoin —, plus l'hybride et le héros. Cassé, il fait rougir **5 tests et rien d'autre sur 2957** : aucune cascade ne masque le signal.
- **Le trou du déploiement est bouché là où il fallait**, avec dix lignes qui disent pourquoi ce n'est pas le cas des couleurs — une pièce déployée ne peut porter aucune couleur, mais elle porte bien les catégories de sa carte grise.
- **`keywordsOf` est l'effet de bord qu'on rate** : sans son filtre, `kinds` aurait fait perdre son « Obstacle » au Pavois et aux spores. Les deux fichiers de texte commités, `cards.en.txt` et `cards.fr.txt`, n'ont **pas bougé** — ce que le joueur lit est inchangé, et la suite verte le prouve.
- **Le commentaire de 23 lignes du seed des parties répond à la question qu'un lecteur se posera**, et il la répond avec des chiffres vérifiables sur la donnée, pas avec une opinion.
- **La documentation ne promet plus que ce qui est vrai** : les trois textes qui affirmaient qu'une pièce sans catégorie ne peut être qu'un héros ou une unité de test disent maintenant les trois cas, avec `checkmate-in-the-corner` nommé comme l'exemple vivant — et la phrase qui compte, *une pièce qu'une carte a posée en porte toujours une, invoquée ou déployée*.

## Ce que je recommande

**Rien à faire pour clore.** Les deux mineurs sont consignés et écartés avec leur raison ; si l'utilisateur veut les voir traités, dans l'ordre :

1. **Corriger le « 67 »** du compte rendu en 71 *(constat 19)* — une minute, et le nombre juste est déjà écrit ici.
2. **Décider ce qu'un `kind-…` écrit sur un héros doit donner** *(constat 20)* : le laisser ignoré et l'écrire dans `Docs/moteur/reference.md` §2, comme le document le fait déjà de la forme écrite sur un héros, **ou** le refuser dans la notation. Le second est une décision de jeu, donc la sienne.

## Ce qui reste à trancher par l'utilisateur

**Rien pour cette story.** Les quatre arbitrages de catégorie sont rendus et écrits *(C et D, 2026-12-13)*, les deux questions de forme aussi *(A et B, 2026-12-12)*, et l'exception sur le seed porte son autorisation datée *(E)*.

**Deux choses sont latentes, et aucune n'est un défaut de cette story** :

- **le joueur ne voit nulle part ce qu'une créature est.** La catégorie est une donnée de carte que `cards.en.txt` et `cards.fr.txt` n'impriment pas, et la story ne demandait rien là-dessus. Le jour où une carte visera une catégorie, il faudra décider si la carte l'affiche — et ce sera une décision de l'utilisateur ;
- **l'« archer » de `checkmate-in-the-corner` ne tire pas**, et c'est écrit dans le fichier de seed. Rien ne le lit aujourd'hui.

---

# Annexe — la passe 2, telle qu'elle a été rendue

*Relu le 2026-12-13 — passe 2.* **Verdict : ⚠️ CONFORME AVEC RÉSERVES — 0 bloquant, 0 majeur, 4 mineurs *(15 à 18)*.**

Les 14 défauts de la passe 1 étaient tous traités, les deux bloquants du seed compris : l'utilisateur avait autorisé la régénération depuis la branche le 2026-12-13, elle avait eu lieu, et la catégorie avait été relue **en base** dans les deux environnements. Les mesures étaient `npm test` 2957/2957, couverture 100 % *(4750 · 3342 · 874 · 4014)*, `typecheck` 0, `typecheck:engine` 0, `lint` 0, `check-cards` 39 cartes, et le lot à **52 / 713 / 284**.

| # | Gravité | Ce qui avait été trouvé |
|---|---|---|
| 15 | 🟡 | la table des bloquants du compte rendu disait encore « 1 ⛔ pas fait » et « 2 ⛔ pas fait », trente lignes sous un titre qui annonçait le seed réécrit — le document se contredisait sur son point le plus important |
| 16 | 🟡 | la ligne « le lot » annonçait 731 insertions et 302 suppressions là où le dépôt en donnait 713 et 284 |
| 17 | 🟡 | l'autorisation de l'utilisateur sur le seed écrit hors de `main` ne vivait que dans le compte rendu, jamais dans la story |
| 18 | 🟡 | des quatre positions du seed des parties, une seule n'avait pas de catégorie, et **rien dans le fichier ne disait pourquoi** |

**Et deux jugements rendus en faveur du développeur, que la passe 3 n'a pas eu à refaire** :

- **les quatre attentes modifiées de `setup.test.ts` sont justes** : chaque valeur neuve est déductible de la donnée du fichier, et la preuve de la règle est **ailleurs** — dans deux tests qui mesurent une conséquence de jeu, dont une portée qui passe de 4 à 5 sur une colline ;
- **`checkmate-in-the-corner` n'a pas à porter de catégorie** : ses minions ne viennent d'aucune carte et la **contredisent** — la position écrit `ray:1` et `ray:7` là où la carte Archer imprime 4, et `star:1` là où la carte Piquier imprime une croix. Leur écrire une catégorie serait inventer une donnée que personne n'a décidée.

**Note de transparence de cette passe** : à 11h32, croyant qu'un test réécrivait le seed des cartes, la relecture l'avait remis à son état commité par `git checkout --`, et la session de code l'a réécrit trois minutes plus tard. Les deux sessions travaillent sur le même arbre de travail. Aucun autre fichier n'avait été touché.

---

# Annexe — la passe 1, telle qu'elle a été rendue

*Relu le 2026-12-13 — passe 1.* **Verdict : ❌ NON CONFORME — 6 bloquants, 2 majeurs, 6 mineurs.**

Le cœur de la story était juste : `SHOOTING_RANGE` avait disparu du moteur, les cartes portaient leur catégorie, `kindsOf()` était la seule lecture. Mais trois des quatre mesures du critère de fin étaient rouges, la catégorie n'était pas recopiée sur une pièce **déployée**, les cartes de la base ne portaient pas la clé, et il n'y avait **aucun compte rendu**.

| Les mesures de la passe 1 | |
|---|---|
| `npm test` | ❌ 2 rouges sur 2954 — `scripts/card-seed.test.ts`, `scripts/write-card-seed-command.test.ts` |
| `npm run coverage` | ❌ échec ; en écartant les deux rouges : 99,64 % · 99,91 % · 99,08 % · 99,72 %. `problems.ts:981` jamais exécutée |
| `npm run typecheck` | ❌ 5 erreurs, toutes dans `piece-kinds.test.ts` |
| `npm run typecheck:engine` · `lint` · `check-cards` | ✅ 0 · 0 · 39 cartes |

| # | Gravité | Ce qui avait été trouvé |
|---|---|---|
| 1 | 🔴 | le seed des cartes n'avait pas été réécrit : `grep -c kinds` → 0, et les deux tests qui le gardent étaient rouges |
| 2 | 🔴 | conséquence du 1, et une régression de jeu : `card.body.unit.kinds` → `null` en base, donc un archer invoqué n'était d'aucune catégorie |
| 3 | 🔴 | 5 erreurs de types dans `piece-kinds.test.ts` |
| 4 | 🔴 | la branche `WRONG_TYPE` de `naturedOf` — un choix dont la catégorie n'est pas un mot — jouée par aucun test |
| 5 | 🔴 | **la catégorie n'était pas recopiée sur une pièce déployée** par `unitOf()` de `match/setup.ts` : aucun choix filtré ne pouvait la viser, aucune hauteur ne l'armait |
| 6 | 🔴 | aucun `HANDOVER-STORY-4.10.md` |
| 7 | 🟠 | trois documents affirmaient qu'une pièce sans catégorie ne peut être qu'un héros ou un objet de test — les constats 2 et 5 le démentaient |
| 8 | 🟠 | quatre catégories étaient des arbitrages écrits nulle part : Sentinelle `shooter`, Héraut, Confesseur et Chambellan `melee` |
| 9 à 14 | 🟡 | deux signatures périmées dans le glossaire · deux blocs de documentation orphelins · six insertions mal formées dans `triggers.test.ts` · un témoin nommé `pavise` portant `kind-shooter` · l'aide locale `kinds()` qui rend des noms de problèmes · `kindsOf` hors de l'ordre des imports |

Les onze règles cassées une par une à cette passe, et les tests qui s'en apercevaient, sont repris dans le compte rendu du développeur ; la plus parlante restait `kindsOf` rendu à `[SHOOTER]`, qui faisait rougir **11 tests**, dont deux de `control.test.ts` et un de `shelter.test.ts`.

---

# Relecture de l'ajout d'après la clôture — le mot refusé sur un héros

*Relu le 2026-12-13.* **Périmètre : la décision F et son code, et rien d'autre.** La
story reste close à la passe 3 ; cette section ne touche aucun des trois statuts.

## Verdict : ✅ CONFORME

Le refus est au bon endroit, il est tenu par un test qui ne peut pas passer sans lui,
et aucune des six positions que le jeu livre n'en souffre. Deux mineurs seulement, tous
deux de documentation ou de symétrie, et aucun ne remet la clôture en cause.

## Les mesures — prises après ma dernière brisure et sa restauration

| Commande | Résultat obtenu |
|---|---|
| `npm test` | ✅ **2958 verts sur 2958**, 91 fichiers, **0 rouge** *(compté par vitest, `assertionResults`)* |
| `npm run coverage` | ✅ **100 %** — 4752/4752 · 3346/3346 · 874/874 · 4016/4016 |
| `npm run typecheck` | ✅ 0 erreur |
| `npm run typecheck:engine` | ✅ 0 erreur |
| `npm run lint` | ✅ 0 |
| `npm run check-cards` | ✅ `no problem in 39 cards` |
| `ENGINE_WORDS` *(§8)* | ✅ **19 listes, 187 mots** — **mesuré**, inchangé : cet ajout n'ajoute aucun mot au moteur |
| `piece-kinds.test.ts` | **32 assertions** *(31 à la clôture)* |
| le lot | 54 fichiers suivis, **847 insertions, 286 suppressions** — conforme à l'annonce |
| la base, à la fin | `match` et `match_start` en `local` hors livrés : **0** et **0** |

## Les trois questions de la session de code

### 1 — Le refus est-il au bon endroit ? **Oui, et il n'y a pas de second chemin.**

Trois endroits seulement écrivent `kinds` sur une pièce, et je les ai lus tous les trois :

| Où | Ce que c'est | Peut-il poser `kinds` sur un héros ? |
|---|---|---|
| `board/notation.ts:527` | une position écrite à la main | **c'est le chemin refusé** |
| `match/spell.ts:854` — `summoned()` | une pièce qu'un sort pose | non : il recopie `UnitTemplate`, qui **n'a aucune clé `hero`** |
| `match/setup.ts:326` — `unitOf()` | une pièce déployée au tour zéro | non, même raison |

Et le héros, lui, est construit à `match/setup.ts:131` — `hero: true`, sa classe, sa
vitesse, et **rien d'autre**. Tous les autres `withUnit()` du moteur **étalent une pièce
existante** (`{ ...unit, … }`) ou la reconstruisent sans toucher à cette clé ; aucun
`Change` ne porte sur `kinds`, donc le plateau en vigueur n'en ajoute pas.

**Donc la notation était bien le seul chemin par lequel un humain pouvait l'écrire**, et
c'est là que le refus est posé. Mesuré de bout en bout, par la commande que le joueur
tape :

```
$ npm run match -- --scope local start-game "e1:king@lower/move-1/hero:warrior/kind-shooter e8:mage@upper/move-1/hero:mage"
"e1:king@lower/move-1/hero:warrior/kind-shooter" says kind-shooter on a hero: his class says what he is, not this word
$ echo $?
1
```

Aucune ligne n'est écrite en base : la partie n'est pas créée.

### 2 — Est-ce qu'une position livrée en souffre ? **Non, et c'est mesuré sur la donnée.**

Dans `supabase/migrations/20261129120100_seed_data_matches.sql` : **27** mots de
catégorie *(17 `kind-melee`, 9 `kind-shooter`, 1 `kind-caster`)*, et **trois** placements
de héros — `a1:thief@lower/move-1/hero:thief`, `d1:hunter@lower/move-1/hero:hunter`,
`e8:mage@upper/move-1/hero:mage` — **aucun ne porte de catégorie**.

Et en base, pour les deux environnements, chaque position livrée a été **donnée au
moteur**, pas relue à l'œil :

| La ligne | `parsePosition` | aller-retour |
|---|---|---|
| `match` / `local` · `prod` — « le mat du §11 du PRD » | ✅ | stable |
| `match_start` / `local` · `prod` — `armies-deployed` | ✅ | stable |
| `match_start` / `local` · `prod` — `checkmate-in-the-corner` | ✅ | stable |

**6 positions livrées sur 6 se relisent.** Les coups gardés (`played`) ne portent que des
actions — `move:d7:d6`, `consecrate:blue` — donc aucune position ne s'y cache.

### 3 — Le test ment-il ? **Non : je casse le refus, et il est le seul à rougir.**

J'ai remplacé la ligne 503 de `notation.ts` par `if (false && hero && kinds.length > 0)`,
puis restauré le fichier et vérifié par `cmp` qu'il est identique octet pour octet.

| | |
|---|---|
| tests rouges, le refus cassé | **1 sur 2958** |
| lequel, nommément | `packages/engine/src/match/piece-kinds.test.ts` › *the notation of a category* › **refuses the word on a hero: his class says what he is** |

C'est exactement le test que la décision F demandait, et ses deux premières assertions
épinglent **le texte du refus** (`/kind-shooter on a hero: his class says what he is/`) :
elles ne peuvent pas être vraies si la règle tombe. Sa troisième —
`parsePosition('e1:king@lower/hero:warrior')` qui ne casse pas — est le **cas témoin** qui
empêche le refus de s'élargir à tous les héros.

**La règle n'est donc tenue que par un test, et c'est le bon.** Un seul suffit ici : il n'y
a qu'une ligne à casser, et aucune autre règle ne dépend de ce refus.

## Les deux autres demandes

**L'aller-retour.** Mesuré, et stable dans les quatre cas : un héros sans classe
(`e1:king@lower/move-1/hero`), un héros avec sa classe (`…/hero:priest`), un minion à une
catégorie (`d4:archer@lower/ray:4:n/kind-shooter`) et un minion hybride
(`…/kind-melee/kind-shooter`). **Le refus ne porte que sur le héros.**

**Le message.** `"<placement>" says kind-shooter on a hero: his class says what he is, not
this word` — en anglais, il cite le placement entier, nomme le mot fautif, dit **qui
répond à la place** et que ce mot ne sert à rien. Il suit la forme de ses voisins
(`says color-green twice: each colour once`). Rien à redire.

**La décision F.** Retrouvable et exacte : la date *(2026-12-13)*, les mots entiers de
l'utilisateur *(« refuse le mot sur un héros »)*, la question telle qu'elle lui a été
posée *(documenter que la classe l'emporte, ou refuser le mot)*, et la raison — un mot
accepté sans jamais être lu, rapprochée de `nothingToTurn` depuis la 3.8. **Aucun mot ne
dépasse ce qu'il a dit** : « avec ou sans classe écrite » est bien contenu dans « sur un
héros », et rien d'autre n'est déduit.

**Les deux documents.** `Docs/moteur/reference.md` §2 et `.claude/rules/language.md`
disent la même chose — *refusé sur un héros*, avec la citation et la date. **Et aucun des
deux ne dit plus que la classe « l'emporte » sur ce mot** : la seule phrase qui emploie
encore « l'emporte » est celle de `hero:hunter`, et elle parle de **la forme écrite**
(`star:4`, `ray:7:e`), ce qui est vrai et tenu par l'encadré juste en dessous. Les cinq
mentions de `kind` de la référence *(lignes 72, 408, 410, 418, 479)* sont cohérentes entre
elles.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟡 mineur | `packages/engine/src/board/notation.ts:376` | **`renderPosition` écrit toujours `/kind-…` sur un héros**, alors que `parsePosition` le refuse désormais : la forme canonique cesse de faire l'aller-retour. Mesuré — une pièce `{ hero: true, heroClass: 'warrior', kinds: ['shooter'] }` fabriquée à la main se dessine `e1:king@lower/move-1/kind-shooter/hero:warrior`, et relire cette chaîne **casse** | Rien aujourd'hui : aucun chemin de production ne construit un tel héros *(question 1 ci-dessus)*, donc seul un `Unit` écrit à la main en TypeScript y mène. Mais le glossaire dit qu'une position a **une** écriture, et le jour où le serveur Colyseus construira des pièces lui-même, un dessin illisible par le moteur sera une partie perdue. Deux lignes dans `renderPosition` — ne pas écrire `nature` quand `unit.hero === true` — le refermeraient, avec leur test |
| 2 | 🟡 mineur | `STORY-4.10…md:9` · `HANDOVER-STORY-4.10.md:67` | **le nombre de tests y est faux d'une unité depuis cet ajout** : les deux écrivent *2957 / 2957*, la suite en compte **2958**. Et le compte rendu **ne dit rien de l'ajout** — ni la décision F, ni le test, ni le nombre corrigé —, alors que `story-workflow.md` demande de relire les sections d'origine, qui « mentent souvent », et de les corriger ou de les dater | Un lecteur qui lance `npm test` obtient un autre nombre que celui que les deux fichiers annoncent. C'est le défaut que cette story a déjà eu trois fois : une mesure prise avant la dernière modification. Une ligne dans le compte rendu et le nombre à jour suffisent |

**Et une observation qui n'est pas un défaut** : sur `e1:king@lower/hero/kind-melee/kind-melee`,
c'est le refus du doublon qui parle avant celui du héros, parce qu'il est dans la boucle.
Les deux refusent, le joueur corrige, et l'ordre n'a aucune conséquence.

## Ce qui est bien fait

- **Le refus est posé après la boucle, pas dedans** : il voit donc le placement entier, et
  il refuse aussi bien `hero/kind-melee` que `kind-melee/hero` — l'ordre des mots ne le
  trompe pas.
- **Le cas témoin est dans le test**, et il était facile de l'oublier : sans lui, un refus
  qui aurait cassé tous les héros serait resté vert.
- **Le commentaire dit la décision, sa date et les mots de l'utilisateur**, entre « … »,
  donc le test des commentaires en anglais le laisse passer pour la bonne raison.

## Ce que je recommande

1. **Rien à trancher par l'utilisateur** : sa décision est appliquée, et à la lettre.
2. Refermer le mineur 1 — `renderPosition` qui n'écrit pas la catégorie d'un héros — avec
   le test qui l'épingle. C'est petit, et ça rend l'aller-retour entier de nouveau vrai.
3. Mettre le nombre de tests à jour dans la story et le compte rendu, et écrire une ligne
   de l'ajout dans le compte rendu.

*Ces deux mineurs ne rouvrent pas la story : ils se traitent quand l'utilisateur le dira.*
