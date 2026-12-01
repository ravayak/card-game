# Review — STORY 4.2.2 : Choisir la base depuis la page

*Relu le 2026-12-01.*

## Statut : ✅ **DONE** — tous les défauts traités le 2026-12-01

Les onze constats sont fermés, chacun vérifié par une mesure à moi : la ligne qui porte la story est maintenant tenue par un test *(ma mutation donne 1 rouge là où elle en donnait 0)*, la page rejoue `full` comme le terminal *(mesuré sur la vraie base)*, la route est lancée par 8 tests et entre dans la couverture, et `listed()` est dans la comparaison des trois supports avec un test d'ordre qui rougit quand on l'inverse.

**Avant** : 78 fichiers, 2688 tests, 100 % *(4486 / 3086 / 804 / 3798)* — et une mutation de `storeOpened` invisible. **Après** : 79 fichiers, 2698 tests, 100 % *(4501 / 3099 / 808 / 3812)*, les deux `typecheck` et `npm run lint` à zéro, et la même mutation attrapée par un test nommé.

## Verdict : ❌ NON CONFORME

Ce qui tient : le comportement. J'ai joué la chaîne entière contre la vraie base, **par la route HTTP**, et tout ce que la story promet arrive — la partie naît en base, ses coups y atterrissent, la liste et la phrase « où elles vivent » suivent le choix, le refus de deviner l'environnement est mot pour mot celui du terminal, et la clé de service n'est **nulle part** dans ce que le build produit.

Ce qui ne tient pas : la preuve, à l'endroit qui compte le plus. **On peut faire rendre à `storeOpened` la porte des fichiers pour `--store db` : les 2688 tests restent verts** — et les deux tests dont le titre annonce ce branchement ne vérifient que `typeof store.keep === 'function'`, vrai des deux côtés. S'y ajoutent une divergence page / terminal mesurée (`replay full` sur une partie de la base) et le fichier de la route, qui porte maintenant de la logique et qu'aucun test ne lance.

## Les mesures

| Commande | Résultat obtenu |
|---|---|
| `npm test` | **78 fichiers, 2688 tests, tous verts** — conforme au compte rendu |
| `npm run coverage` | **100 %** — 4486 instructions, 3086 branches, 804 fonctions, 3798 lignes — conforme |
| `npm run typecheck` | zéro erreur (racine **et** `apps/web`) |
| `npm run typecheck:engine` | zéro erreur |
| `npm run lint` | zéro erreur |
| `npm run build` | 16 pages, compilation réussie |
| `npm run match -- --store db show board` | *« --store db needs --scope local or prod: it is never guessed »* |

## Les critères de fin de la story

| Critère annoncé par la story | Tenu ? | Preuve |
|---|---|---|
| Une partie commencée sur `/simulation` avec la base choisie est **écrite dans la base locale** | ✅ | `POST /api/simulation {words:["start", …], store:"db", scope:"local"}` sur un serveur à moi (port 3099) → `saved 01a2324f-de5e-7729-90ed-d3eacfdb523a` ; un second appel joue `lower consecrate:white` ; `store.moves(id)` rend `['lower consecrate:white']`. La même partie demandée sur `store:"file"` répond *« there is no match called … : look in /tmp/…/matches/ or packages/simulation/replays/ »* |
| Elle **s'y rejoue** | ⚠️ | `replay --from` puis `replay next` rendent `{id, at:0, played:1}` puis `{at:1}`. Mais `replay full <id>` est refusé sur la page quand aucun signet ne pointe sur elle, alors que le terminal la rejoue — constat 2 |
| La page **refuse de deviner l'environnement** | ✅ | `GET /api/simulation?store=db` → `{"failed":true,"text":"--store db needs --scope local or prod: it is never guessed"}` — la phrase du terminal, de la même fonction |
| `npm test`, `npm run coverage` (100 %), les deux `typecheck` | ✅ | tableau ci-dessus |
| *(piège de la story)* La clé de service ne part jamais au navigateur | ✅ | après `npm run build` : la **valeur** de `SUPABASE_SERVICE_ROLE_KEY` est absente de tout `.next` (`grep -rlF` sur l'arbre entier : rien), son **nom** est absent de `.next/static`. La clé publiable et le port `54421`, eux, sont bien dans `.next/static/chunks/1xe882k7ydob_.js` — donc le `.env.local` de la racine est bien lu, et seul ce qui porte `NEXT_PUBLIC_` descend |
| *(piège de la story)* Le choix voyage, il ne se range pas | ✅ | `screen.test.tsx` relève ce qui part à **chaque** appel ; casser l'envoi donne deux rouges (voir plus bas) |

**Aucun secret dans le lot** : ni la clé de service, ni la clé publiable, ni aucun `eyJ…` dans les 18 fichiers modifiés et les 4 neufs ; aucun fichier `.env` n'entre dans git (`.gitignore:9` les ignore tous sauf `.env.example`).

**Pas de bump de version, et c'est juste** : tout le lot est l'outil de développement — `packages/simulation`, `scripts/`, `apps/web/app/simulation`, `apps/web/components/simulation`, `apps/web/lib/simulation.ts` —, et `next.config.ts` n'y change que la lecture d'un fichier d'environnement. Rien de ce que voit le joueur ne bouge.

## Les quatre lignes cassées du compte rendu — rejouées

Je les ai cassées moi-même, une par une, et restauré chaque fichier à l'octet près (`sha256sum` identique avant / après, les trois fichiers).

| La ligne cassée | Annoncé | Obtenu | Les rouges, nommément |
|---|---|---|---|
| `matches: [...(await store.listed())]` → la liste du disque | 1 | **1** | *« lists what the chosen store holds, and not what the disk holds »* |
| `newMatchId()` → toujours `nameForNow()` | 1 | **1** | *« gives a new match a uuid there, and a dated name on the files »* |
| `keptIn: keptInBase(…)` retiré de `overStore` | 2 | **2** | *« says the database is where one should look, never a folder »* · *« says it cannot find a match the chosen store does not hold »* |
| `ask()` n'envoie plus `store` ni `scope` | 2 | **2** | *« sends the files, and no environment at all, before anything is chosen »* · *« sends both words once an environment is picked, and keeps sending them »* |

Les quatre se reproduisent exactement. **Mais une cinquième ligne, celle qui porte toute la story, n'avait pas été essayée** — constat 1.

## Constats

| # | Gravité | Où | Ce que j'ai trouvé | Ce que ça coûte |
|---|---|---|---|---|
| 1 | 🔴 bloquant | `packages/simulation/src/store-open.ts:41` · `store-open.test.ts:24` et `:31` | J'ai fait rendre `matchesInFiles()` à `storeOpened` **pour `--store db`** (en gardant l'appel à `connectionIn`, donc le test du refus passe toujours) : **`npx vitest run` → 78 fichiers, 2688 tests, tous verts.** Rien dans le dépôt ne tient la ligne qui envoie la page et les deux commandes vers la base. Les deux tests qui annoncent ce branchement — *« gives the files when nothing is chosen »* et *« gives the database when it is chosen, with its environment on it »* — n'affirment que `typeof store.listed === 'function'` et `typeof store.keep === 'function'`, **vrai des deux supports** : c'est la forme « une assertion qui regarde à côté » de la relecture 3.18, et le commentaire du second test l'admet à demi-mot | La règle du dépôt est explicite : *« Zéro veut dire que la règle n'est tenue par rien, même à 100 % de couverture »*, et *« la réponse à “qu'est-ce qui tient cette règle ?” est le nom d'un test »*. Le choix du support devient silencieusement inopérant au prochain remaniement, et la seule chose qui s'en apercevra est une vérification à la main. **Et ce n'est pas intenable** : j'ai mesuré qu'une assertion discriminante existe — la porte des fichiers répond à `list()`, celle de la base part sur le réseau et rejette avec une adresse injoignable |
| 2 | 🟠 majeur | `apps/web/lib/simulation.ts:300` *(`onReplay`)* contre `scripts/replay.ts:67` | **La page et le terminal disent deux choses différentes.** Le terminal lit `words[0] === FROM \|\| words[0] === FULL` ; la page ne lit que `FROM`. Mesuré sur la vraie base, même partie, aucun signet sur elle : page → *« there is no match called 01a2324e-… : look in the database — local »* · terminal → les deux fichiers de rejeu complet écrits, *« 1 move, 54 lines »*. Ça ne se voit pas quand un `--from` a précédé, parce que le signet charge alors la même partie | C'est la promesse centrale de la story. Un écart non déclaré, et un refus qui ment : la partie **est** en base, l'identifiant **est** juste |
| 3 | 🟠 majeur | `apps/web/app/api/simulation/route.ts:28` *(`chosenIn`)* et `:68` *(`refused`)* | Ce fichier porte maintenant deux fonctions à lui — remettre les deux champs en options, et fabriquer la réponse d'un refus —, et **aucun test ne le lance** : `grep` ne trouve aucun test qui l'importe, et la couverture l'exclut (`include: ['apps/web/lib/**']`). Avant la 4.2.2 il n'avait aucune logique. La parité des refus, le cœur de la story, vit là. *(Je l'ai vérifiée à la main, par HTTP, et elle est juste — mais une mesure faite une fois n'est pas un test.)* | La troisième condition de l'exclusion de couverture du dépôt est *« être lancé pour de vrai par un test »* ; celui-ci ne l'est pas. Un `import { GET, POST } from '@/app/api/simulation/route'` dans un `__tests__` suffit : le `include` de vitest le ramasse déjà |
| 4 | 🟠 majeur | `packages/simulation/src/match-store-db.test.ts:453` *(« what the THREE supports must answer identically »)* | La septième question de la porte, `listed()`, **n'est pas dans la comparaison** : elle ne confronte que `read`, `moves` et `list`. Or c'est cette comparaison — imposée par le constat 5 de la relecture du 2026-11-30 — qui autorise les tests de la page à remplacer la base par `matchesHeld()`. Les trois supports trient d'ailleurs différemment : les fichiers par nom, la mémoire par identifiant, la base par `created_at` | Le compte rendu s'appuie dessus (point 3 : *« un test de `match-store.test.ts` confronte les trois supports »*) — et **il nomme le mauvais fichier** : `match-store.test.ts` ne confronte que les fichiers et la mémoire. La seule garantie que la mémoire répond comme la base sur `listed()` est aujourd'hui la lecture du code |
| 5 | 🟠 majeur | `.claude/rules/language.md:173` | Le glossaire n'est pas touché par le lot. `MatchStore` y est encore *« `keep` · `append` · `read` · `moves` · `list` · `forget` »* — six, alors qu'il en a sept —, et rien n'y nomme `storeOpened`, `namedInLine`, `overStore`, `keptInBase` ni `Context.keptIn`. La règle dit : *« Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit »*, et le lot de la 4.2 l'avait fait pour onze entrées | Le fichier qui sert d'autorité sur « un concept, un mot » commence à mentir sur la porte, qui est l'objet central de la 4.2 et de celle-ci |
| 6 | 🟠 majeur | `.env.example` *(racine, commité)* contre `apps/web/.env.local` *(supprimé)* et `apps/web/.env.example` | Le fichier qu'on supprime portait deux choses : l'adresse (périmée) et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. La seconde est bien reprise dans le `.env.local` de la racine **de cette machine**, commentée avec soin — mais le `.env.example` de la racine, **le seul des deux qui soit commité**, ne la mentionne pas, et `apps/web/.env.example` continue de dire de la poser dans `apps/web/`. Quelqu'un qui part d'un dépôt neuf et suit l'exemple de la racine n'a pas de clé publiable : `apps/web/lib/supabase/client.ts` et le proxy la lisent, et les pages `/auth` ne marchent plus | La story déclare *« son contenu repris »*. C'est vrai du fichier vivant, faux du fichier commité — donc le ménage est bon ici et perdu pour le suivant. `/simulation` et `/cards` ne s'en aperçoivent pas (`needsNoAccount`), ce qui rendra le défaut invisible longtemps |
| 7 | 🟡 mineur | `packages/simulation/src/match-store-db.ts:222` | Le commentaire annonce *« Une seule requête, et **trois colonnes** »* et explique qu'on ne veut pas *« ramener les cartes et les réglages de chacune pour rien »*. `rowsInSupabase.select` envoie toujours `select('*')` : la ligne revient **entière**, cartes et réglages compris. La requête unique, elle, est vraie et tenue par un test | Le commentaire promet une économie qui n'existe pas ; le prochain lecteur croira la colonne choisie |
| 8 | 🟡 mineur | `packages/simulation/src/match-store.ts:56` | *« La porte. **Six questions**, et pas une de plus »* — il y en a sept depuis ce lot | La phrase servait de garde-fou contre l'élargissement de la porte ; elle est maintenant fausse, donc elle ne garde plus rien |
| 9 | 🟡 mineur | `apps/web/components/simulation/screen.tsx:221-236` | Le commentaire de `clear` *(« Vider ce qu'on voit… c'est `delete` qui efface, jamais ce bouton »)* est resté **au-dessus du commentaire de `pick`** : `pick` porte deux blocs de documentation, `clear` n'en a plus. Et celui de `pick` dit *« La fenêtre garde ce qu'elle montrait »* alors que la ligne suivante fait `setSimulation(said)`, qui la remplace | Deux phrases qui décrivent autre chose que la fonction qu'elles précèdent |
| 10 | 🟡 mineur | `apps/web/components/simulation/screen.tsx:240` *(178 caractères)* · `apps/web/components/simulation/__tests__/screen.test.tsx:89` *(132)* | Deux lignes neuves largement au-delà de la largeur à laquelle tout le reste du dépôt se replie *(120)*. `npm run lint` ne les voit pas — il n'y a pas de prettier dans la chaîne | Le `setJournal` de `pick` est illisible sur un écran |
| 11 | 🟡 mineur | `packages/simulation/src/store-open.ts:44` et `:83` · `apps/web/lib/simulation.ts:164` | `chosen.scope as 'local' \| 'prod'` et `chosen.scope as string` : les deux valeurs du domaine écrites en clair là où `Scope` existe, et une conversion qui efface le `undefined` que le type autorise. Recopié tel quel de `scripts/match.ts`, donc pas neuf — mais ça vient d'entrer dans un paquet mesuré | La règle *« pas de chaîne de caractères en dur »*. `as Scope` dirait la même chose sans recopier les valeurs |

## Les quatre points sur lesquels le développeur demandait d'insister

1. **`MatchStore.listed()` est le bon endroit.** Faire lire `list()` puis chaque partie à la page aurait fait une requête par ligne de la liste, et c'est exactement ce que la porte existe pour éviter. Ce qui manque n'est pas l'endroit, c'est la comparaison des trois supports — constat 4.
2. **`keptIn` sur trois types pour une phrase** : c'est beaucoup, mais c'est le prix d'un refus qui ne mente pas, et les deux contextes n'ont que `read` en commun. Je ne vois pas plus court sans faire entrer la porte dans `answer()`, ce qui la rendrait asynchrone. Rien à changer.
3. **Jouer la base sur `matchesHeld()` est légitime** — à une condition, qui n'est pas remplie : que l'égalité des trois supports soit tenue sur **toutes** les questions de la porte. Elle ne l'est pas sur `listed()` (constat 4). Et le fichier nommé dans le compte rendu n'est pas le bon.
4. **La mesure de couverture fausse se reproduit.** J'ai remis les deux lignes en place dans `onMatch` : `apps/web/lib/simulation.ts` tombe à **98,33 % de branches**, avec un manque annoncé **ligne 262** — qui est le `if (done.match !== undefined)`, joué des deux côtés par la suite. Le déplacement dans `keptBy` est donc justifié par un vrai défaut de `v8-to-istanbul`, et le dire était la bonne chose à faire.

## Ce qui est bien fait

- **La duplication est réellement partie des deux endroits** : plus un seul `createClient` dans `scripts/`, et `storeFor` a disparu des deux fichiers. `store-open.ts` est dans le paquet mesuré, comme la règle l'exige.
- **Le ménage du `.env.local` est vérifiable, et vérifié** : la valeur de la clé de service est absente de l'arbre `.next` **entier**, pas seulement de `static/` ; la clé publiable et le port `54421` sont bien côté navigateur. Le piège des deux fichiers est écrit dans trois endroits où on le retrouvera.
- **Les tests de la page portent des cas témoins** — *« une partie du DISQUE, demandée à la base »*, *« la même page sur les fichiers ne voit rien d'elle »* —, et c'est ce qui les empêche de passer pour la mauvaise raison.
- **`Docs/commandes/simulation.md` est à jour dans le même lot**, en français, avec ses exemples en anglais, et il déclare la limite — la base déployée est l'Epic 5.
- **Le compte rendu ne ment sur aucune mesure** : les quatre chiffres, les quatre mutations et leurs rouges se reproduisent à l'identique. Les deux inexactitudes que j'ai trouvées sont un nom de fichier (constat 4) et une reprise de contenu incomplète (constat 6), pas des chiffres inventés.

## Ce que je recommande

1. **Tenir le branchement de `storeOpened` par un test** (constat 1), et reformuler les deux titres qui prétendent le faire. Le plus simple que j'ai mesuré : donner une adresse injoignable, vérifier que la porte de la base **rejette** sur `list()` là où celle des fichiers répond `[]`. Puis recasser la ligne et relever le rouge, nommément.
2. **Faire lire `FULL` à `onReplay` comme `scripts/replay.ts` le lit** (constat 2), avec un test qui rejoue mon cas : une partie de la base, aucun signet sur elle, `replay full <id>`.
3. **Lancer la route pour de vrai depuis un test** (constat 3) — c'est là que vit la promesse « la page et le terminal refusent la même chose ».
4. **Ajouter `listed()` à la comparaison des trois supports** (constat 4) et corriger le nom du fichier dans le compte rendu.
5. **Mettre le glossaire à jour** (constat 5) : la septième question de la porte, et les quatre noms de `store-open.ts`.
6. **Écrire `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dans le `.env.example` de la racine** et retirer, ou rediriger, `apps/web/.env.example` (constat 6).
7. Les cinq constats mineurs : les deux commentaires faux (7, 8), la documentation décalée de `clear` (9), les deux lignes trop longues (10), et `as Scope` (11).

*Aucun statut n'est touché : la relecture ne clôt rien tant que le constat bloquant est ouvert.*

---

*Vérifié aussi : rien n'a été laissé derrière moi. Les trois fichiers mutés sont restaurés à l'octet près, les fichiers jetables de la racine sont supprimés, les deux parties écrites dans la base locale pendant la relecture sont effacées (`list()` → `[]`), `packages/simulation/matches/` ne contient que les deux parties de l'utilisateur, `packages/simulation/replays/` n'a pas bougé, le serveur du port 3099 est arrêté et le port 3000 n'a jamais été touché. `git status` rend les mêmes 22 lignes qu'à l'ouverture.*


---

# Seconde passe — 2026-12-01

*Les onze constats de la première passe, reprise un par un. Ma première passe reste au-dessus, intacte.*

## Les mesures, reprises moi-même

| Commande | Résultat obtenu | Annoncé |
|---|---|---|
| `npm test` | **79 fichiers, 2698 tests**, tous verts | identique |
| `npm run coverage` | **100 %** — 4501 instructions, 3099 branches, 808 fonctions, 3812 lignes | identique, au chiffre près |
| `npm run typecheck` | zéro erreur *(racine et `apps/web`)* | identique |
| `npm run typecheck:engine` | zéro erreur | identique |
| `npm run lint` | zéro erreur | — |

**La hausse vient bien de la route, et je l'ai vérifiée plutôt que crue.** `coverage/coverage-summary.json` porte désormais `apps/web/app/api/simulation/route.ts` : **14 lignes, 14 couvertes, 4 fonctions**. Les écarts sont de **+14 lignes** et **+4 fonctions** — exactement ce que ce fichier pèse. C'est le seul fichier sous `apps/web/app/api/` : élargir le `include` n'a fait entrer rien d'autre, et aucun fichier n'est sorti de la mesure *(71 fichiers mesurés, `apps/web/lib/simulation.ts`, `match-store.ts` et `store-open.ts` toujours à 100 % branches comprises)*.

## Les onze constats

| # | Gravité d'origine | État | Comment je l'ai vérifié |
|---|---|---|---|
| 1 | 🔴 | **traité** | **Ma propre mutation rejouée** : `storeOpened` rend `matchesInFiles()` pour `--store db`, en gardant l'appel à `connectionIn`. Avant : 2688 verts, **zéro rouge**. Maintenant : **1 rouge, nommément** — *« gives the DATABASE when it is chosen — it goes out on the network, the files never do »* *(79 fichiers, 1 échec / 2698)*. La question qui sépare les deux portes est la bonne : la porte des fichiers lit un dossier et répond, celle de la base, ouverte sur `127.0.0.1:1`, casse sur *« select from match failed »*. Et le test au-dessus lui sert de **cas témoin** — même question, autre porte, autre réponse. Fichier restauré à l'octet près |
| 2 | 🟠 | **traité** | **Rejoué contre la vraie base**, mon cas exact : une partie créée en base, un coup joué, **aucun signet sur elle** *(dossier `CARD_SIMULATION` neuf des deux côtés)*, puis `replay full <id>`. Page : *« full-replay.log — 1 move, 54 lines »* + *« full-replay.json — 2 moves »*. Terminal : **les deux mêmes lignes**. Et c'est tenu par un test : casser `(words[0] === FROM \|\| words[0] === FULL)` donne **1 rouge** — *« writes the two files of a FULL replay for a match of the chosen store »* |
| 3 | 🟠 | **traité** | Les **8 tests** importent `../route` et appellent `GET`/`POST` avec de vraies `Request` — ce n'est pas une imitation. Je les ai éprouvés : retirer l'option `--scope` de `chosenIn` donne **3 rouges**, répartis sur **les deux verbes** — *« says an environment belongs to the database… »*, *« refuses an environment it does not know… »*, *« says the database cannot be reached, naming the variable that is missing »*. Les phrases sont **épinglées sur des littéraux**, pas sur le symbole partagé, donc la parité est prouvée et non postulée. Et la mesure la voit : 14 lignes sur 14 |
| 4 | 🟠 | **traité** | `listed()` est dans la comparaison des trois supports, et l'égalité n'est pas une égalité de riens : elle attend `[{ id, played: 2, name: 'a name' }]`, écrit en dur. **Le test d'ordre n'est pas une tautologie** : j'ai fait lister la mémoire à l'envers → **1 rouge**, *« puts the matches in the same ORDER, whatever holds them »*, et lui seul. Le compte rendu nomme maintenant le bon fichier et reconnaît son erreur dans une section à part |
| 5 | 🟠 | **traité** | Le glossaire dit **sept questions**, nomme `listed` avec sa raison, et porte quatre entrées neuves — `storeOpened`, `namedInLine`, `overStore`, `keptIn` / `keptInBase` |
| 6 | 🟠 | **traité** | Le `.env.example` de la racine — **le fichier commité** — porte les **trois** variables, dit qui lit quoi, et pourquoi l'une porte `NEXT_PUBLIC_` et l'autre pas. `apps/web/.env.example` ne propose plus de variables : il dit qu'il ne sert plus de modèle et renvoie à la racine. Un dépôt neuf qui suit l'exemple a donc de quoi faire marcher **et** les commandes **et** les pages de compte |
| 7 | 🟡 | **traité** | Le commentaire ne promet plus « trois colonnes » : il dit que la ligne revient entière, que `Rows.select` demande `*`, et ce qu'il faudrait élargir le jour où ça pèsera |
| 8 | 🟡 | **traité** | *« La porte. **Sept** questions »*, avec la raison de la septième |
| 9 | 🟡 | **traité** | `clear` a retrouvé son commentaire, `pick` n'en a plus qu'un, et il ne dit plus que la fenêtre garde ce qu'elle montrait. Le `setJournal` est coupé en trois lignes nommées |
| 10 | 🟡 | **traité** | Plus aucune ligne neuve au-delà de 120. Les trois qui restent dans ces fichiers sont **antérieures au lot**, et je l'ai vérifié sur `git show HEAD` : `screen.tsx:11` *(143)* et `screen.test.tsx:12` *(121)* ont la même longueur à HEAD, et la troisième est la phrase française d'un choix de carte, déjà là |
| 11 | 🟡 | **traité** | `as Scope` aux quatre endroits — la liste du domaine, plus ses valeurs recopiées |

## Les nouveaux tests passent-ils pour la bonne raison ?

C'est la question que je me suis posée pour chacun, parce que c'est la forme qui m'a échappé deux fois sur la 4.2.

- **Le test de la base** *(bloquant 1)* : son assertion — *« demander la liste casse »* — est **fausse** pour la porte des fichiers, et le test du dessus le prouve en répondant. Aucune cause voisine ne suffit : c'est bien le support qui décide.
- **Le test de `full`** : il se joue **sans `--from` avant lui**, ce qui est exactement ce qui cachait le défaut. Avec un signet posé, il passerait sans rien prouver — le commentaire le dit, et la mutation le confirme.
- **Les tests de la route** : chaque phrase est comparée à un **littéral** entier, pas à `storeChosen` ni à une constante partagée. Un refus qui changerait de mot ferait rougir la route et la commande séparément.
- **Le test d'ordre** : il rougit quand on inverse un seul support, et pas les deux autres. Ce n'est donc pas une égalité qui se compare à elle-même.

Je n'ai trouvé aucune assertion qui regarde à côté, ni aucune cause voisine qui suffirait.

## Deux observations, qui ne sont pas des constats

- **Le test de la base ouvre une connexion vers `127.0.0.1:1`.** Rien n'écoute sur un port privilégié, le refus est immédiat *(23 ms mesurés)*, et aucune pile n'est requise — donc la suite tourne toujours sans Docker. C'est le prix de la seule question qui sépare les deux portes, et il est juste. À savoir si un jour la suite tourne dans un bac à sable sans boucle locale.
- **Le lot porte maintenant deux sujets.** `.claude/commands/review-story.md` et `.claude/rules/story-workflow.md` décrivent la boucle entre la session de code et celle de relecture, demandée par l'utilisateur le 2026-12-01 et citée dans la règle. Ça n'a rien à voir avec la 4.2.2 : à committer à part, pour que `git log` reste lisible.

## Ce que je recommande

Rien à faire. La story est close.

---

*Rien laissé derrière moi, pour la seconde fois : les quatre fichiers mutés sont restaurés à l'octet près *(`sha256sum` identique)*, les fichiers jetables de la racine sont supprimés, la partie écrite en base pendant cette passe est effacée *(`local` et `prod` rendent `[]`)*, `packages/simulation/matches/` ne porte que les deux parties de l'utilisateur, `packages/simulation/replays/` n'a pas bougé, aucun serveur n'a été lancé cette fois, et `npm test` est vert — 2698 tests — sur l'arbre tel que je le rends.*
