# STORY 4.4 · Les cartes dans la base

## Statut : ⏳ **À VALIDER** — écrite le 2026-10-27 sous le numéro 5.1, **renumérotée 4.4 et réécrite le 2026-12-01**

*Découpée de la [story 4.1.4](./STORY-4.1.4-les-cartes-versionnees.md), qui ne fait que ce qui tourne en local. L'utilisateur, le 2026-10-27 : « si c'est pas codé, ou ça va être codé et quand ?????? ».*

## Pourquoi elle est la 4.4 et non plus la 5.1

Elle portait le numéro 5.1 parce que, le 2026-10-27, il n'y avait **ni base ni Supabase** dans le dépôt, et que « l'Epic 5 » voulait dire « Supabase ». La base existe depuis la [story 4.2](./STORY-4.2-les-parties-dans-la-base.md). Cette story fait pour **les cartes** ce que la 4.2 et la [4.3](./STORY-4.3-tout-en-base.md) ont fait pour **les parties** : c'est la dernière chose que l'application lit encore dans un fichier. Elle ferme l'Epic 4.

Le 2026-12-01, l'Epic 5 est devenu **le jeu à deux par le réseau** ([`EPIC-05-ecran-de-jeu.md`](../planning-artifacts/EPIC-05-ecran-de-jeu.md)). Cette story en est un préalable : le serveur Colyseus et le navigateur lisent leurs cartes dans la base, et le navigateur ne lit pas le disque.

## Ce qui a changé depuis qu'elle a été écrite

| Ce que la story disait | Ce qui est vrai |
|---|---|
| « il n'y a ni base ni Supabase — `supabase/migrations/` est vide » | `supabase/migrations/20261129120000_match.sql` existe, avec ses tests pgTAP dans `supabase/tests/` |
| « même situation que la 4.2.1 » | la 4.2.1 est **remplacée** par la 4.2, qui est faite |
| la table `card` n'a que `(id, v, body)` | **l'utilisateur a demandé une colonne `scope` sur chaque table**, le 2026-11-29 : *« on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements »*. Les trois tables de la 4.2 l'ont |
| « un script recopie les 38 cartes » | la 4.3 a posé `npm run db:seed` et `packages/simulation/src/seed.ts`, qui seedent **les parties et les départs**. Cette story y ajoute les cartes, elle n'invente pas une seconde commande |
| les tests parlent à une base simulée | **décision D de la 4.3** : `npm test` exige la vraie base. Les tests de cette story aussi |

## En une phrase

**Les cartes sont lues dans Supabase au lieu de l'être dans `packages/cards/`** — et c'est le seul changement : l'interface `CardStore`, ses appelants et le moteur ne bougent pas.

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

La migration suit la 4.2 : RLS activé, une politique `FOR SELECT`, **aucun droit d'écriture** pour personne, des tests pgTAP dans `supabase/tests/`, et les colonnes d'une table synchronisée (`id` uuid, `created_at`, `updated_at`, `deleted`, `deleted_at`) — modèle `Ecalis/app/supabase/migrations/20260919100100_security_reference_tables_read_only.sql`.

| | |
|---|---|
| `latest(ids)` | la plus grande `v` de chaque `id` demandé, dans l'environnement choisi |
| `read(refs)` | les lignes `(id, v)` demandées, pour un rejeu |
| `everything()` | la version courante de chaque carte |

### 2. Qui a le droit de quoi

| | |
|---|---|
| **écrire** | **personne depuis l'application.** Les cartes entrent par `npm run db:seed`, lancé par `db:reset`, comme les parties de la 4.3. C'est ce qui tient la règle *« on ne modifie jamais une carte, on en écrit une nouvelle version »* : le seed **refuse** de réécrire une `(id, v)` déjà présente dont le corps diffère |
| **lire** | **le navigateur, par Legend State** (`customSynced`, `actions: ['read']`), et le serveur. Une carte n'est pas un secret. **Qui peut lire — `anon` ou seulement `authenticated` — est la décision D16** |

### 3. `cardsInDatabase(rows, scope)`

Dans `packages/simulation`, à côté de `cardsOnDisk()`, et construite comme `matchesInDatabase(rows, scope, engine)` : elle reçoit les quatre verbes de `Rows`, donc elle se teste sans client Supabase. Le nom suit le mot du dépôt, **`database`**, et non `Supabase` : `matchesInDatabase` est déjà le nom de son pendant.

⚠️ **Le store reste synchrone** *(D8)*. Une écriture ou une lecture en base est asynchrone, donc la fabrique est une **fonction asynchrone qui lit toute la table une fois**, puis rend un `CardStore` synchrone construit par `catalogueOf`. **Un serveur déjà démarré ne voit pas une carte neuve** : acceptable, puisqu'une carte entre par un déploiement.

### 4. Le seed des 38 cartes

`seed.ts` lit déjà `positions/` et `replays/`. On lui ajoute `packages/cards/<id>/<v>.json`. **Non destructif** : rien à écraser sur une base neuve, et le refus de réécrire une version existante protège les suivantes.

### 5. Le navigateur

Il lit les cartes **lui-même, par une collection Legend State en lecture seule**, comme Ecalis lit ses tables de référence : c'est la règle du dépôt ([`supabase-legend-state-ecalis.md`](../.claude/rules/supabase-legend-state-ecalis.md)), pas une option. Les fichiers de `Ecalis/app/lib/supalegend/` se recopient quand la story le demande. La fabrique de `CardStore` côté serveur reste asynchrone puis synchrone, comme au §3.

## Ce qui reste à trancher

| | La question | Ce que je recommande |
|---|---|---|
| **D12** | `packages/cards/` reste-t-il la source, la base n'étant qu'une copie — ou la base devient-elle la source ? | **le dépôt reste la source**, et le seed y pousse les cartes. Versionner les cartes dans git permet de les relire, de les comparer et de les corriger en revue |
| **D13** | le store charge-t-il tout au démarrage, ou une méthode `refresh()` ? | tout au démarrage *(D8)*. `refresh()` s'ajoutera sans toucher aux appelants si le besoin vient |
| **D14** | la table `card` porte-t-elle `scope` ? | **oui**, par cohérence avec la demande du 2026-11-29 : une carte neuve doit pouvoir être essayée en `local` avant d'entrer en `prod` |
| **D15** | ~~le navigateur : voie A ou voie B ?~~ | **Retirée le 2026-12-01** : il lit par Legend State |
| **D16** | ✅ **Tranchée le 2026-12-01** : lecture par `authenticated` seul, **droits provisoires**. Les joueurs sont identifiés par une session anonyme, pour jouer en local. L'utilisateur : *« on ne définit pas de droit uniquement pour les tests en local ici, dès lors qu'on mettra en ligne on reverra tout ça. le but est de pouvoir identifier 2 joueurs même anonymement afin de les faire jouer dans notre modèle local »*. Les droits seront revus à la mise en ligne |

## Critère de fin

1. Une partie jouée contre un store qui lit ses cartes dans la base donne **exactement** la même partie que la même position jouée avec `cardsOnDisk()` — mêmes cartes, mêmes versions dans `match.json`, même rejeu. Aucun appelant n'a changé.
2. `npm run db:reset` met les 38 cartes en base, et aucune page, aucune commande ne lit plus `packages/cards/` à l'exécution *(le dossier reste ce avec quoi on seede)*.
3. Les tests de la table parlent à la vraie base *(décision D de la 4.3)*.
4. `npm run coverage` à 100 %, les deux `typecheck` à zéro, `npm run db:test` au vert.
