# Gestion de l'état

**Legend State** (`@legendapp/state` v3) est le gestionnaire d'état — voir [ADR-16](../../Docs/architecture.md). Trois règles le complètent : [`rpc-onchangeremote.md`](./rpc-onchangeremote.md), [`legend-state-create-updated-at.md`](./legend-state-create-updated-at.md) et [`supabase-legend-state-ecalis.md`](./supabase-legend-state-ecalis.md).

- legendstate is used for state management
- @legendapp/state → observable, computed, syncState
- @legendapp/state/react → use$
- @legendapp/state/sync-plugins/supabase → syncedSupabase
- @legendapp/state/persist-plugins/local-storage → 
ObservablePersistLocalStorage

**Définition des observables** : chaque collection Supabase a un observable synced dans lib/supalegend/, avec as: "object" (retourne Record<string, T>), persistence LocalStorage, et changesSince: 'last-sync' pour le sync incrémental.

**Consommation dans les composants** : toujours via use$(observable$, { suspense: false }). Pour les données dérivées, deux patterns valides : un computed() défini en module et lu via use$(computed$), OU un calcul inline au render à partir de la valeur retournée par use$().

**CRUD** : directement sur l'observable — .get(), .set(), .delete(). Les créations/mises à jour sont optimistes (Legend State sync vers Supabase en arrière-plan).

**⚠️ Anti-pattern : useMemo autour d'un observable Legend State**

Ne **jamais** envelopper une valeur dérivée d'un observable dans un `useMemo` avec l'observable (ou son `.get()`) en dépendance.

```ts
// ❌ MAUVAIS — le memo ne re-run jamais après .delete() / .set() sur un enfant
const allDocs = use$(document$);
const docs = useMemo(
  () => Object.values(allDocs ?? {}).filter(d => !d.deleted),
  [allDocs],
);

// ✅ BON — calcul inline au render, use$() gère la réactivité
const allDocs = use$(document$);
const docs = !allDocs ? [] : Object.values(allDocs).filter(d => d && !d.deleted);
```

**Pourquoi** : `use$(observable$)` retourne un proxy dont la **référence ne change pas** entre les mutations d'enfants (`.delete()`, `.set()` sur une sous-clé). `useMemo` compare ses dépendances avec `Object.is` → il voit la même référence → il ne re-run pas → la liste affichée reste figée alors que la base est à jour.

Le même piège s'applique aux variantes :
- `useMemo(..., [observable$.get()])` — même proxy, même problème.
- `useMemo(..., [tenantId, updateTrigger])` avec un `updateTrigger` bumpé via `observable$.onChange()` — mécanisme fragile, à supprimer au profit de `use$()` direct.

### Supprimer une erreur TypeScript : `@ts-expect-error` par défaut

**Règle générale : `@ts-expect-error`, avec une raison.** Il échoue quand la ligne
n'a plus d'erreur, donc une suppression devenue inutile se signale au lieu de
masquer en silence l'erreur suivante. C'est la recommandation de typescript-eslint
et le défaut de `ban-ts-comment`.

### TS2589 : jamais de directive, toujours `ObservableRow`

**`TS2589`** (« Type instantiation is excessively deep and possibly infinite ») ne
se supprime plus par une directive. On en traite la cause.

**La cause, prouvée le 05/10/2026.** Le type généré `Json` est récursif. Le type
`Observable` de Legend State y descend niveau par niveau. Quand TypeScript doit
*déduire* un type à travers cette chaîne (`use$(obs$)`, `computed(() => …)`), il
la parcourt jusqu'à sa limite de profondeur de 100. Atteindre ou non cette limite
dépend de ce que les fichiers vérifiés **avant** ont déjà mis en cache, donc de
l'**ordre** de vérification. Cet ordre diffère entre `tsc` local, le build Next
local et Vercel.

Résultat : la prod a cassé trois fois (27/09 → 05/10) sur des lignes qui
compilaient en local. En vérifiant les fichiers dans 15 ordres mélangés,
**12 échouaient**, dans 8 fichiers différents.

**Pourquoi ça a commencé en septembre :**
- le **06/09**, 89 directives « Legend State type inference depth limitation »
  ont été retirées comme « mortes ». Elles l'étaient en local, pas sur Vercel.
  Elles n'étaient d'ailleurs pas inertes : une erreur masquée fait abandonner le
  type, ce qui rend bon marché les usages suivants ;
- le **24/09**, Next est passé de 16.1.6 à 16.3.6 ;
- le **26/09**, `database.types.ts` a été régénéré avec `NonNullable<Json>`.

**La règle.** Tout observable qui contient des lignes d'une table à colonne JSON
passe par `ObservableRow<Row>` ([`lib/supalegend/supalegend.ts`](../../lib/supalegend/supalegend.ts)).
Ça vaut pour une collection synchronisée, un observable dérivé
(`observable<…>(() => …)`), un `computed<…>()`, et un type métier qui embarque la
ligne (`InstallationWithClient`, `ClientWithPersonOrCompany` dans `lib/types.ts`).
`ObservableRow` type ces colonnes en `any`, et Legend State s'arrête sur `any`.
Un `any` reste compatible avec `Json` dans les deux sens : les lecteurs ne
changent pas.

```ts
export const thing$ = observable<Record<string, ObservableRow<Thing>>>(customSynced({ … }));
export const things$ = computed<ObservableRow<Thing>[]>(() => …);
```

**Vérifier une nouvelle collection, ou un TS2589 qui réapparaît.** Un `tsc` vert
dans l'ordre par défaut **ne prouve rien**. Il faut lancer `tsc` sur plusieurs
ordres de fichiers mélangés :
1. lister les fichiers avec `npx tsc --noEmit --listFilesOnly | grep -v node_modules` ;
2. écrire des tsconfig temporaires (`extends` le tsconfig du projet,
   `"include": []`, `"files"` dans un ordre mélangé, `"incremental": false`) ;
3. lancer `npx tsc -p <fichier>` sur chacun.

Le correctif du 05/10 passe dans 25 ordres sur 25, sans aucune directive.
Pour trouver le type qui explose : `tsc -p <ordre qui échoue> --generateTrace <dossier>`,
puis lire les événements `instantiateType_DepthLimit` de `trace.json`.

`ban-ts-comment` est configuré en conséquence (`eslint.config.mjs`) : les deux
formes sont acceptées **avec une description d'au moins 10 caractères**, un
`@ts-ignore` nu reste une erreur.

Pour la mémoïsation d'un calcul **vraiment coûteux** sur des données dérivées, préférer un `computed()` au niveau module :
```ts
export const visibleDocs$ = computed(() =>
  Object.values(document$.get() ?? {}).filter(d => d && !d.deleted)
);
// Dans le composant : const docs = use$(visibleDocs$);
```

Ce pattern garde la réactivité Legend State (re-évalué automatiquement à chaque mutation d'enfant) tout en évitant le recalcul à chaque render.

**Soft delete** : observable séparé pour les items supprimés (*Deleted$), filtré par deleted: true.

**Sync manuel** : exposer syncState(observable$) et appeler .sync() après les opérations critiques.

**Computed paramétrés** : pattern factory (id: string) => computed(() => ...) pour les lookups par ID.

**⚠️ RPC custom Supabase + observable synced : toujours `onChangeRemote(...)`**

Quand on appelle une RPC custom Supabase (`supabase.rpc(...)`) qui modifie une row indexée par un observable Legend State synced (`customSynced`), il faut **toujours** remettre la row à jour dans l'observable **à l'intérieur d'un `onChangeRemote(() => …)`**. Sans ça :

- Soit l'observable garde la valeur d'avant (cache stale jusqu'au prochain reload + re-sync, devis et UI qui mentent à l'utilisateur).
- Soit on tente un `.set()` "à sec" et Legend State envoie **en plus** une requête PATCH PostgREST qui duplique la mutation (et qui est souvent rejetée par RLS quand la table impose l'écriture via la RPC SECURITY DEFINER).

```ts
import { onChangeRemote } from "@legendapp/state/sync";

const { data, error } = await supabase.rpc("update_group_accounting_settings", { … });
if (error) throw error;

onChangeRemote(() => {
  group$[data.id].set(data); // ✅ persiste localement, pas de POST/PATCH sortant
});
```

Le pattern complet (mutations atomiques multi-table, fan-out via notification, purge ciblée post-notif…) est détaillé dans [docs/Synchronisation/legend-state-on-change-remote.md](../../docs/Synchronisation/legend-state-on-change-remote.md). À lire avant d'écrire toute nouvelle RPC qui touche une table synced.

> **Règle systématique** : ce point est désormais une règle à part entière — voir [`rpc-onchangeremote.md`](./rpc-onchangeremote.md) (mandat + checklist avant commit).

