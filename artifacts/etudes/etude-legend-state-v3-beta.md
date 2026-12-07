# Étude — ce que Legend State v3 apporte, et ce que sa bêta coûte

*Écrite le 2026-10-25, à la demande de l'utilisateur, avant la story 4.1.*

## La question

L'[ADR-16](../../Docs/architecture.md) acte **Legend State v3** pour l'état de l'interface. Mesuré le 2026-10-25 : la v3 n'est **toujours pas sortie** — la dernière publiée est `3.0.0-beta.48`, et le canal stable en est à la `2.1.15`. Faut-il quand même la prendre ?

## La réponse courte

**Oui, et ce n'est même pas un arbitrage serré** — mais pas pour les raisons qu'on croit.

**Ce que la v3 apporte ne sert presque à rien à l'epic 4**, où l'on a besoin d'un observable et d'un hook. **Elle est en revanche indispensable à l'epic 5**, et pour une raison qui tient en une ligne : **la v2 n'a pas de connecteur Supabase.**

Ce que chaque version sait brancher, **compté dans les deux paquets** le 2026-10-25 :

| | Les connecteurs livrés |
|---|---|
| **v2** *(`2.1.15`)* | `async-storage` · `fetch` · `firebase` · `indexeddb` · `local-storage` · `mmkv` · `query` |
| **v3** *(`3.0.0-beta.43`)* | `crud` · `fetch` · `firebase` · `keel` · **`supabase`** · `tanstack-query` · `tanstack-react-query` |

**Il n'y a pas de `supabase` dans la colonne de gauche**, et c'est tout l'argument. Avec la v2 il faudrait écrire ce branchement à la main ; et nos deux règles de projet — `customSynced`, `onChangeRemote`, `syncState` — décrivent **le connecteur de la v3**, pas une mécanique qu'on écrirait soi-même.

Prendre la v2 à l'epic 4 reviendrait donc à migrer à l'epic 5, sur une base de code d'interface déjà écrite.

## Ce que la v3 change par rapport à la v2

Relevé sur le [guide de migration officiel](https://legendapp.com/open-source/state/v3/other/migrating/) et sur le `CHANGELOG.md` du paquet installé.

### Ce qui est neuf

| | Ce que c'est |
|---|---|
| **un seul mécanisme de synchronisation** | `synced` / `syncObservable` / `syncState` / `configureSynced`. Il **remplace** celui de la v2, qui n'existe plus en v3. L'écriture est **optimiste** : on écrit en local, on envoie au serveur, on vide la file d'attente |
| **un connecteur Supabase** | et c'est le seul point qui décide quoi que ce soit ici. La v2 n'en a pas *(compté plus haut)*. Viennent avec : Keel, TanStack Query |
| **les types réécrits de zéro** | *« much better »* selon les auteurs — et c'est ce qui casse le plus à la migration |
| **`$React`** | des composants liés à un observable, côté web |

### Ce qui casse, si l'on venait de la v2

- `persistObservable` → `syncObservable` · `configureObservablePersistence` → `configureSynced` · `.state` → `syncState(state$)`
- **la v3 supprime le système de persistance de la v2**, ainsi que ses greffons `fetch` et Query — ils sont réécrits sous d'autres noms. *(C'est bien la v3 qui jette, pas la v2 qui a perdu : une application restée en v2 continue de marcher.)*
- `computed` et `proxy` deviennent **de simples fonctions dans un observable**
- **un `computed` ne se recalcule que s'il est observé** — donc un `computed` qui avait un effet de bord cesse de le produire
- `set` et `toggle` rendent **`void`** et non plus l'observable
- `onSet` → `onAfterSet` · `lockObservable` supprimé · la notion de *« after batch »* supprimée

### Et côté React, un changement qui nous concerne directement

Depuis la `3.0.0-beta.20` :

- **`useSelector` est renommé `useValue`** ;
- **`observer` n'est plus la façon normale d'écrire un composant** : c'est devenu une optimisation facultative, qui fusionne plusieurs `useValue` en un seul hook ;
- **appeler `.get()` directement dans un `observer` est déprécié** — parce que le compilateur React peut mémoriser l'appel et **casser la réactivité en silence** ;
- `enableReactTracking({ auto: true })` est déprécié.

> ### ✅ Notre règle `state-management.md` est juste, et je l'ai vérifiée dans le paquet
>
> Elle impose `use$`. Le guide de migration ne mentionne jamais ce nom, ce qui pouvait faire croire à une erreur. **C'est bien un alias**, lu dans `react.d.ts` du paquet installé :
>
> ```ts
> export { …, useSelector as use$, …, useSelector as useValue, …, useSelector };
> ```
>
> **Les trois noms sont la même fonction.** `use$` reste donc valable, et c'est le nom le plus court des trois.

## Ce dont on a besoin, epic par epic

| | Ce qu'on utilise | La v3 est-elle nécessaire ? |
|---|---|---|
| **epic 4** — l'interface | `observable`, `use$`, peut-être `observe` et `computed` | **non.** La v2 ferait l'affaire |
| **epic 5** — comptes, decks, historique | `customSynced`, `onChangeRemote`, `syncState`, le greffon Supabase | **oui, et elle seule** |

**C'est ce tableau qui décide.** Deux de nos règles de projet — [`rpc-onchangeremote.md`](../../.claude/rules/rpc-onchangeremote.md) et [`legend-state-create-updated-at.md`](../../.claude/rules/legend-state-create-updated-at.md) — sont écrites **entièrement** sur le vocabulaire de la v3, et elles viennent d'incidents réels d'ENRProCalc. Partir en v2 les rendrait inapplicables le jour où elles servent.

## Ce que la bêta coûte vraiment — trois faits mesurés

1. **Il n'y a aucun journal des changements pour la ligne bêta.** Le `CHANGELOG.md` du dépôt s'arrête à `3.0.0-alpha.1`. **Quarante-huit versions bêta sans une ligne de notes.** Vérifié sur le fichier publié dans le paquet **et** sur celui du dépôt GitHub. C'est le vrai risque : non pas que ça casse, mais qu'on **ne sache pas** ce qui a changé quand ça casse.
2. **La bêta dure depuis longtemps.** La première `3.0.0-beta` remonte à environ deux ans.
3. **Un `^` sur une préversion laisse passer les suivantes.** `^3.0.0-beta.43` autorise `>=3.0.0-beta.43 <4.0.0` : une installation sans fichier de verrouillage peut sauter en `beta.48`, **sans journal pour dire ce qui a bougé**.

## Ce qui rend le risque tenable

- **ENRProCalc est en production dessus**, en `3.0.0-beta.43`, avec `next ^16.4.2` et `react 19.2.1` — la même pile que celle qu'on va monter.
- **Le moteur n'importe rien** *(ADR-01, et un test le vérifie)*. Un problème de Legend State ne peut atteindre **aucune règle du jeu** : il reste dans `apps/web`. C'est une garantie qu'un projet ordinaire n'a pas.
- **Le jeu est déjà jouable et réglable sans interface**, dans le terminal. Si la bibliothèque bloquait l'écran une semaine, le travail de conception continuerait.
- **La surface qu'on utilise à l'epic 4 est minuscule** : un observable, un hook. Ce sont les API les plus anciennes et les plus stables de la bibliothèque, pas celles que la v3 a réécrites.

## Ce que je recommande

1. **Prendre la v3 bêta**, comme l'ADR-16 l'acte. Rien dans cette étude ne le contredit.
2. **Épingler la version exacte, sans `^`** : `"@legendapp/state": "3.0.0-beta.43"`. La même qu'ENRProCalc, pour que les deux dépôts cassent ensemble et jamais séparément — et parce qu'un `^` sur une bêta sans journal est une mise à jour à l'aveugle.
3. **Écrire `use$` et pas `useSelector`**, comme la règle le dit — mais **savoir que c'est `useValue` qui est le nom officiel depuis la `beta.20`**. Le jour où l'alias disparaît, c'est un renommage mécanique.
4. **Ne pas écrire `observer`** sur les composants, et ne jamais appeler `.get()` dans un composant : la documentation le déprécie, et la raison donnée — le compilateur React mémorise et la réactivité meurt en silence — est exactement le genre de panne qu'on ne diagnostique pas.
5. **Ajouter une ligne à `state-management.md`** : la version est épinglée, et pourquoi.

## Ce que cette étude ne dit pas

- **Ce que valent les greffons de synchronisation Supabase en vrai.** ENRProCalc s'en sert énormément — 99 appels à `onChangeRemote`, 64 à `customSynced` — mais juger leur qualité demande de lire ce code-là, et c'est le travail de l'**epic 5**, pas celui-ci.
- **Si la v3 sortira un jour.** Personne ne le sait, et la question n'a pas de réponse à chercher.

## Sources

- [Guide de migration v3 — legendapp.com](https://legendapp.com/open-source/state/v3/other/migrating/)
- [CHANGELOG du dépôt — github.com/LegendApp/legend-state](https://github.com/LegendApp/legend-state/blob/main/CHANGELOG.md)
- [Persist and Sync — legendapp.com](https://legendapp.com/open-source/state/v3/sync/persist-sync/)
- [@legendapp/state — npm](https://www.npmjs.com/package/@legendapp/state)
- Et, dans le dépôt voisin : `/home/ravayak/projects/ENRProCalc/app` — `package.json`, `node_modules/@legendapp/state/react.d.ts`, et le relevé de ses appels.
