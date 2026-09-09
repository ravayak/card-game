# Legend State — `created_at` ET `updated_at` à `null` à la création optimiste

> ⚠️ **Quand cette règle s'applique.** Elle vise le couple **Legend State + Supabase**, donc à partir de l'**Epic 5** (comptes, decks sauvegardés, historique). Elle ne concerne **jamais** `packages/engine`, qui n'importe ni l'un ni l'autre.
> Les exemples et incidents cités viennent du projet **ENRProCalc** : ce sont des cas réels, diagnostiqués, conservés comme preuve. Les chemins de fichiers qu'ils mentionnent n'existent pas dans ce dépôt.

> Règle systématique. Complète `[state-management.md](./state-management.md)` et
> `[rpc-onchangeremote.md](./rpc-onchangeremote.md)`.

## La règle

Quand on crée une row **optimiste** via un observable `customSynced`
(`obs$[id].set(newRow)`), les DEUX champs `created_at` **et** `updated_at`
**DOIVENT valoir `null`**. Le serveur les remplira (trigger `handle_times`).

```ts
const newRow: Row = {
  id,
  …,
  created_at: null,   // ✅ discriminant POST vs PATCH — voir ci-dessous
  updated_at: null,   // ✅ suivi changesSince
  deleted: false,
  deleted_at: null,
};
obs$[id].set(newRow);
```

## Pourquoi (le piège exact, vérifié via les logs Kong/PostgREST)

Le wrapper global `customSynced` (``lib/supalegend/supalegend.ts``) :

```ts
changesSince: 'last-sync',
fieldCreatedAt: 'created_at',
fieldUpdatedAt: 'updated_at',
```

Legend State (`syncedCrud`) décide **INSERT (POST) vs UPDATE (PATCH)** en
regardant **`fieldCreatedAt` = `created_at`** :

- `created_at === null` → la row est **NEUVE** → **POST** (INSERT). ✅
- `created_at` **non-null** → la row est vue comme **déjà existante** → **PATCH**
  (UPDATE) sur une ligne que le serveur **n'a pas encore** → `200 []`, **0 ligne
  modifiée**, l'INSERT n'a **jamais** lieu. ❌

Symptôme, silencieux et diabolique :

- La row existe dans le **store local + LocalStorage** → l'auteur la voit dans
  l'UI (rendu optimiste), avec `created_at` rempli et `updated_at: null`.
- Elle est **absente de la base** → invisible pour les autres users, rien ne se
  propage.
- **Aucune erreur Postgres** — côté API on voit uniquement des
  `PATCH …?id=eq.<id>` qui renvoient `200 []` (aucun `POST`).

`updated_at` doit aussi être `null` (sinon `changesSince` peut re-considérer la
row comme déjà synchronisée), mais **le discriminant POST/PATCH, c'est
`created_at`**.

## Le pattern qui marche (à copier tel quel)

Créations optimistes **pures client** (pas de RPC) qui POSTent correctement :

- `createEquipmentModel` — ``lib/supalegend/equipment/model.ts`` → `created_at: null, updated_at: null`
- `createWork` — ``lib/supalegend/work.ts``
- `createEquipment` (chemin optimiste) — ``lib/supalegend/equipment/equipment.ts``

⚠️ Attention aux faux exemples : les fonctions qui font `.set(rpcResult.xxx_id)`
**après un RPC** posent parfois `created_at: new Date().toISOString()` — c'est un
**reflet** d'une row déjà créée côté serveur (le PATCH tombe sur une row qui
existe), pas une création cliente. Ne pas copier ces cas-là pour une vraie
création optimiste.

À l'**update** d'une row **déjà persistée**, on pose bien
`updated_at: new Date().toISOString()` (c'est une vraie modif à pousser) et on
ne touche pas `created_at`.

## Incident de référence (2026-07-20)

`createRgeQualification` posait `created_at: new Date().toISOString()`. Les
qualifications RGE ajoutées par l'admin apparaissaient dans son navigateur
(LocalStorage) mais **n'étaient jamais insérées en base** — Legend State
envoyait des `PATCH` (0 ligne) au lieu de `POST`. Diagnostiqué via les logs
Kong (`PATCH …company_rge_qualification?id=eq.… → 200 []`, aucun `POST`).
Corrigé en posant `created_at: null` (comme `createEquipmentModel`).

## Checklist avant de committer une nouvelle fonction `create*` Legend State

- [ ] `created_at: null` **et** `updated_at: null` dans l'objet posé via `obs$[id].set(...)`.
- [ ] Vérifier **en base** (pas seulement dans l'UI) qu'une création atterrit
      réellement dans la table.
- [ ] En cas de doute, regarder les logs Kong : on doit voir un `POST`, pas un
      `PATCH …?id=eq.<id>` qui renvoie `[]`.

## Cas où la RPC est préférable à la création optimiste

Quand on crée une entité **avec ses dépendances dans la même transaction**
(société + geo + rôle + mentions…), passer par une **RPC `SECURITY DEFINER`
transactionnelle** (ex. `create_company`) est plus robuste : atomicité garantie,
et aucun piège de timestamp. On reflète alors les rows renvoyées par la RPC dans
l'observable **via `onChangeRemote`** (cf. `[rpc-onchangeremote.md](./rpc-onchangeremote.md)`),
sans re-POST. La création optimiste directe reste correcte pour **ajouter une
row à une entité déjà existante**.
