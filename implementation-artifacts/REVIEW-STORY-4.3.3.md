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

---

# Passe 5 — relue le 2026-12-06

## Statut : 🔨 **EN COURS** — la clôture de la passe 4 est **rouverte** : un constat bloquant et deux majeurs

*C'est le statut **du document**, et il remplace les quatre ci-dessus. Chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

## Verdict : ❌ NON CONFORME

**Les deux réparations du lot sont bonnes et chacune est tenue par un test que j'ai éprouvé** : la porte `checkedToKeepAsDemo` est exactement celle que ma passe 4 avait jugée crédible, le bouton de la partie ouverte envoie la bonne ligne, et mes trois mutations de référence rougissent toujours nommément. Ce qui rouvre la story : **la décision de l'utilisateur n'est écrite nulle part où on puisse la retrouver** — ni dans la story, ni dans le glossaire, seulement dans des commentaires de code et dans le compte rendu —, **l'appel de la porte neuve au terminal n'est tenu par aucun test**, et **le lot commité n'est plus celui que le compte rendu décrit**.

## ⚠️ Ce que j'ai trouvé en arrivant, et qui change la lecture de cette passe

Trois faits que la demande de relecture ne pouvait pas connaître, et que je dois écrire avant les mesures.

| Ce que j'ai constaté | La preuve |
|---|---|
| **Le lot a été commité pendant ma relecture**, contrairement à *« Rien n'est commité »* | `3ef9dc0 feat(simulation): keep a match as a demonstration` et `f638764 docs(story-4.3.3): …`, horodatés **16:45** aujourd'hui, alors que ma première mesure a démarré à 16:20 |
| **Le contenu commité n'est pas celui que j'avais sous les yeux à 16:44** : deux tests et trois changements de code s'y sont ajoutés après l'écriture du compte rendu | comparaison des deux rapports JSON, par fichier : `screen.test.tsx` passe de **110** à **112** tests, et les deux neufs sont `says a refused name in a window, and keeps the field open` et `offers no marking on the card one only watches` |
| **Une autre session travaille sur le même arbre, sur la story 4.4** — elle y a créé huit fichiers et modifié `apps/web/lib/simulation.ts`, `scripts/match.ts`, `store-open.ts`, `on-disk.ts` et `documented-paths.test.ts` **pendant** ma relecture, et l'arbre a été **rouge** pendant une vingtaine de minutes | `git status` est passé de 5 à 33 lignes entre 16:54 et 17:20 ; `apps/web/lib/__tests__/simulation.test.ts` a échoué **45 fois** sur l'arbre courant, avec deux causes différentes à deux minutes d'intervalle |

**Comment j'ai mesuré malgré ça.** Toutes les mesures de règle de cette passe sont prises dans un **arbre de travail séparé, posé sur le commit `f638764`**, avec son propre `node_modules/@card` pointant sur ses propres paquets — donc isolé de la session voisine. Je l'ai vérifié avant de m'en servir : `apps/web/lib/__tests__/simulation.test.ts` y rend **67 tests verts** quand le même fichier en rend 45 rouges dans l'arbre courant. L'arbre de travail est **supprimé** *(`git worktree remove`, puis `prune`)*.

## Les mesures

Les sept premières ont été prises sur l'arbre courant **à 16:20-16:35, avant que la session voisine n'y touche** — c'est-à-dire sur le contenu que le compte rendu décrit.

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2745 verts, 83 fichiers**, code de sortie 0 | 2745 ✅ |
| `npm run coverage` | **100 %** — 4464/4464 instructions, 3091/3091 branches, 809/809 fonctions, 3777/3777 lignes | 4464 / 3091 / 809 / 3777 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | *(non annoncé — lancé, comme aux quatre passes précédentes)* |
| `npm run check-cards` | `no problem in 38 cards` | *(non annoncé — lancé)* |
| `npm run db:test` | **98** tests pgTAP, `Result: PASS` | 98 ✅ |
| **`npm test` sur le commit `f638764`** *(arbre isolé)* | **2747** tests | **2745** ❌ — voir le constat 20 |

**Les sept chiffres annoncés sont exacts pour l'arbre que le développeur avait sous les yeux.** Le huitième dit le défaut : **ce qui a été commité porte deux tests de plus**, et aucun des trois fichiers ne le dit.

## Constats de la passe 5

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 18 | 🔴 **bloquant** | `implementation-artifacts/STORY-4.3.3-une-partie-de-demonstration.md` · `.claude/rules/language.md:182` | **La décision de l'utilisateur n'est écrite dans aucun fichier où on puisse la retrouver.** La story porte toujours *« Les **quatre** décisions de l'utilisateur »* et une cinquième ; **il n'y a aucune sixième section**, aucune citation, aucune date, et **la règle n'y est écrite nulle part**. Le glossaire dit encore *« Les **quatre** tranchées par l'utilisateur le 2026-12-06 »* et ne dit pas qu'un nom de démonstration est unique. Les mots de l'utilisateur vivent à **deux** endroits seulement : le compte rendu, et **des commentaires de code** — `saved-match.ts:1453` *(« Ça ne doit pas être possible… »)*, `matches.tsx:181` *(« Aucun bouton pour mettre la partie en cours en démonstration ? »)*, `screen.test.tsx:650` *(« dans le card regarder une partie de démonstration […] j'ai ce bouton "en faire une démonstration" ? »)* et `matches.tsx:234` *(« bref n'importe quoi »)* | `story-workflow.md` est explicite et c'est la règle que ce dépôt a payée quatre fois : *« Toute phrase attribuée à l'utilisateur s'écrit dans la story ou dans `Docs/PRD.md`, avec sa date et ses mots à lui. **Un commentaire de code ne compte pas.** »* et *« la **règle** qui en découle est écrite aussi, pas seulement la date »*. Le relecteur suivant lira la story, y comptera quatre décisions, et ne saura pas qu'un nom de démonstration doit être unique — ni d'où ça vient |
| 19 | 🟠 majeur | `scripts/match.ts:148` | **L'appel de la porte neuve au terminal n'est tenu par aucun test.** Je l'ai rendu aveugle — `checkedToKeepAsDemo(words, done, [])` — et relancé les quatre fichiers qui pourraient le voir *(`match-command.test.ts`, `documented-errors.test.ts`, `saved-match.test.ts`, `apps/web/lib/__tests__/simulation.test.ts`)* : **0 rouge**. **Le cas témoin est dans le même fichier, sur la ligne du dessus** : le même aveuglement sur `checkedToRename` donne **1** rouge, `the three verbs of 4.1.3, run for real refuses to give a match the name another one already carries` — un test écrit **exprès pour ça** à la relecture de la 4.3.4, constat 4, et dont le commentaire dit mot pour mot : *« C'est l'APPEL de la porte que ce test tient […] son appel ici ne l'était par rien »* | le compte rendu affirme *« Les deux points d'entrée l'appellent »*. C'est vrai du code, et **ce n'est prouvé que d'un côté** : on peut supprimer la ligne 148 de `scripts/match.ts` et `npm test` reste vert, à 100 % de couverture. C'est **exactement** le défaut que la story précédente a trouvé, corrigé et documenté il y a un jour, sur la porte d'à côté |
| 20 | 🟠 majeur | les trois fichiers de la story | **Le lot commité n'est plus celui que le compte rendu décrit, et l'écart n'est déclaré nulle part.** Le commit `3ef9dc0` porte **deux tests** et **trois changements de code** que ni la story, ni le compte rendu, ni ma passe 4 ne connaissent : le garde `playable = kind === 'yours' && one.demo !== true`, qui empêche le bouton 🎬 de s'afficher sur la carte qu'on ne fait que regarder *(`matches.tsx:168`)* ; le refus **montré dans le champ**, qui reste ouvert avec ce qui a été tapé *(`matches.tsx:160` et `:216-222`)* ; et le bouton d'envoi renommé **« enregistrer »** au lieu de répéter « en faire une démonstration ». Deux remarques de l'utilisateur les ont provoqués, et **elles ne sont, elles aussi, que dans des commentaires de code**. Le compte rendu annonce **2745** tests ; le commit en porte **2747**, et son propre message de commit le dit | `story-workflow.md` : *« Les écarts par rapport à la story, chacun avec sa raison. Un écart tu, découvert par le relecteur, est un défaut majeur. »* Et une mesure annoncée qui n'est pas celle du lot livré est la seule chose que le compte rendu ne doit jamais faire : *« Les mesures d'un compte rendu se prennent en dernier, après la dernière modification. »* |
| 21 | 🟡 mineur | `packages/simulation/src/match-store.ts:118` · `.claude/rules/language.md:186` | **Deux phrases disent l'inverse de la ligne qu'elles expliquent.** Le docblock de `everyNameTaken` dit *« Deux requêtes, et seulement pour `rename-game` : les deux points d'entrée ne l'appellent que là, **comme avant** »*, et la ligne de glossaire répète *« deux requêtes, et seulement pour `rename-game` »*. Or les deux points d'entrée l'appellent désormais aussi pour `demo-game` : `words[1] === RENAME_GAME \|\| words[1] === DEMO_GAME` | c'est le **constat 14 de la passe 3**, à l'identique, sur la fonction voisine : un commentaire qui a l'air exact et qui ne l'est plus. Celui-ci est pire que le premier, parce qu'il insiste — *« comme avant »* — sur ce qui vient justement de changer |
| 22 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:141` · `Docs/commandes/README.md:260-267` et `:328` | **« Le seul bouton qui s'y joue » — il y en a deux.** Le docblock de `Opened` et la ligne de la documentation disent tous deux que la partie ouverte ne porte qu'un bouton, **rejouer**, trois lignes au-dessus du bouton 🎬 que ce lot vient d'y mettre. Et **le croquis de la carte 2 ne le montre pas** : il dessine la ligne de la partie ouverte avec `[ rejouer ]` seul | c'est la deuxième des deux choses que l'utilisateur a demandées aujourd'hui, et la page de référence des commandes dit qu'elle n'existe pas. Un croquis qui a l'air exact |
| 23 | 🟡 mineur | `Docs/commandes/README.md:1204` et table des refus | **« Seul `rename-game` est regardé » est devenu faux**, et la table des messages de refus **n'a aucune ligne** pour un nom de démonstration déjà porté. La phrase imprimée est la même que celle de `rename-game` — *« there is already a match called … »* — donc le test qui compte les lignes du document ne s'en aperçoit pas | `doc-du-moteur.md` et la règle des commandes : la documentation se met à jour **dans le même commit**. Ici elle affirme le contraire de ce que le code fait |
| 24 | 🟡 mineur | `.claude/rules/language.md:171` | **`checkedToKeepAsDemo` n'est pas au glossaire.** La ligne *« un nom déjà porté par une autre partie »* ne nomme que `checkedToRename`, et le mot `refusedIfTaken` n'y est pas non plus | `language.md` : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit. »* Deux portes partagent une règle, et le glossaire n'en connaît qu'une |
| 25 | 🟡 mineur | `Docs/commandes/README.md:331` | **« Vos démonstrations […] qui en portent trois : renommer, démarquer, supprimer » — il y en a quatre.** Le test les compte par leur étiquette : `ne plus en faire une démonstration`, `renommer`, `en faire un début de partie`, `supprimer cette partie` | c'est le **constat 3 de la passe 1**, que la passe 2 a déclaré traité *« partout »* après un `grep` sur « trois boutons ». Cette ligne-ci écrit *« en portent trois »*, et le `grep` est passé à côté |

## Les quatre choses que la demande de relecture me demandait de trancher

### 1. La décision est-elle écrite là où on peut la retrouver ? — **non**

C'est le constat 18, et c'est lui qui rouvre la story. Trois manques, et il faut les trois :

| Ce qui manque | Où ça doit aller |
|---|---|
| **la phrase entière de l'utilisateur, datée** — *« Une décision : deux parties de démonstration peuvent-elles porter le même nom ? Ca ne doit pas être possibile... Je ne vois pas pourquoi tu ne l'as pas pris en compte, tu me fais perdre du temps en fait... c'est insupportable. Aucun bouton pour mettre la partie en cours en démonstration? encore un loupé »* | la story, sous un titre qui la nomme, comme la cinquième décision l'est déjà |
| **la règle**, au présent, séparée de la date : *deux parties de démonstration ne portent pas le même nom, et la partie ouverte porte son propre bouton* | la même section |
| **le compte**, partout où il est écrit | la story dit *« les quatre décisions »*, le glossaire dit *« les quatre tranchées le 2026-12-06 »*. Il y en a **six** |

⚠️ **Et la § en attente est bien refermée, mais pas au bon endroit.** Elle ne vivait pas dans la story — la story n'a jamais porté cette question — mais dans le compte rendu, et celui-ci la referme proprement : son titre dit *« ✅ La décision est tombée »*, et la vieille table *« ce qu'il reste à faire selon sa réponse »* a disparu. **Rien ne se contredit donc.** Mais rien, dans la story, ne dit non plus que la question a été posée ni comment elle a été tranchée : pour qui lira la story seule, la règle n'existe pas.

### 2. La réparation est-elle celle que la passe 4 avait jugée crédible ? — **oui, au mot près**

| Ce que ma passe 4 avait écrit | Ce qui est livré |
|---|---|
| *« `keptAsDemo` rend `{ match: { …saved, demo: true, name } }` — le nom neuf est dans `done.match.name`, exactement là où la porte existante le lit »* | `saved-match.ts:1389` : `return { match: { ...saved, demo: true, name }, … }` |
| *« une `checkedToKeepAsDemo` serait le même corps avec `DEMO_GAME` à la première ligne »* | `saved-match.ts:1458-1461` : `if (words[1] !== DEMO_GAME) return; refusedIfTaken(done, taken);` — sept lignes, et sa propre condition de verbe |
| *« aucune ligne éprouvée n'est touchée »* | la ligne de `checkedToRename` n'a pas bougé, et **c'est mesuré** : ma mutation de référence sur `everyNameTaken` la fait toujours rougir nommément |

**Et extraire `refusedIfTaken()` est un bon geste, pas un couplage à regretter.** Trois raisons.

- **C'est littéralement la même question**, pas deux questions qui se ressemblent : *le nom que la ligne vient de poser est-il déjà porté par une autre partie ?* Les deux verbes écrivent le nom au même endroit, le lisent au même endroit, et impriment **la même phrase** — le dépôt a donc une phrase de refus, pas deux, ce qui est ce que `documented-errors` veut.
- **Ce qui peut divergir est resté dehors** : le verbe. Chaque porte garde son `if (words[1] !== …) return;`, et c'est précisément le morceau qui différera si un jour l'un des deux change d'avis. Le jour où `demo-game` voudrait une autre règle, on recopie six lignes — et les deux docblocks disent déjà pourquoi les portes sont deux.
- **Le partage est éprouvé des deux côtés par la même mutation** : neutraliser `refusedIfTaken` depuis `checkedToKeepAsDemo` fait rougir **1** test nommé et lui seul ; ramener `everyNameTaken` à `store.listed()` fait rougir **les deux** règles à la fois. Un corps partagé mais aveugle se verrait donc tout de suite.

### 3. Les deux règles neuves sont-elles tenues par un test, nommément ? — **oui pour la règle, non pour la moitié de son appel**

Chaque ligne cassée seule, les fichiers concernés relancés, échecs relevés **par leur nom**, fichier restauré avant la suivante.

| La ligne cassée | Rouges | Nommément |
|---|---|---|
| `checkedToKeepAsDemo` neutralisée *(`if (taken.length === 0)`)* — **suite complète** | **1** | `a match named from the page refuses to keep a second demonstration under a name already taken` |
| la liste n'est plus chargée pour `demo-game` *(condition ramenée à `RENAME_GAME` seul, dans **les deux** points d'entrée)* | **1** | le même |
| le bouton de la partie ouverte n'ouvre plus son champ *(`setMarking(false)`)* | **2** | `is kept from the open match itself, without opening the window` · `says a refused name in a window, and keeps the field open` |
| ⛔ **l'appel de `checkedToKeepAsDemo` dans `scripts/match.ts` rendu aveugle** | **0** | ⚠️ **rien.** Constat 19 |
| *(témoin)* l'appel de `checkedToRename` dans le même fichier, rendu aveugle | **1** | `the three verbs of 4.1.3, run for real refuses to give a match the name another one already carries` |

**Et les deux cas témoins annoncés sont réels, je les ai lus.**

| Le test | Son cas témoin, dans le même test | Mon jugement |
|---|---|---|
| `refuses to keep a second demonstration under a name already taken` | dernière ligne : `expect((await play([second, 'demo-game', 'un autre nom'])).failed).toBe(false)` — **la même ligne, sous un nom libre, passe** | ✅ le test ne peut pas passer pour une cause voisine : il vérifie en plus que la seconde partie **n'a pas été marquée au passage** *(`store.read(second))?.demo).not.toBe(true)`)*, donc il ne confond pas « refusé » avec « refusé pour autre chose » |
| `is kept from the open match itself, without opening the window` | il **ne clique jamais** `a match to open`, et le champ qu'il remplit porte une étiquette qui n'existe que sur la partie ouverte — `a name to show the open match under`, contre `a name to show this match under` dans la fenêtre | ✅ l'assertion est la ligne exacte envoyée, `[NEWEST, 'demo-game', 'le mat du PRD']` : elle lit **la grandeur que la règle change**, pas un fait voisin |

### 4. Le bouton de la partie ouverte : ce qui décide vit-il là où c'est mesuré ? — **oui**

| Ce que fait le `.tsx` | Où ça décide vraiment |
|---|---|
| le titre, l'identifiant court, la date, les coups de la ligne | `rowOf(one)` et `titleOf(one)` — `apps/web/lib/matches.ts`, **mesuré à 100 %** |
| la phrase du refus, et le fait qu'il y en ait un | `said.failed` et `said.text` viennent de `apps/web/lib/simulation.ts`, **mesuré** ; le composant ne décide pas qu'une ligne est refusée, il l'apprend |
| **la seule décision qui reste dans le composant** : `playable = kind === 'yours' && one.demo !== true` | une ligne, deux termes — et **elle est tenue par un test nommé**, `offers no marking on the card one only watches`, qui rend la carte 3 pour de vrai et vérifie que le bouton n'y est pas. C'est la forme que le dépôt emploie déjà juste à côté *(`writable \|\| one.demo === true`, ligne 338)* |

**Je ne compte donc pas de constat ici.** Et le test annoncé n'est pas une assertion voisine : je l'ai cassé et il rougit seul.

## Mes trois mutations de référence, reprises — rien ne s'est desserré

Posées dans l'arbre isolé sur `f638764`, une à la fois, fichier restauré par `git checkout` avant la suivante.

| La ligne cassée | Passe 4 | **Passe 5** | Nommément |
|---|---|---|---|
| `everyNameTaken` ramenée à `return store.listed();` | 1 | **2** ✅ | `refuses a name a demonstration carries, as much as one of your matches` **et** `refuses to keep a second demonstration under a name already taken` |
| la queue de la phrase de la carte 3 coupée — `matches.tsx:85` | 1 | **1** ✅ | `the two lists of matches draws one card for yours and one for the repository, each with its own words` |
| le `.reverse()` des démonstrations retiré — `apps/web/lib/simulation.ts:231` | 1 | **1** ✅ | `lists the newest demonstration first too, and takes it out of your matches` |

**La première est passée de un rouge à deux**, et c'est une bonne nouvelle : la règle neuve s'appuie sur la même liste, donc l'aveugler casse les deux garde-fous d'un coup. **Rien n'a été desserré.**

## Les garde-fous — intacts

- **`scripts/documented-paths.test.ts` n'est pas dans le lot 4.3.3** : le commit `3ef9dc0` ne le liste pas dans ses 22 fichiers. Ses **quatre** listes d'exemption — `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS` — sont donc celles des passes 1 à 4, au caractère près. **Aucune n'a été élargie** pour faire passer une phrase. *(⚠️ Le fichier est modifié **dans l'arbre courant**, mais par la session de la story 4.4, après le commit de celle-ci ; ce n'est pas de ce lot.)*
- `npm run db:test` est annoncé à **98** dans `.claude/rules/build-test-dev-commands.md`, et j'en compte **98**.
- Les comptes tenus par un test rougissent toujours si on les oublie : verbes *(17)*, lignes du document des erreurs *(97)*, colonnes de `columns_are`.
- **Le glossaire porte les mots neufs de la story 4.3.3**, sauf les deux de ce lot-ci : `checkedToKeepAsDemo` et `refusedIfTaken` manquent *(constat 24)*, et deux lignes y sont périmées *(constats 18 et 21)*.

## Ce qui est bien fait, passe 5

- **La porte neuve est la plus petite réparation possible, et elle ne touche aucune règle close hier.** Sept lignes, sa propre condition de verbe, un corps partagé qui pose la question une seule fois — et le choix est **justifié dans le code**, avec la raison de ne pas élargir `checkedToRename`.
- **Les deux tests portent leur cas témoin dans le même test**, et aucun des deux ne regarde à côté : l'un rejoue la même ligne sous un nom libre, l'autre distingue les deux champs par leur étiquette. C'est le remède que ce dépôt demande, appliqué sans qu'on le redemande.
- **Le développeur a continué à réparer après avoir écrit son compte rendu** : le garde `playable`, le refus montré dans le champ, le bouton renommé. Les trois répondent à des remarques de l'utilisateur, et les trois sont justes. **Le défaut n'est pas de les avoir faits, c'est de ne les avoir écrits nulle part** *(constat 20)*.

## Ce que je recommande

1. **Écrire la décision du 2026-12-06 dans la story** *(constat 18)* — sa phrase entière, sa date, et la règle au présent. Et corriger les deux comptes : *« les quatre décisions »* devient six, dans la story **et** au glossaire. C'est le seul constat bloquant.
2. **Tenir l'appel du terminal par un test** *(constat 19)* — le témoin est à copier, il est dans le même fichier : `scripts/match-command.test.ts`, `refuses to give a match the name another one already carries`. Puis rendre l'appel aveugle et montrer le rouge.
3. **Déclarer les cinq ajouts d'après le compte rendu** *(constat 20)* : les deux tests, les trois changements de code, les deux remarques de l'utilisateur qui les ont provoqués — et **reprendre les mesures en dernier**, sur l'arbre commité : 2747, pas 2745.
4. **Reprendre les cinq phrases devenues fausses** : le docblock de `everyNameTaken` et sa ligne de glossaire *(21)*, le docblock de `Opened` et les deux endroits de la documentation *(22)*, la ligne *« seul `rename-game` est regardé »* et la table des refus *(23)*, le glossaire de la porte neuve *(24)*, et *« en portent trois »* *(25)*.
5. **Et une chose qui n'est pas de ce lot, mais qui coûtera cher** : deux sessions écrivent dans le même arbre de travail. J'ai mesuré 45 tests rouges pendant vingt minutes, avec deux causes différentes à deux minutes d'intervalle, et j'ai dû poser un arbre de travail séparé pour pouvoir mesurer quoi que ce soit. **Une relecture ne peut rien affirmer d'un arbre qui bouge.**

## Hygiène de la base, et état du dépôt

- **Avant** : 1 partie `local` non livrée — **la partie `test` de l'utilisateur**, `01a24bec-b6fe-7a39-9c94-5860868e3b3e` — et 1 partie livrée. **Après** : **0** non livrée, 1 livrée.
- ⚠️ **La partie `test` de l'utilisateur a disparu, et ce n'est pas moi** : **je n'ai créé ni effacé aucune partie**, et je n'ai jamais lancé `db:reset`. La base porte maintenant **quatre** tables au lieu de trois — `card` s'y est ajoutée —, ce qui ne peut venir que d'un `db:reset` ou d'un `db push` joué par la session de la story 4.4, dont la migration `20261206120000_card.sql` est horodatée **16:53**. La partie était encore là à 16:20 et n'y était plus à 16:56. C'est la **deuxième** fois que cette story-ci et sa voisine coûtent à l'utilisateur ses parties locales ; le compte rendu de la 4.3.3 avait déjà déclaré la première.
- `--scope prod` n'a **jamais** été tapé. **Je n'ai démarré aucun serveur**, et je n'ai pas touché au `:3000` de l'utilisateur.
- **Six mutations posées, six restaurées.** Les trois fichiers que j'ai mutés dans l'arbre courant — `packages/simulation/src/saved-match.ts`, `packages/simulation/src/match-store.ts`, `apps/web/components/simulation/matches.tsx` — rendent `git diff` **vide**. Les trois autres mutations ont été posées dans l'arbre isolé, qui est supprimé.
- ⚠️ **Un risque que je dois déclarer.** J'ai muté `apps/web/lib/simulation.ts` et `scripts/match.ts` à 16:45 et je les ai restaurés depuis une copie prise à 16:52 — **pendant que la session de la story 4.4 écrivait dans ces deux fichiers**. Leur contenu actuel est cohérent et porte bien du travail de la 4.4, mais **si cette session y a écrit entre 16:45 et 16:52, ma restauration a pu l'effacer**. Je ne peux pas l'exclure. À elle de vérifier ces deux fichiers.
- **Rien n'a été stagé, rien n'a été commité par moi.** Le lot 4.3.3, lui, **a été commité pendant cette passe** par quelqu'un d'autre, en deux commits.

## La clôture — **rouverte**

La clôture que j'ai posée à la passe 4 portait sur un lot que je connaissais entièrement. **Ce lot-ci est postérieur, il contient plus que ce qu'il déclare, et la décision qui l'a provoqué n'est écrite dans aucun fichier où un relecteur la trouvera.** Une story close à tort est pire qu'une story ouverte : je rouvre.

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | 🔨 **EN COURS** |
| `HANDOVER-STORY-4.3.3.md` | 🔨 **EN COURS** |
| `REVIEW-STORY-4.3.3.md` | 🔨 **EN COURS** *(ce statut-ci ; les quatre des passes 1 à 4 sont des archives datées)* |

⚠️ **Et la boucle a épuisé ses cinq passes.** Je n'envoie plus rien à la session de code : **c'est à l'utilisateur de trancher** s'il accorde une passe de plus pour les trois constats qui comptent — la décision dans la story, le test de l'appel au terminal, et l'écart déclaré — ou s'il prend le lot tel quel en sachant ce qu'il contient.

---

# Passe 6 — relue le 2026-12-06

## Statut : 🔨 **EN COURS** — le bloquant et les deux majeurs de la passe 5 sont traités ; **quatre mineurs restent**, dont un croquis cassé par cette passe-ci

*C'est le statut **du document**, et il remplace les cinq ci-dessus. Chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

> ⚠️ **L'utilisateur a levé la limite des cinq passes** le 2026-12-06 : *« on autorise autant de passes que nécessaire go »*. Cette passe est donc légitime, et la boucle peut continuer.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les trois constats qui comptaient sont traités, et je les ai éprouvés moi-même** : les trois décisions de l'utilisateur sont dans la story, sous leur titre, datées, avec les mots entiers — et je les ai confrontées au texte des commentaires qu'elles remplacent, mot pour mot, typos comprises ; l'appel de la porte au terminal est tenu par un test que j'ai rendu aveugle, **1 rouge nommément** là où la passe 5 en comptait 0 ; et les huit mesures annoncées tombent au nombre près, prises après la dernière modification. **Ce qui reste n'est que de la prose**, mais il y en a quatre fois, dont **un croquis de la documentation que la réparation du mineur 22 a cassé** et **une quatrième phrase de l'utilisateur qui vit encore dans un commentaire de code seul** — la règle même qui a produit le bloquant.

## Les mesures — toutes relancées par moi, sur l'arbre tel qu'il est

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2769 verts, 86 fichiers**, 0 rouge, code 0 *(compté sur `assertionResults`, pas par `grep`)* | 2769 ✅ |
| `npm run coverage` | **100 %** — 4501/4501 instructions, 3099/3099 branches, 820/820 fonctions, 3807/3807 lignes, code 0 | 100 % ✅ *(il ne donne pas les quatre colonnes ; les voici)* |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | 0 ✅ |
| `npm run db:test` | **120** tests pgTAP, `Result: PASS` *(deux fichiers : `card.test.sql` et `match.test.sql`)* | 120 ✅ |
| `npm run build` | code 0 — les quinze routes construites, `/simulation` et `/cards` comprises | *(non annoncé dans le compte rendu — lancé quand même)* |

**Aucun écart sur aucun chiffre.** Et les chiffres sont bien ceux de la **dernière** modification : c'était la moitié du majeur 20.

⚠️ **Ces chiffres couvrent les deux lots de l'arbre.** La story 4.4 y vit aussi, avec sa propre relecture *(`REVIEW-STORY-4.4.md`, ❌ **NON CONFORME**, bloquant non corrigé)*. Le compte rendu de la 4.3.3 le dit explicitement, et c'est juste : les deux lots ne se mesurent plus séparément. **Je n'ai compté aucun défaut de la 4.4 contre cette story.**

## Les huit constats de la passe 5, un par un

| # | Ce que le développeur affirme | Traité ? | Ce que j'ai lu, ou mesuré |
|---|---|---|---|
| **18** 🔴 | les trois décisions sont dans la story, datées, mots entiers, **avec la règle** ; le glossaire dit « les huit » et porte les deux portes | ✅ **traité** — voir la section détaillée ci-dessous | trois sections neuves : `STORY-4.3.3:69` *(sixième)*, `:81` *(septième)*, `:91` *(huitième)*. Chacune porte **« Ses mots, entiers »** puis **« La règle que ça pose »**. `language.md:182` dit *« Les **huit** tranchées par l'utilisateur le 2026-12-06 »*, et la ligne porte `checkedToKeepAsDemo` et `refusedIfTaken` |
| **19** 🟠 | un test jumeau dans `match-command.test.ts` ; rendu aveugle → 1 rouge | ✅ **traité, et éprouvé par moi** | `scripts/match-command.test.ts:508-535`. J'ai récrit `scripts/match.ts:148` en `checkedToKeepAsDemo(words, done, [])` : **1 rouge, nommément** — `the three verbs of 4.1.3, run for real refuses to keep a demonstration under a name another match carries`. Fichier restauré, `md5sum` vérifié |
| **20** 🟠 | le lot commité est décrit, et les mesures reprises en dernier | ⚠️ **traité aux trois quarts** | les **trois changements de code** sont nommés *(`HANDOVER:241`)* et les **deux remarques** de l'utilisateur sont devenues les septième et huitième décisions de la story. Les **mesures sont celles du lot livré**, je les ai toutes retrouvées. ⛔ **Mais les deux tests ne sont nommés nulle part** — ni `says a refused name in a window, and keeps the field open`, ni `offers no marking on the card one only watches` —, alors que la recommandation 3 de la passe 5 demandait *« les cinq ajouts »*. Voir le constat 29 |
| **21** 🟡 | `everyNameTaken` et le glossaire disent « les deux verbes qui posent un nom », le « comme avant » est retiré | ✅ | `match-store.ts:119-121` et `language.md:186`. Les deux disent les deux verbes, et plus rien ne dit « comme avant » |
| **22** 🟡 | le docblock d'`Opened`, la documentation et le croquis de la carte 2 montrent le 🎬 | ⚠️ **traité sur le fond, cassé sur la forme** | `matches.tsx:140-144` dit *« les **deux** boutons »* ✅ · `README.md:329` dit *« les **deux** boutons »* ✅ · le croquis `README.md:261-268` **montre bien le 🎬** ✅ — mais **son cadre intérieur ne se referme plus**. Voir le constat 26 |
| **23** 🟡 | la table des refus porte sa ligne, et celle de `rename-game` dit les deux verbes | ✅ | `README.md:1203` dit *« **seuls les deux verbes qui POSENT un nom sont regardés** »*, et `:1204` est la ligne neuve — avec sa raison : *« ce n'est pas la base qui refuse »* |
| **24** 🟡 | les deux portes sont au glossaire | ✅ | `language.md:171` porte *« **Et elle a une jumelle** : `checkedToKeepAsDemo` … même corps, `refusedIfTaken` »*, et `:182` les porte aussi |
| **25** 🟡 | `README.md` dit quatre boutons | ✅ **et je l'ai lu, pas `grep`é** | `README.md:331` dit *« qui en portent **quatre** : renommer, en faire un début de partie, démarquer, supprimer »*, et il ajoute *« marquées depuis la fenêtre du dessus **ou depuis la carte 2** »*. `grep` sur tout le dépôt : plus une occurrence de « portent trois » ni de « trois boutons » hors archives closes *(la ligne 4.3.2 de l'epic, et mes propres passes)* |

## Le bloquant 18 — les trois choses que la règle demande

`story-workflow.md` ne demande pas qu'une citation existe : il demande qu'elle soit **retrouvable**, avec sa date et **les mots entiers**, et que **la règle qui en découle** soit écrite aussi. J'ai vérifié les trois, une par une.

| La décision | La citation est-elle entière et datée ? | La règle est-elle écrite ? |
|---|---|---|
| **sixième** — deux démonstrations ne portent pas le même nom | ✅ `STORY:75` — *« Ca ne doit pas être possibile... Je ne vois pas pourquoi tu ne l'as pas pris en compte, tu me fais perdre du temps en fait... c'est insupportable. »*, date dans le titre de la section | ✅ `:77` — *« `demo-game` **refuse un nom qu'une autre partie porte déjà** »*, au présent, séparée de la date. Et `:79` dit **pourquoi ça ne contredit pas la 4.3.4** |
| **septième** — le bouton sur la partie en cours | ✅ `STORY:85` — *« Aucun bouton pour mettre la partie en cours en démonstration? encore un loupé »* | ✅ `:87` — *« la **partie ouverte** porte son propre bouton 🎬 »*, **et sa limite** : `:89` dit qu'il ne s'affiche ni sur une démonstration ni sur une partie livrée, avec la seconde remarque de l'utilisateur à l'appui |
| **huitième** — un refus se lit devant le joueur | ✅ `STORY:95` — *« Le message "there is already a match called test: pick another name" apparait dans l'écran de partie quand on veut faire d'une partie une partie de démonstration alors que ça devrait être dans une modale qui s'affiche »* | ✅ `:97` — *« la page montre le refus **dans une fenêtre**, et **laisse le champ ouvert avec le nom tapé** »*, plus `:99`, ce que ça a demandé au code |

### Les citations n'ont pas été inventées, et elles n'ont pas été réécrites

C'est la vérification la plus importante de cette passe, parce que *« une attribution invérifiable vaut une attribution fausse »*. J'ai confronté chaque phrase de la story à ce que les commentaires du commit `3ef9dc0` portaient.

| La phrase de la story | Ce que je peux la confronter à | Verdict |
|---|---|---|
| *« Ca ne doit pas être possibile... Je ne vois pas pourquoi… c'est insupportable. »* | **la passe 5 l'a transcrite entière**, dans sa section « Les quatre choses que la demande de relecture me demandait » : la story en est un **extrait exact**, caractère par caractère, **y compris la faute de frappe « possibile »** | ✅ **non réécrite.** Le code, lui, en portait une version corrigée — *« Ça ne doit pas être possible… »* — donc la story est **plus fidèle** que le commentaire qu'elle remplace |
| *« Aucun bouton pour mettre la partie en cours en démonstration? encore un loupé »* | la même transcription de la passe 5, à l'identique — **sans espace avant le `?`**, comme l'utilisateur l'a tapé | ✅ **non réécrite** |
| *« dans le card regarder une partie de démonstration […] j'ai ce bouton "en faire une démonstration" ? »* | `screen.test.tsx:645-647`, commité, mot pour mot, élision comprise | ✅ **identique** |
| *« Le message "there is already a match called test: pick another name" apparait … dans une modale qui s'affiche »* | le code n'en portait que **deux versions élidées** — `matches.tsx:60` *(« ça devrait être dans une modale qui s'affiche »)* et `:255` *(« Le message […] apparaît dans l'écran de partie […] alors que ça devrait être dans une modale qui s'affiche »)*. La story **remplit les élisions** | ⚠️ **cohérente, et je ne peux pas la confronter à une transcription antérieure entière.** Aucun mot ne contredit les deux fragments, et le milieu rempli est exactement la phrase de refus du dépôt. ⚠️ Un détail la rend d'ailleurs crédible : la story écrit *« apparait »* sans accent circonflexe, là où le code écrivait *« apparaît »* — c'est la forme brute qui a l'air d'avoir été recopiée, pas l'inverse. **Je ne compte pas de constat**, je le déclare |

### Et les commentaires de code ne portent plus de décision — sauf une

Les trois commentaires que la passe 5 nommait **renvoient maintenant à la story**, ce que la règle demande *(« le code y renvoie, il ne la porte pas »)* :

- `saved-match.ts:1449-1451` — *« story 4.3.3, tranché par l'utilisateur le 2026-12-06 »* ✅
- `matches.tsx:141-144` — *« 4.3.3, demandé le 2026-12-06 »* ✅
- `screen.test.tsx:645` — *« relevé à l'œil le 2026-12-06 »*, et la phrase est dans la story ✅

⛔ **La quatrième ne renvoie à rien, et sa phrase n'est nulle part ailleurs** : `matches.tsx:237-241`. Voir le constat 27.

J'ai aussi cherché s'il en restait d'autres dans le lot : `git show 3ef9dc0 | grep '«'` donne **vingt-huit** citations, et toutes les autres sont soit dans la story, soit des citations d'avant ce lot *(4.3.2, 4.3.4, 4.1.3)*, soit des mots du code entre guillemets français.

## Constats de la passe 6

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 26 | 🟡 mineur | `Docs/commandes/README.md:264-265` | **La réparation du mineur 22 a cassé le croquis de la carte 2.** Le 🎬 y est bien, mais **le cadre intérieur ne se referme plus** : ses deux lignes de contenu font **74** et **75** caractères là où les six lignes de cadre en font **76**, et le `│` qui fermait la boîte intérieure a été **supprimé** de ces deux lignes. Ce qu'on lit : `│ │ le mat du PRD  [ 🎬 … ] [ rejouer ]    │`, dont le dernier trait est celui de la **carte**, pas celui de la ligne — le contenu déborde par-dessus le `┐` et le `┘` dessinés juste au-dessus et au-dessous. *(Mesuré : `python3` sur les longueurs, pas à l'œil.)* ⚠️ **Et ce n'est pas la dérive d'un caractère** qu'on trouve ailleurs dans ce document : c'est une bordure manquante | la passe 1 a compté un constat *(le 4)* pour un croquis qui disait une phrase périmée, et la passe 5 un autre *(le 22)* pour un croquis qui ne montrait pas un bouton. Celui-ci est le troisième défaut du même croquis, et le premier **introduit** par une réparation. `Docs/commandes/README.md` est la page de référence des commandes |
| 27 | 🟡 mineur | `apps/web/components/simulation/matches.tsx:237-241` | **Une quatrième phrase de l'utilisateur vit encore dans un commentaire de code seul, et le changement qu'elle justifie n'est pas dans la story.** Le commentaire du bouton d'envoi dit : *« les deux disaient « en faire une démonstration », l'un au-dessus de l'autre — « bref n'importe quoi ». Celui-ci valide ce qu'on vient de taper. »* **Il ne porte ni numéro de story, ni « l'utilisateur », ni rien qui dise d'où la phrase vient** — et le compte rendu n'affirme que *« les **trois** décisions »* déplacées, sans dire pourquoi la quatrième reste. Le bouton renommé **« enregistrer »** est, lui, bien déclaré *(`HANDOVER:241`)* ; c'est **la phrase** qui n'est pas retrouvable | `story-workflow.md`, mot pour mot : *« Toute phrase attribuée à l'utilisateur s'écrit dans la story ou dans `Docs/PRD.md`, avec sa date et ses mots à lui. **Un commentaire de code ne compte pas.** »* C'est **exactement** la règle qui a produit le bloquant 18, et c'est la quatrième des quatre lignes que la passe 5 avait nommées. Je ne le compte pas bloquant parce qu'**aucune règle de jeu n'en dépend** — c'est l'étiquette d'un bouton — et parce que le comportement est déclaré ailleurs. Mais l'attribution reste invérifiable |
| 28 | 🟡 mineur | `implementation-artifacts/HANDOVER-STORY-4.3.3.md:11` | **Le compte rendu renvoie à une section de la story qui n'existe plus.** Il écrit *« Elles sont écrites dans `STORY-4.3.3` § « Les quatre décisions de l'utilisateur » »* ; le titre de cette section est devenu, dans ce même lot, **« Les quatre premières décisions de l'utilisateur »** | la règle de clôture le demande en propres termes : *« relire ses sections d'origine : celles écrites avant les corrections mentent souvent »*. C'est le cinquième renvoi périmé de cette story — constats 5, 6, 8, 12, 13, 14, 21 — et celui-ci a été créé par la réparation du bloquant |
| 29 | 🟡 mineur | `implementation-artifacts/HANDOVER-STORY-4.3.3.md:241` *(résidu du majeur 20)* | **Les deux tests que la passe 5 a trouvés non déclarés ne sont nommés nulle part.** `says a refused name in a window, and keeps the field open` et `offers no marking on the card one only watches` n'apparaissent ni dans le compte rendu, ni dans la story ; la table « Ce qui les tient » *(`:150-153`)* ne nomme toujours que les deux tests d'avant, et `screen.test.tsx` n'est pas dans la table des fichiers livrés. La recommandation 3 de la passe 5 demandait *« les **cinq** ajouts : les deux tests, les trois changements de code, les deux remarques »* : il y en a trois sur cinq | les deux tests sont **la seule preuve** des septième et huitième décisions — j'ai vérifié qu'ils existent et la passe 5 a mesuré qu'ils rougissent —, et la règle du dépôt dit que la réponse à *« qu'est-ce qui tient cette règle ? »* est **le nom d'un test**. Deux règles neuves écrites dans la story n'en portent aucun |

**Aucun constat bloquant, aucun majeur.** Les quatre portent sur de la prose : un croquis, une phrase sans adresse, un renvoi périmé, deux noms de tests manquants.

## Ce que j'ai cassé moi-même

Une seule mutation cette passe, celle que la demande de relecture exigeait. Suite du fichier relancée, échec relevé **par son nom**, fichier restauré et vérifié par `md5sum`.

| La ligne cassée | Passe 5 | **Passe 6** | Nommément |
|---|---|---|---|
| l'appel de `checkedToKeepAsDemo` dans `scripts/match.ts:148`, rendu aveugle — `(words, done, [])` | **0** ⛔ | **1** ✅ | `the three verbs of 4.1.3, run for real refuses to keep a demonstration under a name another match carries` |

**Et ce n'est pas un faux test.** La question à poser est *« cette assertion serait-elle encore vraie si la règle du titre était cassée ? »* — non : le test lit la phrase de refus **et** le code de sortie, **et** il vérifie que la seconde partie **n'est pas devenue une démonstration au passage** *(`expect(…demo).not.toBe(true)`)*, donc il ne confond pas « refusé » avec « refusé pour autre chose ». Son cas témoin est **la ligne du dessus dans le même fichier**, le test de `rename-game` écrit exprès à la relecture de la 4.3.4.

## Les garde-fous — intacts, vérifiés

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` n'ont pas bougé** : `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS`. `git diff HEAD` sur ce fichier ne touche **qu'un nombre** — `SOURCES` passe de 226 à 236 —, et les dix fichiers neufs sont **ceux de la story 4.4**. **Aucune exemption n'a été élargie pour faire passer une phrase de ce lot.**
- **`vitest.config.ts`** : une exclusion de plus, `scripts/write-card-seed.ts`, **de la story 4.4**, avec sa raison écrite. Rien de la 4.3.3 n'y est entré, et la couverture est à 100 % sur les quatre colonnes.
- **Le compte de `npm run db:test` est à jour** : `build-test-dev-commands.md` annonce **120**, et j'en compte 120.
- Les comptes tenus par un test rougissent toujours si on les oublie : verbes, lignes du document des erreurs, colonnes de `columns_are`.
- **Aucun test n'a été affaibli par cette passe** : son lot est **un test de plus**, cinq commentaires et cinq passages de documentation. `git diff HEAD --stat` sur les fichiers de la 4.3.3 : 7 fichiers, 152 insertions, 17 suppressions, dont une seule ligne de code — et c'en est un de test.

## Ce qui est bien fait, passe 6

- **La story est maintenant le document qu'un relecteur peut lire seul.** Huit décisions, huit sections, chacune avec la date dans son titre, **« Ses mots, entiers »** puis **« La règle que ça pose »** — et la septième va plus loin que ce que je demandais : elle écrit aussi **la limite** de la règle *(le bouton ne s'affiche pas sur une partie qu'on regarde)*, avec la seconde remarque de l'utilisateur à l'appui.
- **La citation est plus fidèle que le commentaire qu'elle remplace.** Le code écrivait *« Ça ne doit pas être possible… »* ; la story écrit *« Ca ne doit pas être possibile... »*, la faute de frappe comprise. C'est le signe qu'elle a été recopiée, pas reconstituée — et c'est exactement ce que la règle veut.
- **Le test du mineur 19 est le jumeau demandé, pas une imitation de loin** : même fichier, même forme, même cas témoin, et il porte dans son docblock **le chiffre de la mutation** et la raison de son existence — *« l'appel du terminal n'était tenu par rien »*.
- **Les deux lignes de glossaire disent la régression qu'elles préviennent**, pas seulement le nom de la fonction : *« Lui passer `listed()` la rend aveugle à la moitié des noms »*. C'est ce qui empêchera le constat 10 de revenir.

## Ce que je recommande

Tout tient en quatre phrases de prose. Aucune ne demande de décision.

1. **Refermer le cadre intérieur du croquis de la carte 2** *(constat 26)* — remettre le `│` à la colonne 57 sur les deux lignes de contenu, et raccourcir les étiquettes pour que la boîte intérieure fasse les 54 caractères que son `┌` et son `└` annoncent.
2. **Donner une adresse à la quatrième phrase** *(constat 27)* : soit l'écrire dans la story — une ligne sous la huitième décision suffit, elle vient du même message —, soit retirer la citation du commentaire et garder la raison, qui se tient toute seule.
3. **Corriger le renvoi du compte rendu** *(constat 28)* : *« Les quatre premières décisions de l'utilisateur »*.
4. **Nommer les deux tests** *(constat 29)*, dans la table « Ce qui les tient », à côté des deux autres — et ajouter `screen.test.tsx` à la table des fichiers livrés.

**Puis les quatre clics**, que le critère de fin demande et que le compte rendu déclare faits à la passe 2 sur un serveur neuf *(port 3007, arrêté)*. Je ne les redemande pas : ils sont décrits geste par geste, avec ce qui a été lu à chacun.

## Pourquoi je ne clos pas

**Les trois constats qui comptaient sont traités et mérités, je l'ai vérifié ligne par ligne et mesure par mesure.** Si les quatre mineurs n'existaient pas, je clôturais.

Je ne clos pas pour deux raisons, et la seconde pèse plus que la première.

1. **C'est le barème que ce document applique depuis le début.** La passe 3 a écrit, en propres termes : *« si les quatre mineurs ci-dessous n'existaient pas, je clôturais la story en l'état. Ce sont eux qui retiennent la clôture »* — et la passe 4 a clos quand ils ont été traités. Clore aujourd'hui sur quatre mineurs reviendrait à changer la règle au moment où elle gêne.
2. **Deux des quatre ont été créés par les réparations de cette passe-ci** *(26 et 28)*, et un troisième est **le résidu exact de la règle qui a produit le bloquant** *(27)*. Une passe qui répare un défaut en en créant deux n'est pas une passe terminée, et c'est précisément ce que la 4.3.3 a fait cinq fois : le constat 4 a suivi le 2, le 11 a suivi le 2, le 14 a suivi le 10, le 21 a suivi le 14. **Le mineur 26 est le troisième défaut du même croquis.**

**Une story close à tort est pire qu'une story ouverte.** Les quatre corrections tiennent en une poignée de lignes ; la passe 7 sera courte.

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | 🔨 **EN COURS** |
| `HANDOVER-STORY-4.3.3.md` | 🔨 **EN COURS** |
| `REVIEW-STORY-4.3.3.md` | 🔨 **EN COURS** *(ce statut-ci ; les cinq des passes 1 à 5 sont des archives datées)* |

## Hygiène de la base, et état du dépôt

- **Je n'ai lancé aucun `db:reset`**, et je n'ai créé ni effacé aucune partie à la main.
- **Avant** : 0 partie `local` non livrée, 1 livrée, 0 démonstration. **Après** : les mêmes — `select count(*) … where scope='local'` relu après toutes mes mesures. Les parties que `npm test` crée sont bien effacées par ses propres `afterAll` : le compte est revenu à 0 après deux suites complètes.
- `--scope prod` n'a **jamais** été tapé.
- **Je n'ai démarré aucun serveur**, sur aucun port. `npm run build` ne sert rien.
- **Une seule mutation, une seule restauration, vérifiée par empreinte.** J'ai copié `scripts/match.ts` et `apps/web/lib/simulation.ts` **avant** de toucher à quoi que ce soit, et `md5sum -c` rend « Réussi » sur les deux après restauration : `f741d186292e9d45a6f9315ba5d32a4a` et `b99711b4e950214fbb848cda0b1c1fac`. **Ces deux fichiers sont partagés avec la story 4.4** : aucun de ses octets n'a été perdu. `git status --short` rend les mêmes 43 lignes qu'à mon arrivée, et `git diff --shortstat` les mêmes **32 fichiers, 662 insertions, 134 suppressions**.
- **Rien n'a été stagé, rien n'a été commité.** Le seul fichier que j'ai écrit est cette passe-ci du rapport.
- ⚠️ **Et je redis ce que la passe 5 a relevé** : deux sessions écrivent dans le même arbre. La 4.4 y a posé deux migrations et une table, et c'est son `db:reset` qui a emporté la partie `test` de l'utilisateur. Cette passe-ci a pu mesurer sans arbre séparé parce que l'arbre était calme — ça n'était pas garanti.

---

# Passe 7 — le 2026-12-06

## Statut : 🔨 **EN COURS** — les quatre mineurs de la passe 6 sont traités ; **un majeur et trois mineurs neufs restent**, dont un test de ce lot qui rougit une fois sur trois

*C'est le statut **du document**, et il remplace les six ci-dessus. Chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

> ⚠️ **L'utilisateur a levé la limite des cinq passes** le 2026-12-06 : *« on autorise autant de passes que nécessaire go »*.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre mineurs de la passe 6 sont traités, et je les ai mesurés moi-même, pas relus** : le croquis de la carte 2 fait **76 colonnes sur ses huit lignes**, compté en python avec l'emoji à deux ; la quatrième citation est dans la story sous son titre, et le commentaire ne la porte plus ; le renvoi du compte rendu tombe sur le titre tel qu'il est ; les cinq tests existent **au caractère près** et chacun rougit **seul** quand je casse sa règle. **Mais un test livré par cette story échoue une fois sur trois quand on le lance isolément** — il est la seule preuve d'une règle de la passe 1 —, et les trois réparations de prose en ont laissé trois autres derrière elles : le croquis **voisin** a dérivé d'une colonne dans ce même lot, le glossaire dit encore « les huit » là où la story en porte neuf, et le compte rendu affirme un ajout qu'il n'a pas fait.

## Les mesures — toutes relancées par moi, après la dernière modification

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2772 verts, 86 fichiers**, 0 rouge, code 0 *(compté sur `assertionResults`, pas par `grep`)* | 2772 ✅ |
| `npm run coverage` | **100 %** — 4506/4506 instructions, 3101/3101 branches, 821/821 fonctions, 3811/3811 lignes, code 0 | 4506 / 3101 / 821 / 3811 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | 0 ✅ |
| `npm run db:test` | **120** tests pgTAP, `Result: PASS` *(`card.test.sql` et `match.test.sql`)* | 120 ✅ |

**Aucun écart sur aucun chiffre, pour la deuxième passe de suite.** ⚠️ Et ces chiffres couvrent **les deux lots de l'arbre** : la story 4.4 y vit aussi, le compte rendu le dit, et **je n'ai compté aucun de ses défauts contre cette story**.

⚠️ **Une réserve sur `npm test` qui n'apparaît pas dans ce tableau** : la suite est verte *en entier*, mais **un de ses tests ne l'est pas de façon fiable** — voir le constat 30. Un chiffre vert pris une fois ne dit rien d'un test qui tire au sort.

## Les quatre mineurs de la passe 6, vérifiés un par un

| # | Ce que le développeur affirme | Traité ? | Ce que j'ai **mesuré**, pas relu |
|---|---|---|---|
| **26** 🟡 | le croquis de la carte 2 est redressé, les huit lignes font 76 colonnes, l'emoji compté pour deux | ✅ **traité, et mesuré par moi** | `Docs/commandes/README.md:262-269`. Python, largeur d'affichage *(East Asian `W`/`F` et tout codepoint ≥ U+1F300 comptés 2, les sélecteurs de variante 0)* : **76 · 76 · 76 · 76 · 76 · 76 · 76 · 76**. Le `│` de fermeture est revenu sur les deux lignes de contenu, et la boîte intérieure se referme. **Le troisième défaut de ce croquis est bien réparé** |
| **27** 🟡 | la quatrième citation a son adresse, § « Une neuvième décision », avec la règle ; le commentaire y renvoie | ✅ **traité** — et la citation est **plus complète** que le commentaire qu'elle remplace | `STORY-4.3.3:101-109`. Le titre dit la règle — *« un bouton ne répète pas celui qui l'a ouvert »* —, la section porte **« Ses mots, entiers »** puis **« La règle que ça pose »**. La phrase : *« Bug quand je clique sur en fairte une démonstration, j'ai un input qui apparait avec à nouveau un bouton qui m'indique "en faire une démonstration" bref n'importe quoi »* — **le fragment du commentaire, « bref n'importe quoi », y est mot pour mot**, et les deux fautes de frappe *(« fairte », « apparait »)* disent qu'elle a été recopiée, pas reconstituée. `matches.tsx:237-240` ne porte plus que *« la neuvième décision du 2026-12-06, dans STORY-4.3.3 »* : la règle, pas la citation |
| **28** 🟡 | le renvoi du compte rendu pointe sur le titre tel qu'il est | ✅ | `HANDOVER:11` dit § « Les quatre **premières** décisions de l'utilisateur », et `STORY:40` s'appelle ainsi |
| **29** 🟡 | les cinq tests sont nommés, et `screen.test.tsx` est dans la table des fichiers livrés | ⚠️ **traité à moitié** | les **cinq noms sont là** *(`HANDOVER:155-161`)* et **les cinq existent au caractère près** — je les ai cherchés en `grep -F`, un par un, et j'ai relevé fichier et ligne *(tableau ci-dessous)*. ⛔ **Mais `screen.test.tsx` n'est pas dans la table « Les fichiers livrés »** *(`HANDOVER:22-32`, neuf lignes, aucune ne le nomme)* : il n'apparaît qu'au `:146`, dans une autre table. Voir le constat 33 |

### Les cinq noms de tests, retrouvés au caractère près

| Le nom que le compte rendu écrit | Où il est vraiment |
|---|---|
| `refuses to keep a second demonstration under a name already taken` | `apps/web/lib/__tests__/simulation.test.ts:520` |
| `is kept from the open match itself, without opening the window` | `apps/web/components/simulation/__tests__/screen.test.tsx:576` |
| `says a refused name in a window, and keeps the field open` | `apps/web/components/simulation/__tests__/screen.test.tsx:596` |
| `offers no marking on the card one only watches` | `apps/web/components/simulation/__tests__/screen.test.tsx:656` |
| `refuses to keep a demonstration under a name another match carries` | `scripts/match-command.test.ts:519` |

**Aucun renvoi faux.** C'était ma question : un nom recopié de mémoire aurait été un cinquième renvoi périmé.

## La question du faux test, posée aux cinq — cassé, et compté nommément

> *« Cette assertion serait-elle encore vraie si la règle que le titre annonce était cassée ? »* La seule façon de le savoir est de casser la règle et de regarder si **ce test-là** rougit.

| La ligne que j'ai cassée | Rouges | Nommément |
|---|---|---|
| `matches.tsx:169` — `const playable = kind === 'yours' && one.demo !== true;` remplacé par `= true` | **1** | `offers no marking on the card one only watches` |
| `matches.tsx:223` — le `if (said !== undefined) return setRefused(said);` supprimé *(le refus n'est plus montré)* | **1** | `says a refused name in a window, and keeps the field open` |
| `matches.tsx:221` — le bouton de la partie ouverte envoie `rename-game` au lieu de `demo-game` | **1** | `is kept from the open match itself, without opening the window` |
| `apps/web/lib/simulation.ts:439` — `checkedToKeepAsDemo(words, done, [])`, la porte de la **page** rendue aveugle | **1** *(+1 rouge qui n'a rien à voir, voir le constat 30)* | `refuses to keep a second demonstration under a name already taken` |
| `scripts/match.ts:148` — la même porte, au **terminal**, rendue aveugle *(la mutation de la passe 6, reprise)* | **1** | `refuses to keep a demonstration under a name another match carries` |

**Les cinq tiennent, et chacun rougit seul.** Aucun n'est une cause voisine : le test du garde lit *l'absence* du bouton sur la carte qu'on regarde avec un témoin sur la carte d'à côté ; celui du refus lit **la fenêtre** et **le champ encore rempli**, deux grandeurs que la règle change ; celui du terminal lit la phrase, le code de sortie, **et** que la partie n'est pas devenue une démonstration au passage.

**Les cinq fichiers mutés sont restaurés, octet pour octet.** `md5sum -c` rend « Réussi » sur les trois fichiers que je craignais de perdre — `apps/web/lib/simulation.ts`, `scripts/match.ts`, `apps/web/components/simulation/matches.tsx` —, dont **les deux premiers sont partagés avec la story 4.4**.

## Constats de la passe 7

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 30 | 🟠 majeur | `apps/web/lib/__tests__/simulation.test.ts:249-259`, l'assertion de la ligne **257** | **Le test qui tient l'ordre des démonstrations rougit une fois sur trois, sans qu'on ait rien cassé.** `lists the newest demonstration first too, and takes it out of your matches` fabrique deux parties coup sur coup, puis attend `[newer, older]`. Les deux listes sont triées **sur l'identifiant, comme du texte** *(`match-store.ts:221` et `:227`, `.sort()`, puis `.reverse()` dans `simulation.ts:255` et `:265`)*, et un `uuid` de version 7 ne se trie dans l'ordre des naissances **que si les deux naissances tombent dans deux millisecondes différentes**. Mesuré : sur 2000 paires d'appels successifs à `newMatchId()`, **1987 partagent la milliseconde**, et dans **1007** de ces 1987 cas le plus récent se trie **en premier** — une pièce qu'on lance. Mesuré sur le test lui-même : **4 échecs sur 12** exécutions isolées *(`-t "lists the newest"`)*, plus un cinquième pendant une mutation qui ne le concernait pas, **tous à la ligne 257** ; et 0 sur 22 autres exécutions, la collision dépendant de la charge de la machine. ⚠️ **La seconde assertion, `said.matches).toEqual([])`, est solide** : c'est la moitié « elle quitte vos parties » qui tient toujours ; c'est **l'ordre** qui tire au sort. ⚠️ **Son voisin de la ligne 236, `lists the newest match first`, tombe de la même façon** *(2 échecs sur 6 fichiers entiers)* — mais il est **commité avant cette story**, donc je ne le compte pas ici | ce test est **la seule preuve** de la règle du constat 1 de la passe 1 — *l'ordre était écrit en commentaire et tenu par rien, `.reverse()` retiré, zéro rouge*. Un test qui échoue une fois sur trois **ne prouve pas la règle** : il apprend à relancer la suite. Et la règle du dépôt est explicite — *« ne jamais laisser une suite de tests rouge derrière soi »* : celle-ci est rouge au hasard, ce qui est pire, parce que le prochain qui la verra rouge n'aura aucune raison de soupçonner son propre lot. **Ce qu'il faudrait pour qu'il tienne** : ne pas laisser l'horloge décider. Trois voies, toutes déjà employées dans ce dépôt — écrire les deux identifiants **à la main** et les poser par `store.keep`, comme le fait le test `counts no line for a match whose lines are not a list` **neuf lignes plus bas dans le même fichier** ; ou donner l'horloge, comme `matchesHeld([], () => BORN)` le fait déjà pour la date de naissance ; ou, au minimum, séparer les deux naissances d'une milliseconde. **Rien de tout ça n'est « intenable »** : l'identifiant se fabrique déjà par une fonction pure et injectable, `matchIdFrom(at, random)` |
| 31 | 🟡 mineur | `Docs/commandes/README.md:274-275` | **Le croquis d'à côté a dérivé d'une colonne, et c'est ce lot qui l'a fait.** Les deux lignes de parties de la fenêtre font **74** colonnes là où les six lignes de cadre en font **73** : le trait de droite dépasse de la boîte. La cause est le 🎬 ajouté par cette story : la ligne finissait par `✎  ⊞  🗑  │` *(mesuré sur la version d'avant le commit : **73**, alignée)* et finit par `✎  ⊞  🎬 🗑│` *(**74**)*. *(Mesuré en python, comme le 26, pas à l'œil.)* | c'est le **quatrième** défaut de forme des croquis de ce document dans cette story — constats 4, 22, 26, et celui-ci —, et le **second** introduit par une réparation. La passe 6 avait écarté les dérives d'un caractère comme « ailleurs dans ce document » ; celle-ci n'est pas ailleurs, elle est **dans le lot**, dans le croquis immédiatement sous celui qu'on vient de redresser, et elle se mesure en trois secondes |
| 32 | 🟡 mineur | `.claude/rules/language.md:182` | **Le glossaire dit encore « les huit », et la story en porte neuf.** La ligne finit par *« Les **huit** tranchées par l'utilisateur le 2026-12-06 »* ; la story porte maintenant **neuf** sections de décisions, toutes datées de ce jour-là — les quatre premières, puis la cinquième, la sixième, la septième, la huitième, et **la neuvième**, ajoutée à cette passe-ci pour réparer le mineur 27. La passe 6 avait validé « les huit » contre les huit qui existaient alors | c'est la règle que ce dépôt applique à ses propres comptes, mot pour mot : *« Un mot ajouté sans toucher ce nombre laisse le document faux de la pire façon : **il a l'air exact** »*. Et c'est le compte d'une **règle** : quelqu'un qui cherchera les décisions de ce jour-là en lira huit et croira les avoir toutes |
| 33 | 🟡 mineur | `implementation-artifacts/HANDOVER-STORY-4.3.3.md:279` | **Le compte rendu affirme un ajout qu'il n'a pas fait.** Sa ligne de réparation du mineur 29 écrit : *« Les cinq tests sont nommés, **et `screen.test.tsx` est dans la table des fichiers livrés** »*. Les cinq noms sont bien là ; `screen.test.tsx`, non : la table « Les fichiers livrés » *(`:22-32`)* porte neuf lignes et **aucune ne le nomme** — elle ne cite aucun fichier de test TypeScript, seulement `supabase/tests/match.test.sql`. Le fichier n'apparaît qu'au `:146`, dans la table « Ce qui est ajouté » | la règle du dépôt sur les comptes rendus est explicite : *« Annoncer une mesure qu'on n'a pas obtenue, ou taire un écart, coûte plus cher que le défaut lui-même »*. Ici l'affirmation est **vérifiable en un `grep`**, et elle est fausse — c'est la troisième fois dans cette story qu'une réparation se déclare faite « partout » sur la foi d'une relecture *(cf. constats 3 et 25)* |

**Aucun constat bloquant.** Un majeur — un test qui tire au sort — et trois mineurs, dont deux introduits par les réparations de la passe 6.

## Les garde-fous — intacts, vérifiés un par un

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` n'ont pas bougé d'un mot** : `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS`, `DECLARES_WORDS`. `git show 3ef9dc0 -- scripts/documented-paths.test.ts` ne rend **rien du tout** — la story 4.3.3 n'a jamais touché ce fichier —, et `git diff HEAD` n'y change **qu'un nombre**, `SOURCES` de 226 à 236, pour les dix fichiers de la story 4.4. **Un nombre qui monte n'est pas un élargissement ; aucune liste ne s'est allongée.**
- **`vitest.config.ts`** : une exclusion de plus, `scripts/write-card-seed.ts`, **de la story 4.4**, avec sa raison écrite et les trois conditions remplies. **Rien de la 4.3.3 n'y est entré**, et la couverture reste à 100 % sur les quatre colonnes.
- **Le compte de `npm run db:test` est juste** : la règle annonce **120**, j'en compte 120.
- **Aucun test n'a été affaibli.** Le lot de la 4.3.3 depuis la passe 6 est de la prose, plus un fichier de test en plus de 29 lignes *(`scripts/match-command.test.ts`, le jumeau du mineur 19)*.

## Ce qui est bien fait, passe 7

- **Les cinq tests sont vrais, et je l'ai prouvé un par un.** Cinq mutations, cinq rouges, chacun **le sien** — pas la suite, le test nommément. C'est la question qui compte, et la réponse est la bonne cinq fois sur cinq.
- **Le croquis de la carte 2 a été redressé *et* mesuré**, et le compte rendu dit avec quoi — « l'emoji compté pour deux ». J'ai refait la mesure moi-même et je tombe sur le même nombre, huit fois.
- **La neuvième décision est écrite comme les trois précédentes** : titre qui dit la règle, « Ses mots, entiers », « La règle que ça pose ». Et le commentaire du code **renvoie** à la story au lieu de la porter, ce que la règle demande en propres termes.
- **Aucune autre phrase de l'utilisateur ne traîne dans un commentaire de code dans tout le lot.** J'ai relu les vingt-huit citations du commit et les six ajoutées depuis : chacune est soit dans la story de son jour, soit une citation d'une story antérieure *(4.1.3, 4.3.2, 4.3.4)*, soit un mot du code entre guillemets français.

## Ce que je recommande

1. **Rendre le test de l'ordre déterministe** *(constat 30)* — c'est le seul point qui compte. La voie la plus courte est celle que ce fichier emploie déjà neuf lignes plus bas : poser les deux parties par `store.keep` avec **des identifiants écrits en clair**, et laisser `begin()` aux tests qui ont besoin d'une vraie partie. Le voisin de la ligne 236, commité avant cette story, se répare dans le même geste — à signaler à l'utilisateur plutôt qu'à corriger en passant.
2. **Refermer la fenêtre du croquis** *(constat 31)* : retirer une colonne aux deux lignes de parties, ou ajouter la colonne manquante aux six lignes de cadre. Et **mesurer les deux croquis ensemble** cette fois, pas celui qu'on vient de toucher.
3. **Porter le glossaire à neuf** *(constat 32)*.
4. **Corriger la ligne 279 du compte rendu** *(constat 33)* : soit ajouter `screen.test.tsx` à la table des fichiers livrés, soit dire qu'il est nommé dans la table « Ce qui est ajouté ». La seconde est honnête et coûte un mot.

**Puis les quatre clics du critère de fin**, que le compte rendu décrit geste par geste à la passe 2, sur un serveur neuf *(port 3007, arrêté)*. Je ne les redemande pas.

## Pourquoi je ne clos pas

**Les quatre mineurs de la passe 6 sont traités, et trois le sont pleinement.** Si je n'avais trouvé que le demi-traitement du 29, je clôturais.

Je ne clos pas pour une raison, et elle n'est pas de barème : **un test livré par cette story échoue une fois sur trois.** Ce n'est pas de la prose. C'est la seule preuve d'une règle que la passe 1 avait trouvée tenue par rien, et une suite verte prise une fois ne dit rien d'un test qui tire au sort — c'est exactement ce que la règle du dépôt appelle *« une mesure faite une fois n'est pas un test »*. Le prochain qui verra `npm test` rouge sur cette ligne cherchera son défaut dans son propre lot.

Les deux croquis, le compte du glossaire et la ligne du compte rendu suivent, et ils sont la suite d'une série : **quatre défauts de forme sur les mêmes croquis, et trois réparations qui se sont déclarées faites « partout »**.

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | 🔨 **EN COURS** |
| `HANDOVER-STORY-4.3.3.md` | 🔨 **EN COURS** |
| `REVIEW-STORY-4.3.3.md` | 🔨 **EN COURS** *(ce statut-ci ; les six des passes 1 à 6 sont des archives datées)* |

⚠️ **Et les deux lignes de statut de la story et du compte rendu sont périmées dans leur texte** : elles disent toutes deux *« la clôture du 2026-12-06 est rouverte par la passe 5 »*. Elles restent 🔨 **EN COURS**, ce qui est juste ; c'est leur raison qui a deux passes de retard.

## Hygiène de la base, et état du dépôt

- **Je n'ai lancé aucun `db:reset`**, et je n'ai créé ni effacé aucune partie à la main.
- **Avant** : 0 partie `local` non livrée, 1 livrée, 0 démonstration. **Après** : les mêmes — relu après toutes mes mesures, les six exécutions isolées du fichier de la page et les cinq mutations. Les parties que `npm test` crée sont bien effacées par ses propres `afterAll`.
- `--scope prod` n'a **jamais** été tapé. **Je n'ai démarré aucun serveur**, sur aucun port.
- **Cinq mutations, cinq restaurations, vérifiées par empreinte.** `md5sum -c` rend « Réussi » sur les trois fichiers de code que j'ai touchés, dont les deux partagés avec la story 4.4 : `23f39b3b2401817b8a5fdf223296c307` *(`apps/web/lib/simulation.ts`)*, `f741d186292e9d45a6f9315ba5d32a4a` *(`scripts/match.ts`)*, `335ac13b970e3506dbd630fd2283212a` *(`apps/web/components/simulation/matches.tsx`)*. `Docs/commandes/README.md` est identique à la copie prise à mon arrivée. `git diff --shortstat` rend les mêmes **34 fichiers, 958 insertions, 151 suppressions** qu'à mon arrivée, et `git status --short` les mêmes 45 lignes.
- **Rien n'a été stagé, rien n'a été commité.** Le seul fichier que j'ai écrit est cette passe-ci du rapport.

---

# Passe 8 — le 2026-12-06

## Statut : 🔨 **EN COURS** — les quatre constats de la passe 7 sont traités, tous les quatre ; **un mineur neuf reste**, et il tient en un nombre sur une ligne

*C'est le statut **du document**, et il remplace les sept ci-dessus. Chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

> ⚠️ **L'utilisateur a levé la limite des cinq passes** le 2026-12-06 : *« on autorise autant de passes que nécessaire go »*.

## Verdict : ⚠️ CONFORME AVEC RÉSERVES

**Les quatre constats de la passe 7 sont traités, et je les ai mesurés moi-même, pas relus** : le test qui tirait son résultat au sort ne le tire plus — **34 exécutions isolées, zéro échec** —, et sa réparation est **structurelle**, pas une horloge ni une attente ; les **douze** blocs encadrés de la documentation sont tous d'aplomb, mesurés en python un par un ; le glossaire dit **neuf** ; `screen.test.tsx` est bien dans la table des fichiers livrés. **Ce qui reste est un seul nombre** : la référence des commandes annonce **89** tests de base là où il y en a **120**, et c'est le commit de cette story qui l'a rendu faux — en touchant ce fichier-là.

## Les mesures — toutes relancées par moi, après la dernière modification

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2772 verts, 86 fichiers**, 0 rouge, code 0 *(compté sur `assertionResults`, pas par `grep`)* | 2772 ✅ |
| `npm run coverage` | **100 %** — 4506/4506 instructions, 3101/3101 branches, 821/821 fonctions, 3811/3811 lignes, code 0 | 4506 / 3101 / 821 / 3811 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | 0 ✅ |
| `npm run db:test` | **120** tests pgTAP, 2 fichiers, `Result: PASS` | 120 ✅ |
| `apps/web/lib/__tests__/simulation.test.ts` **seul**, 14 fois | **0 échec** — 70 verts à chaque fois | 0 sur 12 ✅ |
| le même fichier `-t "lists the newest"`, 20 fois | **0 échec** — 2 verts, 68 sautés, à chaque fois | — |

**Aucun écart sur aucun chiffre, pour la troisième passe de suite.** ⚠️ Et ces chiffres couvrent **les deux lots de l'arbre** : la story 4.4 y vit aussi, et **je n'ai compté aucun de ses défauts contre cette story** — sauf là où elle partage une ligne avec celle-ci, et je le dis alors.

## Les quatre constats de la passe 7, vérifiés un par un

| # | Ce que le développeur affirme | Traité ? | Ce que j'ai **mesuré**, pas relu |
|---|---|---|---|
| **30** 🟠 | les deux tests ne tirent plus au sort : `beginAs(id)` pose la partie sous un identifiant **écrit en clair** ; douze exécutions isolées, zéro échec | ✅ **traité, et la réparation est la bonne** | `apps/web/lib/__tests__/simulation.test.ts:122-130`. `beginAs` commence la partie, **la relit, l'oublie, et la regarde** sous l'identifiant qu'on lui donne — `store.read` → `store.forget` → `store.keep({ …written, id })`. **Ni horloge ni attente** : j'ai cherché `sleep`, `setTimeout`, `vi.useFakeTimers` et `Date.now` dans le fichier, il n'y en a aucun. Les identifiants sont `…0001`/`…0002` pour le test de la 4.3.4 et `…000a`/`…000b` pour celui de la 4.3.3 — deux paires disjointes, et un `store` remis à neuf par `beforeEach` *(`:88`)*, donc rien ne fuit d'un test à l'autre ni vers la base. **Mesuré : 14 exécutions isolées du fichier entier → 0 échec, et 20 exécutions de `-t "lists the newest"` → 0 échec**, là où la passe 7 comptait 4 sur 12 par ce même chemin. ⚠️ **Et les deux tests tiennent, pas seulement celui de la 4.3.3** : j'ai cassé les deux règles séparément *(tableau ci-dessous)*, et chacune fait rougir **un** test, le sien |
| **31** 🟡 | tous les croquis sont mesurés par un script, trois étaient faux, les trois sont d'aplomb ; le seul bloc irrégulier qui reste est une légende à flèches | ✅ **traité, et c'est la première fois que la mesure est complète** | Script python à moi, qui repère **chaque** suite de lignes portant un caractère de cadre dans `Docs/commandes/README.md` et compare leurs largeurs d'affichage *(East Asian `W`/`F` et tout codepoint ≥ U+1F300 comptés 2, sélecteurs de variante 0)*. **Douze blocs, onze réguliers** : `245-248` → 78 · `251-260` → 76 · `262-269` → 76 · `272-279` → **73** · `281-285` → 76 · `287-290` → 60 · `292-294` → 60 · `296-306` → 60 · `467-476` → 63 · `478-480` → 63 · `1470` → 45. **Les trois que le compte rendu dit avoir redressés le sont** : la fenêtre des parties est à 73 sur ses huit lignes *(74 contre 73 à la passe 7)*, « Les commandes » à 78, « Les cartes en jeu » à 60. **Le seul bloc irrégulier est `1661-1664`**, la légende à flèches — irrégulière par construction, chaque flèche partant d'une colonne différente. Et le 🎬 n'est dessiné dans **aucun autre document** : `grep -rl` sur tout le dépôt rend ce fichier et les trois de la story |
| **32** 🟡 | le glossaire dit **neuf** décisions | ✅ | `.claude/rules/language.md:182` : *« Les **neuf** tranchées par l'utilisateur le 2026-12-06 »*. Et j'ai compté les sections de la story : `STORY:40` *(les quatre premières)* + cinquième `:51` + sixième `:69` + septième `:81` + huitième `:91` + neuvième `:101` = **9**. **Une seule occurrence de ce compte dans tout le dépôt** — `grep` sur les trois fichiers de la story, les règles et `Docs/` : la seule autre mention de « huit décisions » est `language.md:42`, et elle parle de **la story 4.1.3**, pas de celle-ci |
| **33** 🟡 | `screen.test.tsx` est dans la table des fichiers livrés, avec les deux autres fichiers de test | ✅ | `HANDOVER:31` porte `apps/web/components/simulation/__tests__/screen.test.tsx` avec ce qu'il contient, et `:32` ajoute `simulation.test.ts`, `match-command.test.ts`, `saved-match.test.ts` et `match-store-db.test.ts`. La table fait onze lignes au lieu de neuf. Et la ligne de réparation du compte rendu ne promet plus rien de plus qu'elle ne fait |

### Les deux règles d'ordre, cassées séparément — et `beginAs` n'a affaibli ni l'une ni l'autre

| La ligne que j'ai cassée | Rouges | Nommément |
|---|---|---|
| `apps/web/lib/simulation.ts:265` — `.reverse()` retiré de `demos` | **1** | `lists the newest demonstration first too, and takes it out of your matches` |
| `apps/web/lib/simulation.ts:257` — `.reverse()` retiré de `matches` | **1** | `lists the newest match first, which is what the page opens` |
| `apps/web/lib/simulation.ts:439` — `checkedToKeepAsDemo(words, done, [])`, la porte de la page rendue aveugle | **1** | `refuses to keep a second demonstration under a name already taken` |
| `apps/web/components/simulation/matches.tsx:171` — `const playable = true;` | **1** | `offers no marking on the card one only watches` |

⚠️ **Le « +1 rouge qui n'a rien à voir » de la passe 7 a disparu.** La quatrième mutation de la passe 7 faisait rougir **deux** tests, dont le test d'ordre qui tirait au sort ; elle en fait rougir **un** maintenant. C'est la preuve que la réparation du 30 n'a pas déplacé le problème : elle l'a supprimé.

**Les deux tests de l'écran et celui du terminal sont intacts par construction** : `screen.test.tsx` et `scripts/match-command.test.ts` ne sont pas touchés depuis la passe 7, et `beginAs` vit dans un troisième fichier qu'ils n'importent pas. `apps/web/lib/simulation.ts`, `scripts/match.ts` et `matches.tsx` portent **les mêmes empreintes** qu'à la sortie de la passe 7.

## Constats de la passe 8

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 34 | 🟡 mineur | `Docs/commandes/README.md:2897` | **La référence des commandes annonce 89 tests de base, et il y en a 120.** La ligne dit : *« `npm run db:test` \| lance les tests de la base, écrits en pgTAP, et dit combien passent — **89** aujourd'hui »*. Mesuré : `plan(98)` dans `supabase/tests/match.test.sql` et `plan(22)` dans `card.test.sql`, et `npm run db:test` imprime `Files=2, Tests=120`. **C'est le commit de cette story qui l'a rendu faux** : `git show 3ef9dc0~1:supabase/tests/match.test.sql` dit `plan(89)`, le commit le porte à 98 — **et ce même commit modifie `Docs/commandes/README.md`** sans toucher ce nombre. La story 4.4 a ensuite creusé l'écart jusqu'à 120. ⚠️ **Et le compte rendu affirme avoir fait ce travail** : `HANDOVER:33` écrit *« le compte pgTAP passé de 89 à 98 »* — c'est vrai de `.claude/rules/build-test-dev-commands.md`, qui dit **120** aujourd'hui, et faux du document que cette même règle désigne comme *« la référence complète »*. **Une seule occurrence**, comptée : `grep -n "89"` sur tout `Docs/commandes/README.md` ne rend que cette ligne-là et des identifiants de parties | c'est la règle que ce dépôt applique à ses propres comptes, mot pour mot : *« Un mot ajouté sans toucher ce nombre laisse le document faux de la pire façon : **il a l'air exact** »*. Et c'est la **huitième** occurrence du même geste dans cette story : changer **un** des deux endroits qui portent un nombre, puis écrire que c'est fait *(cf. constats 3, 25, 31, 33)*. Le dégât est borné — `npm run db:test` imprime le vrai compte à chaque lancement — mais la réparation tient en **un nombre sur une ligne** |

**Aucun constat bloquant, aucun majeur.** Un mineur, et c'est le seul.

## La taille de ce qui reste — pour que l'utilisateur puisse juger

**Ce que je demande tient en un nombre : remplacer `89` par `120` à la ligne 2897 de `Docs/commandes/README.md`.** Rien du code n'est en cause, rien des tests, rien des cinq règles neuves, rien des mesures. J'ai cassé quatre règles et compté quatre rouges nommés ; les quatre listes d'exemption du garde-fou n'ont pas bougé d'un mot ; la couverture est à 100 % sur les quatre colonnes ; le test qui rougissait une fois sur trois est vert 34 fois sur 34.

**Pourquoi je ne clos pas quand même** : un compte faux dans le document que les règles désignent comme la référence est le défaut que ce dépôt traite le plus durement, et le compte rendu affirme explicitement l'avoir corrigé. Clore sur une affirmation fausse et vérifiable en un `grep` serait exactement ce que les sept passes précédentes ont refusé.

**Mais c'est un nombre, sur une ligne, dans un document.** Si l'utilisateur juge qu'une neuvième passe ne se justifie pas pour ça, la décision lui revient : il a tout ce qu'il faut pour la prendre, et la correction demande moins de temps que la relecture qui la vérifiera.

## Les garde-fous — intacts, vérifiés un par un

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` n'ont pas bougé d'un mot** : `GONE` *(`:65`)*, `RETIRED_WORDS` *(`:99`)*, `NOT_A_VERB_WORDS` *(`:120`)*, `DECLARES_WORDS` *(`:139`)*. `git diff HEAD` sur ce fichier ne change **qu'un nombre**, `SOURCES` de 226 à 236, pour les dix fichiers de la story 4.4. **Un nombre qui monte n'est pas un élargissement ; aucune liste ne s'est allongée.**
- **`vitest.config.ts`** : une exclusion de plus, `scripts/write-card-seed.ts`, **de la story 4.4**, avec sa raison écrite et les trois conditions remplies. **Rien de la 4.3.3 n'y est entré.**
- **`MatchStore` porte bien neuf questions** — comptées sur l'interface : `keep` · `append` · `read` · `moves` · `list` · `listed` · `shipped` · `demos` · `forget`. Le glossaire dit neuf.
- **Le nouveau titre de la documentation est dans la table des matières** : `README.md:48` renvoie à `#en-faire-une-partie-de-démonstration--demo-game-et-undemo-game`, et `:691` est ce titre.
- **« Quatre boutons » partout** : `grep` sur `Docs/`, `.claude/rules/`, `apps/` et `packages/` ne rend plus aucun « trois boutons » — les seules occurrences sont dans le compte rendu et ce rapport, où elles **décrivent** le défaut corrigé.

## Ce qui est bien fait, passe 8

- **La réparation du majeur est structurelle, et c'est la bonne.** Le développeur n'a pas séparé les deux naissances d'une milliseconde ni donné une horloge : il a **écrit les identifiants**, ce qui fait de l'ordre un fait et non un tirage. C'est la voie la plus courte des trois que la passe 7 proposait, et c'est celle que le fichier employait déjà.
- **Et il a payé la dette du voisin.** `lists the newest match first` n'est pas de cette story — il vient de la 4.3.4 —, et le réparer pour un seul des deux n'aurait rien tenu. Le compte rendu le dit en ces termes, au lieu de le faire en silence.
- **Le docblock de `beginAs` porte les chiffres du relecteur**, attribués : 1987 paires sur 2000 qui partagent la milliseconde, 1007 qui se trient à l'envers. Le prochain qui lira ces dix lignes saura pourquoi elles existent.
- **Les croquis ont été mesurés par un script, tous**, et pas seulement celui qu'on signalait — ce qui a sorti **deux** blocs faux que personne n'avait vus en sept passes. C'est exactement le geste que la section « Ce que ces trois constats disent de ma façon de corriger » promet, et il a servi dès le premier essai.

## Ce que je recommande

1. **Écrire `120` à `Docs/commandes/README.md:2897`** *(constat 34)*, et **compter ce qui reste** : `grep -n "89" Docs/commandes/README.md` ne doit plus rendre que des identifiants de parties.
2. Rien d'autre.

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | 🔨 **EN COURS** |
| `HANDOVER-STORY-4.3.3.md` | 🔨 **EN COURS** |
| `REVIEW-STORY-4.3.3.md` | 🔨 **EN COURS** *(ce statut-ci ; les sept des passes 1 à 7 sont des archives datées)* |

⚠️ **Et les deux lignes de statut de la story et du compte rendu sont périmées dans leur texte**, comme la passe 7 l'avait déjà relevé : elles disent toutes deux *« la clôture du 2026-12-06 est rouverte par la passe 5 »*. Elles restent 🔨 **EN COURS**, ce qui est juste ; c'est leur raison qui a trois passes de retard. **Je ne les récris pas** : ce n'est pas mon rôle de les corriger, et elles passeront en ✅ **DONE** d'un trait le jour où je clos.

## Hygiène de la base, et état du dépôt

- **Je n'ai lancé aucun `db:reset`**, et je n'ai créé ni effacé aucune partie à la main.
- **Avant** : 0 partie `local` non livrée, 1 livrée, 0 démonstration — et la même chose en `prod`, que je n'ai pas touché. **Après** : les mêmes, relu après 34 exécutions isolées, quatre mutations et une couverture complète. Les parties que `npm test` crée sont bien effacées par ses propres `afterAll`.
- `--scope prod` n'a **jamais** été tapé. **Je n'ai démarré aucun serveur**, sur aucun port.
- **Quatre mutations, quatre restaurations, vérifiées par empreinte.** `md5sum -c` rend « Réussi » sur les cinq fichiers que j'ai touchés ou craint de perdre, dont **les deux partagés avec la story 4.4** : `23f39b3b2401817b8a5fdf223296c307` *(`apps/web/lib/simulation.ts`)* et `f741d186292e9d45a6f9315ba5d32a4a` *(`scripts/match.ts`)* — **les deux empreintes exactes que la relecture de la 4.4 a relevées à sa sortie** —, plus `335ac13b970e3506dbd630fd2283212a` *(`matches.tsx`)*, `a1e8b769a66a363f77e664fc4849d78c` *(`Docs/commandes/README.md`)* et `aaec5331c29bab7906a78288d43fcf1c` *(`simulation.test.ts`)*. `git diff --shortstat` rend les mêmes **34 fichiers, 1183 insertions, 162 suppressions** qu'à mon arrivée, et `git status --short` les mêmes 45 lignes.
- **Rien n'a été stagé, rien n'a été commité.** Le seul fichier que j'ai écrit est cette passe-ci du rapport.

---

# Passe 9 — le 2026-12-07

## Statut : ✅ **DONE** — le mineur 34 est traité, et plus aucun constat ne reste ouvert

*C'est le statut **du document**, et il remplace les huit ci-dessus. Chacun d'eux dit où en était sa passe, à sa date, et aucun n'a été récrit.*

> ⚠️ **L'utilisateur a levé la limite des cinq passes** le 2026-12-06 : *« on autorise autant de passes que nécessaire go »*. Et il a redit le 2026-12-07 : *« on ne se permet pas de documents incorrects »*.

## Verdict : ✅ CONFORME

**Le seul constat qui restait — un nombre faux dans la référence des commandes — est corrigé, et son voisinage est propre : j'ai relu la section entière et mesuré tous les autres comptes de ce document qui parlent de la base ou des tests.** Les cinq règles neuves de cette story tiennent encore sur l'arbre d'aujourd'hui, que la story 4.4 a modifié ce matin : j'ai cassé sept lignes, et chacune fait rougir le test qui porte son nom.

## Les mesures — toutes relancées par moi, sur l'arbre du 2026-12-07

| Commande | Résultat obtenu | Ce que le compte rendu annonce |
|---|---|---|
| `npm test` | **2776 verts, 86 fichiers**, 0 rouge, code 0 *(compté sur `assertionResults`, pas par `grep`)* | 2776 / 86 ✅ |
| `npm run coverage` | **100 %** — 4509/4509 instructions, 3101/3101 branches, 823/823 fonctions, 3813/3813 lignes, code 0 | 4509 / 3101 / 823 / 3813 ✅ |
| `npm run typecheck` | 0 erreur | 0 ✅ |
| `npm run typecheck:engine` | 0 erreur | 0 ✅ |
| `npm run lint` | 0 erreur | 0 ✅ |
| `npm run db:test` | **120** tests pgTAP, `Files=2`, `Result: PASS` | 120 ✅ |
| `apps/web/lib/__tests__/simulation.test.ts` **seul**, 14 fois | **0 échec** — 72 verts à chaque fois *(70 à la passe 8 ; les deux de plus sont de la 4.4)* | 0 ✅ |
| le même fichier `-t "lists the newest"`, 20 fois | **0 échec** | — |

**Aucun écart sur aucun chiffre, pour la quatrième passe de suite** — et cette fois les chiffres avaient bougé entre deux passes, ce qui est le cas où les huit précédentes trouvaient un écart d'une unité. Le compte rendu les a remesurés après la dernière modification, et il le dit.

⚠️ Ces chiffres couvrent **les deux lots de l'arbre** : la story 4.4 y vit aussi, et **je n'ai compté aucun de ses défauts contre cette story**.

## Le constat 34 de la passe 8 — traité, et son voisinage mesuré

| Ce que le développeur affirme | Traité ? | Ce que j'ai **mesuré**, pas relu |
|---|---|---|
| `Docs/commandes/README.md` dit **120** tests pgTAP, dans deux fichiers, et dit **comment le savoir** | ✅ **traité** | `Docs/commandes/README.md:2897` : *« dit combien passent — **120** le 2026-12-06, dans deux fichiers (`match.test.sql` et `card.test.sql`). **Il se mesure en lançant la commande**, il ne se recopie pas : il est resté à 89 pendant deux stories »*. **Les trois affirmations sont vraies** : `plan(98)` + `plan(22)` = 120, `npm run db:test` imprime `Files=2, Tests=120`, et `ls supabase/tests/` rend ces deux fichiers. Et la phrase qui dit comment le savoir est **la consigne qui a manqué pendant deux stories**, écrite là où elle servira |
| le compte ne subsiste nulle part ailleurs | ✅ | `grep -n "89" Docs/commandes/README.md` ne rend plus que **des identifiants de parties** — huit lignes, toutes des `…5fc6f89ae4e4`. Le nombre a disparu en tant que nombre |

### Les voisins, mesurés un par un — c'est ce que la passe 8 réclamait

**C'est le motif que ces deux stories ont répété six fois : corriger un compte et laisser le suivant faux.** J'ai donc repris **tous** les comptes de ce document qui parlent de la base ou de la mesure, et chacun contre la machine :

| Le compte | Où | Mesuré | Juste ? |
|---|---|---|---|
| **120** tests pgTAP, 2 fichiers | `README:2897` | `Files=2, Tests=120` | ✅ |
| **120** tests pgTAP | `.claude/rules/build-test-dev-commands.md` *(la table du résumé)* | le même | ✅ |
| **38** tests rouges sans `.env.local` | `README:3299` et la règle | **non remesuré par moi** — le mesurer demande de retirer `.env.local` et de relancer toute la suite. Le compte rendu de la 4.4 dit l'avoir fait le 2026-12-06, et le chiffre d'avant *(13)* est déclaré périmé avec sa raison | *déclaré, pas vérifié par moi* |
| **75** fichiers mesurés par la couverture, et leur ventilation | `README:3404` | `coverage/coverage-summary.json` : **75** fichiers — **37** `packages/engine`, **17** `packages/simulation`, **8** `packages/card-text`, **3** `packages/match-log`, **8** `apps/web`, **2** `scripts/` *(`card-report.ts` et `card-seed.ts`, nommément)*. **Les six nombres de la phrase, un par un** | ✅ |
| **cinq** points d'entrée exclus | `README:3416` et `vitest.config.ts` | cinq entrées dans la liste d'exclusion, les cinq mêmes noms | ✅ |
| **deux** déclencheurs sur une partie livrée | `README`, 3 fois | `pg_trigger` rend `match_refuses_to_change_a_shipped_match` et `match_move_refuses_a_shipped_match` sur ces deux tables, plus un troisième sur `match_start` — exactement ce que le glossaire décrit | ✅ |
| **54** coups de la partie livrée | `README:750` | `jsonb_array_length(played)` = **54**, en `local` **et** en `prod` | ✅ |
| **38** cartes, dans les deux environnements | `README:465`, `:1020`, `:3023` | `select scope, count(*) from public.card` → 38 et 38 | ✅ |
| les messages de refus de `demo-game` recopiés dans le document | `README:1199-1201`, `:1218` | confrontés aux chaînes de `saved-match.ts:1386` et aux tests `saved-match.test.ts:1359-1363` — **mot pour mot** | ✅ |

### Et les croquis, remesurés parce que le document a changé depuis la passe 8

`Docs/commandes/README.md` porte aujourd'hui l'empreinte `1dfbe29b2023a07ac6b422ec64d724b6`, et non celle de la passe 8 : **la story 4.4 l'a modifié ce matin.** J'ai donc relancé la mesure des blocs encadrés, avec mon propre script *(largeur d'affichage, emoji et `W`/`F` comptés 2, sélecteurs de variante 0)* :

**Onze blocs, dix réguliers** — `245-248` → 78 · `251-260` → 76 · `262-269` → 76 · `272-279` → 73 · `281-285` → 76 · `287-290` → 60 · `292-294` → 60 · `296-306` → 60 · `467-476` → 63 · `478-480` → 63. **Le seul irrégulier est `1661-1664`**, la légende à flèches, irrégulière par construction. Les trois blocs redressés à la passe 7 le sont restés.

## Les cinq règles de la story, cassées sur l'arbre d'aujourd'hui

**C'est le point que la passe 9 devait vérifier** : les deux lots partagent `apps/web/lib/simulation.ts`, que la 4.4 vient de modifier. Sept mutations, et **chacune fait rougir le test qui porte son nom** :

| La ligne que j'ai cassée | Rouges | Nommément |
|---|---|---|
| `packages/simulation/src/saved-match.ts:1368` — `playable()` ne refuse plus jamais | **2** | `is not played on — and the same line passes before it is marked` · `takes no deck either` |
| `saved-match.ts:1111` — la dérivée garde le nom non marqué | **1** | `gives a derived match the name of the demonstration, marked apart` |
| `saved-match.ts:1106` — `demo: saved.demo === true` sur la dérivée | **1** | `derives a playable match, which is no demonstration` |
| `apps/web/lib/simulation.ts:267` — `.reverse()` retiré de `demos` | **1** | `lists the newest demonstration first too, and takes it out of your matches` |
| `apps/web/lib/simulation.ts:441` — `checkedToKeepAsDemo(words, done, [])`, la porte de la page rendue aveugle | **1** | `refuses to keep a second demonstration under a name already taken` |
| `apps/web/components/simulation/matches.tsx:171` — `const playable = true;` | **1** | `offers no marking on the card one only watches` |
| le filtre `demo` de `listed()`, **dans les deux supports à la fois** — `match-store.ts:220` et `match-store-db.ts:291` | **3** | `asks ONE query, and gives the free name with the number of lines` · `moves a marked match out of your matches and into the demonstrations, the same way on both doors` · `lists the newest demonstration first too…` |

**Aucune mutation n'a survécu, et aucune n'a déplacé son rouge sur un voisin.** Les deux mutations qui rougissent plus d'un test rougissent chaque fois **leur** test en premier.

## La recette au terminal, rejouée sur la vraie base locale

Cinq parties créées pour ça, **les cinq effacées** :

1. `demo-game "relecture passe 9"` → `… is a demonstration match now — relecture passe 9` ;
2. `lower endTurn` dessus → `… is a demonstration match: undemo-game it first, or play from a move with at` ;
3. le même nom sur une **seconde** partie → `there is already a match called relecture passe 9: pick another name` *(décision 6)* ;
4. `at 0 lower consecrate:black` sur une démonstration d'un coup → `derives at move 0 — the new match is …`, et la base montre la dérivée nommée **`passe 9 derive (2)`**, `demo = f` *(décision 5)* ;
5. `undemo-game` → `is played on again`, et le coup refusé en 2 passe.

⚠️ **Et j'ai trouvé une limite du message de refus, qui n'est pas un défaut.** Sur une partie à **zéro coup**, `at 0 …` est refusé par `playable()` alors que le refus conseille *« or play from a move with at »*. La cause est juste : la dérivation n'a lieu que si `upTo < saved.played.length`, et une partie sans coup n'a rien à dériver — `at 0` y désigne la partie entière, pas un passé. Le conseil est donc vrai dès le premier coup joué, et c'est le seul cas où l'on veut dériver. **Rien à corriger** ; je le note pour que la passe suivante ne le reprenne pas pour une contradiction.

## Les garde-fous — intacts, vérifiés contre `HEAD`

- **Les quatre listes d'exemption de `scripts/documented-paths.test.ts` n'ont pas bougé d'un mot** : `git diff HEAD` sur ce fichier ne change **qu'un nombre**, `SOURCES` de 226 à 236, **et c'est de la story 4.4** *(dix fichiers neufs)*. `GONE`, `RETIRED_WORDS`, `NOT_A_VERB_WORDS` et `DECLARES_WORDS` sont identiques à `HEAD`.
- **`vitest.config.ts`** : une seule exclusion de plus, `scripts/write-card-seed.ts`, **de la 4.4**, avec sa raison écrite et les trois conditions remplies. **Rien de la 4.3.3 n'y est entré.**
- **`MatchStore` porte neuf questions**, comptées sur l'interface, et le glossaire dit neuf. Le glossaire dit aussi **neuf** décisions, et la story en porte neuf sections.
- **Le titre de la documentation est dans la table des matières** : `README:48` renvoie à `README:691`.

## Constats de la passe 9

**Aucun.** Ni bloquant, ni majeur, ni mineur.

### Une chose que je signale sans la compter contre cette story

`Docs/commandes/README.md` écrit quatre fois ``[`base.md`](#les-cinq-commandes-db)`` — un **nom de fichier qui n'existe plus**, depuis que les seize fichiers de ce dossier ont été fondus en un seul. L'ancre, elle, marche. **Trois des quatre lignes viennent du commit de la fonte** *(`13e16d7`)*, qui n'est pas de cette story ; la quatrième est la ligne des *« 38 tests rouges »*, récrite par le balayage de la 4.4. **Ce n'est donc pas un défaut de la 4.3.3**, et je ne le compte pas : je le verse aux quatre mineurs de prose ouverts sur la story 4.4, où il sera corrigé d'un `sed`.

## Ce qui reste à la charge de l'utilisateur — et ce n'est pas un défaut du code

Le critère de fin de la story demande **quatre clics dans le navigateur** : marquer une partie comme démonstration, la voir changer de carte, la démarquer, et constater qu'aucun coup ne s'y ajoute. **Ils n'ont pas été faits.** Le développeur l'a écrit dans son compte rendu, § « Ce qui n'a pas été fait », et il ne l'a pas caché.

**Ce qui le remplace, et pourquoi je clos quand même** : les cinq tests de `apps/web/components/simulation/__tests__/screen.test.tsx` jouent les mêmes gestes sur l'écran réel — marquer avec un nom, les quatre boutons d'une démonstration contre aucun sur une partie livrée, marquer depuis la partie ouverte, le refus dans une fenêtre, le bouton absent de la carte qu'on ne fait que regarder —, et la recette au terminal ci-dessus couvre le reste **sur la vraie base**. Le code est prouvé ; **la recette au clic reste à faire, et elle est à lui.**

## Ce qui est bien fait, passe 9

- **Le nombre a été corrigé, et sa consigne écrite avec lui.** La ligne ne dit pas seulement 120 : elle dit *« il se mesure en lançant la commande, il ne se recopie pas »*, et elle dit **combien de temps il est resté faux**. C'est la seule forme de correction qui empêche la neuvième récidive.
- **Et le balayage a sorti un second chiffre de la même famille**, qu'on ne demandait pas : les *« 13 tests rouges »* devenus 38. C'est le geste que le compte rendu s'était promis à la passe 7 — *« après avoir changé une ligne, compter ce qui reste »* — et il a servi deux fois de suite.
- **Les chiffres ont été remesurés après que l'arbre a bougé**, et la section le dit en nommant la cause *(les deux liens d'environnement de la 4.4)*. C'est exactement ce que les huit passes ont réclamé, et c'est la première fois que ça arrive **sans qu'un relecteur le demande**.

## Ce que je recommande

**Rien à faire sur le code ni sur la documentation de cette story.** Il reste à l'utilisateur ses quatre clics, et aux quatre mineurs de prose de la story 4.4 un ``base.md`` de plus à balayer.

| Fichier | Statut |
|---|---|
| `STORY-4.3.3-une-partie-de-demonstration.md` | ✅ **DONE** |
| `HANDOVER-STORY-4.3.3.md` | ✅ **DONE** |
| `REVIEW-STORY-4.3.3.md` | ✅ **DONE** *(ce statut-ci ; les huit des passes 1 à 8 sont des archives datées)* |

⚠️ **Et j'ai récrit les deux lignes de statut de la story et du compte rendu**, que les passes 7 et 8 avaient relevées périmées sans y toucher — elles disaient encore *« la clôture du 2026-12-06 est rouverte par la passe 5 »*, de quatre passes en retard. **À la clôture, c'est le rôle du relecteur**, et les deux relecteurs précédents avaient raison de ne pas le faire en cours de route.

## Hygiène de la base, et état du dépôt

- **Je n'ai lancé aucun `db:reset`.**
- **Avant** : 0 partie `local` non livrée, 1 livrée, 0 démonstration ; 38 cartes `local`, 38 `prod`. **Pendant** : j'ai créé **cinq** parties pour la recette, et je les ai **toutes les cinq effacées** par `delete-game`. **Après** : 0 partie `local` non livrée, 0 démonstration, `match_move` à 0 — et la partie livrée intacte, ses **54** coups en `local` comme en `prod`.
- `--scope prod` n'a **jamais** été tapé. **Je n'ai démarré aucun serveur**, sur aucun port.
- **Sept mutations, sept restaurations, vérifiées par empreinte.** `md5sum -c` rend « Réussi » sur les cinq fichiers de code que j'ai touchés, dont **les deux partagés avec la story 4.4** : `6ffb02ea8cd822e918acae1a0ca836d6` *(`apps/web/lib/simulation.ts`, modifié par la 4.4 ce matin)* et `f741d186292e9d45a6f9315ba5d32a4a` *(`scripts/match.ts`, **l'empreinte exacte demandée**)*, plus `bb97bb1fdbc3e9483fc3fbb334f12ba9` *(`saved-match.ts`)*, `335ac13b970e3506dbd630fd2283212a` *(`matches.tsx`)* et `1dfbe29b2023a07ac6b422ec64d724b6` *(`Docs/commandes/README.md`)*. `match-store.ts` et `match-store-db.ts` sont **octet pour octet** identiques à la copie prise avant leur mutation, vérifié par `diff`.
- `git diff --shortstat` rend **40 fichiers, 1499 insertions, 180 suppressions**, et `git status --short` **51 lignes** — les mêmes avant et après mes mutations.
- **Rien n'a été stagé, rien n'a été commité.** Les seuls fichiers que j'ai écrits sont cette passe-ci du rapport, et les deux lignes de statut que je clos.
