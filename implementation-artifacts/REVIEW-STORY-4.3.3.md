# Review — STORY 4.3.3 : Une partie de démonstration

*Relu le 2026-12-06 — passe 1.*

## Statut : 🔨 **EN COURS** — deux constats à traiter, passe 1 du 2026-12-06

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

Le travail tient : la colonne, les deux verbes, les deux remparts — la phrase en français **et** le déclencheur de la base —, la migration réécrite sans rien détruire, et des tests qui portent chacun leur cas témoin ; j'ai refait la recette au terminal, coup par coup, et chaque mutation que j'ai posée a fait rougir un test nommément. Ce qui ne tient pas : **une règle que le code écrit en commentaire n'est tenue par aucun test** — l'ordre des démonstrations —, **la phrase que la carte 3 montre au joueur n'est pas du français**, et cinq commentaires ou comptes disent un nombre que le code ne dit plus.

## Les mesures

Toutes relancées par moi, sur l'arbre tel qu'il est, base locale démarrée.

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **2739 tests verts, 83 fichiers** — code de sortie 0 |
| `npm run coverage` | **100 %** sur les quatre colonnes — 4454/4454 instructions, 3081/3081 branches, 805/805 fonctions, 3768/3768 lignes. Seuil tenu |
| `npm run typecheck` | 0 erreur |
| `npm run typecheck:engine` | 0 erreur |
| `npm run lint` | 0 erreur |
| `npm run check-cards` | `no problem in 38 cards` |
| `npm run db:test` | **98** tests pgTAP, `Result: PASS` |
| `npm run db:reset` | code 0, et **les deux parties livrées et les quatre débuts livrés survivent** *(vérifié en base : `le mat du §11 du PRD` en `local` et en `prod`, `armies-deployed` et `checkmate-in-the-corner` dans les deux)* |

**Le compte rendu annonce exactement ces chiffres.** Aucun écart.

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Une colonne sur `match`, et un déclencheur qui refuse qu'on joue dessus | ✅ | `supabase/migrations/20261129120000_match.sql:166` *(`demo boolean not null default false`)* et `:345-361` *(le déclencheur)*. pgTAP test 71 |
| Un verbe qui marque, un qui démarque | ✅ | `demo-game` / `undemo-game` — joués par moi au terminal : `… is a demonstration match now — la recette du relecteur`, puis `… is played on again` |
| Un bouton sur la page, qui porte le mot de ce qu'il fait | ✅ | `matches.tsx:314-343` — 🎬 « en faire une partie de démonstration », ↩ « ne plus en faire une démonstration ». Trois tests de `screen.test.tsx` |
| Sa propre liste, à côté de « jouer vos parties » | ⚠️ **écart déclaré** | une seule carte 3 porte les deux sortes *(`screen.tsx:304`)*. L'écart est écrit dans le compte rendu avec sa raison ; la story, elle, n'a pas été corrigée |
| Le mot au glossaire, dans le même commit | ✅ | `.claude/rules/language.md:182` — la ligne porte les huit mots neufs. *(Mais le compte de `MatchStore` n'a pas suivi — constat 7)* |
| Décision A — on la démarque | ✅ | `undemo-game` joué ; pgTAP « et on la démarque » ; test `is played on again once unmarked` |
| Décision B — le nom est obligatoire | ✅ | deux remparts : `saved-match.ts:1368-1370` et la contrainte `match_demo_is_named`. `demo-game` sans nom → `demo-game needs a name, as in demo-game "the mate of the PRD"` |
| Décision C — une partie en cours se marque | ✅ | j'ai marqué une partie à **1 coup joué** : acceptée, et le coup suivant refusé. Aucune contrainte n'exige qu'elle soit finie |
| Décision D — elle s'efface | ✅ | `delete-game` **sans démarquer d'abord** : `deleted 01a24b7c-de10-… — 0 moves…`. pgTAP « et elle s'efface — décision D » |
| Ce qu'on en dérive par `at` n'en est pas une | ✅ | j'ai dérivé `at 0 lower consecrate:white` : la ligne neuve porte `demo = f` en base, et elle se joue |
| La recette **au clic**, dans le navigateur | ❌ **non faite**, et déclarée | le compte rendu le dit : le navigateur piloté n'a pas répondu. Les trois gestes sont tenus par `screen.test.tsx`, mais les quatre clics restent à faire |

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🟠 majeur | `apps/web/lib/simulation.ts:226-229` | **Une règle neuve que rien ne tient.** Le commentaire dit *« Les démonstrations, les plus récentes en premier — comme vos parties, et pour la même raison »*. J'ai retiré le `.reverse()` : **0 test rouge**. Le cas témoin est à sept lignes au-dessus : le même retrait sur `matches` *(ligne 219)* fait rougir **1** test nommément, `a line played on the simulation lists the newest match first, which is what the page opens`. La forme du test existe donc dans le dépôt, juste à côté | la règle du dépôt est explicite : *« une branche exécutée n'est pas une branche éprouvée »*. À 100 % de couverture, l'ordre des démonstrations peut s'inverser sans que personne le voie — et c'est celle qu'on vient de marquer qu'on veut montrer |
| 2 | 🟠 majeur | `apps/web/components/simulation/matches.tsx:77` | **La phrase que le joueur lit n'est pas du français.** *« … et personne n'y joue : celles que le jeu livre jamais, celles que vous avez marquées tant qu'elles le sont. »* Il manque la négation et la ponctuation : *« celles que le jeu livre jamais »* ne se lit pas. C'est la seule phrase qui explique au joueur ce que cette carte contient désormais | `parler-clair.md` s'applique à *« tout ce que j'écris pour être lu par un humain »*. Le joueur lira cette ligne à chaque ouverture de la page |
| 3 | 🟡 mineur | `matches.tsx:278-354` · `saved-match.ts:1814` · `screen.tsx:298-301` · `Docs/commandes/README.md:329` · `screen.test.tsx:587` | **« trois boutons », et il y en a quatre.** J'ai rendu le composant pour les compter : une démonstration porte `renommer`, `en faire un début de partie`, `ne plus en faire une démonstration`, `supprimer cette partie` — **quatre**. Une partie livrée n'en porte aucun, ça c'est juste. Le quatrième, ⊞ *« en faire un début de partie »*, n'est déclaré nulle part : ni la story, ni le compte rendu, ni la documentation ne disent qu'une démonstration en porte un | le titre du test (`carries three buttons`) sous-compte ce qu'il vérifie ; la documentation énumère trois boutons là où la page en dessine quatre. Il faut soit écrire le quatrième partout, soit ne pas le dessiner |
| 4 | 🟡 mineur | `Docs/commandes/README.md:280` | Le croquis de la carte 3 imprime encore **l'ancienne phrase** — *« Ces parties sont finies. Vous ne pouvez pas y jouer. »* — alors que le lot vient de changer celle du code. Le croquis d'à côté, lui, a bien été repris | une documentation qui a l'air exacte et qui ne l'est plus |
| 5 | 🟡 mineur | `scripts/documented-errors.test.ts:185` | `const ROWS_WRITTEN_DOWN = 97; // 94 depuis la 4.3.1 — mesuré`. **La valeur dit 97, le commentaire dit 94.** Le commentaire n'a pas été repris avec le nombre | le prochain qui lira ce commentaire croira que le compte est faux, ou le « corrigera » à 94 et cassera le test |
| 6 | 🟡 mineur | `packages/simulation/src/verbs.test.ts:327` | Le commentaire dit *« Et il y en a quinze en tout — le compte que la story écrit, mesuré ici »*, juste au-dessus du test renommé `counts seventeen verbs…` qui vérifie **17** | même défaut que le 5 |
| 7 | 🟡 mineur | `.claude/rules/language.md:186` | Le glossaire dit `MatchStore` — **« sept questions »** et en liste sept. La porte en compte **neuf** : `shipped` y manquait déjà depuis la 4.3, et `demos` ne s'y est pas ajouté. Le mot `MatchStore.demos()` est bien écrit, lui, dans la ligne neuve du 4.3.3 | un compte écrit dans une règle et faux de deux est exactement ce que le dépôt reproche à `Docs/moteur/reference.md` §8 : il a l'air exact |
| 8 | 🟡 mineur | `packages/simulation/src/saved-match.ts:1330-1338` | **Un commentaire qui documente maintenant la mauvaise fonction.** Le docblock de `renamed` — *« `<match> rename "<name>"` — a free name, and the id does not move… »* — a été laissé en place, et `playable` a été inséré **entre lui et `renamed`**. Deux docblocks se suivent donc au-dessus de `playable`, et `renamed` n'a plus de documentation | `parler-clair.md` et la règle des commentaires trompeurs : celui-ci parle d'un verbe qui n'est pas celui qui suit |
| 9 | 🟡 mineur | `saved-match.ts:1099-1106` *(interaction)* | **Une partie dérivée d'une démonstration hérite de son nom.** Mesuré : après `at 0 …`, deux lignes de la base portaient `renomme sans souci`. Comme une démonstration **porte toujours un nom** *(décision B)*, toute dérivation crée désormais un doublon de nom — ce que `rename-game` refuse depuis la 4.3.4, et que la dérivation ne regarde pas | rien ne casse *(l'index n'est pas unique, et c'est voulu)*, mais la liste montrera deux lignes du même nom après chaque dérivation. À trancher : hériter du nom, ou le laisser vide |

**Aucun constat bloquant.** La migration, les deux remparts, les verbes et les listes font ce que la story promet.

## Ce que j'ai mesuré sur les règles neuves

Chaque ligne cassée une par une, suite complète relancée à chaque fois, et les tests rouges relevés **par leur nom**.

| La ligne cassée | Rouges | Nommément |
|---|---|---|
| `playable(saved)` avant `playOn` — `saved-match.ts:1131` | **1** | `a match kept as a demonstration is not played on — and the same line passes before it is marked` |
| `playable(saved)` avant la pioche — `saved-match.ts:1060` | **1** | `… takes no deck either` |
| `demo: false` sur la partie dérivée | **1** | `… derives a playable match, which is no demonstration` |
| le refus du nom vide dans `keptAsDemo` | **3** | `… refuses an empty name, and refuses at`, plus les deux tests du document des erreurs |
| `changingIn` n'écrit plus `demo` | **6** | dont `asks ONE query…`, `writes every column the table demands`, `moves a marked match out of your matches…` |
| `matchOfRow` ne relit plus `demo` | **1** | `reads the demonstration mark back, and leaves it off a match that has none` |
| le filtre de `listed()`, **mémoire seule** | **1** | `moves a marked match out of your matches and into the demonstrations, the same way on both doors` |
| le filtre de `demos()`, **mémoire seule** | **2** | le même, plus `gives the same match, the same moves, the same list AND the same listing` |
| le filtre `demo: false` de `listed()`, **base** | **2** | `asks ONE query…` et `moves a marked match out…` |
| `demos()` demande `demo: false`, **base** | **3** | dont `asks for the demonstrations of this environment alone` |
| `listedMatch` ne lit plus le drapeau | **1** | `moves a marked match out…` |
| la carte 3 ne montre plus les démonstrations — `screen.tsx` | **2** | `carries three buttons, where a match shipped with the game carries none` · `is made playable again in one click` |
| les boutons d'une démonstration — `matches.tsx:278` | **2** | les deux mêmes |
| `if watched.demo` du déclencheur — **pgTAP** | **2** | test 71 *« un coup ajouté à une partie de démonstration est refusé »* et test 74 *« démarquée, elle se joue de nouveau »* |
| la contrainte `match_demo_is_named` — **pgTAP** | **2** | test 77 *« marquer comme démonstration une partie sans nom est refusé »* et test 79 *« et on ne retire pas son nom à une démonstration »* |
| **l'ordre des démonstrations** — `.reverse()` de `simulation.ts:229` | **0** | ⚠️ **rien.** Constat 1 |
| *(témoin)* l'ordre de **vos** parties — `.reverse()` de `simulation.ts:219` | **1** | `a line played on the simulation lists the newest match first, which is what the page opens` |

**Le compte rendu dit vrai sur les cinq lignes qu'il annonce.** Il en omet une qui marche *(la pioche)* et la seule qui ne marche pas *(l'ordre)*.

## Les deux points que la demande de relecture pointait

**1. La migration réécrite en place.** `20261129120000_match.sql` ne porte **aucune opération destructive** : une colonne de plus avec un `default false` dans le `create table`, une contrainte de plus, et un `create function` qui remplace un corps. Rien qui `update`, `delete`, `drop` ou change un type. `npm run db:reset` la rejoue en code 0, et j'ai lu la base après : les deux parties livrées et les quatre débuts livrés sont là, intacts. La règle du dépôt *(« on réécrit les migrations en place tant qu'on n'est pas en prod »)* est respectée. Le compte rendu dit honnêtement ce que ça a coûté : les parties locales de l'utilisateur sont parties avec le reset.

**2. Le refus en français avant celui de la base.** Il est **mieux placé que ce que la demande supposait** : `playable()` vit **dans `answer()`**, pas dans les deux points d'entrée. Les deux entrées — `scripts/match.ts:130` et `apps/web/lib/simulation.ts:380` — appellent `answer()`, donc **les deux l'atteignent par construction**, et il n'y a qu'un endroit à ne pas oublier. C'est possible ici et pas pour `shipped` : la marque est **sur la partie** que `answer()` a déjà en main, alors que la liste de ce que le dépôt livre, elle, ne lui est pas connue. Le refus de la base existe bien à côté, et j'ai cassé chacun des deux séparément : deux rouges nommés de chaque côté.

**Et j'ai vérifié la frontière** : `demo-game` et `undemo-game` sur `mate-in-nine` sont refusés par `checkedToWrite` — *« mate-in-nine is a match shipped with the game: nothing changes it »* —, et la base n'a pas bougé.

## Les garde-fous que je confirme intacts

- `scripts/documented-paths.test.ts` **n'est pas dans le lot** *(confirmé par `git status`)*. Ses quatre listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — n'ont pas bougé, et le test passe sur les fichiers que le lot modifie. Aucune exemption n'a été élargie pour faire passer une phrase.
- `npm run db:test` est annoncé à **98** dans `.claude/rules/build-test-dev-commands.md`, et j'en ai compté **98**.
- Le compte des verbes, le compte des phrases du document des erreurs et le compte des colonnes de `columns_are` sont tous tenus par un test qui échoue si on les oublie.

## Ce qui est bien fait

- **Les tests portent leur cas témoin dans le même test.** `is not played on — and the same line passes before it is marked` joue la même ligne avant et après la marque ; `reads the demonstration mark back, and leaves it off a match that has none` vérifie qu'une partie ordinaire **ne porte pas la clé**, pas qu'elle la porte à `false`. C'est exactement le remède que le dépôt demande contre les faux tests.
- **Les deux supports sont confrontés sur les deux listes à la fois** — `moves a marked match out of your matches and into the demonstrations, the same way on both doors` lit `listed()` **et** `demos()`, et son commentaire dit pourquoi : une implémentation qui mettrait la partie dans les deux passerait un test qui n'en lirait qu'une.
- **Les pgTAP séparent `demo` de `shipped` là où ça compte** : la même partie est refusée au coup, puis renommée, démarquée, rejouée et effacée dans la même suite. Un seul déclencheur partagé aurait fait rougir quatre de ces cinq lignes.
- **Les quatre décisions de l'utilisateur sont écrites dans la story**, avec leur date, et chacune se retrouve dans le code et dans un test.

## Ce que je recommande

1. **Tenir l'ordre des démonstrations par un test** *(constat 1)* — le test témoin de `matches` est à copier, il tient en quatre lignes. Puis recasser le `.reverse()` et montrer le rouge.
2. **Récrire la phrase de la carte 3** *(constat 2)* — par exemple : *« Vous les regardez coup par coup, du premier au dernier, et personne n'y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu'elles le sont. »*
3. **Trancher le quatrième bouton** *(constat 3)* : soit l'écrire dans les cinq endroits qui disent « trois », soit ne pas le dessiner sur une démonstration. Et renommer le test en conséquence.
4. **Reprendre les quatre commentaires et comptes périmés** : le croquis de `README.md` *(4)*, `ROWS_WRITTEN_DOWN` *(5)*, `verbs.test.ts` *(6)*, le compte de `MatchStore` dans `language.md` *(7)*.
5. **Remettre le docblock de `renamed` au-dessus de `renamed`** *(constat 8)*.
6. **Dire ce qu'on veut du nom d'une partie dérivée d'une démonstration** *(constat 9)* — une ligne dans la story suffit, c'est une décision de jeu.
7. **Puis faire les quatre clics** que le critère de fin demande, dans le navigateur.

*(Les trois fichiers de la story restent 🔨 **EN COURS** : les constats 1 et 2 sont à traiter avant clôture.)*

## Hygiène de la base, et état du dépôt

- **Avant** : 0 partie `local` non livrée. **Après** : 0. Les six parties que j'ai créées pour la recette sont effacées une par une, et le début de partie `relecteur-essai` avec `delete-position`.
- `--scope prod` n'a **jamais** été tapé.
- Toutes mes mutations — onze fichiers TypeScript, deux fois la migration — sont restaurées : `git diff --shortstat` rend **22 files changed, 730 insertions(+), 45 deletions(-)**, identique à l'état de départ, et `git status --short` rend les mêmes 23 lignes.
- `npm test` *(2739)* et `npm run db:test` *(98)* relancés une dernière fois sur l'arbre restauré : verts.
- ⚠️ **Une trace que je ne peux pas défaire** : `packages/simulation/replay.json` *(ignoré par git)* porte maintenant le signet d'un rejeu que j'ai ouvert et dont la partie est effacée. C'est sans effet — `npm run replay -- --scope local show` répond `no replay in progress: begin one with --from <match>` — mais si un rejeu de l'utilisateur était ouvert avant ma relecture, il est perdu.

---

# Passe 2 — relue le 2026-12-06

## Statut : 🔨 **EN COURS** — les neuf constats de la passe 1 sont traités, **un constat neuf reste**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les neuf constats de la passe 1 sont tous traités, aucun écarté, et j'ai vérifié chacun dans le code** — y compris les trois chiffres de mutation annoncés, que j'ai recassés moi-même et qui donnent exactement 1 rouge nommé chacun. Ce qui reste : **le filtre `demo` que ce lot ajoute à `listed()` rend aveugle le refus de nom en double de la story 4.3.4**, close hier — `rename-game` accepte maintenant un nom que porte une démonstration, et aucun test ne le voit.

## Les mesures — toutes relancées par moi

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2742 verts, 83 fichiers**, code 0 | 2742 ✅ |
| `npm run coverage` | **100 %** — 4456/4456 instructions, 3087/3087 branches, 806/806 fonctions, 3770/3770 lignes | 4456 / 3087 / 806 / 3770 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run db:test` | **98** tests pgTAP, `Result: PASS` | 98 ✅ |
| `npm run lint` | 0 erreur | *(non annoncé — lancé quand même)* |
| `npm run check-cards` | `no problem in 38 cards` | *(non annoncé — lancé quand même)* |

**Aucun écart sur aucun chiffre.** Les quatre colonnes de couverture tombent au nombre près.

## Les trois chiffres de mutation, recassés par moi

Suite complète relancée à chaque fois, sortie JSON, échecs relevés par leur nom.

| La ligne cassée | Annoncé | **Mesuré par moi** | Nommément |
|---|---|---|---|
| `.reverse()` des démonstrations — `apps/web/lib/simulation.ts:229` | 1 | **1** ✅ *(0 à la passe 1)* | `a line played on the simulation lists the newest demonstration first too, and takes it out of your matches` |
| la marque n'est plus posée — `saved-match.ts:1111` | 1 | **1** ✅ | `a match kept as a demonstration gives a derived match the name of the demonstration, marked apart` |
| `markedApart` rend toujours `(2)` | 1 | **1** ✅ | le même — la chaîne `(3)` l'attrape |
| *(mon essai en plus)* la marque posée sur **toute** dérivation, démonstration ou non | — | **2** | `naming a match is inherited by a match derived from it` · `… leaves the name of a derived match alone when the source is no demonstration` |

**Le cas témoin du constat 9 mord vraiment** : marquer toutes les dérivations ne passe pas. C'est ce qui manquait pour que la règle soit éprouvée dans les deux sens.

## Les neuf constats de la passe 1, vérifiés un par un

| # | Ce que le développeur affirme | Vérifié ? | Ce que j'ai lu, ou mesuré |
|---|---|---|---|
| 1 🟠 | l'ordre des démonstrations est tenu par un test copié du témoin | ✅ **tenu** | `simulation.test.ts:242-252` — il lit **les deux listes** (`said.demos` et `said.matches === []`), ce qui couvre le passage de l'une à l'autre. Mutation recassée : **1 rouge** là où il y en avait 0 |
| 2 🟠 | la phrase de la carte 3 est réécrite mot pour mot | ✅ **la phrase est juste** | `matches.tsx:77` porte exactement la phrase recommandée, ponctuation comprise. ⚠️ **Mais rien ne la tient** — voir constat 11 |
| 3 🟡 | le quatrième bouton est déclaré partout et reste dessiné | ✅ **tenu** | `grep` sur tout le dépôt : plus aucune occurrence de « trois boutons » hors archives closes (4.1.3, 4.3.2, 4.3.4). Les cinq endroits disent quatre, et `screen.test.tsx:589-603` **compte les quatre par leur étiquette**, avec la partie livrée en cas témoin dans le même test. L'arbitrage — une démonstration garde ⊞ parce qu'il écrit dans `match_start`, pas sur elle — est écrit et il se tient |
| 4 🟡 | le croquis porte la phrase neuve | ✅ | `Docs/commandes/README.md:279-283`. L'ancienne phrase *« Ces parties sont finies »* n'existe plus nulle part |
| 5 🟡 | `ROWS_WRITTEN_DOWN` : commentaire et valeur d'accord | ✅ | `documented-errors.test.ts:185` — « 97 depuis la 4.3.3 », valeur 97, et la raison du compte est écrite |
| 6 🟡 | `verbs.test.ts` dit dix-sept | ✅ | ligne 327, au-dessus de `counts seventeen verbs` |
| 7 🟡 | le glossaire dit neuf questions et les liste | ✅ **et le compte est juste** | `language.md:186` — les neuf sont nommées, avec la note que `shipped` manquait depuis la 4.3. J'ai extrait les membres du type : `append · demos · forget · keep · list · listed · moves · read · shipped` = **neuf** |
| 8 🟡 | le docblock de `renamed` est revenu au-dessus de `renamed` | ✅ | `saved-match.ts:1405-1413`, et `playableAgain` porte le sien, ligne 1391 |
| 9 🟡 | tranché par l'utilisateur, écrit dans la story | ✅ — voir la section suivante | |

## Le constat 9 — les trois choses demandées

### 1. La phrase de l'utilisateur est-elle dans la story, entière et datée ?

**Oui.** `STORY-4.3.3` § « Une cinquième décision, le 2026-12-06 — le nom d'une partie dérivée », lignes 51-67. La citation est entière, non coupée : *« elle prend le nom suivi d'une marque (« le mat du PRD (2) ») oui »*. La date est dans le titre de la section.

**Et la règle qui en découle est écrite, pas seulement la date** — ligne 59 : *« une partie dérivée d'une démonstration nommée porte le nom de celle-ci, suivi d'un numéro entre parenthèses »*. C'est bien une règle, au présent, séparée de sa date. Le paragraphe du haut dit aussi **pourquoi** la question s'est posée : une démonstration porte toujours un nom (décision B), donc chaque dérivation fabriquait un doublon.

### 2. Sa lecture est-elle séparée de la décision, et la limite écrite ?

**Oui, et visiblement.** Ligne 61 : *« ⚠️ **Et ce qui suit est MA lecture, pas sa décision** — la question du numéro exact ne lui a pas été posée »*, suivie d'un tableau de trois lignes. La limite n'est **pas masquée** : elle a sa propre ligne, en gras — *« **Ce que ça laisse passer** : dériver deux fois de la même partie donne deux `(2)` »* —, avec la raison technique (`answer()` est synchrone et n'a pas la liste des parties). Le compte rendu la répète dans une section à elle, § « Ce que ma lecture du constat 9 ne couvre pas ».

**La limite est réelle, je l'ai mesurée.** Deux dérivations `at 0` depuis la même démonstration `relecteur-chaine` ont donné, en base, deux lignes nommées `relecteur-chaine (2)`.

### 3. Mon jugement sur la limite : **acceptable**

Trois raisons, dans cet ordre.

- **L'utilisateur a déjà tranché contre l'unicité des noms, et contre la recommandation.** Le glossaire porte ses mots à la 4.3.4 : *« on va se retrouver avec 36 parties du meme nom donc »*. L'index `(scope, name)` n'est pas unique, et ce n'est pas un oubli.
- **Le joueur s'en sort en une ligne, et je l'ai vérifié.** `rename-game "relecteur-chaine (3)"` sur l'une des deux a été accepté : la porte ne regarde que le nom **visé**, donc un nom libre passe même quand le nom actuel est en double. Rien ne coince.
- **Le doublon tombe sur deux parties ordinaires, pas sur deux démonstrations.** La liste des démonstrations — celle que la décision B voulait lisible — n'en porte qu'une.

**Donc la dérivation ne contourne pas la règle de la 4.3.4 : elle ne passe simplement pas par elle, ce qui est le comportement de toute écriture de nom hors `rename-game`.** Ce n'est pas un défaut.

⚠️ **Mais en cherchant ça, j'ai trouvé autre chose** — et celui-là est un défaut. Voir le constat 10.

## Constats de la passe 2

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 10 | 🟠 majeur | `packages/simulation/src/match-store.ts` *(le filtre `demo` de `listed()`)* · `scripts/match.ts:139` · `apps/web/lib/simulation.ts:390` | **Le refus de nom en double de la 4.3.4 est devenu aveugle aux démonstrations, et c'est ce lot qui l'a fait.** `checkedToRename` reçoit `await store.listed()`, et `listed()` **écarte désormais les démonstrations**. Mesuré au terminal, sur la vraie base : j'ai marqué une partie `demo-game "relecteur-demo"`, puis renommé une **autre** partie du même nom → **accepté**, deux lignes du même nom en base. **Cas témoin dans la même manipulation** : le même `rename-game` vers le nom d'une partie **ordinaire** est refusé — *« there is already a match called relecteur-demo: pick another name »*. Le garde-fou marche donc, et ce lot lui a retiré une catégorie entière de parties. Et `demo-game` lui-même ne consulte jamais la porte : j'ai marqué **deux** parties `relecteur-demo`, les deux acceptées, deux démonstrations du même nom dans la liste qui existe pour être lisible *(décision B)*. **Aucun test ne s'en aperçoit**, et l'écart n'est déclaré ni dans la story ni dans le compte rendu | la story 4.3.4 a été close hier sur cette règle, et son mot au glossaire dit *« c'est le verbe qui refuse, pas la base »*. Ce lot la vide de la moitié de sa portée sans le dire. Ce n'est pas bloquant — rien ne casse, les noms ne sont pas uniques par décision de l'utilisateur, et il peut renommer —, mais c'est une **régression non déclarée** sur une décision écrite, et la liste des démonstrations peut désormais montrer deux lignes identiques |
| 11 | 🟡 mineur | `HANDOVER-STORY-4.3.3.md:87` | **Une affirmation du compte rendu que le code ne soutient pas.** Il écrit que la phrase neuve de la carte 3 est lue par le test `draws one card for yours and one for the repository`. Ce test ne lit que `/Vous les regardez coup par coup/` — le **début** de la phrase, pas la partie qui était fautive. J'ai récrit la queue en supprimant la ponctuation et la négation : **0 test rouge**. La correction est bien faite, mais **rien ne la tient** | la phrase est de la prose, et je ne demande pas qu'on l'épingle au mot — mais le compte rendu affirme une preuve qui n'existe pas, ce qui est exactement ce que la règle du dépôt interdit : *« mesuré n'est jamais une réponse »*, et une preuve annoncée se vérifie |
| 12 | 🟡 mineur | `HANDOVER-STORY-4.3.3.md:28` | **Le compte rendu se contredit sur le compte qu'il vient de corriger.** Sa table des fichiers livrés dit *« la **huitième** question de la porte, `demos()` »*, alors que sa propre correction du constat 7 fait passer le glossaire à **neuf** — `demos` est la neuvième, `shipped` étant la huitième depuis la 4.3 | la règle de clôture le demande en propres termes : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent »*. Celle-ci n'a pas été relue |
| 13 | 🟡 mineur | `HANDOVER-STORY-4.3.3.md:75` | Même défaut, deuxième occurrence : la section « Ce qui n'a pas été fait » dit encore *« les **trois** boutons d'une démonstration contre aucun sur une partie livrée »*, là où sa table du constat 3 dit quatre et où le test a été renommé `carries four buttons` | la seule phrase du dépôt qui dit encore « trois » hors archive close |

**Aucun constat bloquant.** Les neuf de la passe 1 sont réellement traités, et les mesures tiennent au nombre près.

## La recette au clic — mon jugement

> Le compte rendu : *« La recette au clic reste non faite : le navigateur piloté ne répond toujours pas. »*

**C'est une raison honnête, mais elle est plus mince que la passe 1.** La règle demande *ce qui a été essayé et ce que ça a donné*. La passe 1 le disait — *« deux tentatives, 60 s chacune »* —, la passe 2 dit seulement *« ne répond toujours pas »*, sans nouvel essai daté. Cela reste honnête sur deux points qui comptent : **il ne déclare rien d'impossible**, et il renvoie explicitement les quatre clics à l'utilisateur, ce que le critère de fin lui demande déjà.

**Les deux majeurs de la passe 1 sont-ils prouvés autrement ?**

| Le majeur | Prouvé autrement ? |
|---|---|
| **1 — l'ordre des démonstrations** | ✅ **oui, et par un test que j'ai éprouvé.** L'ordre que la page reçoit est celui de `said.demos`, et le test le lit. Un clic n'en dirait pas plus : la page affiche la liste dans l'ordre reçu |
| **2 — la phrase de la carte 3** | ⚠️ **non par un test** *(constat 11)* — **mais prouvé par la lecture, qui est la seule preuve possible ici.** J'ai lu la phrase : *« Vous les regardez coup par coup, du premier au dernier, et personne n'y joue : celles que le jeu livre, jamais ; celles que vous avez marquées, tant qu'elles le sont. »* C'est du français, et c'est la phrase recommandée. Aucun navigateur ne jugerait ça mieux qu'un œil |

**Ce qui reste donc non prouvé, et c'est tout :** que les quatre gestes s'enchaînent dans un vrai navigateur. Les trois tests de `screen.test.tsx` rendent le composant pour de vrai et cliquent — marquer avec un nom, compter les quatre boutons contre aucun sur une partie livrée, démarquer en un clic —, et j'ai refait la recette au terminal. **Il ne reste aucune règle de ce lot sans preuve.** Les quatre clics de l'utilisateur restent dus, comme la passe 1 le disait.

## Les garde-fous — intacts

- **`scripts/documented-paths.test.ts` n'est pas dans le lot** (`git status --short` sur ce fichier : vide). Les quatre listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont mot pour mot celles de la passe 1. **Aucune n'a été élargie**, et le test passe sur les fichiers que le lot modifie.
- **Aucune phrase fausse n'est entrée dans les fichiers qu'il surveille** : plus un seul verbe retiré, et le croquis de `README.md` dit maintenant ce que le code dit.
- `npm run db:test` est annoncé à **98** dans `.claude/rules/build-test-dev-commands.md` et j'en compte **98**.
- Les comptes tenus par un test — verbes *(17)*, lignes du document des erreurs *(97)*, colonnes de `columns_are` — rougissent tous si on les oublie.

## Ce qui est bien fait, passe 2

- **Le témoin recommandé a été copié, pas imité de loin.** Le test de l'ordre lit **les deux** listes, parce que marquer une partie la fait passer de l'une à l'autre — ce que le témoin de `matches` n'avait pas à faire. C'est plus que ce que je demandais.
- **Le constat 9 est traité comme une décision de jeu, pas comme un bug.** La question a été posée à l'utilisateur, sa phrase est citée entière, et **la lecture du développeur est séparée de sa décision par un avertissement en gras** — avec la limite qu'elle laisse passer écrite noir sur blanc, et non enfouie. C'est exactement la forme que la règle du dépôt demande.
- **Le cas témoin du nom dérivé existe et il mord** : marquer toutes les dérivations fait rougir deux tests nommés, dont celui de la 4.1.3.
- **Les cinq endroits du constat 3 ont été reprises ensemble**, et l'arbitrage du quatrième bouton est argumenté là où il compte — dans le test, à côté du compte.

## Ce que je recommande

1. **Rendre à `checkedToRename` la vue sur les démonstrations** *(constat 10)* — et décider si `demo-game` doit passer par la même porte, puisqu'il donne un nom obligatoire. Puis casser le filtre et montrer le rouge. **C'est une décision de jeu** : si l'utilisateur veut que deux démonstrations puissent partager un nom, l'écrire dans la story suffit, et le constat tombe.
2. **Corriger la ligne 87 du compte rendu** *(constat 11)* : la phrase est juste, mais aucun test ne la tient. Dire ça, plutôt que d'annoncer une preuve.
3. **Reprendre les deux comptes périmés du compte rendu** : « huitième question » → neuvième *(12)*, « trois boutons » → quatre *(13)*.

*(Les trois fichiers restent 🔨 **EN COURS** : le constat 10 est un majeur neuf, et il demande un arbitrage avant clôture.)*

## Hygiène de la base, et état du dépôt

- **Avant** : 0 partie `local` non livrée. **Après** : 0. Les **six** parties que j'ai créées pour éprouver les noms sont effacées une par une, par `delete-game`, après `undemo-game` sur celles que j'avais marquées. Aucun début de partie créé.
- `--scope prod` n'a **jamais** été tapé.
- **Cinq mutations posées, cinq restaurées** : `apps/web/lib/simulation.ts`, `packages/simulation/src/saved-match.ts` *(trois fois)*, `apps/web/components/simulation/matches.tsx`. `git diff --shortstat` rend **23 files changed, 860 insertions(+), 56 deletions(-)** et `git status --short` **25** lignes — identiques à l'état de départ.
- `npm test` relancé une dernière fois sur l'arbre restauré : **2742 verts**.

---

# Passe 3 — relue le 2026-12-06

## Statut : 🔨 **EN COURS** — les quatre constats de la passe 2 sont traités, **quatre mineurs neufs restent**

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre constats de la passe 2 sont traités, et les deux chiffres de mutation annoncés se reproduisent exactement** : j'ai recassé `everyNameTaken` et la queue de la phrase de la carte 3, un rouge nommé chacun, zéro ailleurs. Ce qui reste n'est que de la documentation et des commentaires — **quatre mineurs**, dont un commentaire qui dit maintenant l'inverse de la ligne qu'il annote et un terme neuf absent du glossaire —, et **la décision en attente de l'utilisateur ne retient pas, à elle seule, la clôture** : je le dis explicitement plus bas.

## Les mesures — toutes relancées par moi

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2743 verts, 83 fichiers**, code 0 | 2743 ✅ |
| `npm run coverage` | **100 %** — 4458/4458 instructions, 3087/3087 branches, 807/807 fonctions, 3772/3772 lignes | 4458 / 3087 / 807 / 3772 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run db:test` | **98** tests pgTAP, `Result: PASS` | 98 ✅ |
| `npm run lint` | 0 erreur | *(non annoncé — lancé quand même)* |
| `npm run check-cards` | `no problem in 38 cards` | *(non annoncé — lancé quand même)* |

**Aucun écart sur aucun chiffre**, les quatre colonnes de couverture au nombre près.

## Les deux chiffres de mutation, recassés par moi

Suite complète relancée à chaque fois, sortie JSON, échecs relevés par leur nom, puis fichier restauré.

| La ligne cassée | Annoncé | **Mesuré par moi** | Nommément |
|---|---|---|---|
| `everyNameTaken` ramenée à `return store.listed();` — `packages/simulation/src/match-store.ts:123` | 1 | **1** ✅ | `a match named from the page refuses a name a demonstration carries, as much as one of your matches` |
| la queue de la phrase de la carte 3 coupée — `matches.tsx:77`, réduite à *« Vous les regardez coup par coup, du premier au dernier. »* | 1 | **1** ✅ *(0 à la passe 2)* | `the two lists of matches draws one card for yours and one for the repository, each with its own words` |

**Les deux chiffres du compte rendu sont justes.** Le test du constat 11 lit désormais la phrase **entière**, caractère par caractère, et le commentaire au-dessus dit pourquoi *(`screen.test.tsx:1144-1152`)*.

## Les quatre constats de la passe 2, vérifiés un par un

| # | Ce que le développeur affirme | Vérifié ? | Ce que j'ai lu, ou mesuré |
|---|---|---|---|
| 10 🟠 | `everyNameTaken(store)` réunit `listed()` et `demos()`, passée par les deux points d'entrée, toujours pour `rename-game` seul | ✅ **tenu, et éprouvé sur la vraie base** | `match-store.ts:109-126` — `Promise.all([store.listed(), store.demos()])`, et son docblock dit la régression qu'elle répare. `scripts/match.ts:140` et `apps/web/lib/simulation.ts:391` l'appellent tous deux, sous la même condition `words[1] === RENAME_GAME`. **Rejoué au terminal** : deux parties, l'une marquée `demo-game "relecteur-p3"`, puis `rename-game "relecteur-p3"` sur une troisième → *« there is already a match called relecteur-p3: pick another name »*. La régression de la 4.3.4 est réparée |
| 11 🟡 | l'affirmation de preuve était fausse ; le test lit la phrase entière | ✅ **tenu** | mutation recassée : **1 rouge** là où il y en avait 0 |
| 12 🟡 | « huitième question » → **neuvième** | ✅ | `HANDOVER-STORY-4.3.3.md:28` dit « la **neuvième** question de la porte ». Et le glossaire dit neuf et les nomme : `keep · append · read · moves · list · listed · shipped · demos · forget` |
| 13 🟡 | « les trois boutons » → **quatre** | ✅ | `HANDOVER-STORY-4.3.3.md:75` dit « les **quatre** boutons ». `grep` sur tout le dépôt : plus une seule occurrence de « trois boutons » hors archives closes *(4.1.3, 4.3.2, 4.3.4, et mes propres passes 1 et 2)* |

## La décision en attente — est-elle écrite honnêtement, et retient-elle la clôture ?

### Ce que j'ai vérifié du fait lui-même

**Il est exact, je l'ai mesuré.** Deux parties marquées `demo-game "relecteur-p3"` l'une après l'autre : **les deux acceptées**, deux démonstrations du même nom. `demo-game` ne passe par aucune porte de nom.

### Les trois choses que la section doit dire

| Ce qu'elle doit dire | Dit ? |
|---|---|
| **les deux côtés de la tension** | ✅ — la lisibilité de la liste *(la raison même de la décision B)* contre la décision de la 4.3.4, citée avec ses mots : *« on va se retrouver avec 36 parties du même nom donc »* |
| **ce qui se passe aujourd'hui sans la décision** | ✅ — *« deux démonstrations peuvent porter le même nom »*, et *« non corrigé, et déclaré ici »* |
| **ce qu'il faudra écrire selon la réponse** | ❌ **non dit** — voir le constat 16 |

**Et rien n'y est déclaré impossible ni intestable.** La section est honnête sur ce qu'elle sait ; elle est seulement incomplète sur ce qu'il restera à faire.

### Mon jugement : **cette question seule ne retient pas la clôture**

Quatre raisons, dans cet ordre.

1. **Le comportement d'aujourd'hui est déjà celui que l'utilisateur a tranché.** Il a écrit, à la 4.3.4 et contre la recommandation, que les noms de parties ne sont **pas** uniques. En l'absence de réponse, une démonstration se comporte comme n'importe quelle partie : c'est le défaut le plus défendable des deux.
2. **La story ne promet pas l'unicité.** La décision B dit qu'une démonstration **porte** un nom, pas qu'elle en porte un **unique**. Aucun critère de fin n'est donc en défaut.
3. **La réponse ne peut qu'ajouter.** Si l'utilisateur veut le refus, il faut accepter `DEMO_GAME` dans la première ligne de `checkedToRename` *(`saved-match.ts:1444`)*, élargir la condition des deux points d'entrée, et écrire un test — trois endroits, rien de structurel, et **aucune ligne déjà éprouvée n'est touchée**. Si l'utilisateur veut le doublon, une ligne dans la story suffit et le constat tombe.
4. **Ce n'est pas une régression.** Aucune écriture de nom autre que `rename-game` n'a jamais consulté la porte — la dérivation `at` non plus, ce que la passe 2 a accepté. `demo-game` suit la même règle que tout le reste.

**Donc : si les quatre mineurs ci-dessous n'existaient pas, je clôturais la story en l'état.** Ce sont eux qui retiennent la clôture, pas la question de l'utilisateur.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 14 | 🟡 mineur | `apps/web/lib/simulation.ts:388-390` | **Le commentaire dit l'inverse de la ligne qu'il annote.** Il écrit *« La page a déjà la liste sous la main — c'est ce qu'elle affiche —, donc elle ne redemande rien à la base »*, juste au-dessus de la ligne que ce lot vient de changer en `await everyNameTaken(store)`. Et le docblock d'`everyNameTaken` dit, lui, *« **Deux requêtes** »*. Le commentaire était déjà approximatif avant *(la ligne appelait `await store.listed()`)*, mais c'est ce lot qui le rend franchement faux, et qui le laisse en place | même famille que les constats 5, 6, 8, 12 et 13 des passes précédentes, et la règle de clôture le demande en propres termes : *« relire ses sections d'origine »*. Le prochain qui lira ce commentaire croira que `rename-game` ne coûte aucune requête à la page |
| 15 | 🟡 mineur | `.claude/rules/language.md:171` *(`checkedToRename`)* · `:186` *(`listed`)* | **Un terme neuf absent du glossaire, et deux lignes du glossaire que le lot a rendues incomplètes.** `everyNameTaken` est une fonction exportée du paquet, née de la correction du constat 10, et elle n'est nommée **nulle part** dans le glossaire — alors que ses voisines de même nature y sont toutes *(`storeOpened`, `namedInLine`, `shippedAsTyped`, `simulationOpened`)*. En plus : la ligne de `listed` dit *« les parties telles qu'une liste les montre »* **sans dire qu'elle écarte désormais les démonstrations**, et la ligne de la 4.3.4 dit *« `checkedToRename(words, done, taken)` — appelée par les deux points d'entrée »* **sans dire quelle liste elle reçoit** | la règle du dépôt est explicite : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »*. Et un glossaire qui décrit `listed()` sans son filtre est exactement ce qui a produit le constat 10 : quelqu'un lira « toutes les parties telles qu'une liste les montre » et s'en servira comme d'une liste complète |
| 16 | 🟡 mineur | `HANDOVER-STORY-4.3.3.md:130-132` | **La section de la décision en attente ne dit pas ce qu'il faudra écrire selon la réponse.** Elle donne les deux côtés et l'état d'aujourd'hui — c'est le plus important, et c'est fait —, mais elle n'écrit ni *où* le refus s'ajouterait *(la première ligne de `checkedToRename`, plus la condition des deux points d'entrée)*, ni ce qu'il faudrait écrire dans la story si la réponse est « laissons les doublons » | une question posée à l'utilisateur sans la suite qu'elle commande lui demande de deviner ce que sa réponse coûte. Et dans six semaines, personne ne saura si « non » voulait dire « rien à faire » ou « il reste du travail » |
| 17 | 🟡 mineur | `HANDOVER-STORY-4.3.3.md:140` | **Le diagnostic du renvoi vers `/auth/login` est juste dans sa conclusion et faux dans sa cause.** Le compte rendu écrit : *« le serveur de développement de l'utilisateur, sur `:3000` … C'est l'état d'un serveur qui tourne depuis des heures »*. **Le port 3000 ne sert pas ce dépôt** : j'ai lu le processus — `pid 1264557`, `readlink /proc/1264557/cwd` rend `/home/ravayak/projects/Ecalis/app` —, et sa page d'accueil imprime « Ecalis ». C'est **une autre application**, qui a sa propre page de connexion ; aucune durée de fonctionnement n'entre en jeu | la règle du dépôt : *« une raison d'écartement est une affirmation comme une autre »*, et *« quand on ne sait pas où une chose est rangée, on ne choisit pas un verbe vague — on va lire la documentation »*. La conclusion est bonne, mais la cause avancée ferait chercher au prochain un défaut de cache dans un serveur Next, là où il suffisait de regarder quel programme écoute |

**Aucun constat bloquant, aucun majeur.** Les quatre portent sur des phrases, pas sur du comportement.

## Les deux jugements que la demande de relecture demandait

### 1. Le renvoi vers `/auth/login` n'est **pas** un défaut de ce lot — confirmé, et mesuré

- **Les trois fichiers qui décident ne sont pas dans le lot** : `git status --short` sur `apps/web/lib/no-account.ts`, `apps/web/proxy.ts` et `apps/web/lib/supabase/proxy.ts` rend **vide**.
- **Le code est juste.** `proxy.ts` appelle `needsNoAccount(pathname)` **avant** `updateSession`, et `OPEN_TO_ALL` porte `/simulation`, `/api/simulation` et `/cards`, comparés **par égalité**. Le renvoi vient de `lib/supabase/proxy.ts:49-59`, le proxy du modèle Supabase, qui renvoie tout ce qui n'est ni `/`, ni `/login`, ni `/auth`.
- **Mesuré sur un serveur neuf, que j'ai démarré et arrêté** *(port 3011, jamais 3000)* :

  | Chemin | Code |
  |---|---|
  | `/simulation` | **200** |
  | `/cards` | **200** |
  | `/api/simulation` | **200** |
  | `/deck` *(témoin, hors liste)* | **307** → `/auth/login` |

  Le cas témoin est ce qui rend la mesure concluante : la liste marche **et** le renvoi marche.
- **La cause réelle du 307 sur `:3000`** est écrite au constat 17 : ce port sert un autre projet.

### 2. Aucun serveur de développement laissé en vie — confirmé

- `ss -ltnp` : **rien n'écoute entre 3001 et 3019**. Le port 3007 dont parle le compte rendu est libre, son serveur est bien arrêté.
- Le seul `next-server` en vie est `pid 1264557`, sur `:3000`, dont le dossier de travail est `/home/ravayak/projects/Ecalis/app` : **celui de l'utilisateur, sur un autre projet**. Je ne l'ai pas touché, et je n'ai rien démarré sur ce port.
- Le serveur que **j'ai** démarré pour la mesure ci-dessus *(port 3011)* est arrêté : plus aucun processus, plus aucun port.

## Les garde-fous — intacts

- **`scripts/documented-paths.test.ts` n'est pas dans le lot** : `git status --short` sur ce fichier rend vide, et il n'apparaît pas dans les 25 lignes de `git status`. Ses **quatre** listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont donc celles des passes 1 et 2, au caractère près. **Aucune n'a été élargie** pour faire passer une phrase du lot, et le test passe.
- `npm run db:test` est annoncé à **98** dans `.claude/rules/build-test-dev-commands.md`, et j'en compte **98**.
- Les comptes tenus par un test rougissent toujours si on les oublie : verbes *(17)*, lignes du document des erreurs *(97)*, colonnes de `columns_are`.

## Ce qui est bien fait, passe 3

- **La correction du constat 10 ne se contente pas de marcher : elle dit pourquoi elle existe.** Le docblock d'`everyNameTaken` raconte la régression, la story qui l'a causée, la passe qui l'a trouvée, et la raison du choix *(deux requêtes, et seulement pour `rename-game`)*. C'est ce qui empêchera quelqu'un de la « simplifier » en `store.listed()` dans six mois — et j'ai vérifié qu'un test l'attrape s'il le fait quand même.
- **Le constat 11 est traité en reconnaissant que l'affirmation était fausse**, dans ces mots : *« mon affirmation de preuve était fausse »*. Le test lit maintenant la phrase entière, et le commentaire au-dessus porte le chiffre d'avant — *« Mesuré : 0 rouge »* —, donc la prochaine personne saura pourquoi le motif n'est pas raccourci.
- **La question laissée à l'utilisateur est posée, pas tranchée en douce.** Deux démonstrations du même nom sont acceptées aujourd'hui, et c'est écrit ; rien n'a été durci dans le dos de la décision de la 4.3.4.

## Ce que je recommande

1. **Reprendre le commentaire de `apps/web/lib/simulation.ts:388-390`** *(constat 14)* — il dit le contraire de sa ligne. Deux phrases.
2. **Mettre `everyNameTaken` au glossaire, et compléter les deux lignes que le lot a rendues incomplètes** *(constat 15)* : `listed` écarte les démonstrations, et `checkedToRename` reçoit les deux listes.
3. **Compléter la section de la décision en attente** *(constat 16)* : où le refus s'ajouterait, et ce qu'il faudra écrire dans la story si la réponse est non.
4. **Corriger la cause du 307** *(constat 17)* : le port 3000 sert un autre projet. La conclusion ne change pas.
5. **Puis, à l'utilisateur** : répondre sur les deux démonstrations du même nom. **Sa réponse ne retient pas la clôture** — voir mon jugement ci-dessus.

*(Les trois fichiers restent 🔨 **EN COURS** : quatre mineurs, tous des phrases, et une passe 4 qui devrait être courte. **La décision en attente de l'utilisateur, seule, n'aurait pas retenu la clôture.**)*

## Hygiène de la base, et état du dépôt

- **Avant** : 0 partie `local` non livrée, 0 démonstration, 0 début de partie non livré. **Après** : **0**. Les **trois** parties que j'ai créées — deux marquées `demo-game "relecteur-p3"`, une ordinaire pour éprouver le refus — sont effacées une par une par `delete-game`, sans démarquer d'abord *(ce qui éprouve la décision D une fois de plus)*. Aucun début de partie créé.
- `--scope prod` n'a **jamais** été tapé.
- **Deux mutations posées, deux restaurées** : `packages/simulation/src/match-store.ts` et `apps/web/components/simulation/matches.tsx`. `git diff --shortstat` rend **23 files changed, 913 insertions(+), 59 deletions(-)** et `git status --short` **25** lignes — identiques à l'état de départ de cette passe.
- **Rien n'a été stagé, rien n'a été commité.**
- ⚠️ **Une trace que je n'ai pas créée et que je n'efface pas** : `packages/simulation/replay.json` *(ignoré par git)* porte le signet d'un rejeu sur la partie `01a24b7e-…`, qui n'existe plus en base. Il était déjà là à mon arrivée — je n'ai ouvert aucun rejeu — et il est sans effet.

---

# Passe 4 — relue le 2026-12-06

## Statut : ✅ **DONE** — les quatre mineurs de la passe 3 sont traités le 2026-12-06

*C'est le statut **du document**, et il remplace les trois ci-dessus : chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

## Verdict : ✅ CONFORME

**Les quatre mineurs de la passe 3 sont traités, aucun écarté, et j'ai vérifié chacun sur le fichier** — le commentaire qui disait l'inverse de sa ligne, les trois lignes de glossaire, le § de la décision en attente qui dit maintenant où le refus s'ajouterait, et la cause du renvoi vers `/auth/login`, récrite sur le bon processus. **Rien n'a été desserré en passant** : mes trois mutations de référence donnent exactement un rouge nommé chacune, les sept mesures tombent au nombre près, et je n'ai trouvé aucun constat neuf.

## Les mesures — toutes relancées par moi

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2743 verts, 83 fichiers**, code 0 | 2743 / 83 ✅ |
| `npm run coverage` | **100 %** — 4458/4458 instructions, 3087/3087 branches, 807/807 fonctions, 3772/3772 lignes | 4458 / 3087 / 807 / 3772 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | 0 ✅ |
| `npm run db:test` | **98** tests pgTAP, `Result: PASS` | 98 ✅ |
| `npm run check-cards` | `no problem in 38 cards` | *(non annoncé — lancé quand même, comme aux trois passes précédentes)* |

**Aucun écart sur aucun chiffre.** Les quatre colonnes de couverture sont identiques à celles de la passe 3, ce qui est cohérent avec « aucun code n'a changé ».

## « Aucun code n'a changé à cette passe » — vérifié, et c'est vrai

Deux mesures indépendantes qui disent la même chose.

| Ce que j'ai regardé | Ce que ça donne |
|---|---|
| **les dates de modification**, comparées à celle de mon rapport de la passe 3 *(15:48:33)* | **trois fichiers seulement** ont été touchés après : `apps/web/lib/simulation.ts` *(15:50:28)*, `.claude/rules/language.md` *(15:50:28)* et `HANDOVER-STORY-4.3.3.md` *(15:51:53)*. Aucun autre `.ts` ni `.tsx` du lot |
| **le compte des lignes du diff** | `git diff --shortstat` passe de **913/59** *(passe 3)* à **923/63** — soit **+10 insertions et +4 suppressions**, et le seul bloc changé de `simulation.ts` fait exactement **−4/+10** : trois lignes de commentaire et la ligne `checkedToRename` remplacées par neuf lignes de commentaire et la même ligne de code. Les deux lignes de glossaire, elles, étaient déjà des lignes modifiées du lot : les récrire ne change aucun compte |

**Le seul changement dans un fichier de code est donc le commentaire du constat 14.** La ligne exécutée est au caractère près celle de la passe 3 :

```ts
checkedToRename(words, done, words[1] === RENAME_GAME ? await everyNameTaken(store) : []);
```

## Les quatre constats de la passe 3, vérifiés un par un

| # | Ce que le développeur affirme | Vérifié ? | Ce que j'ai lu |
|---|---|---|---|
| 14 🟡 | le commentaire dit maintenant **pourquoi** l'appel fait deux requêtes, et ce qui a changé | ✅ **tenu** | `apps/web/lib/simulation.ts:388-396`. La phrase fautive — *« donc elle ne redemande rien à la base »* — n'existe plus. À sa place, huit lignes qui disent : deux requêtes, **seulement pour `rename-game`**, ce que le commentaire disait avant, **pourquoi c'était vrai à l'époque** *(`listed()` portait toutes les parties)*, et pourquoi ça ne l'est plus *(la liste affichée n'en est plus que la moitié)*. Il nomme la passe et le constat qui l'ont trouvé, et il dit que la mesure a été prise sur la vraie base. C'est plus que ce que je demandais |
| 15 🟡 | `everyNameTaken(store)` est au glossaire, et les deux lignes rendues incomplètes sont reprises | ✅ **les trois** | **`everyNameTaken`** — `language.md:186`, sur la ligne de `MatchStore`, sous *« et les deux listes réunies »*, séparé des neuf questions de la porte : *« tous les noms déjà portés, ce que `checkedToRename` doit recevoir ; deux requêtes, et seulement pour `rename-game` »*. **`listed`** — même ligne : *« ⚠️ Elle écarte les démonstrations depuis la 4.3.3, qui ont leur propre question »*. **`checkedToRename`** — `language.md:171` : *« Ce qu'elle reçoit est `everyNameTaken(store)` : vos parties et les démonstrations. Lui passer `listed()` la rend aveugle à la moitié des noms »*. La troisième est celle qui compte : elle écrit **ce qu'il en coûte**, pas seulement le nom |
| 16 🟡 | le § en attente dit où le refus s'ajouterait, et ce qu'il faudra écrire si la réponse est non | ✅ **tenu — et la réparation décrite est crédible**, voir ma vérification ci-dessous | `HANDOVER-STORY-4.3.3.md:138-146`. Les deux branches sont écrites : trois endroits si c'est oui, *« rien à coder »* plus une phrase dans la story et une nuance sur la raison de la décision B si c'est non |
| 17 🟡 | sa cause était fausse ; elle est récrite avec mon témoin | ✅ **tenu, et l'erreur est reconnue dans ses mots** | `HANDOVER-STORY-4.3.3.md:154-156`. Le texte dit *« `:3000` **ne sert pas ce projet**. Il sert **Ecalis** — `readlink /proc/1264557/cwd` rend `/home/ravayak/projects/Ecalis/app` »*, puis, en avertissement : *« ⚠️ **Ma première explication était fausse** … j'avais écrit "l'état d'un serveur qui tourne depuis des heures", sans regarder **quel** serveur »*. Mon témoin est recopié : `/simulation`, `/cards` et `/api/simulation` à **200**, `/deck` à **307** vers `/auth/login`. **J'ai revérifié le processus à cette passe** : `ss -ltnp` ne montre toujours que `pid 1264557` sur `:3000`, et c'est celui de l'utilisateur, sur un autre projet |

## Le constat 16 — la réparation décrite est-elle crédible ?

> *La demande de relecture posait la question en ces termes : une porte de la même forme s'ajouterait-elle bien aux trois endroits annoncés, sans toucher une ligne éprouvée ? Ou le développeur promet-il plus simple que la réalité ?*

**J'ai lu `checkedToRename` et ses deux appels, et la réparation décrite tient.** Trois raisons, mesurées sur le code.

1. **La forme est bien la même, et ce n'est pas une ressemblance de surface.** `checkedToRename` *(`saved-match.ts:1443-1450`)* tient en sept lignes : elle regarde le verbe, lit `done.match?.name`, et refuse si une autre ligne porte ce nom. Or `keptAsDemo` *(`saved-match.ts:1383-1389`)* rend `{ match: { ...saved, demo: true, name } }` — **le nom neuf est dans `done.match.name`**, exactement là où la porte existante le lit. Une `checkedToKeepAsDemo` serait donc le même corps avec `DEMO_GAME` à la première ligne. C'est ce que le compte rendu annonce, au mot près.
2. **Aucune ligne éprouvée n'est touchée.** Dans les deux points d'entrée — `scripts/match.ts:140` et `apps/web/lib/simulation.ts:397` —, l'appel existant est **une ligne autonome**. Y ajouter un second appel en dessous est une insertion ; la ligne de `rename-game` ne bouge pas, donc aucun des tests qui la tiennent ne change de résultat.
3. **Le troisième endroit est réel, pas un remplissage.** La story porte déjà la décision B et sa cinquième décision ; le glossaire porte déjà la ligne de `checkedToRename`. Les deux auraient une phrase à recevoir, et elles sont nommées.

⚠️ **Une imprécision de rédaction, qui ne change pas le jugement.** Le compte rendu écrit *« sous la même condition de verbe »*. Lue au pied de la lettre, cette phrase décrirait l'élargissement de la condition existante en `RENAME_GAME || DEMO_GAME` — **et celle-là est une ligne éprouvée**. Ce n'est manifestement pas ce qui est voulu : la ligne du dessus de la même table dit que la porte *« ne regarde que `words[1] === DEMO_GAME` »*, donc elle porte sa propre condition, de la **même forme**, pas la même valeur. Je ne compte pas ça comme un constat : c'est la description d'une réparation hypothétique, et sa forme est juste.

**Donc : le développeur ne promet pas plus simple que la réalité.** Il décrit la réparation la moins intrusive des deux que j'avais envisagées à la passe 3 — j'avais proposé d'élargir `checkedToRename` elle-même, et une porte séparée est meilleure, parce qu'elle garde intacte une règle close hier.

## Mes trois mutations de référence, reprises

Chaque ligne cassée seule, suite complète relancée, sortie JSON, échecs relevés **par leur nom**, fichier restauré avant la suivante.

| La ligne cassée | Passe où je l'avais mesurée | **Mesuré à la passe 4** | Nommément |
|---|---|---|---|
| `everyNameTaken` ramenée à `return store.listed();` — `packages/simulation/src/match-store.ts:124` | 1 *(passe 3)* | **1** ✅ | `a match named from the page refuses a name a demonstration carries, as much as one of your matches` |
| la queue de la phrase de la carte 3 coupée — `matches.tsx:77`, réduite à *« Vous les regardez coup par coup, du premier au dernier. »* | 1 *(passe 3)* | **1** ✅ | `the two lists of matches draws one card for yours and one for the repository, each with its own words` |
| `.reverse()` des démonstrations retiré — `apps/web/lib/simulation.ts:228` | 1 *(passe 2)*, **0** à la passe 1 | **1** ✅ | `a line played on the simulation lists the newest demonstration first too, and takes it out of your matches` |

**Rien n'a été desserré.** Les trois tests qui tenaient ces règles les tiennent toujours, et aucun autre test ne rougit à leur place — un rouge, un seul, et c'est bien celui qui porte le nom de la règle.

## Les garde-fous — intacts

- **`scripts/documented-paths.test.ts` n'est pas dans le lot** : `git status --short` sur ce fichier rend **vide**, et il n'apparaît dans aucune des 25 lignes de `git status`. Ses **quatre** listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont donc celles des passes 1, 2 et 3, au caractère près : le fichier fait toujours 587 lignes et l'empreinte des quatre listes est inchangée. **Aucune n'a été élargie** pour faire passer une phrase, et le test passe sur les fichiers que le lot modifie.
- `npm run db:test` est annoncé à **98** dans `.claude/rules/build-test-dev-commands.md`, et j'en compte **98**.
- Les comptes tenus par un test rougissent toujours si on les oublie : verbes *(17)*, lignes du document des erreurs *(97)*, colonnes de `columns_are`.

## La question qui reste ouverte, et ce qu'elle ajoutera

**La question, telle qu'elle est posée à l'utilisateur :** deux parties de démonstration peuvent-elles porter le même nom ?

**Ce qui se passe aujourd'hui :** oui. `demo-game` ne consulte aucune porte de nom — comme aucune écriture de nom hors `rename-game` ne l'a jamais fait. Je l'ai mesuré à la passe 3 sur la vraie base : deux `demo-game "relecteur-p3"` de suite, les deux acceptées.

**Je clôture quand même, et je l'ai dit à la passe 3 avant de connaître la réponse** — le raisonnement n'a pas changé : la story ne promet nulle part un nom **unique** *(la décision B dit « porte un nom »)*, aucun critère de fin n'est en défaut, le comportement d'aujourd'hui est celui que l'utilisateur a tranché à la 4.3.4 *(« on va se retrouver avec 36 parties du meme nom donc »)*, et ce n'est pas une régression de ce lot.

**Ce que sa réponse ajoutera, selon qu'elle est oui ou non :**

| Sa réponse | Ce qu'il reste à faire |
|---|---|
| **« oui, on refuse un doublon »** | **trois endroits, aucune ligne éprouvée touchée** : une porte `checkedToKeepAsDemo(words, done, taken)` dans `packages/simulation/src/saved-match.ts`, de la forme de `checkedToRename` et avec sa propre condition `words[1] === DEMO_GAME` ; un appel inséré sous celui de `checkedToRename` dans `scripts/match.ts` et `apps/web/lib/simulation.ts` ; la phrase de l'utilisateur dans la story, et la ligne de la porte au glossaire. Plus un test, et la ligne cassée pour montrer le rouge. **J'ai vérifié que cette réparation est possible telle quelle** — voir ma section sur le constat 16 |
| **« non, on les laisse »** | **rien à coder.** Une phrase dans la story, pour que la relecture suivante ne repose pas la question, et une nuance sur la raison de la décision B : *« un nom pour qu'on la reconnaisse »*, et non *« un nom unique »* |

**Cette ligne ne rouvre pas la story.** Quelle que soit la réponse, elle s'ajoute ; elle ne défait rien de ce qui est livré.

## Ce qui reste dû à l'utilisateur, et que la clôture ne couvre pas

**Les quatre clics dans le navigateur**, que le critère de fin lui demande explicitement — *« Depuis la page, en `local` : jouer une partie, la marquer, la retrouver, la rejouer, la démarquer, l'effacer »*. La recette au clic **a été faite à la passe 2**, sur un serveur neuf de ce dépôt *(port 3007, arrêté depuis)*, et le compte rendu en donne les cinq gestes avec ce qui a été lu à chacun ; j'ai refait la recette au terminal aux passes 1, 2 et 3. Les trois tests de `screen.test.tsx` rendent le composant pour de vrai et cliquent. **Il ne reste donc aucune règle de ce lot sans preuve** — seulement le plaisir, pour l'utilisateur, de vérifier de ses yeux.

## Ce qui est bien fait, passe 4

- **Le commentaire du constat 14 ne se contente pas d'être juste : il garde l'ancienne phrase et dit pourquoi elle était vraie.** C'est la seule forme qui empêche quelqu'un de « simplifier » l'appel en `store.listed()` dans six mois — et un test l'attrape s'il le fait quand même, je viens de le remesurer.
- **La ligne de glossaire de `checkedToRename` écrit le coût, pas seulement le nom.** *« Lui passer `listed()` la rend aveugle à la moitié des noms »* : c'est exactement la phrase qui aurait évité le constat 10, et elle est écrite au bon endroit, sur la ligne de la story qui a posé la règle.
- **Le constat 17 est traité en nommant l'erreur de raisonnement, pas seulement en corrigeant le fait.** *« Sans regarder quel serveur »* — la leçon est plus utile que la correction.
- **La passe 4 ne change aucun code, et le dit.** L'affirmation était vérifiable, et elle est vraie : deux mesures indépendantes la confirment.

## Ce que je recommande

**Rien à faire sur ce lot.** Deux choses restent, et aucune ne lui appartient :

1. **À l'utilisateur** : répondre sur les deux démonstrations du même nom. Les deux suites sont écrites ci-dessus.
2. **À l'utilisateur** : les quatre clics de son critère de fin, quand il le voudra.

## La clôture

Les **dix-sept** constats des quatre passes sont traités, **aucun écarté**, et j'ai vérifié chacun sur le fichier, mesure à l'appui. Les sept mesures sont au vert, la couverture à 100 % sur les quatre colonnes, et les règles neuves de cette story sont toutes tenues par un test nommé, que j'ai éprouvé en cassant sa ligne.

**Je passe les trois fichiers de la story 4.3.3 en ✅ DONE.**

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | ✅ **DONE** |
| `HANDOVER-STORY-4.3.3.md` | ✅ **DONE** |
| `REVIEW-STORY-4.3.3.md` | ✅ **DONE** *(ce statut-ci ; les trois des passes 1 à 3 sont des archives datées)* |

## Hygiène de la base, et état du dépôt

- **Avant** : 0 partie `local` non livrée, 0 démonstration, 0 début de partie non livré. **Après** : **0**, **0**, **0**. **Je n'ai créé aucune partie à cette passe** — les trois mutations se mesurent sur la suite de tests, qui crée et efface les siennes dans ses `afterAll`.
- `--scope prod` n'a **jamais** été tapé.
- **Je n'ai démarré aucun serveur de développement.** `ss -ltnp` ne montre, entre 3000 et 3019, que `pid 1264557` sur `:3000` — celui de l'utilisateur, sur `/home/ravayak/projects/Ecalis/app`. Je ne l'ai pas touché.
- **Trois mutations posées, trois restaurées.** `git diff --shortstat` rend **23 files changed, 923 insertions(+), 63 deletions(-)** et `git status --short` **25** lignes — identiques à l'état de départ de cette passe. `npm test` relancé une dernière fois sur l'arbre restauré : **2743 verts, 83 fichiers**.
- **Rien n'a été stagé, rien n'a été commité.** Le lot reste entier, à l'utilisateur de le committer.
