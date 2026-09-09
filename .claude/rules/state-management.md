# Gestion de l'état

**Legend State** (`@legendapp/state` v3) est le gestionnaire d'état — voir [ADR-16](../../Docs/architecture.md).

## La frontière

```
engine → nouvel état (valeur figée) → game$.set(état) → les composants lisent
```

- **`packages/engine` n'importe jamais Legend State.** Il reste sans dépendance.
- **La vérité de la partie est dans le moteur.** On ne modifie jamais l'état du jeu en écrivant directement dans un observable : on envoie une action, le moteur renvoie un nouvel état.

## Les imports

- `@legendapp/state` → `observable`, `computed`, `observe`
- `@legendapp/state/react` → `use$`
- `@legendapp/state/persist-plugins/local-storage` → `ObservablePersistLocalStorage`

Le cœur (`@legendapp/state`) **ne dépend ni de React ni du DOM** : `observe()` et `onChange()` fonctionnent partout, ce qui permettra de piloter une scène Babylon avec les mêmes observables.

## Anti-patron : `useMemo` autour d'un observable

Ne **jamais** envelopper une valeur dérivée d'un observable dans un `useMemo` qui a l'observable en dépendance.

```ts
// ❌ le memo ne se relance jamais après une mutation d'enfant
const all = use$(units$);
const alive = useMemo(() => Object.values(all ?? {}).filter(u => !u.dead), [all]);

// ✅ calcul au rendu, use$ gère la réactivité
const all = use$(units$);
const alive = !all ? [] : Object.values(all).filter(u => u && !u.dead);
```

`use$()` renvoie un proxy dont **la référence ne change pas** entre les mutations d'enfants. `useMemo` compare avec `Object.is`, voit la même référence, et ne se relance pas — l'affichage reste figé alors que les données ont changé.

Pour un calcul réellement coûteux, utiliser un `computed()` au niveau du module :

```ts
export const aliveUnits$ = computed(() =>
  Object.values(units$.get() ?? {}).filter(u => u && !u.dead)
);
```
