# La base de données, en local

> Stories 4.2 et **4.3**. Cinq commandes, et une seule chose à retenir : **tout tourne sur ta machine**, dans Docker. Il n'y a aucune base déployée.

## Les cinq commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run db:start` | démarre la base locale et les services autour. La première fois, elle télécharge les images Docker — comptez quelques minutes |
| `npm run db:stop` | les arrête. Les données restent : un `db:start` les retrouve |
| `npm run db:reset` | **efface tout et rejoue les migrations depuis la première.** C'est ce qu'on lance après avoir écrit ou modifié une migration |
| `npm run db:test` | lance les tests de la base, écrits en pgTAP, et dit combien passent — **89** aujourd’hui |

## ⚠️ Nos ports ne sont pas ceux de Supabase par défaut

Les ports habituels — `54321` et `54322` — étaient déjà pris par un autre projet sur la même machine. **Les nôtres sont décalés de cent** *(changé le 2026-11-29)* :

| | Adresse |
|---|---|
| la base | `postgresql://postgres:postgres@127.0.0.1:54422/postgres` |
| l'API | `http://127.0.0.1:54421` |
| l'écran d'administration | `http://127.0.0.1:54423` |
| les courriels d'essai | `http://127.0.0.1:54424` |

Deux projets Supabase ne peuvent pas partager un port. Si tu en démarres un troisième, décale-le encore.

## Écrire une migration

Les migrations vivent dans `supabase/migrations/`, un fichier par migration, **nommé par la date et l'heure** : `20261129120000_match.sql`. Elles sont rejouées **dans l'ordre des noms**, et toujours depuis la première.

Donc pour voir l'effet d'une migration qu'on vient d'écrire :

```bash
npm run db:reset && npm run db:test
```

⚠️ **Tant que rien n'est déployé, on a le droit de récrire une migration en place** plutôt que d'en ajouter une qui corrige la précédente — c'est l'arbitrage de l'utilisateur du 2026-11-29 : *« on peut écraser les migrations précédemment écrites, les mettre à jour sans avoir besoin d'itérer »*. Le jour où une base portera de vraies données, cette liberté disparaît : une migration déjà jouée ne se récrit plus, et [`destructive-migrations.md`](../../.claude/rules/destructive-migrations.md) s'applique.

## Les tests de la base

Ils vivent dans `supabase/tests/`, un fichier par sujet, et ils sont écrits en **pgTAP** — une extension qui apporte à Postgres des fonctions de test : `has_table`, `col_not_null`, `throws_ok`, `is`.

**Tout ce qui touche la base est testé**, et c'est une exigence de l'utilisateur, pas une préférence.

Un test ressemble à ça :

```sql
begin;
select plan(3);                                   -- combien de tests ce fichier contient

select has_table('public', 'match', 'la table des parties existe');
select col_not_null('public', 'match', 'scope', 'l''environnement est obligatoire');
select throws_ok(
  $$ insert into public.match (scope, …) values ('staging', …) $$,
  '23514', null,
  'un environnement inconnu est refusé'
);

select * from finish();
rollback;                                          -- rien n'est gardé
```

Trois choses à savoir :

- **le nombre annoncé par `plan()` doit être exact.** Un test de plus ou de moins fait échouer le fichier entier, avec le message *« Bad plan »*. C'est voulu : ça attrape un test qui ne s'est pas exécuté.
- **`rollback` à la fin** : un test n'écrit jamais rien de durable.
- **`throws_ok` prend un code d'erreur Postgres**, pas une phrase : `23514` pour une contrainte violée, `23503` pour une clé étrangère, `23505` pour un doublon, `42501` pour un droit refusé.

### Mesurer, puis corriger le plan

On ne compte pas les tests à la main. On lance, et le message dit le vrai nombre :

```
Looks like you planned 48 tests but ran 55
```

Puis on écrit `select plan(55);`.

## Ce qui n'existe pas encore

Aucune base déployée, aucun projet Supabase distant, aucune authentification. `supabase/config.toml` décrit **la pile locale, et rien d'autre**.

## Le fichier de seed — ce que le dépôt livre

*Story 4.3.1. Avant elle, une commande `npm run db:seed` — supprimée depuis — recopiait en base deux dossiers de fichiers JSON ; les mots de l'utilisateur, le 2026-12-02 : « les fichiers locaux doivent disparaitre », et « il faut un fichier de seed dédié ».*

La base part vide : créer les tables ne crée aucune partie dedans. Les trois lignes que le dépôt livre sont **écrites en SQL**, dans une migration à elles :

```
supabase/migrations/20261129120100_seed_data_matches.sql
```

| Ce qu'elle pose | Où |
|---|---|
| **deux débuts de partie** — `armies-deployed`, `checkmate-in-the-corner` | la table `match_start`, `shipped = true` |
| **la partie du §11 du PRD** — `mate-in-nine` | la table `match`, `shipped = true` |

**`npm run db:reset` la joue avec les autres migrations**, donc une base remise à neuf a de quoi montrer. Il n'y a **aucune commande de seed** : poser ces lignes, c'est jouer les migrations.

Chaque ligne y est écrite **deux fois, une par environnement** : les deux sont deux mondes séparés, et le dépôt livre la même chose aux deux.

### ⚠️ Pourquoi une migration, et pas `supabase/seed.sql`

`supabase/seed.sql` n'est joué que par un `supabase db reset` **local**. La partie du §11 doit exister dans tous les environnements, donc elle voyage par une migration — ce que la règle du dépôt dit déjà : *« Les données de départ sont des migrations (`seed_data_*`), pas un `seed.sql`. »*

### ⚠️ Rien de ce que vous avez écrit n'est touché

La migration **insère**, elle n'efface rien. Et ce qu'elle a posé est protégé par la base elle-même : `shipped = true` fait refuser, par un déclencheur, tout coup ajouté à cette partie, tout changement de sa ligne, et tout changement ou effacement d'un début de partie livré.

| Ce qui est à vous | Ce qui le distingue |
|---|---|
| **une partie que vous jouez** | `shipped = false` : vous y jouez, vous la renommez, vous l'effacez |
| **un début de partie gardé par `save-position`** | pareil, et `delete-position` l'efface — là où un début livré est refusé |

> ⚠️ **Et ce lot change la migration des trois tables.** Si vous avez lancé `npm run db:reset` sur une version antérieure du dépôt, **relancez-le** : sans ça votre base n'a ni le fichier de seed, ni le déclencheur qui protège les débuts livrés.

### ⚠️ L'identifiant d'une partie de démonstration est calculé depuis son nom

`mate-in-nine` n'est pas un `uuid`, et la table en veut un. Il est donc **calculé** — une empreinte du nom, pliée à la forme d'un `uuid` de version 5 —, et toujours le même pour le même nom, sur toutes les machines. C'est cette valeur qui est écrite dans le fichier de seed.

Personne ne le lit à l'écran : ce que vous voyez est le nom libre de la partie, « le mat du §11 du PRD ».

