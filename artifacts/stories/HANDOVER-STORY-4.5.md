# HANDOVER — STORY-4.5, le texte des cartes

## Statut : ✅ **DONE** — livré le 2026-12-07, clos le 2026-12-08 après **onze** passes de relecture

> ⚠️ **Ce compte rendu a d'abord été écrit dans `HANDOVER-STORY-4.4.md`**, un
> fichier clos en ✅ DONE, et la story 4.5 n'avait donc que deux fichiers sur
> trois. Relevé par la passe 2, constat 29 : il est ici, à côté de sa story.
>
> ⚠️ **Et le statut n'est pas 🔨 À RELIRE**, que j'avais écrit :
> [`story-workflow.md`](../../.claude/rules/story-workflow.md) n'en connaît que
> **trois**, et un quatrième casse le `grep` de contrôle écrit en tête de la
> règle. **C'est la relecture qui clôt**, pas moi.

## En une phrase

L'utilisateur a relu les 38 cartes rendues en français, en a refusé trois, et
**treize** décisions en sont sorties — dont **trois** qui changent la même carte,
`awaken/2.json` *(D6, D7, D11)*. Le lot a reçu **trois** corrections de plus, de
moi, que la relecture a demandées : **seize** sections. **Le compte ne s'écrit
pas ici** — il est dans le tableau en tête de
[STORY-4.5](./STORY-4.5-le-texte-des-cartes.md), qui dit aussi qui a tranché
chacune ; recopié, il s'est fauxé **quatre** fois.

*(Ce fichier commençait par un second titre de niveau 1, « Le lot du texte des
cartes », et par une mise en garde sur les chiffres d'une passe qui appartient
au compte rendu de la story 4.4. Les deux sont retirés : ce compte rendu est
celui de la story 4.5, et rien d'autre — majeur 36 de la passe 3.)*

## Les fichiers livrés

> ⚠️ **Cette section manquait aux deux premières versions de ce compte rendu, et
> c'est elle qui aurait attrapé les trois changements cachés** que la relecture a
> trouvés, un par passe — `freed`, une référence inexistante, et
> `screen.test.tsx`. Majeur 36 de la passe 3.

| Le fichier | Son rôle dans ce lot |
|---|---|
| `packages/card-text/src/languages/fr.ts` | **la traduction française** — la portée qui n'a plus de phrase, l'incise de distance, les trois modèles de distance harmonisés, les deux phrases à la main *(Cycle, Animation)*, `protectsNobody`, `awayFromEnemies`, l'ordre de *Repousser* |
| `packages/card-text/src/languages/en.ts` | **la langue de base** — les mêmes, plus `summon` pour la Nécrose et la Vieille souche, et `protectsNobody` *(passe 3)* |
| `packages/card-text/src/dictionary.ts` | le champ `CardName.spellSays` et ce qu'il coûte |
| `packages/card-text/src/text.ts` | le lecteur : `spellSays` honoré, la portée qui reste une étiquette, l'annonce d'un choix long, la typographie de `sentence()` |
| `packages/card-text/src/text.test.ts` | les phrases épinglées sur des littéraux, dans les deux langues |
| `packages/card-text/src/every-card.test.ts` | **les garde-fous des phrases écrites à la main** — nommés un par un dans `Docs/moteur/lire-une-carte.md`, **le seul endroit où leur compte est écrit** — et le filtre des mots du moteur |
| `packages/cards/classes.test.ts` | **le test qui joue l'Animation contre le moteur** : il épingle ce que la carte pose sur le plateau — arbre inerte, **trois** jetons d'armure, déplacement 1, portée croix 1. Touché par **D7**, puis par **D11** *(cette ligne a dit « cinq » jusqu'au 2026-12-08)*. ⚠️ **Non déclaré jusqu'à la passe 5** *(mineur 49)*, et c'est le **quatrième** fichier que j'oublie de déclarer en cinq passes |
| `packages/card-text/cards.fr.txt` · `cards.en.txt` | **les 38 cartes rendues, commitées** — c'est elles qu'on relit pour juger la langue |
| `packages/cards/awaken/2.json` | **une règle de jeu change** : l'Animation ne demande plus un bois sur la case choisie *(D6)*. Première seconde version du dépôt |
| `supabase/migrations/20261206120100_seed_data_cards.sql` | **engendré** par `npm run write-card-seed` — 39 versions au lieu de 38 |
| `packages/card-text/src/every-card.test.ts` *(le quatrième garde-fou)* | il lit **`card.unit`**, que les trois autres ne lisaient pas *(passe 4)* |
| `apps/web/components/cards/__tests__/card-text.test.tsx` | le test du retrait, porté du Cycle à la Vieille souche *(le Cycle n'a plus de niveaux)* |
| **`apps/web/components/simulation/__tests__/screen.test.tsx`** | ⚠️ **non déclaré pendant trois passes** — majeur 34. **Une seule ligne** : la phrase du Piège attendue par ce test passe de la phrase longue à *« Cette case reçoit un piège qui tue le premier minion ennemi qui y entre. »*, conséquence directe de **D3 bis** |
| `Docs/moteur/lire-une-carte.md` | la référence du sous-système : `spellSays`, les exemples recopiés des feuilles, la table de mesures |
| `.claude/rules/language.md` | la ligne de `CardName.spellSays` au glossaire, et le compte de ses garde-fous |
| [`STORY-4.5-le-texte-des-cartes.md`](./STORY-4.5-le-texte-des-cartes.md) · [`HANDOVER-STORY-4.5.md`](./HANDOVER-STORY-4.5.md) · [`REVIEW-STORY-4.5.md`](./REVIEW-STORY-4.5.md) | les trois fichiers de la story, et les trois portent ✅ **DONE** depuis le 2026-12-08. ⚠️ **Le rapport de relecture s'est appelé `REVIEW-LOT-texte-des-cartes-2026-12-07.md` jusqu'à la clôture**, parce que ce lot a commencé **sans story** : c'est pour ça que le `grep` de contrôle de `story-workflow.md` ne rendait que **deux** lignes au lieu de trois. **Le relecteur l'a renommé à la passe 11**, et l'ancien nom n'existe plus sur le disque. **Je n'ai jamais ouvert ce fichier** : c'est le sien |

**Deux fichiers modifiés de l'arbre N'appartiennent PAS à ce lot** :
`packages/simulation/src/card-store.ts`, `card-store-db.test.ts` et
`Docs/architecture.md` sont la correction de la passe 9 de la **story 4.4**
*(« un store déjà ouvert ne voit pas une carte neuve »)*, dont les trois fichiers
sont clos en ✅ DONE.

## Les écarts par rapport à la story

| L'écart | Pourquoi |
|---|---|
| **La story est écrite APRÈS le code** | le lot a été fait au fil d'une relecture carte par carte, sans story ouverte. C'est un défaut, il est écrit en tête de STORY-4.5, et il ne se répare pas après coup |
| **Trois des seize sections sont les miennes, pas celles de l'utilisateur** — D3 ter, D3 quater, D4 bis *(cette ligne a dit « trois sur dix » : le compte fait foi dans le tableau de la story, et nulle part ailleurs)* | ce sont des **fautes**, pas des tournures : un mot du moteur dans une phrase de joueur, une phrase qui dit le contraire du jeu, une ligne de code morte. Le tableau en tête de la story dit laquelle est de qui |
| **Les trois écarts à la dictée de l'Animation** | déclarés en D5, avec leur raison. Le troisième — « à 4 cases ou moins » là où la dictée disait « jusqu'à portée 4 » — vient de ce que la dictée précédait D3 |
| **Le prix du Héraut n'est pas tranché** | l'utilisateur l'a trouvé trop cher ; après mesure je le crois trop **bon marché**, et c'est son arbitrage, pas le mien. Écrit comme tel dans la story |
| **Les 31 cartes qu'il n'a pas citées** | il en a refusé trois. La relecture a fini le travail — 76 lectures — et rien ne dit que les arbitrages de langue restants *(Futaie, Confesseur)* sont les bons |

## Les défauts de la relecture, passe par passe

### Passe 1 — les dix-huit défauts

| # | Ce qui a été fait |
|---|---|
| **1** 🔴 | **Un test confronte chaque chiffre des deux phrases à la donnée de la carte** — `every-card.test.ts`, *« keeps the hand-written sentences in step with the numbers on their card »*. Cassé pour voir : `range: 3` sur `awaken/2.json` → **1 rouge, nommément lui** ; `turns: 2` sur `cycle/1.json` → **1 rouge, le même**. Avant, c'était 0 sur 2780 |
| **2** 🔴 | **La phrase du Cycle était fausse, et je l'ai vérifié dans le moteur avant de corriger** : `match/triggers.ts` ne filtre par camp que `turnBegan`, donc un `killed` part pendant les tours adverses aussi. Elle dit maintenant *« Jusqu'à la fin du deuxième tour adverse »*, comme la phrase engendrée que j'avais remplacée |
| **3 · 4** 🔴 | **Posés à l'utilisateur, avec la conséquence mesurée par la relecture** — un clic raté coûte 6 cristaux blancs, là où la version 1 le refusait gratuitement. Trois options présentées ; sa réponse : **« Garder la version 2 »**. La décision et sa conséquence sont écrites dans STORY-4.5, décision D6 |
| **5** 🔴 | **STORY-4.5 écrite** : chaque décision avec ses mots et la règle qu'elle pose, et un tableau en tête qui dit **qui a tranché quoi**. Le fichier dit lui-même qu'il est écrit **après** le code, et que c'est un défaut |
| **6** 🔴 | `Docs/moteur/lire-une-carte.md` corrigé aux quatre endroits — les deux blocs d'exemple recopiés des fichiers commités, l'`instead` de l'Animation retiré — et **`spellSays` y a sa section**, plus sa ligne au glossaire de `language.md` |
| **7** 🟠 | **La citation est supprimée.** Mon `grep` l'avait ratée pour la raison que la relecture donne : le commentaire coupait la phrase sur deux lignes. Cherchée cette fois sur un fragment de trois mots au lieu de la phrase entière, et il n'en reste rien — ni dans le code, ni dans STORY-4.5, qui consigne l'attribution sans reproduire les mots |
| **8** 🟠 | **Posé à l'utilisateur.** Sa réponse est en D2, **en entier** : la recopier ici en la coupant d'un `[…]` est précisément ce que `parler-clair.md` interdit, et c'est ce que j'avais fait — mineur 37 de la passe 3. Donc **rien ne s'affiche** pour une carte sans portée |
| **9** 🟠 | **Les six modèles `reach.*` sont supprimés** des deux langues et de `PHRASES`, pas « gardés » : garder des modèles que personne n'imprime serait du code mort que le test de complétude ferait passer pour vivant. Les commentaires qui affirmaient l'inverse sont corrigés |
| **10** 🟠 | **`freed` est déclaré** — décision **D4 bis** de STORY-4.5 *(j'avais écrit « D3 », qui n'en dit pas un mot : voir le défaut 19)*. La phrase disait ce que le moteur fait *(« n'est plus tenue par l'autre camp »)* et non ce que la carte achète *(« devient accessible à votre héros »)* |
| **11** 🟠 | **Le garde-fou du Cycle est récrit** : il lit la carte, plus un JSON sérialisé — deux `watch` côte à côte ne le cassent plus —, et il vérifie que **c'est bien cette carte qui écrit sa phrase**. Sans cette moitié il parlait d'une forme sans rien dire de ce qu'on en avait fait |
| **12 · 13 · 14** 🟡 | *« within 4 of your hero »* comme les 20 autres cartes anglaises · *« de votre héros »* et non « du héros » · les chiffres de la créature ne sont plus répétés — ils sont sur l'étiquette juste au-dessus |
| **15 · 16** 🟡 | Le commentaire de l'Animation ne donne plus **qu'une** source — les mots dictés — et renvoie à STORY-4.5. Le compte est **trois** partout : trois formulations refusées, et je les ai recomptées sur la conversation |
| **17** 🟡 | Le filtre des mots interdits cherche de nouveau **« portée 0 »** sans son « jusqu'à », donc un retour en arrière sur `target.range` serait vu |
| **18** 🟡 | Cette section, et la mise en garde ci-dessus sur les chiffres de la passe 8 |

#### Les mesures prises à la fin de la passe 1

| | |
|---|---|
| `npm test` | **2781** verts / **87** fichiers *(+1 : le test des chiffres)* |
| `npm run coverage` | **100 %** — 4506 instructions · 3099 branches · 824 fonctions · 3810 lignes |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run check-cards` | aucun problème, 38 cartes |
| `npm run write-card-seed` puis `npm run db:reset` | seed à **39 versions × 2 environnements**, base repeuplée |
| `npm run db:test` | **120** PASS |
| `documented-paths` · `documented-errors` | **231** verts |

#### Ce que je demandais à la relecture, à la fin de la passe 1

- **Les 31 cartes que l'utilisateur n'a pas citées.** Je n'ai relu que les trois
  qu'il a refusées. Rien ne dit que les autres phrases sont bonnes.
- **Le test des chiffres ne couvre que ce que j'ai su nommer** — la portée de
  l'Animation et les deux durées du Cycle. Si une phrase écrite à la main
  contient un chiffre que je n'ai pas épinglé, il peut mentir.
- **La suppression des six modèles `reach.*`** : vérifier qu'aucun écran, aucun
  test et aucune documentation ne les redemande.
- **Le prix du Héraut** reste non tranché, et c'est écrit comme tel dans
  STORY-4.5.


### Passe 2 — les onze défauts

| # | Ce qui a été fait |
|---|---|
| **19** 🔴 | **`freed` a sa décision, D4 bis.** Je l'avais annoncé « décision D3 de STORY-4.5 », et D3 ne dit pas un mot de `freed` : la relecture a raison de le dire plus grave que le défaut d'origine — **un défaut qui disparaît sous une référence qui n'existe pas** est pire qu'un défaut tu, parce que le relecteur suivant lit la référence et passe |
| **20** 🔴 | ⚠️ **Tenu à moitié seulement** — voir le défaut 31. `Docs/moteur/lire-une-carte.md` : la table de mesures est **rejouée, ligne par ligne**, et les trois paragraphes échoués sous le mauvais titre sont remontés dans la section `instead`, où ils ont un sens. La table annonçait *« 3 rouges, dont makes the Druid's woods awaken »* ; mesuré : **3 rouges, et ce test-là est vert** depuis que l'Animation n'a plus d'`instead` |
| **21** 🟠 | `dictionary.ts` et `text.ts` disent **deux** cartes, et disent laquelle pour quelle raison |
| **22** 🟠 | **Un troisième test** : la forme, le terrain, l'occupation, le camp et le moment des deux phrases sont épinglés sur des littéraux. Cassé pour voir, avec la pire des neuf mutations de la relecture — `shape: star → cross` sur `awaken/2.json` → **1 rouge, nommément** *« keeps the hand-written sentences in step with the SHAPE and the words on their card »*. Elle en donnait 0 sur 2781 |
| **23** 🟠 | ⚠️ **Tenu à moitié seulement** : la troisième faute — `protectsNobody` — n'a été corrigée **qu'en français**, et je l'ai annoncée entière ; voir le défaut 32. **Les deux autres fautes sont corrigées** *(D3 ter)* : la contradiction de la Nécrose dans les deux langues, et l'anglais de `summon` qui était plus pauvre que sa traduction. **Les tournures, elles, sont revenues à l'utilisateur** : il a tranché la place de la distance *(D3)* et le découpage des deux collages *(D3 bis)*, et les cinq collisions que D3 avait produites ont disparu avec |
| **24 · 25** 🟡 | Le commentaire qui affirmait l'inverse de D2 est retiré · le bloc d'`instead` ne décrit plus l'Animation, et son `describe` s'appelle *« the cards that do not say it the way the engine would »* |
| **26** 🟡 | Les commentaires neufs portent leurs accents, et « Un seul carte » n'existe plus |
| **27** 🟡 | D5 déclare ses **trois** écarts à la dictée, le troisième compris |
| **28** 🟡 | Les deux citations sont entières |
| **29** 🟡 | Ce fichier existe, le lot est sorti du compte rendu clos de la 4.4, et le statut est **🔨 EN COURS** — pas « À RELIRE », qui n'est pas un des trois |
| **+1** 🟠 | **Un défaut que la couverture a trouvé en cours de route, et que je déclare** : le découpage des choix longs a rendu `target.range.of` — le modèle avec élision — **inatteignable**, puisque plus aucune origine de distance ne commence par une voyelle. La couverture est tombée à **99,96 %**, une branche. Le modèle est supprimé des deux langues et de `PHRASES`, et il n'en reste qu'un |

#### Les mesures prises à la fin de la passe 2

| | |
|---|---|
| `npm test` | **2782** verts / **87** fichiers |
| `documented-paths` · `documented-errors` | **231** verts |
| `npm run coverage` | **100 %** — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes |
| `typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `check-cards` | aucun problème, 38 cartes |
| `db:test` | **120** PASS |

#### Ce que je demandais à la relecture, à la fin de la passe 2

- **Les 38 cartes, relues en entier après D3, D3 bis et D3 ter.** Les cinq
  collisions ont disparu, mais le découpage touche **tous** les choix longs du
  dépôt, pas seulement les deux cartes citées.
- **La règle « un choix long se dit à part »** : je l'ai posée sur deux
  conditions lues dans la donnée — un autre choix compte sa distance, ou plus
  d'une condition. Une troisième forme de longueur passerait entre les mailles.
- **La virgule qui ferme l'incise** vit dans `sentence()`, donc elle s'applique à
  toute phrase, de toute langue. C'est voulu — c'est de la typographie — mais ça
  mérite d'être vérifié ailleurs que sur le français.

*(Les trois ont porté. La relecture a lu les 76 feuilles et n'a trouvé aucune
carte dégradée ; elle a balayé les 38 cartes et n'a trouvé **aucune** troisième
forme de longueur ; et la troisième demande a trouvé le défaut 35 — la moitié
de cette typographie était du code mort.)*

### Passe 3 — le bloquant, les cinq majeurs et les six mineurs

| # | Ce qui a été fait |
|---|---|
| **30** 🔴 | **Les quatre `jusqu'à portée` de `Docs/moteur/lire-une-carte.md` sont recopiés des feuilles commitées**, pas réécrits : `:80` et `:82` viennent de `cards.fr.txt:94` et `:96` au caractère, `:20` et `:122` suivent la même tournure. `grep -n "jusqu’à portée" Docs/moteur/lire-une-carte.md` rend **0**. ⚠️ **C'est la troisième fois que ce fichier est pris en défaut**, et les trois fois pour la même raison : il a été corrigé **après** le code, donc chaque décision suivante l'a repassé en faux |
| **31** 🟠 | **La table de mesures est rejouée sur la SUITE ENTIÈRE**, et elle **dit désormais sa portée** — c'était la cause : les chiffres étaient pris sur `packages/card-text` seul. Mesuré à l'instant : **4** rouges · **3** · **6**, exactement ce que la relecture mesure, et **chaque rouge est nommé** |
| **32** 🟠 | **`protectsNobody` dit `'outside a fortress'` en anglais.** `cards.en.txt:133` : *« … with no trap on it yet and outside a fortress. »* L'entrée 23 ci-dessus est corrigée : elle annonçait une correction entière là où la **langue de base** gardait le mot du moteur une passe de plus. ⚠️ **Trois `sheltering nobody` restent dans le dépôt, et c'est volontaire** : `engine/src/cards/problems.ts` et son test, qui sont des messages du **validateur de cartes** — lus par celui qui écrit une carte, pas par un joueur —, et `simulation/src/saved-match.ts`, qui imprime une position dans un terminal. `language.md` le dit : *« ce qu'un script affiche est en anglais »*, et ce sont les mots du moteur, à leur place. L'interdit porte sur le texte **d'une carte** |
| **33** 🟠 | **L'incise vaut pour l'anglais, et je l'ai essayée au lieu de l'affirmer** — décision **D3 quater**. `en.ts` porte `', within {range, plural, one {# square} other {# squares}} of {from},'`, et les quatre cartes sont réparées : Blink, Retreat, Ram, Wildfire. La phrase de D3 qui disait *« l'anglais n'est pas touché »* est **retirée et déclarée fausse**, avec la raison : c'était un jugement de ma part dans une section de décisions |
| **34** 🟠 | **`screen.test.tsx` est déclaré**, dans la section « Les fichiers livrés » ci-dessus, avec ce qu'il contient et la décision dont il découle *(D3 bis)* |
| **35** 🟠 | **`.replace(/,$/u, '')` est supprimé.** Vérifié moi-même avant de retirer : cassé à côté, `.replace(/,(\s*[.,;:])/gu, '$1')` donne **8** rouges nommés ; supprimé, celle-ci donne **0** sur 2782. Le commentaire de `sentence()` dit maintenant que **c'est le point qui mange la virgule**, et la phrase de D3 qui désignait la mauvaise ligne est corrigée |
| **36** 🟠 | **Les quatre sections manquantes sont écrites** : les fichiers livrés, les écarts, ce que j'ai vérifié moi-même et comment, ce qui n'a pas été fait. Le titre de niveau 1 du milieu et la section sur la passe 8 de la 4.4 sont retirés |
| **37** 🟡 | (a) le `[…]` de l'entrée 8 est supprimé : la citation vit en D2, entière, et le compte rendu y renvoie. (b) **Les deux citations ont quitté le code** : `every-card.test.ts` et `card-text.test.tsx` renvoient à STORY-4.5 D2 au lieu de porter les mots. `grep -rn "strictement rien dire" packages/ apps/` rend **0** |
| **38** 🟡 | **Repousser** : *« Repoussez **d'une case** une unité ennemie, à 4 cases ou moins de votre héros. »* — le complément passe devant la cible, qui porte l'incise. **Retraite** : *« plus loin de chaque ennemi **que la case quittée** »*, dans les deux langues, ce que `awayFromEnemies` veut dire au glossaire |
| **39** 🟡 | **Le compte est écrit une fois, en entier, dans un tableau** — en tête de STORY-4.5 — et il dit **qui** a tranché chaque section : sept de l'utilisateur, trois de moi. Mélanger les deux dans un seul nombre est ce qui rendait ce compte invariablement faux |
| **40** 🟡 | **« Trois tests »** dans `lire-une-carte.md`, `language.md` et STORY-4.5, et les trois sont **nommés**, avec la raison de l'arrivée du troisième ⚠️ **Et ce compte était resté à trois alors que la passe 4 en avait ajouté un quatrième** — celui de la créature. Corrigé le 2026-12-08 : les deux lignes disent **quatre**, et elles nomment les quatre tests par leur **titre** au lieu de les numéroter, parce que l'ordre dans le fichier et l'ordre d'arrivée ne sont pas le même et que les mélanger est ce qui a rendu ce compte faux deux fois |
| **41** 🟡 | **`zone.shape.square`, `zone.shape.unit` et `trigger.within` disent la même distance que le reste** — *« à N cases ou moins »* — et leurs jumeaux anglais nomment leur unité. `grep -c "jusqu’à portée" packages/card-text/cards.fr.txt` rend **0**, et le dictionnaire non plus |
| **42** | **Rappel noté, rien à faire maintenant** : le lot change ce que le joueur lit *(`packages/card-text`)* **et** une règle de jeu *(`awaken/2.json`)*, donc il bumpera la version — un `feat`, donc MINOR, `0.36.0` → `0.37.0`. Rien n'est commité, et je ne commite rien |

### Passe 4 — un majeur et deux mineurs

| # | Ce qui a été fait |
|---|---|
| **43** 🟠 | **Tranché par l'utilisateur le 2026-12-08, et c'est la CARTE qui change, pas la phrase** — décision **D7**, avec ses mots entiers. `awaken/2.json` prend `speed: 1` *(« les arbres peuvent marcher d'une case, c'est un minion qui peut se déplacer »)* et `armor: 5` — ⚠️ **ramenée à 3 par D11 le même jour**. La phrase est récrite dans les **deux** langues, sur sa dictée : *« Animez votre bois »* — son verbe, et sa raison, *« Lever une futaie en arbres n'a pas de sens, une futaie est composée d'arbres »*. **Deux écarts à la dictée sont déclarés** en D7 : la ligne du choix est gardée, et sa première phrase porte un complément qui dit la zone et la case libre, sans quoi la carte ne se joue pas depuis son texte |
| **43** *(le seed)* 🟠 | **`npm run write-card-seed` relancé**, depuis `main`, et le fichier relu : `awaken` v2 y portait alors `"speed":1,"armor":5`, dans les **deux** environnements, et l'en-tête dit **39 versions**. ⚠️ **RÉVISÉ PAR D11** : le seed porte `"armor":3` depuis l'après-midi. Puis `npm run db:reset` et `npm run db:test` → **120** PASS |
| **43** *(le garde-fou)* 🟠 | **Un quatrième test, et il lit `card.unit`** — `every-card.test.ts`, *« keeps the hand-written sentences in step with the CREATURE their card prints »*. Les trois autres lisent `card.spell` et **aucun** ne lisait l'unité, alors que les deux phrases parlent de la créature. ⚠️ **Il porte la RÈGLE, pas seulement la donnée** : la phrase promet que les arbres *se déplacent*, donc `expect(awaken?.speed).toBeGreaterThan(0)` — c'est cette ligne qui aurait vu le défaut 43. Cassé pour voir, **suite entière**, avant que l'utilisateur ne tranche : **ajouter `speed: 1`** → **5** rouges, dont lui nommément ; **retirer `armor`** → **6**, dont lui nommément. `awaken/2.json` rendu octet pour octet entre les deux *(`git diff --stat` vide)* |
| **43** *(le prix)* 🟠 | **Mesuré, proposé, pas changé.** ⚠️ **Chiffres du 2026-12-08 au matin ; D11 les a révisés l'après-midi** — l'armure est à **3**, et ma proposition de 9 a été refusée. Un carré de trois sur trois de bois libres lève **9** arbres d'un seul coup, chacun à croix 1 / déplacement 1 / armure 5, pour **6** cristaux blancs ; la seule autre carte qui imprime de l'armure est le **Pavois**, **2** gris pour armure 3, sans aucune case tenue. Donc un seul arbre vaut déjà plus que le Pavois. **Ma proposition : 9 cristaux blancs**, ou garder 6 en ramenant l'armure à 2, ou en rétrécissant la zone de l'étoile à la croix. C'est une décision de jeu : la relecture la pose à l'utilisateur |
| **43** *(l'idée)* 🟠 | **Les arbres sont sensibles au feu — noté, pas implémenté**, ses mots entiers en D7. Le moteur n'a **pas le mot** : rien n'y distingue un coup de feu d'un autre, et l'armure encaisse tout de la même façon. Il faudrait une **nature de coup** et une **faiblesse** à cette nature. ⚠️ **Cette ligne a dit « rien n'est écrit dans `Docs/PRD.md` », et c'était faux dès le lendemain** *(corrigé le 2026-12-08)* : la session de relecture, autorisée par l'utilisateur — *« tu peux éditer le fichier également maintenant je n'y touche pas »* — a porté la question au **§12** du PRD, et l'utilisateur y a tranché : **la faiblesse s'écrit sur la créature, pas sur le sort qui frappe**. **Je n'ai moi-même rien écrit dans ce fichier.** D7 renvoie au PRD, et dit les quatre choses qui y restent ouvertes |
| **44** 🟡 | **`en.ts` dit `'Push back by one square {who}.'`** — la particule **et** la distance passent devant la cible, exactement comme le français, par déplacement de l'objet lourd. `cards.en.txt:108` : *« Push back by one square an enemy unit, within 4 squares of your hero. »* La relecture a raison sur le fond **et** sur la forme : mon entrée 38 disait *« dans les deux langues »* de la Retraite seulement, donc elle était exacte à la lettre et laissait croire l'inverse. **Troisième fois que la langue de base garde une faute que le français perd**, et c'est le signe à retenir : une correction de langue se vérifie dans les **deux** feuilles, pas dans celle qu'on lisait |
| **45** 🟡 | **Quatre assertions neuves**, là où quatre des six modèles récrits n'étaient tenus par rien : `zone.shape.square` en anglais, `zone.shape.unit` dans les **deux** langues *(c'est l'autre préposition — *« sur »* et non *« parmi »*)*, et `trigger.within` en anglais. Plus celle du **44**, `push` en anglais. ⚠️ **Et la leçon est dans le commentaire du test** : j'avais écrit *« aucune carte ne l'imprime »* comme si ça répondait à quelque chose. La question n'est pas *« qui l'imprime ? »* mais *« qu'est-ce qui tient cette phrase ? »* — et `text.ts:622` construit la clé à l'exécution, donc le chemin est vivant sans qu'aucune carte n'ait à l'imprimer |

#### Les deux questions que je posais, et ce que la relecture a répondu

| Ma question | Sa réponse |
|---|---|
| **D3 quater demandait-elle l'arbitrage de l'utilisateur ?** | **Non.** J'ai tranché un **ordre des mots**, pas une langue : `cards.en.txt:27` portait la même collision mot pour mot, le critère de fin exigeait déjà *« en français et en anglais »*, et *« une correction évidente n'a pas besoin d'être une décision »*. Et **rien n'a été attribué à l'utilisateur** : D3 quater est dans la colonne « Corrigée par le développeur » |
| **Les trois modèles du mineur 41 étaient-ils du code mort ?** | **Non**, le chemin est vivant, et les récrire était juste. Mais ma raison — *« aucune carte ne l'imprime »* — **m'a caché la moitié du problème**, qui était l'absence de test : mineur 45 |

#### Les mesures prises à la fin de la passe 4

| | |
|---|---|
| `npm test` | **2783** verts / 0 rouge · **87** fichiers *(+1 : le garde-fou de la créature)* |
| `npm run coverage` | **100 %** — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` |
| `documented-paths` · `documented-errors` | **231** verts |
| `git diff vitest.config.ts` | **vide** |
| `git diff --stat packages/cards/awaken/2.json` | **vide** — la carte est rendue octet pour octet après les deux brisures |

**La couverture ne bouge pas d'un chiffre alors qu'un test et cinq assertions sont arrivés** : les lignes qu'ils atteignent étaient déjà **exécutées** par d'autres tests. C'est exactement ce que le défaut 35 a montré — *« une branche exécutée n'est pas une branche éprouvée »* — et c'est pour ça que le mineur 45 était invisible à 100 %.

⚠️ **Et elles ont été reprises après la réponse de l'utilisateur sur le 43** —
la donnée de la carte a bougé entre-temps, donc le seed, la base et deux tests
avec. Les chiffres ci-dessus sont ceux de **la fin**, pas ceux du milieu :
`npm run db:reset` a été relancé après le seed, et `db:test` après lui.
**Aucune partie ne reste** : `select count(*) from public.match where
scope='local' and not shipped` rend **0**, et je n'ai jamais tapé `--scope prod`.

#### Les mesures prises à la fin de la passe 3

*Prises **après** la dernière modification, et c'est pour ça qu'elles sont ici.*

| | |
|---|---|
| `npm test` *(`npx vitest run --reporter=json`)* | **2782** verts / 0 rouge · **87** fichiers |
| `npm run coverage` | **100 %** — 4509 instructions · 3105 branches · 826 fonctions · 3813 lignes |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | `Files=2, Tests=120, Result: PASS` |
| `documented-paths` · `documented-errors` | **231** verts |
| `git diff vitest.config.ts` | **vide** — aucune exclusion de couverture ajoutée |

⚠️ **Les chiffres sont identiques à ceux de la passe 2, et c'est attendu** :
cette passe n'ajoute ni ne retire aucun test, elle supprime une ligne de code
morte *(que la couverture comptait déjà à 100 %, voir le défaut 35)* et corrige
des phrases, des modèles et des documents. `npm run write-card-seed` n'a pas été
relancé : **aucune donnée de carte n'a bougé**, le seed reste à 39 versions.

### Après la passe 4 — les arbitrages de l'utilisateur, D7 à D9

*Le 2026-12-08, relayés par la session de relecture. Rien ici ne vient d'un
constat de relecture : ce sont des arbitrages de jeu et de langue.*

| Ce qui a été fait |
|---|
| **D7 — le prix : il rétrécit la zone, il ne monte pas le prix.** `awaken/2.json` passe de `"shape": "star"` à `"shape": "cross"`, garde ses **6 cristaux blancs** et son **armure 5**, et lève **5** arbres au lieu de **9**. ⚠️ **RÉVISÉE LE MÊME JOUR par D11** — la zone redevient une étoile et l'armure tombe à **3** : cette ligne dit ce qui a été essayé, pas ce qui est livré |
| **Le garde-fou de la forme est retourné**, à ce moment-là sur `shape: 'cross'`. ⚠️ **RÉVISÉ PAR D11 l'après-midi** : il épingle **`star`** *(`every-card.test.ts`)*, et la brisure se mesure dans l'autre sens — **`star → cross`, 3 rouges nommés** : *« … in step with the SHAPE and the words on their card »*, *« is the one file the repository ships, and matches it line for line »* et *« writes the seed, under the one name, and exactly what the repository ships »*. `awaken/2.json` rendu **octet pour octet** après. ⚠️ **Cette ligne a annoncé « épingle désormais `cross` » et « 2 rouges » jusqu'au 2026-12-08** — majeur 68 de la passe 8, et le constat 51 de la passe 5 nommait déjà **deux** endroits : j'avais corrigé celui de la story et pas celui-ci |
| **D8 — tout sort de zone dit sa zone sur la carte, sans exception.** Son patron : la ligne du choix, l'effet, puis *« sur cette case et ses voisines »* si la zone est l'étoile de 1, *« sur cette case et la zone représentée »* sinon. Mesuré sur les **trois** cartes à zone du dépôt : l'**Écorce** et la **Futaie** sont des étoiles de 1, leur phrase est **déjà juste et n'a pas été touchée** ; l'**Animation** est une croix de 1 depuis D7, donc *« ses voisines »* y serait faux — elle dit *« sur cette case et la zone représentée »*. ⚠️ **État du 2026-12-08 au matin : D11 a rendu la zone à l'étoile l'après-midi**, et la phrase est revenue à *« et ses voisines »* |
| **La phrase de l'Animation, dans les deux langues**, telle qu'elle partait ce matin-là : *« Animez vos bois sur cette case et la zone représentée. »* · *« Bring your woods to life on that square and in the zone shown. »* ⚠️ **RÉVISÉE PAR D11** : la zone redevenue une étoile, la carte dit la **première** branche du patron — *« … sur cette case et **ses voisines** »* · *« … on that square and **on its neighbours** »*, ce que les deux feuilles portent. La seconde phrase n'a pas bougé : *« Les arbres sont désormais des créatures qui peuvent se déplacer et attaquer. »* · *« The trees are now creatures that can move and strike. »* Le pluriel qu'il a demandé, et la ligne du choix gardée |
| ⚠️ **Et « zone » sort de la liste des mots interdits.** `every-card.test.ts` le refusait dans toute phrase de carte, avec *« cible 1 »* et *« surveille »*. **Ce n'est plus un mot du code** : l'utilisateur l'emploie lui-même comme mot du joueur, deux fois — *« c'est un sort de zone !!! »*, *« la zone représentée »*. **Les six autres restent interdits**, et le filtre les cherche toujours. Sans ce retrait, sa phrase ne pouvait pas être livrée : le test la refusait |
| **D9 — l'Incendie brûle.** *« Choisissez une case qui porte un bois, à 4 cases ou moins de votre héros. Brûlez ce bois. »* En anglais : *« Choose a square carrying a wood, within 4 squares of your hero. »* puis *« Burn that wood. »* L'accent circonflexe est de moi ; *« qui porte »* est son mot |
| **Le seed repart.** `npm run write-card-seed` depuis `main`, fichier relu : `awaken` v2 y portait alors `"shape":"cross"` dans les **deux** environnements, et `awaken` **v1 est inchangée**, `star` comprise — une carte ne se modifie pas, on en écrit une version. ⚠️ **RÉVISÉ PAR D11** : le seed porte `"shape":"star"` pour v2 aussi depuis l'après-midi. Puis `npm run db:reset` et `npm run db:test` → **120** PASS |
| **La phrase fausse du compte rendu est corrigée.** L'entrée 43 *(l'idée)* affirmait *« rien n'est écrit dans `Docs/PRD.md` »* : la relecture y a porté la question au §12, autorisée par l'utilisateur, et il y a tranché — **la faiblesse s'écrit sur la créature**. **Je n'ai moi-même rien écrit dans ce fichier** |

#### ⚠️ D9 est écrite avec `spellSays`, et pas avec `instead` — contre la consigne reçue

La session de relecture demandait un `instead` sur `raze`, comme le Mur de force.
**Je l'ai écrit, puis mesuré ce que la carte disait** : *« Brûlez ce bois. »*, et
**rien d'autre** — la ligne du choix avait disparu.

**La raison, et elle se lit dans le modèle** : `instead` remplace le modèle de
`raze`, qui **porte le choix à l'intérieur de sa phrase** —
`'Détruisez le terrain {vowel}{where}.'`. Chez une carte à zone, le choix sort
dans sa propre phrase et `instead` ne lui enlève rien ; chez l'Incendie, il
emportait tout. Or **sa dictée porte deux phrases**. Seul `spellSays` les écrit.

**L'Incendie est donc la troisième carte à écrire son sort à la main**, et elle
en paie le prix comme les deux autres : ses chiffres *(portée 4)* et ses mots
*(`hasGround`, `name: wood`, l'effet `raze`)* sont épinglés dans les garde-fous
de `every-card.test.ts`, dans les deux langues.

#### ⚠️ Un test neuf, et il a trouvé une faute plus ancienne que ce lot

La relecture demandait : *un test tient-il le compte des cartes à `instead` ?*
**Non, aucun** — et c'est devenu le défaut. Trois documents recopiaient ce compte
à la main, et il s'est fauxé trois fois dans cette seule story.

**Écrit** : `every-card.test.ts`, *« names every card that writes its own
sentence, and every card that replaces one word »*. Il épingle les **deux**
listes, dans les **deux** langues.

**Il a rougi à la minute où il a été écrit.** J'y avais épinglé
`['force-wall']`, d'après ce que les deux documents affirment — *« une seule
carte en porte une »*. Il a rendu `['force-wall', 'necrosis', 'old-stump']` : la
**Nécrose** et la **Vieille souche** en portent une sur `summon` depuis le
2026-11-05. **Ce compte était donc faux bien avant ce lot**, dans
`Docs/moteur/lire-une-carte.md` et dans `.claude/rules/language.md`. Les deux
sont corrigés, nomment les trois cartes, et renvoient au test.

#### ⚠️ Deux fausses routes que j'ai prises, et ce qu'elles m'ont appris

**La première : j'ai généralisé une décision qui ne portait que sur une carte.**
De *« la zone sera dessinée sur le board »* j'ai tiré *aucune carte ne décrit sa
zone*, et je l'ai appliqué : phrases de l'Écorce et de la Futaie réduites, **six
modèles supprimés** des deux langues et de la liste fermée, trois tests réécrits.
Refusé : *« c'est un sort de zone !!! »*.

**La seconde, en sens inverse : j'ai accepté une exception qui n'existait pas** —
*la règle ne vaut que pour l'Animation, dont la phrase nomme déjà sa cible*.
Refusé aussi : *« ca cible rien »*. *« Vos bois »* dit sur **quoi** l'effet
porte, pas **où**.

**Tout a été rendu**, et vérifié sur ce qu'un lecteur voit plutôt que sur ce que
je crois avoir écrit : les deux feuilles commitées redonnent les lignes
d'origine de l'Écorce et de la Futaie, dans les deux langues, et les six
modèles sont revenus dans la liste fermée, dans `fr.ts` et dans `en.ts`.

**Ce que j'en retiens** : les deux fois, j'ai **transformé une phrase courte en
règle générale** au lieu de la lire comme ce qu'elle était — un arbitrage sur
une carte. Une consigne brève ne dit presque jamais sa portée ; c'est à celui qui
l'applique de la demander, pas de la deviner. Et la seule manière de vérifier
qu'on a rendu ce qu'on avait pris est de **relire les deux feuilles commitées**,
pas le code.

### Passe 5 — trois majeurs, six mineurs, et D10 / D11 par-dessus

| # | Ce qui a été fait |
|---|---|
| **46** 🟠 | **Le commentaire de `zoneSays` renvoyait à D8 pour en affirmer le contraire** — *« qui ne vaut que pour l'Animation »*, mot pour mot la consigne que l'utilisateur a refusée. Récrit : **tout sort de zone dit sa zone**, avec ses mots, et la règle des deux branches. ⚠️ **Et le relecteur a raison sur la cause** : je vérifiais les feuilles commitées, et **les feuilles ne portent pas de commentaires**. Un commentaire se relit dans le fichier |
| **47** 🟠 | **Les deux règles disaient l'inverse du livré.** `.claude/rules/language.md` et `Docs/moteur/lire-une-carte.md` interdisaient encore `zone` au joueur, en citant comme preuve le test qui ne l'interdit plus. Les deux disent maintenant que le mot est sorti de la liste le 2026-12-08, avec ses deux citations, et que les six autres y restent |
| **48** 🟠 | **Le compte est écrit UNE fois**, dans un tableau qui nomme chaque garde-fou — `Docs/moteur/lire-une-carte.md`, et nulle part ailleurs. Les huit autres endroits *(`dictionary.ts` ×2, `text.ts`, `every-card.test.ts` ×2, `language.md`, STORY-4.5 ×2, ce compte rendu)* **ne portent plus de nombre** : ils renvoient au document ou au test. C'est la cinquième fois que ce compte se refausse, et chaque fois pour la même raison — il était recopié. ⚠️ **Et j'avais annoncé ce compte « mesuré par `awk` sur les `it(` » : c'était faux, majeur 59 de la passe 6.** La **liste** était juste, mais sept n'est pas un compte du fichier — c'est une **sélection par sujet**, les tests qui lisent une carte à phrase écrite à la main ou la liste de ces cartes. Le fichier en porte **24**, comptés avec **vitest** ; `awk` et `grep` en rendent 18, parce que six sont engendrés dans une boucle — et c'est l'erreur que `build-test-dev-commands.md` interdit nommément |
| **49** 🟡 | **`packages/cards/classes.test.ts` est déclaré** dans « Les fichiers livrés », avec son rôle et ce que D7 y a changé. ⚠️ **Quatrième fichier non déclaré en cinq passes** : je écris la liste de mémoire au lieu de la lire dans `git status`. **Elle sera relue là à chaque passe** |
| **50** 🟡 | **`text.ts:590` affirmait que toutes les zones du dépôt sont l'étoile de 1**, faux depuis D7. Le commentaire dit maintenant quelles cartes portent quoi, avec la date |
| **51** 🟡 | **Trois rouges, pas deux, et les trois sont nommés.** Le troisième était *« writes the seed, under the one name, and exactly what the repository ships »*, que je ne nommais pas : la brisure change la donnée, donc **les deux** tests du seed rougissent, pas un |
| **52** 🟡 | **Un concept, un mot : « porte ».** Le modèle générique disait *« qui **contient** un bois »* pendant que l'Incendie, dicté par l'utilisateur, disait *« qui **porte** un bois »*. Le glossaire tranche — *« le sol **porte** du terrain »* — et l'anglais disait déjà *« carrying »* dans les deux. `hasGround` et `target.ground` disent **porte** ; le Bélier dit *« une case qui porte une forteresse »*, et quatre assertions ont suivi |
| **53** 🟡 | **Le relecteur avait raison, et la décision de l'utilisateur a tranché autrement.** `zone.shape.square` et `zone.shape.unit` sont **récrits** sur la seconde branche de son patron : *« et la zone représentée »*. ⚠️ **Et la mesure a changé entre-temps** : avec D11, `awaken/2` redevient une étoile, donc **plus aucune carte du dépôt ne porte de zone non étoilée** — on est **bien** dans le cas du mineur 45, le chemin est vivant et aucune donnée ne l'atteint. Ils sont donc **gardés** et tenus par un test, et **récrits quand même** : la règle est celle de l'utilisateur, et un modèle qui la contredit mentirait le jour où une carte l'emploiera |
| **54** — | ⚠️ **Écarté par l'utilisateur, et écrit comme tel en D10**, avec ses mots entiers : *« c'est un sort de zone … S'il y a au moins un bois dans la zone ca l'active! »*. La phrase de l'Animation ne dit pas ses deux conditions, et c'est **sa décision**, pas un avis de développeur |

#### Les quatre écarts de mon compte rendu, corrigés

| Ce que j'affirmais | Ce qui est écrit maintenant |
|---|---|
| `cross → star` → **2** rouges nommés | corrigé **là où le constat 51 l'avait nommé**, dans la story. ⚠️ **Et pas ici — cette case affirmait une suppression qui n'avait pas eu lieu**, pendant que la ligne de la passe 4 gardait « épingle `cross` » et « 2 rouges » *(majeur 68, passe 8)*. Les deux sont corrigées : la brisure d'aujourd'hui est `star → cross`, **3** rouges, les trois nommés |
| « les **deux** fichiers de la 4.5 » | **trois**, et les trois portent un statut |
| `Docs/architecture.md` = la correction de la passe 9 de la 4.4 | vrai d'**une** de ses deux parties ; l'autre, ADR-06 sur les figurines, **est de la session voisine** et hors de mon lot |
| « les **trois** garde-fous » | **sept**, nommés un par un à un seul endroit — et c'est une sélection par sujet, pas un compte du fichier, qui en porte 24 |

### Après la passe 5 — D10 et D11

| Ce qui a été fait |
|---|
| **D11 — la zone de l'Animation redevient complète.** `spell.effects[0].zone.shape` repasse de `cross` à **`star`** : jusqu'à **neuf** arbres. Ses mots : *« retire la forme de la croix finalement, il faut que ce soit une zone complète autour »*. **D7 est gardée et marquée révisée**, parce qu'elle explique pourquoi l'historique porte trois valeurs — `star`, `cross`, `star` |
| ⚠️ **Deux fois le mot `cross` dans ce fichier, et je n'ai touché qu'un.** `unit.coverage.shape` est la **portée d'un arbre**, l'étiquette « Portée croix 1 » : **inchangée**. `spell.effects[0].zone.shape` est la **zone du sort** : c'est celle-là. Il parle de la zone — *« une zone complète autour »* |
| **Le garde-fou se retourne pour la deuxième fois**, et il épingle **`star`**. Cassé dans l'autre sens — `star → cross` — sur la **suite entière**, et **3 rouges nommés** : *« … in step with the SHAPE and the words on their card »*, *« is the one file the repository ships, and matches it line for line »*, *« writes the seed, under the one name, and exactly what the repository ships »*. `awaken/2.json` rendu **octet pour octet** après *(`diff` avec sa copie : aucune différence)* |
| **Et son commentaire dit la décision d'aujourd'hui**, pas celle d'hier — c'était la faute du majeur 46. La forme y est tenue **deux fois** : par la phrase *(D8, dont la fin dépend de la forme)* et par le prix *(D11, la zone complète et la hausse acceptée)*. Et deux assertions neuves lient la forme à la phrase, dans les deux langues |
| **La phrase retombe dans le cas général** : *« Animez vos bois **sur cette case et ses voisines**. »* · *« Bring your woods to life **on that square and on its neighbours**. »* Une étoile de 1 **est** toutes les cases voisines, donc la première branche de son patron, comme l'Écorce et la Futaie |
| **`awaken/1.json` est intacte**, et **v2 reste distincte de v1** — mesuré clé par clé, trois différences : `unit.armor` *(1 → **3**)*, `unit.speed` *(absent → 1)*, `spell.choices[0]` *(v1 exige `hasGround` et `name: wood`)*. Je l'ai mesuré plutôt que de le croire |
| **Le seed repart** : `write-card-seed` depuis `main`, relu — `awaken` v2 porte `"shape":"star"` dans les **deux** environnements, v1 inchangée —, puis `db:reset` et `db:test` → **120** PASS |

#### ⚠️ Le prix de l'Animation — mesuré, proposé, **pas changé**

*« on réhaussera le prix de la carte s'il le faut »* autorise la hausse sans la
chiffrer. J'ai appliqué la formule du §6.3 du PRD aux **19 créatures du dépôt** :
un arbre vaut **13**, exactement comme le **Cycle** — même corps — **plus trois
jetons d'armure**, et le Cycle coûte **3 blancs**. L'Animation en lève jusqu'à
**neuf** pour **6**.

**Mon chiffre était 9 cristaux blancs**, et **il l'a refusé** — voir la section
suivante. Mon raisonnement : la formule seule enverrait au-delà du plafond de 10,
et ce qui retient en dessous est le **montage**. **Son contre-argument est que ce
montage interdit justement de payer le haut de l'échelle**, et il a raison :
*« c'est une carte tres lente »*. **La carte garde 6, et le `cost` n'a jamais été
touché.**

### Après la passe 5, deuxième tour — l'armure, le prix, et la story 4.6

| Ce qui a été fait |
|---|
| **L'armure de l'arbre tombe de 5 à 3**, son plancher : *« Un arbre doit être solide donc 3 armure minimum »*. L'étiquette dit *« Armure 3 »* dans les deux feuilles, `classes.test.ts` épingle **3** jetons sur le plateau — son titre disait *« FIVE tokens »*, il dit *« THREE »* —, et le garde-fou de la créature aussi |
| **Il refuse mon chiffre de 9, et il retourne mon propre argument.** Je disais que le montage retient la carte **sous** le plafond ; il dit que cette lenteur **interdit** de la payer le haut de l'échelle — *« c'est une carte tres lente … et elle est dépendante des bois qu'aura fait pousser le druide »*. **Le `cost` reste à 6 cristaux blancs, et je ne l'ai pas touché** |
| **Le garde-fou épingle `armor: 3`, et les deux brisures sont comptées.** `3 → 5` : **6 rouges nommés** — *« … in step with the CREATURE their card prints »*, *« awaken stands up what the card prints… »*, les **deux** feuilles commitées *(`is what the reader produces today, card for card`, en et fr)*, et les **deux** tests du seed. La clé **retirée** : les **mêmes 6**. `awaken/2.json` rendu octet pour octet après *(`diff` : aucune différence)* |
| **Le seed repart** : `write-card-seed` depuis `main`, relu — quatre `"armor":3` dans le fichier *(l'Animation v2 et le Pavois, dans les deux environnements)* et deux `"armor":1` *(v1, intacte)* —, puis `db:reset` et `db:test` → **120** PASS |
| **D12 est réduite à un renvoi.** Elle était une question ouverte ; c'est une **story**, la [4.6](./STORY-4.6-les-degats-et-la-carte-de-l-arbre.md), écrite par la session de relecture en ⏳ À VALIDER. D12 porte ses mots entiers et le chemin du fichier, **et rien de la solution** : deux descriptions divergeraient. **Je n'ai rien codé de la 4.6**, ni `blow`, ni `packages/cards/tree/`, ni une version 3 de l'Animation |

#### Ma mesure du prix — **6 tient**, et le levier à employer n'est pas le prix

Formule du §6.3 sur les **19 créatures du dépôt**, état livré — étoile de 1,
armure **3**, déplacement 1, portée croix 1 :

| La carte | La formule | Son armure | Son prix |
|---|---|---|---|
| **un arbre** | **13** | **3** | — |
| **Cycle** *(le même corps, sans armure)* | **13** | 0 | **3 blancs** |
| **Pavois** | 3 | **3** | **2 gris** |
| **Bouffon** | 3 | 0 | **2 gris** |

**Un arbre vaut le corps du Cycle plus de l'armure** — vrai clé par clé — et la
grille le met **autour de 4 cristaux**.

⚠️ **Ce que j'avais conclu était faux, et la relecture l'a mesuré** *(majeur 59
bis de la passe 6)*. J'écrivais *« l'armure 3 est quasi gratuite dans la grille
actuelle »*, parce que le Pavois et le Bouffon ont la même formule et le même
prix. **Trois choses invalident cette paire** :

| Pourquoi la paire ne mesure rien | Le fait |
|---|---|
| le Bouffon **n'est pas** le Pavois sans armure | `jester/1.json` imprime `gives: { crystalsIfHeroStayed: 1 }` — **un cristal par tour**, et la formule porte un terme `+ effets`. La paire mesure donc *« armure 3 ≈ un cristal par tour »* |
| « même prix » n'est pas une comparaison contrôlée | **six** cartes sont à la formule 3 et coûtent **2, 2, 2, 3, 3, 4** gris : à formule égale, l'écart est entièrement porté par les effets |
| un point ne fait pas une règle | le dépôt ne porte que **deux** créatures à armure imprimée, dont celle que je juge : il reste **un** point indépendant |

**Mon verdict ne change pas**, mais il ne tient plus sur la même jambe : **6
tient grâce au montage**, que je mesure justement, **et pas** grâce à une armure
bon marché. Lu correctement : un arbre ≈ **4**, neuf arbres ≈ **36**.

| Le cas | Ce que la carte rend | Ce que ça vaut |
|---|---|---|
| **sans préparation** | 1 à 2 arbres | **4 à 8** : 6 est juste |
| **après une Futaie** *(4 verts, un tour plus tôt)* | jusqu'à **9** arbres | **≈ 36** : 6 est très bon marché |

**Donc oui, 6 tient** — et je le dis comme une mesure, pas comme un soulagement.
Son prix réel est **4 verts + 6 blancs sur deux tours**, une activation par tour,
l'adversaire jouant entre les deux ; les arbres arrivent **inertes** ; et le Druide
**détruit son propre abri** pour les obtenir — une case qui portait un bois
n'abrite plus personne, et un tir y touche de nouveau qui s'y tient.

⚠️ **Et j'avais écrit « un bois qui n'arrête plus les tirs », ce qui est faux**
*(mineur 61 de la passe 6)* : la case **arrête toujours les rayons**, puisqu'un
arbre s'y tient et que toute unité les arrête. Ce qu'elle perd est son **abri** —
`cover`, le terrain qui empêche un tir de toucher celui qui s'y tient. Les deux
mots sont au glossaire, et je les avais confondus.

⚠️ **Mais le levier qu'il n'a pas encore employé n'est pas le prix : c'est le
nombre d'arbres.** Il a refusé de monter le prix et de rétrécir la zone ; la
troisième sortie serait de **borner le nombre d'arbres qu'un seul sort lève**,
indépendamment de la taille de la zone. **Aucun effet du moteur ne sait le faire
aujourd'hui** — une zone touche toutes les cases qui remplissent ses conditions,
et rien ne compte. C'est une question de jeu, et je ne l'ai pas tranchée.

#### Les trois mesures de la relecture sur le moteur, vérifiées dans la source

Elle me demandait de la vérifier si je m'appuyais dessus. Je l'ai fait, et **les
trois tiennent** :

| Ce qu'elle a mesuré | Ce que la source dit |
|---|---|
| un coup retire **un** jeton, **deux** si la pièce qui frappe est bénie | `blowTakes` — `in-force.ts:298` : `ONE_TOKEN + (blessed(unit, board) ? ONE_TOKEN : NO_ARMOR)`. **Conforme** |
| aucune carte ne peut **retirer** de l'armure, et le validateur refuse un `count` ≤ 0 | `problems.ts`, cas `ARMOR` : `count < ONE_TOKEN` → `GIVES_NOTHING`, avec le commentaire *« a negative one would take armour away, which is a blow's business (PRD 6.2) »*. **Conforme** |
| `kill` **ignore** l'armure | `spell.ts`, cas `KILL` : `board.withoutUnit(square)` et l'événement `killed`. **Il ne lit pas `armor`. Conforme** |

### Passe 6 — cinq majeurs, deux mineurs, et un remède

> ⚠️ **Les sept défauts sont la même faute, sept fois** : une phrase qui affirme
> une valeur de la veille. **D11 a changé trois valeurs en une journée** — la
> forme de la zone, l'armure, et le verdict sur le prix — et la story ne portait
> pas ses marqueurs de révision partout.

| # | Ce qui a été fait |
|---|---|
| **55** 🟠 | **`text.ts` disait qu'`awaken/2.json` porte une croix.** Mesuré : **les quatre fichiers à zone du dépôt portent `star 1`**. Le commentaire dit maintenant que l'étoile de 1 est **la seule forme de zone du dépôt**, les quatre fichiers nommés, **et** que la ligne a dit le contraire une journée sous D7. ⚠️ **C'est le constat 50 refaussé au même endroit** : ma correction de la passe 5 avait cassé un commentaire qui, aujourd'hui, serait de nouveau juste |
| **56** 🟠 | **D8 porte son marqueur de révision**, comme D7 : un encadré sous son titre dit que la **règle** n'a pas bougé mais que **ce que les cartes en disent**, oui. Son tableau porte sa **date**, et ses trois lignes fausses sont corrigées — l'Animation est une étoile, sa phrase dit *« et ses voisines »*, et *« le seul cas où ses voisines serait faux »* est passé au passé, avec la raison |
| **57** 🟠 | **Le critère de fin est récrit.** Les deux phrases fausses sont parties : l'utilisateur **n'a pas** rétréci la zone *(D11 révise D7)*, et j'**ai** touché `zone.shape.square` et `zone.shape.unit` *(mineur 53, quatre assertions)*. Les deux erreurs sont nommées dans une parenthèse, pour qu'on sache ce qui a été lu de faux |
| **58** 🟡 | **`unit.armor (1 → 5)`** devient **`(1 → 3)`**, dans la story **et** dans ce compte rendu. La phrase était signée *« je l'ai mesuré plutôt que de le croire »*, six lignes sous un tableau qui écrivait `3` : la mesure était juste le jour où je l'ai prise, et je ne l'ai pas reprise après D11 |
| **59** 🟠 | **La phrase sur la méthode était fausse, et elle nommait un outil que les règles interdisent.** J'annonçais *« sept garde-fous, compte **mesuré** — `awk` sur les `it(` »*. **La liste des sept est juste**, mais sept n'est **pas un compte du fichier** : c'est une **sélection par sujet** — les tests qui lisent une carte à phrase écrite à la main *(`awaken`, `cycle`, `wildfire`)* ou **la liste** de ces cartes. Le critère est écrit, donc vérifiable. Et le fichier en porte **24**, comptés **avec vitest** — `--reporter=json`, longueur de `assertionResults` — là où `awk` et `grep` en rendent **18**, parce que six sont engendrés dans une boucle. C'est exactement ce que [`build-test-dev-commands.md`](../../.claude/rules/build-test-dev-commands.md) interdit, et je l'avais écrit comme une preuve |
| **59 bis** 🟠 | **Ma conclusion sur le prix ne suivait pas de ma mesure** — voir la section du prix, récrite : les cinq chiffres sont exacts, mais *« l'armure 3 est quasi gratuite »* s'appuyait sur une paire qui ne mesure rien. **Retiré de partout.** Mon verdict *« 6 tient »* ne change pas, et il tient désormais sur la seule jambe qui le porte : **le montage** |
| **61** 🟡 | **« Un bois qui n'arrête plus les tirs » est faux.** La case **arrête toujours les rayons**, puisqu'un arbre s'y tient et que toute unité les arrête ; ce qu'elle perd est son **abri** — `cover`. Les deux mots sont au glossaire, et je les avais confondus. Corrigé dans la story et ici |
| **62** 🟡 | **Le compte des sept ne s'écrit plus dans ce compte rendu**, pas même dans la phrase qui affirmait qu'il n'y en a qu'une seule occurrence — ce qui était la plus belle démonstration du défaut. Les trois endroits renvoient au document |
| **60** — | **Pas de moi, et déjà fait** : la session de relecture l'a corrigé dans `Docs/PRD.md`. **Je n'y ai pas touché** |

#### Le remède qu'elle demandait — **une seule table qui fait foi**

Son constat : *« un lecteur qui ouvre la story à la décision qui le concerne y lit
la veille présentée comme aujourd'hui »*. **Corriger cinq phrases ne suffisait
pas** : il en repoussera une sixième à la prochaine décision.

Donc le critère de fin porte maintenant **une table des six valeurs de
l'Animation**, et pour chacune : sa valeur, et **la dernière décision qui l'a
fixée**. C'est l'endroit où l'on regarde quand on veut savoir ce qui fait foi.

| Ce que la carte porte | Sa valeur | La dernière décision |
|---|---|---|
| `zone.shape` · `range` | `star` 1 — jusqu'à **9** arbres | **D11** *(révise D7)* |
| `unit.armor` | **3** | **D11** *(D7 l'avait mise à 5)* |
| `unit.speed` | 1 | **D7**, inchangée |
| `unit.coverage` | `cross` 1 — **la portée d'un arbre** | **jamais changée** |
| `cost` | **6** blancs | **D11** — il a refusé les 9 proposés |
| sa phrase | *« … sur cette case et ses voisines »* | **D8** pour la règle, **D11** pour la branche |

**Et D7, D8 et D11 portent chacune un encadré de révision**, en tête ou sous leur
titre, qui dit ce qui a été **essayé** et ce qui est **livré**. Aucune décision
n'est effacée : trois valeurs de zone et deux d'armure sont passées dans la
journée, et l'historique du dépôt les montre.

#### ⚠️ Ce que j'en retiens, et qui vaut au-delà de ce lot

**Je corrige la phrase que la relecture nomme, et pas la famille à laquelle elle
appartient.** Le constat 50 a été corrigé à la passe 5 et s'est refaussé au même
endroit à la passe 6, parce que j'ai réécrit **cette ligne-là** au lieu de me
demander *« quelles autres lignes affirment une valeur de jeu ? »*. La réponse
était : sept, dans quatre fichiers.

**Et une mesure a une date.** *« Je l'ai mesuré plutôt que de le croire »* était
vrai quand je l'ai écrit et faux deux heures plus tard. Une mesure se **reprend**
quand la donnée bouge, ou elle porte la date à laquelle elle a été prise.

### Passe 7 — trois majeurs, deux mineurs, **et le balayage qui manquait**

> ⚠️ **Le relecteur a mis le doigt sur ce qui compte** : *« les cinq constats
> sont **le même geste manquant** — `grep -rn "cinq\|five"` sur les fichiers du
> lot rend la réponse en une seconde, et c'est ce balayage qui manque depuis la
> cinquième passe »*. J'avais nommé ce travers moi-même à la passe 6 — *« je
> corrige la phrase qu'on me nomme, pas la famille à laquelle elle appartient »*
> — **sans lancer le balayage qui l'évite**. Nommer une leçon n'est pas
> l'appliquer.

#### Le balayage, lancé avant les corrections

Sur les **21 fichiers du lot**, listés depuis `git status` et non de mémoire, et
sur chaque valeur que **D11** a révisée :

| Ce que j'ai cherché | Ce qu'il a trouvé |
|---|---|
| `cinq` · `five` · `FIVE` | **quatre** lignes au présent, là où l'armure est à 3 — les **deux** que la relecture nomme *(63, 64)*, **et deux qu'elle n'avait pas vues** : `HANDOVER:42`, la ligne de « Les fichiers livrés », et `HANDOVER:353`, dans ma mesure du prix |
| la **zone** décrite en croix | **deux** lignes de la passe 4, vraies ce jour-là, sans marqueur : `HANDOVER:247` *(D8)* et `HANDOVER:184` *(le prix)*. Datées |
| `armure 5` · `armor: 5` | **une** de plus : `HANDOVER:181`, l'entrée 43 de la passe 4. Datée |
| `9 cristaux` | **une** : `HANDOVER:357`, qui présentait ma proposition **sans dire qu'il l'avait refusée**. Récrite |
| `croix de 1` hors étiquette | **deux**, et les deux justes — elles parlent de la **portée d'un arbre**, qu'aucune décision n'a touchée |

**Le balayage a donc sorti quatre lignes de plus que la relecture n'en avait
nommées**, et c'est exactement ce qu'il était censé faire.

| # | Ce qui a été fait |
|---|---|
| **63** 🟠 | **`classes.test.ts` disait « encaissent cinq coups »** dans un commentaire, pendant que le titre du même test disait *THREE* et son assertion `toBe(3)` neuf lignes plus bas. Corrigé, et le commentaire **dit maintenant pourquoi il était faux** : j'avais corrigé le titre et l'assertion sans relire le commentaire à côté. ⚠️ **Et mon compte rendu affirmait ce fichier remis en phase** — le titre et l'assertion l'étaient, le commentaire non |
| **64** 🟠 | **`fr.ts` disait la même chose, au présent et sans marqueur**, dans un bloc qui portait un marqueur D7→D11 complet **pour la zone** et aucun pour l'armure. La phrase dit **trois**, avec le marqueur. `en.ts` était propre |
| **65** 🟠 | **Deux renvois à « décision D2 » pour le refus du Cycle** — `every-card.test.ts` et `card-text.test.tsx`. Ses mots sont en **D4** ; D2 est *« les cartes sans portée n'en disent rien »*. Les deux renvoient à D4, **et citent ses mots**, pour qu'un lecteur n'ait pas à me croire. ⚠️ **C'est la même faute que le bloquant 19 de la passe 2** — une référence qui ne porte pas ce qu'on lui prête — et c'est moi qui l'ai posée, au mineur 37(b) de la passe 3 |
| **66** 🟡 | **Remesuré : 8 rouges, pas 6.** J'ai cassé la lecture de `spellSays` dans `text.ts` et lancé la suite entière : les six nommés, **plus** *« … in step with the CREATURE … »* et *« … in step with the SHAPE … »* — **les deux garde-fous que ce lot a ajoutés aux passes 4 et 5**, donc après la mesure du 12-07. `text.ts` rendu octet pour octet. La ligne porte sa nouvelle date et dit pourquoi elle annonçait 6 |
| **67** 🟡 | **« la table des quatre valeurs »** titre une table de **six** lignes, deux lignes au-dessus d'un encadré qui dit *« six valeurs de jeu ont changé »*. Elle dit **six**, dans la story et ici |

#### ⚠️ Et D7 porte maintenant une table de ses trois lignes

Son marqueur ne nommait que la zone. Il nomme les **trois** lignes de son tableau
et ce qui est livré pour chacune — `star`, armure **3**, prix **6** —, parce que
*« révisée »* sans dire **quoi** laisse le lecteur relire un tableau faux en
croyant qu'une seule ligne a bougé.

#### Ce que je retiens, et c'est la troisième fois que je l'écris

**Une leçon écrite n'est pas une leçon appliquée.** À la passe 6 j'ai écrit
*« je corrige la phrase qu'on me nomme, pas la famille à laquelle elle
appartient »*, et à la passe 7 le relecteur a dû me dire de lancer le balayage.
**La leçon utile n'est pas la phrase, c'est la commande** : avant de rendre la
main, `grep -rn` sur **chaque valeur qu'une décision vient de changer**, sur
**tous** les fichiers du lot listés depuis `git status`. C'est ce que j'ai fait
cette fois, et ça a sorti quatre lignes que personne n'avait vues.

### Passe 8 — un majeur, deux mineurs, **et pourquoi mon balayage les avait ratés**

> **Les trois étaient dans un seul fichier : ce compte rendu.** Rien dans le
> code, rien dans la donnée, rien dans ce qu'un joueur lit.

| # | Ce qui a été fait |
|---|---|
| **68** 🟠 | **Une correction déclarée faite, et faite à moitié.** Le constat 51 de la passe 5 nommait **deux** endroits où j'annonçais *« 2 rouges »* ; j'avais corrigé celui de la story et **pas celui-ci**. La ligne de la passe 4 disait *« épingle désormais `shape: 'cross'` … 2 rouges nommés »* — **faux trois fois** : le garde-fou épingle **`star`**, la brisure donne **3** rouges, et je n'en nommais que deux. Les **deux** lignes sont corrigées : celle de la passe 4 porte son marqueur D11 et les trois noms, et la case du tableau des écarts ne dit plus qu'une suppression a eu lieu quand elle n'a pas eu lieu |
| **69** 🟡 | **`:182`** disait *« le seed porte maintenant `"armor":5` »*, au présent, **seule des trois lignes voisines à ne pas porter son marqueur**. Datée, et elle dit que le seed porte `"armor":3` |
| **70** 🟡 | **`:248`** donnait la phrase livrée comme *« … et la zone représentée »* / *« … in the zone shown »*, quand les deux feuilles disent *« et ses voisines »* / *« on its neighbours »*. Datée, avec les deux états |

#### ⚠️ Pourquoi mon balayage de la passe 7 les avait ratés — la vraie leçon

**Mon motif épousait une seule graphie, et une seule nature de phrase.**

| Ce que j'avais cherché | Ce qui a échappé |
|---|---|
| `armor: 5` — **avec une espace** | `"armor":5`, **la forme de la donnée**, celle qu'un seed et un JSON écrivent → le 69 |
| « la zone décrite en croix » | `:247` trouvée *(elle **décrit** la zone)*, `:248` manquée *(elle **donne la phrase**)* → le 70 |

**Deux règles que j'en tire, et elles sont plus utiles que les trois lignes :**

- **une valeur de jeu s'écrit de plusieurs façons** — `"armor":5`, `armor: 5`,
  « armure 5 », « cinq coups » — donc le motif se construit **lâche** :
  `armor.{0,4}5`, pas `armor: 5` ;
- **et elle se dit aussi bien par une donnée que par une phrase de carte**, donc
  on balaie **la phrase livrée** autant que sa description.

#### Le balayage refait, avec les motifs élargis

Sur les **21 fichiers du lot**, listés depuis `git status` :

| Le motif | Ce qu'il rend |
|---|---|
| `armor.{0,4}5` · `armure.{0,4}5` · `Armure 5` | **5 lignes, toutes justes** — les tables de D7 *(sous marqueur)*, les deux tables de D11 qui montrent `5 → 3`, et ma propre trace de balayage |
| `cross` · `croix` hors étiquette | **aucune fausse** — ce qui reste est la **portée** d'un arbre, les positions des tests, les modèles de la seconde branche, et de l'histoire datée |
| `zone représentée` · `zone shown` appliqués à l'Animation | **deux de plus que la relecture n'en avait nommées, dans la story** — voir ci-dessous |
| `5 arbres` · `cinq arbres` · `armure à 2` | **aucune** |

⚠️ **Et il a sorti deux lignes de D7 que la passe 8 n'avait pas vues** :

| La ligne | Ce qu'elle disait | Ce qu'elle dit |
|---|---|---|
| le tableau des deux écarts | le complément de zone est *« retiré — une zone se montre, elle ne se décrit pas »*, attribué à **D8** | **D8 dit l'inverse** : tout sort de zone dit sa zone. C'était **ma** lecture, refusée ; ce qu'il refusait était le détail des conditions, pas la zone |
| la phrase anglaise de D7 | *« Bring your woods to life. »*, sans sa zone | *« … **on that square and on its neighbours**. »*, ce que la feuille porte |

**La première est la plus grave des deux**, et elle n'avait été relevée par
personne : une case de tableau qui attribue à une décision **le contraire** de ce
qu'elle dit. C'est la famille du bloquant 19 et du majeur 65, une troisième fois.

### Passe 9 — deux majeurs, deux mineurs, **et la lecture de tous les renvois**

| # | Ce qui a été fait |
|---|---|
| **71** 🟠 | **Le majeur 57 n'avait été corrigé qu'à un de ses deux endroits.** Le paragraphe de D8 disait **au présent et trois fois** : *« la seule carte à zone non étoilée est l'Animation »*, *« ils disent encore "et les cases en croix à 2 cases ou moins" »*, *« je ne les ai pas touchés »*. Récrit : les deux modèles **disent la seconde branche**, **quatre** assertions les tiennent, et **aucune carte ne les atteint** — les quatre fichiers à zone sont en `star 1`. Un encadré dit ce que le paragraphe affirmait et pourquoi c'était vrai avant le mineur 53 et avant D11 |
| **72** 🟠 | **La quatrième apparition de la famille, et la première dans le code.** `every-card.test.ts:286` disait *« le complément qui décrivait la zone est parti — décision D8 »* ; **D8 dit le contraire**, et c'est elle qui l'a remis. Le commentaire dit maintenant que la phrase **dit sa zone**, cite D8, et porte la parenthèse de ce qu'il affirmait. ⚠️ **C'est mot pour mot la ligne que je venais de corriger dans la story** — corrigée là, **laissée dans le code** : le même geste manquant que le constat 68, à un fichier près |
| **73** 🟡 | **`:251`** disait *« le seed porte `"shape":"cross"` »*, au présent, **seule des cinq lignes de son bloc sans marqueur**. Datée |
| **74** 🟡 | **Le compte des décisions était faux une quatrième fois, en quatre nombres** — « six », « huit », « sept », « trois sur dix ». Les deux « En une phrase » disent **treize décisions + trois corrections = seize sections**, et **trois** décisions changent `awaken` — **D6, D7, D11** — là où j'écrivais « deux » puis « une ». **Le compte ne s'écrit plus que dans la story**, en tête, et le compte rendu y renvoie |

#### ⚠️ Le geste que le relecteur demandait : **ouvrir chaque renvoi et le lire**

Ses mots : *« le balayage par motif est au bout de ce qu'il peut trouver ; celui
qui reste est : **ouvrir la décision citée et la lire** »*. **Et il a raison
d'une façon que je dois dire** : `every-card.test.ts:286` ne portait **ni
chiffre, ni `cross`, ni `armor`**. Aucun de mes motifs ne pouvait l'attraper. Ce
qu'elle portait était un **numéro de décision**, et il fallait aller lire la
décision pour voir qu'elle disait l'inverse.

**Fait, sur TOUS les renvois du code et des deux documents** — la relecture
avait déjà lu ceux de la story et de ce compte rendu.

> ⚠️ **Ce tableau a été faux en quatre points** *(mineur 75 de la passe 10)*, et
> c'est **la cinquième fois** que cette famille revient : **ma conclusion était
> vraie — zéro renvoi faux, la relecture l'a vérifiée seule — et c'était la
> PREUVE qui mentait.** Il annonçait « 43 », comptait deux fichiers **deux
> fois**, attribuait à la story 4.4 un renvoi qui est à la **4.5**, et oubliait
> le fichier qui porte le vrai second renvoi à la 4.4. **Recompté moi-même,
> fichier par fichier**, le 2026-12-08.

**Deux nombres, et il fallait les distinguer** — c'est l'écart que la passe 10 a
élucidé : la relecture comptait des **occurrences**, moi des **lignes**. Les deux
étaient justes.

| | |
|---|---|
| **lignes** portant au moins un renvoi, sur les **11** fichiers | **44** |
| **occurrences** de renvoi | **54** — **dix** lignes en portent deux *(`fr.ts:163`, `:234`, `:240`, `every-card.test.ts:292`, `:321`, `en.ts:221`, `classes.test.ts:571`, `text.ts:604`, `lire-une-carte.md:258`, `card-text.test.tsx:52`)* |
| dont renvois au **D8 de la story 4.4** | **2** — `language.md:359` *(le store reste synchrone)* et `card-store-db.test.ts:111` |
| **donc renvois aux décisions de la 4.5** | **52** |
| **faux, après la correction du 72** | **0** |

| Le fichier | Lignes | Faux |
|---|---|---|
| `packages/card-text/src/` — **six** fichiers : `every-card.test.ts` **12**, `languages/fr.ts` **8**, `languages/en.ts` **7**, `text.ts` **5**, `dictionary.ts` **1**, `text.test.ts` **1** | **34** | **0** |
| `packages/cards/classes.test.ts` | **4** | **0** |
| `Docs/moteur/lire-une-carte.md` | **2** | **0** |
| `.claude/rules/language.md` | **2** | **0** — ⚠️ **un à chaque story** : `:359` est le **D8 de la 4.4**, `:366` est le **D8 de la 4.5**, et sa propre ligne l'écrit |
| `apps/web/components/cards/__tests__/card-text.test.tsx` | **1** | **0** |
| `packages/simulation/src/card-store-db.test.ts` | **1** | **0** — le vrai **second** renvoi à la story 4.4, **absent de la première version de ce tableau** |
| **total** | **44** | **0** |

**La méthode, pour qu'elle serve une autre fois** : lister les seize titres de
section, puis pour chaque renvoi lire **la ligne qui le porte** à côté du
**titre** de la décision citée, et se demander si le titre peut porter cette
phrase. Un seul renvoi a demandé d'ouvrir la section elle-même —
`every-card.test.ts:270`, qui prête à **D5** l'idée que *« les chiffres ne sont
pas répétés parce qu'ils sont sur l'étiquette »* : **vérifié, D5 le dit**, dans
son tableau.

#### Ce que je retiens — et c'est la quatrième fois que cette famille revient

**Un renvoi qui dit le contraire de ce qu'il cite est le seul défaut qui se
referme sur lui-même** : le lecteur suivant lit la référence et passe. La famille
a coûté quatre constats à cette story — bloquant **19** *(passe 2)*, majeur
**65** *(passe 7)*, et deux fois la même ligne sur D8, **une fois dans la story**
*(passe 8)* et **une fois dans le code** *(72, passe 9)*.

**Et aucun `grep` ne l'attrape**, puisque la ligne ne porte que le numéro. Le
seul geste qui marche est de **lire la décision**. Il coûte **cinquante-quatre**
lectures dans le code et les deux documents ; il en a fallu **une** pour trouver
le défaut.

*(Le nombre de renvois que la story et ce compte rendu portent **ne s'écrit pas
ici** : il bouge à chaque modification de ces deux fichiers — **196** à la
passe 9, **215** à la passe 10 — donc un nombre écrit sans sa date serait faux
le lendemain. J'avais écrit « 205 », qui n'est ni l'un ni l'autre. Ce qui compte
est que la relecture les a lus, et qu'elle n'y a trouvé **aucun** renvoi faux.)*

### Passe 10 — un mineur, et c'est la **preuve** qui était fausse

| # | Ce qui a été fait |
|---|---|
| **75** 🟡 | **Le tableau par lequel je prouvais ma relecture était faux en quatre points**, alors que **sa conclusion était vraie** — zéro renvoi faux, la relecture l'a vérifiée seule. **Recompté moi-même, fichier par fichier** : **44 lignes**, **54 occurrences**, **10** lignes à deux renvois, **2** vers la story 4.4, donc **52** vers la 4.5 — et **0** faux |
| **75 (a)** | **`language.md:366` est le D8 de la story 4.5**, pas de la 4.4 : sa propre ligne écrit *« (STORY-4.5, D8) »*. ⚠️ **Je ne l'avais pas ouverte, et la relecture me l'avait confirmée sans l'ouvrir non plus** — nous nous sommes trompés ensemble, et c'est précisément ce qu'une preuve est censée empêcher. **Vérifié ligne par ligne cette fois** : `:359` parle du store synchrone *(4.4)*, `:366` des cartes à zone *(4.5)* |
| **75 (b)** | **`packages/simulation/src/card-store-db.test.ts` est dans le tableau**, avec son renvoi au **D8 de la 4.4**. C'est lui que (a) avait égaré, et son absence faisait 43 au lieu de **44** |
| **75 (c)** | **Les lignes ne se recouvrent plus** : `dictionary.ts` et `text.test.ts` sont **dans** `packages/card-text/src/`, et le tableau les comptait une seconde fois. Les **six** fichiers de ce dossier sont nommés avec leur compte — 12 + 8 + 7 + 5 + 1 + 1 = **34** |
| **75 (d)** | **Le nombre de renvois de la story et du compte rendu ne s'écrit plus.** J'avais écrit « 205 » ; la passe 9 avait mesuré **196**, la passe 10 mesure **215**. **Ce nombre bouge à chaque modification de ces deux fichiers**, donc il ne s'écrit pas sans sa date — et daté, il n'apprend rien. Ce qui compte est écrit : la relecture les a lus, et n'y a trouvé aucun renvoi faux |

#### ⚠️ Et l'écart de neuf n'était pas neuf renvois non lus

**Nous avions raison tous les deux**, et c'est la passe 10 qui l'a élucidé : la
relecture comptait des **occurrences** *(54)*, moi des **lignes** *(44)*, et
**dix** lignes en portent deux. Plus un fichier que j'avais oublié. **Aucun
renvoi n'avait été sauté** — mais mon tableau ne permettait pas de le savoir, et
c'était tout son objet.

#### Ce que je retiens — la cinquième fois, et la pire forme

**Une preuve fausse sous une conclusion vraie est le pire des deux mondes.** Les
quatre passes précédentes ont corrigé des phrases qui affirmaient une valeur
périmée ; celle-ci corrige **le tableau par lequel je démontrais** que je les
avais toutes relues. Il n'y a rien de plus facile à croire qu'un tableau de
nombres, et c'est pour ça qu'il doit être **recompté**, pas rédigé.

**La règle que j'en tire** : quand j'écris un tableau pour prouver une
vérification, **chaque case se remesure à la commande**, et les catégories ne
doivent pas se recouvrir — un dossier et deux de ses fichiers ne sont pas trois
lignes. Et un nombre qui bouge à chaque modification **ne s'écrit pas**.

### À la passe 11 — le nom du rapport de relecture

> ⚠️ **Les noms en `REVIEW-LOT-…` de cette section sont cités comme noms
> HISTORIQUES.** Le fichier s'appelle
> [`REVIEW-STORY-4.5.md`](./REVIEW-STORY-4.5.md) depuis la clôture, et l'ancien
> nom n'existe plus sur le disque. Ils sont gardés ici parce que la leçon d'en
> dessous porte sur **la graphie du nom**, et qu'elle ne se comprend pas sans
> lui.

**Le rapport s'appelait `REVIEW-LOT-texte-des-cartes-2026-12-07.md`**, parce que
ce lot a commencé **sans story** : son rapport a pris un nom de lot, et le `grep`
de contrôle de
[`story-workflow.md`](../../.claude/rules/story-workflow.md) ne rendait que
**deux** lignes de statut au lieu de trois. **Le relecteur l'a renommé
`REVIEW-STORY-4.5.md` à la passe 11**, et les trois lignes sortent.

**Cherché, et corrigé : une mention, dans ce compte rendu** — la ligne de « Les
fichiers livrés » qui nomme les trois fichiers de la story. **La story n'en
portait aucune.** Et **je n'ai jamais ouvert le rapport** : c'est le fichier du
relecteur, et lui seul le renomme.

#### ⚠️ Et ce balayage-là a failli ne rien rendre, pour une raison à retenir

`grep -rn "REVIEW-LOT-texte-des-cartes"` sur tout le dépôt rendait **zéro** —
parce que la seule mention était **abrégée** : *`` `REVIEW-LOT-…` ``*, avec des
points de suspension. Il a fallu chercher `REVIEW-LOT` tout court.

**C'est la même famille que la leçon de la passe 8** — un motif qui épouse une
seule graphie n'est pas un balayage — avec une forme de plus : **un chemin
abrégé échappe à une recherche sur le nom entier.** Donc on cherche la **racine**
du nom, jamais le nom complet.

*(Et c'est ce qui vient de se reproduire à la clôture : après le renommage, ce
compte rendu portait **cinq** mentions du vieux nom — `:53`, et les quatre lignes
de récit ci-dessus — là où je n'en avais annoncé qu'une. Les quatre autres sont
celles que **j'écrivais en racontant la première**. Corrigées, ou déclarées
historiques comme ci-dessus, le 2026-12-08.)*

#### Les mesures prises après ces arbitrages

| | |
|---|---|
| `npm test` | **2784** verts / 0 rouge · **87** fichiers *(+1 test : celui qui tient les deux listes)* |
| `npm run coverage` | **100 %** |
| `npm run typecheck` · `typecheck:engine` · `lint` | 0 erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:reset` puis `npm run db:test` | `Files=2, Tests=120, Result: PASS` |
| `git diff --stat vitest.config.ts` | **vide** |
| parties laissées en base *(`scope = 'local'`, non livrées)* | **0** |

## Ce que j'ai vérifié moi-même, et comment

> Cette section manquait aux deux premières versions — majeur 36. `story-workflow.md`
> la dit *« la plus utile du document »*.

| Ce que j'ai vérifié | La manipulation, et son résultat |
|---|---|
| **que la phrase du Cycle est vraie** | lu `match/triggers.ts` : le filtre par camp ne porte **que** sur `turnBegan`, donc un `killed` part aussi pendant les tours adverses. C'est pour ça que la phrase dit *« jusqu'à la fin du deuxième tour adverse »* et non « vos deux prochains tours » |
| **que les trois garde-fous tiennent vraiment** | cassé la donnée, une clé à la fois, et compté les rouges **nommés** : `range: 4 → 3` sur `awaken/2.json` → 1 rouge, *« … in step with the numbers … »* ; `turns: 2` sur `cycle/1.json` → 1 rouge, le même ; `shape: star → cross` → 1 rouge, *« … in step with the SHAPE and the words … »*. Les trois donnaient **0** avant |
| **que la virgule finale était du code mort** | supprimé `.replace(/,$/u, '')` et lancé la suite entière : **0** rouge sur 2782. Puis cassé l'autre `replace` pour voir la différence : **8** rouges nommés. C'est la relecture qui l'a trouvé, pas moi, et je le dis |
| **les trois lignes de la table de mesures** | rejouées une par une sur `npx vitest run` complet, en restaurant `text.ts` depuis une copie entre chaque : **4**, **3**, **6**. Les noms de chaque rouge sont recopiés de la sortie JSON, pas écrits de mémoire |
| **que les quatre exemples du document sont ceux des feuilles** | confronté ligne à ligne à `cards.fr.txt:94` et `:96` par `grep -A4`, et non relus |
| **que les quatre cartes anglaises sont réparées** | lu les quatre lignes de `cards.en.txt` après avoir refabriqué les feuilles : Blink `:27`, Push Back `:108`, Ram `:111`, Retreat `:114`, Snare `:133`, Wildfire `:143` |
| **qu'aucune citation ne reste dans le code** | `grep -rn "strictement rien dire" packages/ apps/ Docs/ .claude/` — rien, hors les deux rapports de relecture et la story |
| **que rien de la session voisine n'a été touché** | je n'ai ouvert aucun des fichiers que la relecture a listés comme hors périmètre — `Docs/PRD.md`, `Docs/interface*`, `Docs/babylon/`, `EPIC-05` à `07`, `artifacts/README.md`, les deux études d'interface, `references-ui/`, `img/` |
| **que je n'ai créé aucune partie** | aucune commande `match` n'a été lancée dans cette passe, et `--scope prod` n'a jamais été tapé |

## Ce qui n'a pas été fait, et pourquoi

| Ce qui reste | Pourquoi |
|---|---|
| **Le prix du Héraut** | c'est un arbitrage de jeu, et il est à l'utilisateur. Il l'a trouvé trop cher ; après avoir lu la carte je le crois trop **bon marché** — une activation gratuite par tour, dans un jeu à une activation par tour, double le tour de celui qui la joue. Je ne tranche pas à sa place |
| **Trois phrases qui se lisent mal, et qui sont antérieures au lot** | **Futaie / Grove** *(dix-sept mots avant le verbe)* et **Confesseur / Confessor** *(quatre propositions)*, relevées par la relecture. Ce sont des **arbitrages de langue**, de la même nature que D3 bis, et D3 bis est venu d'une question posée à l'utilisateur avec son exemple. Je pose les deux de la même façon, ou pas du tout |
| **Les 31 cartes que l'utilisateur n'a pas citées** | il en a refusé trois. La relecture a lu les 76 feuilles et n'en a trouvé aucune dégradée, mais *« non dégradée »* n'est pas *« bonne »* |
| **Le bump de version** | `version-bump.md` le place **dans le commit** du `feat` qui le déclenche, et rien n'est commité. Il est noté au défaut 42 pour que le commit ne l'oublie pas |
| **Rien n'est stagé, rien n'est commité, aucun statut n'est touché** | les trois fichiers de la 4.5 restent 🔨 **EN COURS** : **c'est la relecture qui clôt**, jamais moi |

## Ce sur quoi je demande à la relecture d'insister — passe 3

- **L'anglais de D3 quater.** J'ai porté l'incise dans la langue de base en
  m'appuyant sur la décision française de l'utilisateur, **sans la lui reposer**.
  C'est défendable — c'est le même ordre des mots, et une faute qui se lit — mais
  c'est un jugement de ma part sur la langue de base, et c'est exactement la
  nature du défaut 33. **Si la relecture pense que ça demandait sa réponse, elle
  doit le dire** : je la poserai.
- **`within {range} squares`** : j'ai ajouté le mot `square(s)` en anglais, là où
  *« within 3 »* seul se lisait déjà. La raison est que le français nomme son
  unité *(« à 3 cases ou moins »)* et que la langue de base ne doit pas être plus
  pauvre. C'est un **choix de langue**, pas une correction de faute.
- **Les quatre phrases du document, encore.** Trois passes, trois défauts sur ce
  seul fichier. Je demande qu'il soit relu **ligne à ligne contre les deux
  feuilles**, et pas seulement là où j'ai corrigé : si une cinquième phrase
  ment, je ne l'ai pas vue.
- **L'anglais de Retreat est long** : *« a square that is empty and further from
  every enemy than the square left behind, within 2 squares of your hero »*. La
  faute d'ordre est réparée, la longueur non. Est-ce que ça demande D3 bis — un
  choix à deux conditions se dit dans sa propre phrase ? **La règle le dirait
  déjà** si `awayFromEnemies` comptait pour deux, et il compte pour une.
- **Les trois modèles du mineur 41** : aucune carte ne les imprime, donc je les
  ai récrits **sans pouvoir les voir rendus**. C'est le seul endroit du lot où
  une phrase n'a pas été lue dans une feuille.

## Ce sur quoi je demande à la relecture d'insister — passe 4

- **Le 43 reste ouvert, et c'est le seul.** Je n'ai pas touché à la phrase ni à
  la carte, et j'attends la réponse de l'utilisateur. **Ce que je demande de
  vérifier est le garde-fou** : est-ce qu'épingler la donnée sans écrire la
  règle est le bon choix, ou est-ce que ce test aurait dû être écrit **rouge**
  pour que le défaut ne puisse pas être oublié ? J'ai tranché pour le vert
  parce que *« ne jamais laisser une suite de tests rouge »* est une règle du
  dépôt, et que le défaut est consigné à trois endroits — ici, le commentaire
  du test, et le rapport de relecture.
- **`'Push back by one square {who}.'`** est un déplacement de l'objet lourd,
  grammatical mais plus formel que l'anglais courant. L'alternative serait de
  couper en deux phrases comme D3 bis, et **la règle du choix long ne s'y
  applique pas** : le choix de *Push Back* n'a aucune condition. C'est donc un
  **choix de langue** de ma part, dans la langue de base.
- **Les quatre assertions neuves épinglent des phrases que je viens d'écrire**,
  et aucune carte ne les imprime : si l'une d'elles est mal dite, le test la
  fige au lieu de la corriger. C'est le défaut de forme de tout test
  d'affichage, et je n'ai pas de meilleure réponse que de les donner à relire.
- **La leçon du 44, et je la pose ici pour qu'on me la reproche si je l'oublie** :
  désormais, toute correction de langue se vérifie dans `cards.fr.txt` **et**
  `cards.en.txt`, par un `grep` sur les deux, avant d'être annoncée.
