# RPC custom Supabase + observable synced → `onChangeRemote` OBLIGATOIRE

> ⚠️ **Quand cette règle s'applique.** Elle vise le couple **Legend State + Supabase**, donc à partir de l'**Epic 5** (comptes, decks sauvegardés, historique). Elle ne concerne **jamais** `packages/engine`, qui n'importe ni l'un ni l'autre.
> Les exemples et incidents cités viennent du projet **ENRProCalc** : ce sont des cas réels, diagnostiqués, conservés comme preuve. Les chemins de fichiers qu'ils mentionnent n'existent pas dans ce dépôt.

> Règle systématique. Complète `[state-management.md](./state-management.md)` et la
> doc de référence `[docs/Synchronisation/legend-state-on-change-remote.md](../../Docs/Synchronisation/legend-state-on-change-remote.md)`.

## La règle

**Dès qu'on appelle une RPC custom Supabase (`supabase.rpc("…")`) qui modifie une
row indexée par un observable Legend State `customSynced`, on DOIT refléter la
mutation localement à l'intérieur d'un `onChangeRemote(() => …)`. JAMAIS un
`.set()` / `.delete()` « à sec » après la RPC.**

Le serveur a déjà écrit la DB (la RPC, atomique, avec ses propres
validations / `NULLIF` / triggers). Un `.set()` direct fait croire à Legend
State qu'il s'agit d'une **mutation locale** → il **réémet** un PATCH/POST/DELETE
PostgREST sortant qui :

- **duplique** l'écriture déjà faite par la RPC (race, trafic gaspillé) ;
- est **rejeté par la RLS** quand la table impose l'écriture via une RPC
  `SECURITY DEFINER` ;
- **échoue sur une contrainte** quand la valeur locale diffère de ce que la RPC a
  réellement écrit (ex. vécu : `street_rep: ""` côté front vs `NULLIF(…,'')` →
  `null` côté RPC → `geo_street_rep_length_check` **23514 brut**, hors du
  `EXCEPTION` de la RPC).

## Le pattern canonique

```ts
import { onChangeRemote } from "@legendapp/state/sync";

const { data, error } = await supabase.rpc("ma_rpc", { … });
if (error) throw error;

onChangeRemote(() => {
  obs$[data.id].set(data);   // ✅ persiste localement, AUCUN PATCH/POST sortant
});
```

- La propagation `use$()` se fait normalement (UI réactive immédiate).
- LocalStorage est mis à jour (cache correct au prochain démarrage).
- Aucune requête PostgREST sortante.

### Mauvais réflexe à bannir

```ts
const { data } = await supabase.rpc("ma_rpc", { … });
obs$[data.id].set(data);   // ❌ déclenche un PATCH PostgREST en double
```

## Cohérence de la valeur posée

La valeur passée au `.set()` dans `onChangeRemote` doit **refléter ce que la RPC a
écrit**, pas ce que le front a envoyé en entrée :

- Idéalement la RPC fait `RETURNING *` et on pose la row renvoyée.
- Si la RPC ne renvoie que des ids (ex. `{ home_id, geo_id }`), on reconstruit la
  row mais en **normalisant comme la RPC** (ex. chaîne vide → `null` si la RPC fait
  `NULLIF`), sinon le cache local ment jusqu'au prochain re-sync.
- En dernier recours : `await syncState(obs$).sync()` (plus lent).

## Quand la règle NE s'applique PAS

Le `.set()` / `.delete()` « à sec » **reste correct** pour le CRUD standard Legend
State **sans RPC**, sur une table qui autorise l'UPDATE/INSERT/DELETE PostgREST
direct (catalogue, equipment, work, etc.). Là on **veut** que Legend State envoie
la mutation. `onChangeRemote` est **uniquement** pour : « j'ai muté le serveur
autrement que via Legend State (une RPC), je reflète ça en local sans
re-propager ».

## Rollback symétrique

Pour un optimistic AVANT la RPC (cf. `createInstallationAssignmentsBatch`), le
rollback en cas d'échec RPC se fait **aussi** dans `onChangeRemote` (`obs$[id].delete()`)
pour ne pas émettre un DELETE PostgREST sortant.

## Checklist avant de committer une RPC custom qui touche une table observée

- [ ] Le `.set()` / `.delete()` local post-RPC est wrappé dans `onChangeRemote(() => …)`.
- [ ] La valeur posée est cohérente avec ce que la RPC a réellement écrit
      (`RETURNING *` ou reconstruction normalisée).
- [ ] Pas de PATCH/POST/DELETE PostgREST sortant en double (vérifier l'onglet
      réseau si doute).
- [ ] Rollback éventuel (optimistic pré-RPC) lui aussi dans `onChangeRemote`.

## Incidents de référence

- **geo `street_rep` (23514)** : `updateClientHomeWithGeo` posait `geo$`/`clientHome$`
  à sec après `update_client_home` → PATCH geo sortant rejeté par
  `geo_street_rep_length_check`. Corrigé en enveloppant dans `onChangeRemote`.
- **réglages comptables** : `updateGroupAccountingSettings` (cf. doc §1).
- **batch optimiste** : `createInstallationAssignmentsBatch` (cf. doc §2) — pattern
  de référence à copier pour un nouveau batch.
