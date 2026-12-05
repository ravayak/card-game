# Supabase + Legend State : on suit Ecalis, sans dévier

> Posée le 2026-12-01. L'utilisateur a corrigé une erreur de ma part (« les droits de `anon` ne sont pas un obstacle, les politiques RLS donnent les droits qu'on veut ») et a donné un ordre :
>
> > *« On fonctionnera avec les RLS toujours et TOUT passera par legendState dès qu'on veut synchroniser quoi que ce soit dans la base. Étudie ce qui a été mis en place dans /home/ravayak/projects/Ecalis/app via les migrations et dans l'application next.js […] tu DEVRAIS t'en inspirer pour la suite des devs ici […] pas question de dévier »*
>
> **La référence est `/home/ravayak/projects/Ecalis/app`.** Avant d'écrire une migration, une politique, une fonction SQL ou un module de synchronisation, on lit le fichier d'Ecalis qui fait la même chose, et on l'imite. On ne dévie qu'avec l'accord écrit de l'utilisateur, dans la story.
>
> Cette règle complète [`state-management.md`](./state-management.md), [`rpc-onchangeremote.md`](./rpc-onchangeremote.md), [`legend-state-create-updated-at.md`](./legend-state-create-updated-at.md) et [`destructive-migrations.md`](./destructive-migrations.md). Elle ne les remplace pas. ⚠️ Ces quatre règles disent « à partir de l'Epic 5 » : depuis le 2026-12-01, l'Epic 5 est le jeu par le réseau (Colyseus + Babylon), et les comptes et la collection sont l'**Epic 6**. La règle s'applique dès qu'une story touche la base depuis le navigateur.

## Le principe

| | |
|---|---|
| **Qui parle à la base** | **le navigateur, directement**, avec la clé publique et la session de l'utilisateur. La sécurité est dans la base : RLS partout, jamais dans le serveur Next |
| **Comment** | **toute lecture ou écriture synchronisée passe par Legend State** (`customSynced`). Pas de `fetch` ni de `supabase.from()` écrits à la main dans un composant pour lire ou écrire des lignes |
| **La clé de service** | **jamais dans le navigateur**. Réservée aux routes `/api` qui font ce que le navigateur ne doit pas faire, et **toujours après** avoir vérifié la session avec `getUser()` |
| **Les server components** | ils ne lisent presque jamais de table : ils lisent les droits (`getClaims()`) et les passent au composant client |

⚠️ **Ce que je disais à tort le 2026-12-01** : « `anon` n'a aucun droit, donc Legend State ne peut pas synchroniser ». C'était faux. Le droit se donne par une politique ; ce n'est pas une raison d'écarter Legend State.

## Les migrations *(modèle : `Ecalis/app/supabase/migrations/`)*

- **Nommage** `AAAAMMJJHHMMSS_<sujet>.sql`. **Ici, une migration qui doit changer se réécrit en place** — commitée ou non, déjà appliquée ou non. *L'utilisateur l'a tranché le 2026-12-02, story 4.3 : « on réécrit les migrations en place tant qu'on n'est pas en prod, garde le en mémoire ».* Un `npm run db:reset` recrée la base entière, donc un seul fichier décrit l'état voulu, et le lot dit qu'il faut relancer `db:reset` après l'avoir tiré. ⚠️ **Ecalis, lui, en écrit une nouvelle** : sa base porte des données réelles. Le jour où celle-ci en portera, on reviendra à sa règle — et [`destructive-migrations.md`](./destructive-migrations.md) s'applique dès maintenant, sans rapport avec ceci : réécrire en place n'autorise aucune opération destructive sans l'accord de l'utilisateur.
- **Une migration par fonctionnalité**, qui porte ensemble : la table, ses index, `ENABLE ROW LEVEL SECURITY`, les révocations, les fonctions, les déclencheurs. Elle commence par un commentaire : pourquoi, ce qui est créé, les codes d'erreur réservés, et une ligne **« Non-destructive : … »**. Exemple : `Ecalis/app/supabase/migrations/20261117110000_catalogue_proposals.sql`.
- **Aucun bloc `DO $$ … RAISE` qui vérifie la migration**, aucun `SET ROLE`, aucune écriture dans une table métier : la preuve est un test pgTAP.
- **Les données de départ sont des migrations** (`seed_data_*`), pas un `seed.sql`. Les cartes y entrent par ce chemin.
- **Après toute migration** : `supabase db reset`, puis les tests de base, tout vert.
- **Les types** viennent de `supabase gen types typescript --local`, écrits dans `database.types.ts`, qui ne se modifie **jamais** à la main.

## La table qui se synchronise *(modèle : `20250412181612_tables_and_types.sql`)*

Colonnes obligatoires, sans quoi `changesSince: 'last-sync'` et la suppression douce ne marchent pas :

```sql
id          uuid        not null default gen_random_uuid(),
created_at  timestamptz default now(),
updated_at  timestamptz default now(),
deleted     boolean     default false,
deleted_at  timestamptz default null,
scope       text        not null          -- l'environnement : local, prod…
```

- **`private.handle_times()`**, en `BEFORE INSERT OR UPDATE` sur chaque table synchronisée : à l'insertion elle pose `created_at` et `updated_at` ; à la modification elle garde `created_at` et pose `updated_at`. **Le client ne décide jamais de l'heure.**
- **Un déclencheur impose `user_id` et `scope` depuis le JWT** à l'insertion et les rend **immuables** ensuite.
- **Suppression douce** : on passe `deleted = true`, jamais de `DELETE` depuis le navigateur. Un déclencheur refuse le passage `false → true` en UPDATE direct : il faut une **RPC `delete_*`**. Une purge `pg_cron` supprime pour de bon après 30 jours.
- **Unicité parmi les lignes actives seulement** : `create unique index … where deleted_at is null`.
- **Une seule colonne d'identifiant par table** : `customSynced` n'accepte pas une clé composée. Une table dont la clé naturelle est `(match_id, n)` porte **en plus** un `id` uuid, et `unique (match_id, n)` à côté.

## Les droits *(modèle : `…181694_grants.sql`, `20260920191300_revoke_anon_default_privileges.sql`, `20260919100100_security_reference_tables_read_only.sql`)*

1. **RLS activé sur toute table**, sans exception.
2. **Chaque politique dit sa commande** : `FOR SELECT`, `FOR INSERT`… **jamais une politique sans commande**, qui vaut `FOR ALL` — c'est la faute réelle SEC-038 d'Ecalis, où n'importe qui pouvait supprimer le référentiel.
3. **Les fonctions d'aide des politiques** vivent dans le schéma `private` : `STABLE SECURITY DEFINER SET search_path = ''`, noms qualifiés. On les appelle en `USING ((SELECT private.f(…)))` : Postgres l'évalue une fois par requête, pas une fois par ligne.
4. **Une table qu'on n'écrit que par RPC** : `REVOKE ALL … FROM anon`, `REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER … FROM authenticated`, `GRANT SELECT … TO authenticated`.
5. **Les fonctions de `public` naissent fermées** (`ALTER DEFAULT PRIVILEGES … REVOKE EXECUTE`). Chaque RPC porte ses deux lignes : `REVOKE ALL ON FUNCTION … FROM PUBLIC, anon;` puis `GRANT EXECUTE ON FUNCTION … TO authenticated;`.
6. **Table de référence** (les cartes) : lecture seule pour tous, **aucun droit d'écriture pour personne**, alimentée par migration. Une carte ne change jamais, on en écrit une nouvelle version.

⚠️ **Ecalis ne donne aucun droit à `anon`** (sauf `select` sur une table de plans). **Pour le jeu, c'est une décision ouverte** — voir la fin de ce fichier.

## Les RPC *(modèle : `…181909_rpc_functions_discount.sql`)*

`LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''`. Le corps suit l'ordre : lire la ligne visée, vérifier l'appelant, vérifier la règle de jeu, écrire, contrôler `ROW_COUNT`, rendre la ligne (`to_jsonb`).

- **Erreurs** : `RAISE EXCEPTION '[ERR_XXX] …' USING ERRCODE = 'P0XXX'`, avec un bloc `EXCEPTION WHEN OTHERS` qui relance les `[ERR_` et masque le reste.
- **Chaque code d'erreur s'écrit à trois endroits dans le même commit**, comme le dépôt le fait déjà pour les refus du moteur : la table de codes, les constantes, les messages. Plus un test pgTAP `throws_ok`.
- **On préfère une RPC au CRUD direct** pour : supprimer · écrire dans plusieurs tables dans une même transaction · vérifier une règle · réserver une colonne au serveur.
- **Côté navigateur, on reflète le résultat dans `onChangeRemote`** (règle [`rpc-onchangeremote.md`](./rpc-onchangeremote.md)).

## Le navigateur *(modèle : `Ecalis/app/lib/supalegend/`)*

À **recopier presque mot pour mot** quand l'Epic 6 les demandera, et pas avant :

| Fichier d'Ecalis | Rôle |
|---|---|
| `supalegend.ts` | `customSynced`, `authReady$`, le type `ObservableRow` |
| `refusal-safe-writes.ts`, `refusal-safe-options.ts`, `write-refusals.ts` | un refus définitif du serveur ne bloque plus la file d'écritures |
| `sync-error-handler.ts` | définitif / en attente / passager |
| `reflect-core.ts`, `reflect-server-write.ts` | refléter une écriture de RPC sans la renvoyer |
| `idb.ts` | copie locale dans IndexedDB, avec délai maximum |
| `clear-persistence.ts`, `hard-reload.ts` | changement d'utilisateur |
| `components/providers/SyncProvider.tsx`, `sync/sync-init.ts` | démarrage |
| `__tests__/helpers/fake-postgrest.ts`, `vitest.setup.ts` | un faux PostgREST pour tester un module sans base |

**Le patron d'un module** :

```ts
export const currency$ = observable<Record<string, Currency>>(customSynced({
  supabase, collection: 'currency',
  select: (from) => from.select('*').order('created_at', { ascending: true }).order('id', { ascending: true }),
  actions: ['create', 'update', 'read'],          // jamais 'delete' : suppression douce
  persist: { name: 'currency', plugin: persistIDB, retrySync: true },
  retry: { infinite: true }, as: 'object' }));
```

- **`ObservableRow<Row>` est obligatoire** pour toute ligne qui porte une colonne JSON, sinon TypeScript lève TS2589 selon l'ordre dans lequel il vérifie les fichiers — la production d'Ecalis a cassé trois fois.
- **Créer une ligne** : `created_at: null` **et** `updated_at: null` ([`legend-state-create-updated-at.md`](./legend-state-create-updated-at.md)).
- **Lire dans un composant** : `use$(xxx$)` et `use$(xxxSyncState$.isLoaded)`, jamais `observer`, jamais `.get()`, jamais `useMemo` autour d'un observable ([`state-management.md`](./state-management.md)).
- **L'état de l'écran qui n'est pas dans la base** (sélection, case survolée) reste dans un `observable()` de module **sans** `customSynced`, ou dans `useState`.
- **Temps réel** : Ecalis l'emploie pour cinq collections (`realtime: true`, second client `realtimeSupabase`). **Le jeu n'en a pas besoin** : l'Epic 5 se joue sur un seul écran, et le réseau de jeu passera par Colyseus (ADR-09), pas par Supabase. On n'y touche que si une story l'exige, avec l'accord de l'utilisateur.

## Les tests *(modèle : `Ecalis/app/supabase/tests/database/`)*

- **Base : pgTAP**, `BEGIN; SELECT plan(N); … SELECT * FROM finish(); ROLLBACK;`, un fichier par thème (`rls_*`, `rpc_*`, `trigger_*`).
- **Pour tester la RLS** : poser de vrais claims (`set_config('request.jwt.claims', …, true)`), changer de rôle avec `SET ROLE authenticated` ou `SET ROLE anon`, vérifier avec `throws_ok(…, '42501', …)` et des lectures comptées.
- **Côté TypeScript** : un module de synchronisation se teste avec la vraie collection, le vrai Legend State et un faux PostgREST, plus un test d'intégration contre la base locale, qui **refuse toute URL non locale**.

## Ce que le jeu a de particulier, et qu'Ecalis n'a pas

> ⚠️ **Corrigé le 2026-12-01 après relecture de `Docs/architecture.md` (ADR-09, ADR-16) et de `Docs/colyseus/README.md`.** La première version de cette section faisait synchroniser les coups d'une partie avec Supabase par Legend State : c'était faux, et ce n'est pas ce qui est décidé.

1. **Une partie en cours ne passe jamais par une collection synchronisée avec Supabase.** Son état vient du moteur, puis de Colyseus : `SERVEUR (Room.state) → colyseus.js → game$ → React + Babylon` *(`Docs/colyseus/README.md` §4)*. **Supabase n'est pas le transport du jeu** — il a été écarté pour ça (ADR-09). Colyseus s'arrête à `game$`.
2. **Supabase + Legend State servent à ce qui dure** : les cartes (lecture seule), les decks, les comptes, **l'historique des parties** (lecture seule pour le joueur).
3. **L'enregistrement d'une partie est écrit par le serveur** (le processus Colyseus, avec la clé de service, ce qui est l'usage normal de cette clé), pas par le navigateur. Le navigateur ne fait que **lire** l'historique, par une collection `actions: ['read']`.
4. **Legend State enveloppe ses valeurs dans des proxys.** Au moteur, on donne des copies simples (`peek()`), jamais ce que rend `use$`.
5. **`waitFor: authReady$` bloque toute synchronisation sans session.** Lire les cartes sans compte n'a **aucun modèle** dans Ecalis : décision A ci-dessous.

## Décisions encore ouvertes — à trancher par l'utilisateur, dans la story concernée

| | La question |
|---|---|
| **A** | ✅ **Tranchée le 2026-12-01.** Les joueurs se connectent par une **session anonyme** (`signInAnonymously`, à activer dans `config.toml`), **uniquement pour identifier deux joueurs** et les faire jouer en local. L'utilisateur : *« on ne définit pas de droit uniquement pour les tests en local ici, dès lors qu'on mettra en ligne on reverra tout ça. le but est de pouvoir identifier 2 joueurs même anonymement afin de les faire jouer dans notre modèle local »*. **Donc : aucun droit n'est pensé pour la mise en ligne.** Les politiques écrites d'ici là sont provisoires, simples (`authenticated`, lecture seule pour les cartes), et **tout est revu avant la mise en ligne** — captcha, limites, `anon`, comptes |
| **B** | *(Tranchée par le serveur, voir le point 3 ci-dessus : la salle écrit chaque coup.)* Reste : l'historique est-il lisible par le joueur dès l'Epic 5 ? s par le navigateur comme le fait `/simulation` ? Selon le point 3 ci-dessus, une partie jouée pour de vrai est écrite par le serveur — ce qui suppose Colyseus. |
| **C** | **Les tables de la 4.2 et de la 4.3** — à relire contre cette règle : RLS forcé et **aucune politique** (donc lisibles par le seul serveur, avec la clé de service) ; clé `(match_id, n)` sans colonne `id`. Ce sont des outils de développement, pas le jeu, mais l'Epic 6 ne pourra pas les lire depuis le navigateur tel quel. |
