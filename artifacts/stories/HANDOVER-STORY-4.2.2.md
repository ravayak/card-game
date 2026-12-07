# Compte rendu — Story 4.2.2, choisir la base depuis la page

## Statut : ✅ **DONE** — le 2026-12-01

> Livré le 2026-12-01, relu deux fois le même jour. Les onze constats de la relecture sont traités, et la seconde passe les a vérifiés un par un — mutations rejouées, et la chaîne jouée contre la vraie base. Mesures finales : 79 fichiers, 2698 tests, couverture 100 % (4501 / 3099 / 808 / 3812), les deux `typecheck` et `npm run lint` à zéro. Statut posé par l'agent de relecture, pas par le développeur.

## En une phrase

La page `/simulation` choisit désormais où ses parties sont gardées — les fichiers ou la base, avec son environnement —, elle **lit** et **écrit** à l'endroit choisi, et elle refuse de deviner l'environnement exactement comme la ligne de commande le refuse.

## Les fichiers livrés

| Fichier | Son rôle |
|---|---|
| `packages/simulation/src/store-open.ts` | **neuf** — ouvrir la porte que le choix désigne (`storeOpened`), la partie que la ligne nomme (`namedInLine`), et le contexte qui la rend à `answer()` sans lire le disque (`overStore`) |
| `packages/simulation/src/store-open.test.ts` | **neuf** — 11 tests |
| `packages/simulation/src/match-store.ts` | la porte apprend `listed()` : les parties telles qu'une liste les montre |
| `packages/simulation/src/match-store-db.ts` | sa réponse en base, **en une seule requête** |
| `packages/simulation/src/saved-match.ts` | `Context.keptIn` et `Replaying.keptIn` — où un refus dit d'aller regarder |
| `apps/web/lib/simulation.ts` | `simulationNow` et `play` reçoivent la porte ; l'identifiant, la liste, le rejeu et la phrase « où elles vivent » suivent le choix |
| `apps/web/app/api/simulation/route.ts` | relit les deux choix comme la commande les relit, et **ouvre la base ici** |
| `apps/web/components/simulation/where.tsx` | **neuf** — les deux listes déroulantes |
| `apps/web/components/simulation/screen.tsx` | le choix part avec chaque requête ; en changer redemande tout |
| `apps/web/next.config.ts` | charge le `.env.local` **de la racine** |
| `scripts/match.ts` · `scripts/replay.ts` | se servent du socle au lieu d'en garder chacun une copie |
| `Docs/commandes/simulation.md` | la section du choix, et le piège des deux `.env.local` |

## Les mesures

| | |
|---|---|
| `npm test` | **78 fichiers, 2688 tests**, tous verts |
| `npm run coverage` | **100 %** — 4486 instructions, 3086 branches, 804 fonctions, 3798 lignes |
| `npm run typecheck` · `typecheck:engine` | zéro erreur |
| `supabase test db` | inchangé, 67 PASS — cette story ne touche pas au schéma |

## Les quatre règles neuves, cassées pour voir

| La ligne cassée | Rouges | Nommément |
|---|---|---|
| la liste revient du disque au lieu de la porte | **1** | *« lists what the chosen store holds, and not what the disk holds »* |
| une partie de la base reçoit un nom daté | **1** | *« gives a new match a uuid there, and a dated name on the files »* |
| le refus renvoie vers un dossier au lieu de la base | **2** | *« says the database is where one should look, never a folder »*, *« says it cannot find a match the chosen store does not hold »* |
| l'écran n'envoie plus le choix avec la ligne | **2** | *« sends the files, and no environment at all, before anything is chosen »*, *« sends both words once an environment is picked, and keeps sending them »* |

Les trois fichiers mutés ont été restaurés à l'identique (`sha256sum -c`).

## Ce que j'ai vérifié moi-même, et comment

Serveur de développement lancé sous `CARD_SIMULATION` dans un dossier temporaire, base locale en marche :

| Ce que j'ai fait | Ce qui est revenu |
|---|---|
| `start` avec `store: db` et **sans** `scope` | *« --store db needs --scope local or prod: it is never guessed »* — la même phrase qu'au terminal |
| `start` avec les deux | une partie, identifiant `01a231a3-…`, et **deux lignes en base** après deux coups (`select n, side, typed from match_move`) |
| la liste, en base | `the database — local`, et les deux parties qu'elle porte |
| la même page, sur les fichiers | le dossier temporaire, et **aucune** partie — les deux listes ne se mélangent pas |
| le rejeu d'une partie de la base | `{id, at: 0, played: 2}` et le plateau |

## Ce sur quoi je demande au relecteur d'insister

1. **`MatchStore.listed()` n'était pas dans la story.** Je l'ai ajouté parce que sans lui le choix ne changeait que l'écriture. Est-ce le bon endroit, ou fallait-il que la page lise `list()` puis chaque partie ?
2. **`keptIn` traverse trois types** — `Context`, `Replaying`, `Holding` — pour une phrase d'erreur. C'est beaucoup de surface pour un message ; je n'ai pas trouvé plus court sans faire remonter `matchesNamed()` jusque dans le moteur de la réponse.
3. **Les tests de la page jouent la base sur `matchesHeld()`**, pas sur Supabase. C'est ce que la porte existe pour permettre, et un test de `match-store.test.ts` confronte les trois supports — mais **aucun test automatique ne joint la vraie base**. Ce qui le tient est la vérification à la main ci-dessus.
4. **Une mesure de couverture fausse m'a fait déplacer du code.** `v8-to-istanbul` comptait **−67** passages dans le `else` d'un `if` pourtant joué : artefact d'un `if` qui attend dans une fonction qui a déjà attendu. J'ai sorti les deux lignes dans `keptBy`. Le code s'en trouve mieux, mais **la raison du déplacement est un défaut de l'outil**, et ça mérite d'être su.

## Ce qui n'a pas été fait

- **La base déployée et les comptes** — Epic 5, la story le disait déjà.
- **Le choix n'est pas retenu d'une visite à l'autre** : recharger la page repart sur les fichiers. C'est volontaire — *« le choix voyage, il ne se range pas »* — mais ça veut dire qu'on le refait à chaque ouverture.
- **Les situations de départ et les parties de référence restent des fichiers**, quel que soit le choix : elles sont commitées dans le dépôt, elles n'ont rien à faire en base.


---

## La relecture du 2026-12-01 — onze constats, tous traités

### 🔴 Le bloquant : la ligne qui porte la story n'était tenue par rien

Le relecteur a fait rendre **les fichiers** à `storeOpened` pour `--store db` : **les 2688 tests restaient verts**. Mes deux tests annonçaient le branchement et n'affirmaient que *« cette fonction existe »* — vrai des deux supports. C'est exactement la forme « une assertion qui regarde à côté » que le dépôt a déjà nommée.

**Ce qui le ferme** : une question qui **sépare** les deux portes — lister. Les fichiers lisent un dossier et répondent ; la base part sur le réseau. On ouvre la base sur **un port où rien n'écoute** et on lui demande sa liste :

| | |
|---|---|
| *« gives the files when nothing is chosen »* | `await expect(store.list()).resolves.toBeInstanceOf(Array)` |
| *« gives the DATABASE when it is chosen — it goes out on the network, the files never do »* | `await expect(store.list()).rejects.toThrow(/select from match failed/)` |

**La mutation du relecteur, rejouée** : la base rend les fichiers → **1 rouge**, le second test, nommément. Fichier restauré à l'identique.

### 🟠 Les cinq majeurs

| # | Ce que c'était | Ce qui le ferme |
|---|---|---|
| **2** | **La page et le terminal disaient deux choses différentes.** Le terminal charge la partie pour `--from` **et** `full` ; la page ne lisait que `--from`, donc `replay full` sur une partie de la base répondait qu'elle n'existe pas | la page lit les deux. **Mesuré sur la vraie base**, sans `--from` avant : page et terminal écrivent les deux mêmes fichiers, *« 1 move, 54 lines »*. Tenu par *« writes the two files of a FULL replay for a match of the chosen store »* — ligne cassée → **1 rouge** |
| **3** | la route portait deux fonctions à elle, **dont la parité des refus**, et aucun test ne la lançait | `apps/web/app/api/simulation/__tests__/route.test.ts`, **8 tests** qui l'importent et la lancent. Et elle **entre dans la mesure** : `apps/web/app/api/**` est ajouté au `include` de la couverture, puisque la troisième condition de l'exclusion — être lancé pour de vrai — est désormais remplie |
| **4** | la comparaison des trois supports oubliait `listed()`, **la question que cette story ajoute** | elle y est. Et un second test tient **l'ordre**, parce que les trois trient par des champs différents — nom de dossier, identifiant, `created_at`. Ligne cassée *(la mémoire liste à l'envers)* → **1 rouge**, nommément |
| **5** | le glossaire disait six questions là où il y en a sept, et ne nommait aucun mot neuf | sept, et quatre entrées neuves : `storeOpened`, `namedInLine`, `overStore`, `keptIn` / `keptInBase` |
| **6** | le ménage du `.env.local` était bon **ici** et perdu pour le suivant : le fichier d'exemple commité ne reprenait pas la clé publiable | `.env.example` porte les **trois** variables, avec qui lit quoi et pourquoi l'une porte `NEXT_PUBLIC_` et l'autre pas. `apps/web/.env.example` dit maintenant qu'il ne sert plus de modèle et renvoie à la racine |

### 🟡 Les cinq mineurs

- le commentaire promettait *« trois colonnes »* alors que `Rows.select` demande `*` — corrigé, et il dit ce qu'il faudrait élargir le jour où ça pèsera ;
- *« La porte. Six questions »* → sept, avec la raison de la septième ;
- le commentaire de `clear` était resté au-dessus de `pick`, et celui de `pick` disait *« la fenêtre garde ce qu'elle montrait »* alors qu'elle est remplacée — les deux corrigés, chacun au-dessus de sa fonction ;
- les trois lignes neuves de plus de 120 caractères sont repliées *(les trois qui restent dans ces fichiers sont antérieures au lot)* ;
- `chosen.scope as 'local' | 'prod'` et `as string` → `as Scope`, la liste du domaine au lieu de ses valeurs recopiées.

### Les mesures après correction

| | |
|---|---|
| `npm test` | **79 fichiers, 2698 tests** |
| `npm run coverage` | **100 %** — 4501 instructions, 3099 branches, 808 fonctions, 3812 lignes *(la route entre dans la mesure, d'où les chiffres plus élevés)* |
| `npm run typecheck` · `typecheck:engine` | zéro erreur |

### Sur le point 3 de mes doutes, que le relecteur a retourné

J'écrivais que jouer la base sur `matchesHeld()` était légitime *« parce qu'un test confronte les trois supports »*. **La condition n'était pas remplie** — et j'avais en plus nommé le mauvais fichier : `match-store.test.ts` ne confronte que les fichiers et la mémoire. La comparaison est dans `match-store-db.test.ts`, elle oubliait `listed()`, et elle le tient maintenant.
