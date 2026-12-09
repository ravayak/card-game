# STORY 4.4 · Les cartes dans la base

## Statut : ✅ **DONE** — le 2026-12-07, review close par l'agent de relecture à la passe 9 — **les cinq décisions tranchées ou retirées**, D13 et D14 le 2026-12-07 — écrite le 2026-10-27 sous le numéro 5.1, **renumérotée 4.4 et réécrite le 2026-12-01**

*Découpée de la [story 4.1.4](./STORY-4.1.4-les-cartes-versionnees.md), qui ne fait que ce qui tourne en local. L'utilisateur, le 2026-10-27 : « si c'est pas codé, ou ça va être codé et quand ?????? ».*

## Pourquoi elle est la 4.4 et non plus la 5.1

Elle portait le numéro 5.1 parce que, le 2026-10-27, il n'y avait **ni base ni Supabase** dans le dépôt, et que « l'Epic 5 » voulait dire « Supabase ». La base existe depuis la [story 4.2](./STORY-4.2-les-parties-dans-la-base.md). Cette story fait pour **les cartes** ce que la 4.2 et la [4.3](./STORY-4.3-tout-en-base.md) ont fait pour **les parties** : c'est la dernière chose que l'application lit encore dans un fichier. Elle ferme l'Epic 4.

Le 2026-12-01, l'Epic 5 est devenu **le jeu à deux par le réseau** ([`EPIC-05-ecran-de-jeu.md`](../epics/EPIC-05-ecran-de-jeu.md)). Cette story en est un préalable : le serveur Colyseus et le navigateur lisent leurs cartes dans la base, et le navigateur ne lit pas le disque.

## Ce qui a changé depuis qu'elle a été écrite

| Ce que la story disait | Ce qui est vrai |
|---|---|
| « il n'y a ni base ni Supabase — `supabase/migrations/` est vide » | `supabase/migrations/20261129120000_match.sql` existe, avec ses tests pgTAP dans `supabase/tests/` |
| « même situation que la 4.2.1 » | la 4.2.1 est **remplacée** par la 4.2, qui est faite |
| la table `card` n'a que `(id, v, body)` | **l'utilisateur a demandé une colonne `scope` sur chaque table**, le 2026-11-29 : *« on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements »*. Les trois tables de la 4.2 l'ont |
| « un script recopie les 38 cartes » | la 4.3 a posé `npm run db:seed` et `packages/simulation/src/seed.ts`, qui seedent **les parties et les départs**. Cette story y ajoute les cartes, elle n'invente pas une seconde commande |
| les tests parlent à une base simulée | **décision D de la 4.3** : `npm test` exige la vraie base. Les tests de cette story aussi |

## En une phrase

**Les cartes sont lues dans Supabase au lieu de l'être dans `packages/cards/`** — **l'interface `CardStore` et le moteur ne bougent pas.**

⚠️ **Mais les appelants, si** *(corrigé le 2026-12-06, relecture passe 1, constat 5 : cette phrase disait « ses appelants » et c'était faux)*. Lire une table est **asynchrone**, et le store doit rester synchrone *(D8)* : les cartes sont donc **chargées avant, puis données**, comme la partie nommée et les débuts de partie le sont depuis la 4.3. Six fonctions prennent un paramètre de plus — `contextOnDisk`, `replayingOnDisk`, `simulationNow`, `play`, `openedOr`, et `simulationOpened` qui les rend. **Aucune n'a changé de métier**, et c'est ce que l'ADR-20 promettait vraiment : personne ne construit de chemin de fichier ni de requête.

## Ce que la 4.1.4 a déjà fait

| | |
|---|---|
| l'interface `CardStore` | `latest(ids)` · `read(refs)` · `everything()` — **synchrone**, tout le catalogue chargé au démarrage *(décision D8)* |
| une implémentation | `cardsOnDisk()`, qui lit `packages/cards/<id>/<v>.json` |
| le format d'une référence | `CardRef = { id, v }`, ce que `match.json` écrit |
| une fabrique à partir de cartes déjà en main | `catalogueOf(cards)` — c'est par elle que la base livrera ses lignes |

**Cette story ajoute la seconde implémentation, et rien d'autre.**

## Ce qu'on construit

### 1. La table

```sql
create table public.card (
  scope  public.scope not null,   -- 'local' ou 'prod', comme match et match_move
  id     text         not null,   -- 'archer'
  v      integer      not null,   -- 1, 2, 3…
  body   jsonb        not null,   -- la carte, le contenu exact de archer/2.json
  primary key (scope, id, v)
);
```

La migration suit la 4.2 : RLS activé, une politique `FOR SELECT`, **aucun droit d'écriture** pour personne, et des tests pgTAP dans `supabase/tests/` — modèle `Ecalis/app/supabase/migrations/20260919100100_security_reference_tables_read_only.sql`.

⚠️ **Mais PAS les colonnes d'une table synchronisée** — `id` uuid, `updated_at`, `deleted`, `deleted_at` *(le plan les promettait ; écart déclaré avant de coder, et la table en porte **cinq**, mesuré par `\d public.card`)*. Ces colonnes servent à **Legend State**, et le navigateur ne lit pas cette table : la raison entière est au [§5](#5-le-navigateur--il-ne-change-pas-et-voici-pourquoi). Les poser aujourd'hui ferait quatre colonnes que personne ne lit et qu'aucun test ne tient ; elles viendront avec les comptes, à l'Epic 6.

| | |
|---|---|
| `latest(ids)` | la plus grande `v` de chaque `id` demandé, dans l'environnement choisi |
| `read(refs)` | les lignes `(id, v)` demandées, pour un rejeu |
| `everything()` | la version courante de chaque carte |

### 2. Qui a le droit de quoi

| | |
|---|---|
| **écrire** | **personne depuis l'application.** Les cartes entrent par **une migration de seed**, jouée par `db:reset` comme celle des parties *(4.3.1)*. C'est ce qui tient la règle *« on ne modifie jamais une carte, on en écrit une nouvelle version »* : la clé primaire `(scope, id, v)` refuse une seconde ligne pour la même version |
| **lire** | **le navigateur, par Legend State** (`customSynced`, `actions: ['read']`), et le serveur. Une carte n'est pas un secret. **Qui peut lire — `anon` ou seulement `authenticated` — est la décision D16** |

### 3. `cardsInDatabase(rows, scope)`

Dans `packages/simulation`, à côté de `cardsOnDisk()`, et construite comme `matchesInDatabase(rows, scope, engine)` : elle reçoit les quatre verbes de `Rows`, donc elle se teste sans client Supabase. Le nom suit le mot du dépôt, **`database`**, et non `Supabase` : `matchesInDatabase` est déjà le nom de son pendant.

⚠️ **Le store reste synchrone** *(D8)*. Une écriture ou une lecture en base est asynchrone, donc la fabrique est une **fonction asynchrone qui lit toute la table une fois**, puis rend un `CardStore` synchrone construit par `catalogueOf`. **Un store déjà ouvert ne voit pas une carte neuve** — ce qu'il a lu à l'ouverture ne change plus, et c'est acceptable puisqu'une carte entre par un déploiement. ⚠️ **Ce n'est pas « un serveur déjà démarré »**, ce que cette ligne disait jusqu'au 2026-12-07 : voir la parenthèse de D13.

### 4. Le seed des 38 cartes — **écrit par un script, dans une migration**

*(Récrit le 2026-12-06 : le plan s'appuyait sur `npm run db:seed` et `packages/simulation/src/seed.ts`, que la story 4.3.1 a supprimés. Ce que le dépôt livre s'écrit depuis en SQL, dans une migration.)*

| | |
|---|---|
| **où** | `supabase/migrations/20261206120100_seed_data_cards.sql`, à côté de celui des parties. **Pas dans `supabase/seeds/`** : `[db.seed]` n'est joué qu'au `db reset` **local**, et les cartes sont le jeu — sans elles, un environnement distant n'a rien à jouer. Tranché le 2026-12-06 |
| **sous un nom FIXE** | `SEED_FILE`, et la commande **réécrit** ce fichier au lieu d'en ajouter un. Le nom a été horodaté une journée : chaque exécution posait une migration de plus, et `db:reset` cassait sur la seconde — `duplicate key … card_pkey`. C'est aussi la règle du dépôt tant qu'il n'y a pas de production : on réécrit une migration, on n'en empile pas |
| **comment** | **un script l'engendre**, en lisant `packages/cards/` : 38 cartes × 2 environnements = 76 lignes, qu'on ne recopie pas à la main. Le fichier est relu, puis commité |
| **depuis où** | ⚠️ **depuis la branche `main`, et le script refuse ailleurs** — demandé par l'utilisateur le 2026-12-06 : *« uniquement à partir de la branche main »*. Un seed engendré depuis une branche de travail figerait en base des cartes qui ne sont pas encore celles du dépôt |
| **non destructif** | la migration n'insère que ; la clé primaire `(scope, id, v)` fait le reste |

### 5. Le navigateur — **il ne change pas, et voici pourquoi**

*(Écart déclaré le 2026-12-06, avant de coder. Le plan disait : « il lit les cartes lui-même, par une collection Legend State en lecture seule, comme Ecalis lit ses tables de référence ».)*

**Les deux pages qui montrent des cartes sont des composants serveur** : `apps/web/app/cards/page.tsx` et `apps/web/app/simulation/page.tsx` appellent `cardsOnDisk()` **sur le serveur**, et envoient au navigateur ce qu'elles ont lu. Le navigateur ne lit donc aucune carte lui-même aujourd'hui.

**Et il ne peut pas en lire par Legend State dans cette story**, pour une raison qui n'est pas un goût :

| | |
|---|---|
| `/simulation` et `/cards` **passent sans compte** | `needsNoAccount()` les y autorise, parce que ce sont des outils de développement *(4.1.1, 4.1.5)* |
| une collection `customSynced` **attend une session** | `waitFor: authReady$` — c'est le patron d'Ecalis, et la décision D16 dit « lecture par `authenticated` seul » |

Faire lire le navigateur **fermerait les deux pages à qui n'a pas de compte**, ce que personne n'a demandé. Donc : **le serveur lit la base, le navigateur reçoit ce qu'il recevait déjà**, et la collection Legend State viendra avec les comptes, à l'Epic 6 — là où la règle [`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md) la place elle-même *(« dès qu'une story touche la base depuis le navigateur »)*.

## Les décisions — plus rien à trancher

*(Ce titre disait « Ce qui reste à trancher » jusqu'au 2026-12-07 : les deux dernières questions ouvertes, D13 et D14, ont été tranchées ce jour-là.)*

| | La décision |
|---|---|
| **D12** | ✅ **Tranchée le 2026-12-06 : le dépôt reste la source.** `packages/cards/` est ce qu'on relit en revue, compare et corrige ; la base en est une copie, posée par migration. Une carte ne se modifie jamais : on en écrit une version de plus |
| **D13** | ✅ **Tranchée le 2026-12-07 : le store charge tout au démarrage.** On a présenté à l'utilisateur ce que ça veut dire — *« la page charge les 38 cartes une fois au démarrage, donc un serveur déjà lancé ne voit pas une carte neuve — il faut le redémarrer »* — et il a répondu, en choisissant entre « les deux comme c'est fait », « D13 à revoir » et « D14 à revoir » : *« Les deux, comme c'est fait »*. **La règle qu'elle pose** est celle du glossaire : **une carte entre par un déploiement**. Le store reste synchrone *(D8)* ; `refresh()` s'ajouterait sans toucher aux appelants si le besoin venait, et le besoin n'est pas venu. ⚠️ **Et la phrase qui lui a été présentée était fausse sur un point, relevé le 2026-12-07 par la passe 8 : « il faut le redémarrer » ne se produit pas.** Mesuré des deux côtés — serveur lancé, **puis** une carte insérée dans `public.card` en `local`, et la page la montre au rechargement suivant, avec une seule ligne `Ready in` au journal : aucun redémarrage. La raison est dans le code : `apps/web/app/cards/page.tsx` porte `export const dynamic = 'force-dynamic'` et appelle `cardsOpened()` **à chaque requête**, et `/simulation` fait de même par `simulationOpened`. **Ce qui est vrai porte sur le store, pas sur le serveur** : *un store déjà ouvert ne voit pas une carte neuve*, parce que ce qu'il a lu à l'ouverture ne change plus — ce qui est exactement la décision D8, et ce que l'utilisateur a ratifié. **La décision tient donc**, et elle vaut mieux que son explication : l'implémentation se comporte mieux que ce qui en était écrit. La phrase juste est tenue par un test, `card-store-db.test.ts` « is a snapshot », et non par la mesure ci-dessus — *une mesure faite une fois n'est pas un test*. |
| **D14** | ✅ **Tranchée le 2026-12-07 : la table `card` porte une colonne `scope`.** Ce qu'on a présenté : *« la table `card` porte une colonne `scope`, donc les 38 cartes existent en double, une fois en `local` et une fois en `prod` »*, et la même réponse : *« Les deux, comme c'est fait »*. **La règle qu'elle pose** est celle de la 4.2 : **l'environnement se tape, il ne se devine pas** — donc une carte neuve s'essaie en `local` avant d'entrer en `prod`, et c'est la demande du 2026-11-29, *« on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements »* |
| **D15** | ~~le navigateur : voie A ou voie B ?~~ — **retirée le 2026-12-01** : il lit par Legend State |
| **D16** | ✅ **Tranchée le 2026-12-01** : lecture par `authenticated` seul, **droits provisoires**. Les joueurs sont identifiés par une session anonyme, pour jouer en local. L'utilisateur : *« on ne définit pas de droit uniquement pour les tests en local ici, dès lors qu'on mettra en ligne on reverra tout ça. le but est de pouvoir identifier 2 joueurs même anonymement afin de les faire jouer dans notre modèle local »*. Les droits seront revus à la mise en ligne |

## L'environnement de la page des cartes — écrit le 2026-12-06, relecture passe 2

`/cards` lit `?scope=`, et **`local` quand on ne dit rien**.

| | |
|---|---|
| **pourquoi un défaut** | la page a rendu **500** une journée sans lui : elle passait le paramètre tel quel à la relecture du terminal, qui refuse un environnement absent — *« --scope local or prod is needed: it is never guessed »*. Et **une adresse sans paramètre doit ouvrir quelque chose** : tapée à la main, mise en signet, recopiée d'un compte rendu. *(La raison disait « la page d'accueil met `/cards` en lien tout court » ; elle porte `?scope=local` depuis la décision du 2026-12-07, et le défaut, lui, reste nécessaire.)* |
| **pourquoi `local`** | c'est l'environnement où l'on essaie, jamais celui des vraies données — la même raison qu'`AT_FIRST` sur `/simulation`, et elle est écrite ici pour qu'on n'ait pas à la redeviner |
| **ce que `?scope=prod` donne** | les 38 lignes `prod` que le seed pose. C'était tout l'objet du constat 4 de la passe 1 : sans ça, personne ne les lisait jamais |
| **un mot inconnu** | rend **la phrase du terminal**, mot pour mot, à la place des cartes. Pas un 500 |
| **où ça vit** | `cardsScope()`, dans `apps/web/lib/simulation.ts`, qui est **mesuré** — la couverture ne lit pas les `.tsx`. ⚠️ **Et pas dans `lib/cards.ts`** : celui-là est lu par un composant client, et y importer `@card/simulation` a fait tomber le serveur de développement au premier affichage *(« does not support external modules (request: node:fs) »)* |

### ✅ La décision de l'utilisateur, le 2026-12-07 — deux liens en haut

*La question lui a été posée la veille, avec trois réponses possibles : deux liens, une liste déroulante, ou ne rien mettre. Parce que le défaut `local` était **invisible** — la page ne disait pas sur quel environnement elle était, et on n'en changeait qu'en tapant une adresse.*

**Ses mots :**

> *« Deux liens en haut »*

**La règle que ça pose :** *une page qui lit un environnement **dit lequel**, et on en change **depuis la page**.*

| | |
|---|---|
| **deux liens**, `local` et `prod` | celui qui est lu est marqué — `aria-current="page"`, et un fond qui le distingue |
| **des liens, pas une liste déroulante** | la page est un composant **serveur**, et un lien ne demande aucun JavaScript. La liste de `/simulation`, elle, en a besoin : elle rejoue une ligne à chaque choix |
| **le lien de la page d'accueil porte le paramètre** | `/cards?scope=local`, pour qu'il dise ce qu'il ouvre |
| **ce qui décide est mesuré** | `cardsScopes(active)`, dans `apps/web/lib/simulation.ts` — la couverture ne lit pas les `.tsx`, donc le composant reçoit trois faits par lien et n'a rien à décider |

⚠️ **C'est un changement d'écran**, et il a été demandé avant d'être écrit : la question est restée ouverte une journée, et le § qu'elle occupait ici disait franchement que le défaut était invisible sans elle.

## Critère de fin

1. Une partie jouée contre un store qui lit ses cartes dans la base donne **exactement** la même partie que la même position jouée avec `cardsOnDisk()` — mêmes cartes, mêmes versions écrites sur la partie, même rejeu. *(« Aucun appelant n'a changé » est retiré le 2026-12-06 : six en ont un de plus, et la raison est au §« En une phrase ».)*
2. `npm run db:reset` met les 38 cartes en base, et aucune page, aucune commande ne lit plus `packages/cards/` à l'exécution *(le dossier reste ce avec quoi on seede)*.
3. Les tests de la table parlent à la vraie base *(décision D de la 4.3)*.
4. `npm run coverage` à 100 %, les deux `typecheck` à zéro, `npm run db:test` au vert.
