# Gestion de l'état

**Legend State** (`@legendapp/state` v3) est le gestionnaire d'état — voir [ADR-16](../../Docs/architecture.md).

> ### ⚠️ La version est épinglée **exactement** : `3.0.0-beta.43`
>
> Pas de `^`. La v3 n'est **pas sortie** — elle en est à la `3.0.0-beta.48` au 2026-10-25 — et **il n'existe aucun journal des changements pour la ligne bêta** : le `CHANGELOG.md` du dépôt s'arrête à `3.0.0-alpha.1`, soit quarante-huit versions sans une ligne de notes.
>
> Un `^` sur une préversion laisse passer les suivantes : `^3.0.0-beta.43` autorise `>=3.0.0-beta.43 <4.0.0`. Ce serait une mise à jour à l'aveugle.
>
> **C'est la même version qu'ENRProCalc**, pour que les deux dépôts cassent ensemble et jamais séparément.
>
> Le détail est dans [`planning-artifacts/etude-legend-state-v3-beta.md`](../../planning-artifacts/etude-legend-state-v3-beta.md).

> ### Deux choses à ne jamais écrire dans un composant
>
> - **`observer`** — ce n'est plus la façon normale d'écrire un composant depuis la `beta.20`, seulement une optimisation facultative.
> - **`.get()`** — déprécié dans un composant, parce que **le compilateur React peut mémoriser l'appel et tuer la réactivité en silence**. On écrit `use$`.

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
