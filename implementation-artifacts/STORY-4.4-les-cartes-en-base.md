# STORY 5.1 · Les cartes dans la base

## Statut : ⏳ **À VALIDER** — écrite le 2026-10-27

*Découpée de la [story 4.1.4](./STORY-4.1.4-les-cartes-versionnees.md), qui ne fait que ce qui tourne en local. L'utilisateur, le 2026-10-27 : « si c'est pas codé, ou ça va être codé et quand ?????? ».*

> ⚠️ **Elle ne peut pas se réaliser aujourd'hui** : il n'y a ni base ni Supabase dans ce dépôt — `supabase/migrations/` est vide. Même situation que la [story 4.2.1](./STORY-4.2.1-le-journal-de-partie-en-base.md) pour le journal de partie.

## En une phrase

**Les cartes sont lues dans Supabase au lieu de l'être dans `packages/cards/`** — et c'est le seul changement : l'interface, les appelants et le moteur ne bougent pas.

## Ce que la 4.1.4 aura déjà fait

| | |
|---|---|
| l'interface `CardStore` | `latest(ids)` · `read(refs)` · `everything()` — **synchrone**, tout le catalogue chargé au démarrage *(décision D8)* |
| une implémentation | `cardsOnDisk()`, qui lit `packages/cards/<id>/<v>.json` |
| le format d'une référence | `CardRef = { id, v }`, ce que `match.json` écrit |

**Cette story ajoute la seconde implémentation, et rien d'autre.**

## Ce qu'on construit

### 1. La table

```sql
create table public.card (
  id       text    not null,            -- 'archer'
  v        integer not null,            -- 1, 2, 3…
  body     jsonb   not null,            -- la carte, le contenu exact de archer/2.json
  primary key (id, v)
);
```

| | |
|---|---|
| `latest(ids)` | `select distinct on (id) id, v from card where id = any($1) order by id, v desc` |
| `read(refs)` | `select body from card where (id, v) in (…)` |
| `everything()` | la version courante de chaque ligne |

### 2. Qui a le droit de quoi

| | |
|---|---|
| **écrire** | **personne depuis l'application.** Une carte entre par une migration, comme le reste du schéma — c'est ce qui tient la règle *« on ne modifie jamais une carte, on en écrit une nouvelle version »*, et c'est aussi ce qui empêche un tricheur d'inventer une carte *(4.1.4 §4)* |
| **lire** | tout le monde. Une carte n'est pas un secret — contrairement au journal d'une partie, qui porte la main de chacun *(story 4.2.1)* |

### 3. `cardsInSupabase()`

Dans `packages/simulation`, à côté de `cardsOnDisk()`. **Un seul fichier choisit laquelle des deux brancher** — c'est tout l'intérêt de l'interface.

⚠️ **Le store reste synchrone** *(D8)* : le serveur charge la table entière au démarrage et la garde en mémoire. **Il devra donc redémarrer, ou recharger, pour voir une carte neuve** — ce qui est acceptable puisqu'une carte entre par un déploiement.

### 4. La migration des 38 cartes

Un script lit `packages/cards/<id>/<v>.json` et écrit les lignes. **Non destructif** : il n'y a rien à écraser.

## Ce qui reste à trancher

| | La question | Ce que je recommande |
|---|---|---|
| **D12** | `packages/cards/` reste-t-il la source, la base n'étant qu'une copie — ou la base devient-elle la source ? | **le dépôt reste la source**, et une migration y pousse les cartes. Versionner les cartes dans git est ce qui permet de les relire, de les comparer et de les corriger en revue |
| **D13** | le store charge-t-il tout au démarrage, ou une méthode `refresh()` ? | tout au démarrage *(D8)*. `refresh()` s'ajoutera sans toucher aux appelants si le besoin vient |

## Critère de fin

Une partie jouée contre un serveur qui lit ses cartes dans Supabase donne **exactement** la même partie que la même position jouée en local — mêmes cartes, mêmes versions dans `match.json`, même rejeu. Aucun appelant n'a changé.
