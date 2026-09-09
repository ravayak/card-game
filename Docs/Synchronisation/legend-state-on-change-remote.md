# Legend State — pattern `onChangeRemote`

## TL;DR

Quand on appelle une **RPC custom Supabase** qui modifie une row indexée par
un observable Legend State synced (`customSynced`), il faut **toujours**
remettre la row à jour dans l'observable **à l'intérieur d'un
`onChangeRemote(() => …)`**. Sans ça :

- Soit l'observable garde la valeur d'avant (cache stale jusqu'au prochain
  reload + re-sync, devis et UI qui mentent à l'utilisateur).
- Soit on tente un `.set()` "à sec" et Legend State envoie *en plus* une
  requête PATCH PostgREST qui duplique la mutation (et qui est souvent
  rejetée par RLS quand la table impose l'écriture via la RPC SECURITY
  DEFINER).

## Le problème de fond

Une observable `customSynced` (cf. `lib/supalegend/supalegend.ts`) gère le
cycle de vie de ses rows via **trois canaux** :

1. **Mutations locales émises via l'observable lui-même** : un
   `obs[id].set(...)` / `obs[id].delete()` → le plugin queue un
   POST/PATCH/DELETE PostgREST sortant + met à jour le store local +
   persiste dans LocalStorage.
2. **Re-sync incrémental** (`changesSince: 'last-sync'`) : à chaque tick
   de sync, le plugin demande à Supabase les rows dont
   `updated_at > last_sync` et les fusionne dans l'observable.
3. **Realtime subscription** : si `realtime: true` est configuré sur
   l'observable, les events `postgres_changes` arrivent en push et sont
   fusionnés.

Une **RPC custom** appelée via `supabase.rpc("…")` court-circuite ces
trois canaux : le serveur modifie la DB, mais Legend State ne sait pas
qu'une mutation a eu lieu. Le store local + LocalStorage gardent la
valeur d'avant.

Conséquences observées en prod :

- L'utilisateur change un réglage dans une page de paramètres → save
  réussit (DB à jour) → revient sur la page → voit l'ancienne valeur
  (`group$` lit le cache) → croit que le save n'a pas marché.
- Pire : d'autres composants qui lisent le même observable (`useAccountingSettings` → moteur de calcul → devis) continuent à appliquer l'ancien réglage tant que le store n'est pas rechargé.

## Le mauvais réflexe : `.set()` direct après la RPC

```ts
const { data } = await supabase.rpc("update_group_accounting_settings", { … });
group$[data.id].set(data); // ❌ DANGEREUX
```

Ce code semble inoffensif mais :

- Le store local est mis à jour ✓
- **MAIS** Legend State considère ça comme une mutation locale → il
  émet une requête PATCH PostgREST `UPDATE group SET …` en parallèle.
- Sur les tables protégées (RLS qui n'autorise l'UPDATE qu'aux RPCs
  SECURITY DEFINER), ce PATCH est rejeté → log d'erreur silencieux, ou
  selon le `onError` du plugin, toast d'erreur affiché à l'utilisateur
  alors que tout a fonctionné côté DB.
- Même quand RLS autorise l'UPDATE, on fait deux écritures pour une
  intention → race possible, traffic gaspillé.

## La bonne solution : `onChangeRemote`

`onChangeRemote(callback)` est l'API de `@legendapp/state/sync` qui dit
au sync engine : « les mutations qui se produisent à l'intérieur de
cette callback **viennent du remote**, ne les renvoie pas au serveur ».
Le store local + LocalStorage sont mis à jour normalement, mais aucune
requête PostgREST n'est émise.

```ts
import { onChangeRemote } from "@legendapp/state/sync";

const { data } = await supabase.rpc("update_group_accounting_settings", { … });
const updated = data as Group;

onChangeRemote(() => {
  group$[updated.id].set(updated); // ✅ persiste localement, pas de POST
});
```

À retenir :

- **Toute la propagation via `use$()` se fait normalement** — les
  composants qui consomment `group$` rerendent avec la nouvelle valeur
  dès la fin de la callback.
- **LocalStorage est mis à jour** par le plugin de persistance, donc le
  prochain démarrage de l'app voit déjà la bonne valeur dans le cache,
  même sans avoir attendu un re-sync.
- **Aucun PATCH/POST/DELETE PostgREST sortant** — seul le canal local
  est emprunté.

## Cas concrets dans le projet

### 1. Mise à jour d'une row unique via RPC SECURITY DEFINER

Exemple : [lib/supalegend/group.ts](../lib/supalegend/group.ts) →
`updateGroupAccountingSettings`. La table `group` n'a ni `realtime: true`
ni d'autorisation d'écriture PostgREST directe. La RPC est le seul moyen
d'écrire. Le fix après RPC :

```ts
const updated = data as Group;
onChangeRemote(() => {
  group$[updated.id].set(updated);
});
```

### 2. Batch INSERT optimiste via RPC

Exemple : [lib/supalegend/installation/installation-assignment.ts:184-261](../lib/supalegend/installation/installation-assignment.ts) →
`createInstallationAssignmentsBatch`. Le pattern complet est :

1. **Avant** la RPC : `onChangeRemote(() => { ids.forEach(id => obs[id].set(optimisticRow)) })` → l'UI est mise à jour immédiatement, aucun POST sortant (la RPC va s'en charger).
2. La RPC `add_installation_assignments_batch` fait un INSERT multi-row atomique.
3. Si la RPC échoue, **rollback symétrique** dans `onChangeRemote` : `obs[id].delete()` → évite un DELETE PostgREST sortant.
4. Si la RPC réussit, le canal Realtime (cet observable a `realtime: true`) ramène les colonnes server-filled (`unit_price_et`, `line_total_et`, …) et merge sur les rows optimistic via `fieldId: "id"`.

C'est le pattern de référence dans le projet — étudier ce fichier
quand tu écris un nouveau batch.

### 3. Cas notification-driven : purge ciblée des observables au flip d'une visibilité serveur

Variante du cas 1 mais déclenché à distance : une mutation côté serveur change
la **visibilité RLS** d'une row sans la supprimer. Du coup les rows déjà
cachées localement chez d'autres users du tenant deviennent invisibles côté
serveur mais persistent dans leur LocalStorage, parce que `changesSince:
'last-sync'` ne retire rien qui n'est pas explicitement `deleted=true`.

Solution générique : un trigger AFTER UPDATE côté DB INSERT **une seule**
notification broadcast dans `public.notifications` (table déjà dans la
publication `supabase_realtime`). Le dispatcher front consomme le type et
appelle un helper de **purge locale ciblée** wrappé dans `onChangeRemote(() =>
…)`. Une notif → N items purgés, le client résout name→IDs en O(N) sur ses
propres observables.

Exemple de référence : [lib/supalegend/catalogue/privacy-change.ts](../lib/supalegend/catalogue/privacy-change.ts)
+ [docs/CHANGELOG_CATALOGUE_PRIVACY.md](CHANGELOG_CATALOGUE_PRIVACY.md)
section "Update 2026-05-18". Quand l'admin propriétaire d'un catalogue
public bascule en privé, le trigger
`broadcast_catalogue_privacy_change` insère une row de type
`catalogue_made_private` avec payload
`{ catalog_custom_name, metadata_id, owner_user_id }`. Le handler dans
`components/shared/header/notifications.tsx` :

1. Skip si `notif.user_id === currentUserId` (l'owner garde tout).
2. Appelle `purgeLocalCatalogueAfterPrivacyChange(payload, tenant_id, deps)`
   wrappé dans `onChangeRemote(...)` :
   - delete la metadata row par id
   - delete les rows `catalogue` du même tenant + même `catalog_custom_name`
   - delete les `item_pricing` orphelins par jointure locale `catalogue_id`

Sans `onChangeRemote` ici, chaque `.delete()` queue un DELETE PostgREST que
RLS rejette (les rows existent toujours en DB, c'est juste l'accès qui a
changé). Le wrappeur court-circuite proprement.

Pour le sens inverse (privé→public, les autres users gagnent l'accès), pas de
purge nécessaire — on déclenche un `syncState(obs).sync()` forcé pour que la
fenêtre `changesSince` ramène les rows désormais visibles.

### 4. Cas où on n'a *pas* besoin de `onChangeRemote`

Le pattern standard Legend State (sans RPC) — un `set()` à sec sur
l'observable — reste correct quand la table autorise l'UPDATE
PostgREST direct et qu'on **veut** que Legend State envoie la mutation
au serveur. C'est le cas pour la majorité des observables CRUD basiques
(catalogue, equipment, work, etc.). Le sync plugin gère tout le cycle
optimistic + replay + erreur.

`onChangeRemote` est **uniquement** pour : "je viens de muter le
serveur autrement que via Legend State, et je veux refléter ça
localement sans déclencher de re-propagation au serveur."

### 5. Cas miroir côté CONSOMMATEUR : distinguer l'origine d'un changement avec `isFromSync`

`onChangeRemote` règle le problème côté **producteur** (« ce que j'écris vient du
remote, ne le renvoie pas »). Le problème symétrique existe côté
**consommateur** : un composant qui *écoute* un observable synced reçoit dans le
même flux les mutations **locales** (un `.set()` de l'app, qui va partir en
PATCH) et les changements **distants** (re-sync incrémental, realtime, réponse
d'un PATCH). S'il doit réagir différemment selon l'origine, comparer des
valeurs (`updated_at`…) ne suffit pas — il faut le drapeau d'origine.

C'est ce que fournit tout listener `onChange` de Legend State :

```ts
const dispose = obs$[id].onChange(({ value, isFromSync, isFromPersist }) => {
  if (isFromPersist) return;          // hydratation LocalStorage au démarrage
  if (!isFromSync) { … return; }      // mutation LOCALE (notre propre .set)
  // ici : changement appliqué par le moteur de sync (re-sync / realtime / réponse serveur)
});
```

**Incident de référence (16/08/2026)** : le détecteur d'édition concurrente de
l'éditeur de documents comparait `liveDoc.updated_at` (via `use$`) au timestamp
capturé au chargement. Notre **propre sauvegarde** avance `updated_at` en local
avant que `setIsDirty(false)` ne soit committé (frontière `await`) → le
détecteur voyait « le document a changé pendant que j'ai des modifs locales »
et affichait « Le document a été modifié par un autre utilisateur » à chaque
sauvegarde. Corrigé en re-branchant le détecteur sur
`document$[docId].onChange(...)` filtré par `isFromSync` : les mutations
locales ne le réveillent plus **par construction**, quel que soit l'ordre des
renders React
([document-editor-page-content.tsx](../../app/protected/document-editor/document-editor-page-content.tsx)).

**Limite à connaître** : l'**écho de sa propre écriture** (la réponse du PATCH,
ou le re-sync qui ramène la row avec le `updated_at` autoritaire du serveur —
trigger `handle_times`) arrive `isFromSync: true`, indistinguable d'une
modification étrangère par ce seul drapeau. Le pattern complet est donc :
à chaque mutation locale (`!isFromSync && !isFromPersist`), armer une **fenêtre
à usage unique et bornée dans le temps** (~15 s) qui absorbe le premier
changement sync suivant. Au-delà, tout changement sync est réellement étranger.

En résumé : `onChangeRemote` et `isFromSync` sont les deux faces du même
problème — **marquer l'origine à l'écriture** vs **lire l'origine à l'écoute**.

## Checklist quand tu écris une RPC custom qui modifie une table observée

- [ ] La RPC retourne-t-elle la row mise à jour (`RETURNING *`) ou
      l'ensemble des rows affectées ? Si non, soit modifier la RPC pour
      qu'elle le fasse, soit relire après coup via
      `await syncState(obs).sync()` (plus lent, à éviter si la RPC peut
      retourner les données).
- [ ] Wrapper le `.set()` / `.delete()` local dans
      `onChangeRemote(() => …)`.
- [ ] Si l'observable a `realtime: true` et que la RPC est rapide, on
      peut aussi se contenter de laisser Realtime propager — mais
      l'optimistic local via `onChangeRemote` rend l'UI réactive
      *immédiatement*, sans attendre le round-trip réseau.
- [ ] Vérifier que le `.set()` post-RPC est cohérent avec le type
      attendu par l'observable (`Database["public"]["Tables"][…]["Row"]`
      ou une extension typée).

## Référence API

- [`onChangeRemote`](https://legendapp.com/open-source/state/v3/sync/) — `@legendapp/state/sync`
- [`syncedSupabase`](https://legendapp.com/open-source/state/v3/sync/supabase/) — `@legendapp/state/sync-plugins/supabase`
- Project wrapper : `customSynced` dans
  [lib/supalegend/supalegend.ts](../lib/supalegend/supalegend.ts) — applique
  `changesSince: 'last-sync'`, `fieldCreatedAt`/`fieldUpdatedAt`,
  `onError`, et `waitFor: authReady$`.
