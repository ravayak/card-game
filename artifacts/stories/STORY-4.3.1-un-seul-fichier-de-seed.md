# Story 4.3.1 — Un seul fichier de seed, et plus aucun dossier de données

## Statut : ✅ **DONE** — le 2026-12-04, close par la relecture à la passe 8 *(la recette à la main, les quinze corrections qui l'ont suivie, et le garde-fou par phrases vérifiés)*

> **Elle naît du constat de l'utilisateur**, le 2026-12-02, en relisant ce que la story 4.3 avait livré :
>
> > *« les fichiers locaux doivent disparaitre. Tu t'es complètement planté. C'est un 0 / 20 — regarde le nom de la story comment elle s'appelle ????? »*
>
> et, sur ce qu'il veut à la place :
>
> > *« il faut un fichier de seed dédié »*

## Le défaut qu'elle corrige

La story 4.3 s'appelle **« Tout en base, plus rien en fichier »**. Elle a mis les parties, les coups et les débuts de partie en base — **et elle a laissé deux dossiers de fichiers être la source de ce que la base contient** :

| Ce que la base reçoit | D'où ça vient aujourd'hui |
|---|---|
| les deux débuts de partie livrés | `packages/simulation/positions/*.json` ❌ |
| la partie du §11 du PRD | `packages/simulation/replays/mate-in-nine/match.json` ❌ |

La story 4.3 l'a même **écrit noir sur blanc**, dans sa section « ce que ça coûte » : *« Ils restent commités : sans eux, un dépôt neuf n'aurait rien à mettre en base. »* C'était accepter, dans une story qui dit « plus rien en fichier », que les données de départ restent des fichiers — avec tout ce qui va avec : une commande `npm run db:seed`, un point d'entrée, un calcul, un ordre d'exécution dans `vitest.config.ts` pour que cette commande ne course pas les autres tests, une colonne `shipped` sur deux tables, et quatre tests pgTAP pour que ce seed n'efface pas les données de l'utilisateur.

**Tout ça existe pour recopier 8 Ko de données qui ne changent jamais.**

## Ce qu'on construit

**Un fichier de seed dédié, en SQL, et rien d'autre.**

| | |
|---|---|
| **le fichier** | `supabase/migrations/20261129120100_seed_data_matches.sql` — les trois lignes, écrites une fois |
| **les deux dossiers** | `packages/simulation/positions/` et `packages/simulation/replays/` **sont supprimés** |
| **la commande** | `npm run db:seed` **disparaît**. `npm run db:reset` redevient `supabase db reset`, qui joue les migrations, celle-ci comprise |
| **le code** | `seed.ts`, `scripts/db-seed.ts`, `startsOnDisk`, `shippedOnDisk`, `positionsOnDisk`, `replaysOnDisk`, `keepReference`, `positionAt`, `replayAt`, `replaysToWriteAt`, `POSITIONS`, `REPLAYS` — tout s'en va |
| **`vitest.config.ts`** | les deux projets ordonnés disparaissent : plus de commande qui écrit par-dessus pendant que les autres lisent |

### Pourquoi une migration, et pas `supabase/seed.sql`

Deux raisons, et la seconde est décisive :

1. **La règle du dépôt le dit déjà** — [`supabase-legend-state-ecalis.md`](../../.claude/rules/supabase-legend-state-ecalis.md) : *« Les données de départ sont des migrations (`seed_data_*`), pas un `seed.sql`. »*
2. **`supabase/seed.sql` ne tourne qu'en local.** Il est joué par `supabase db reset` sur la base de développement, et par rien d'autre. La partie du §11 doit exister dans **tous** les environnements, donc elle doit voyager par une migration.

### Ce que la colonne `shipped` devient

**Elle reste, et elle garde son travail** : un déclencheur refuse qu'on ajoute un coup à une partie livrée, et c'est ce qui fait que *« on n'y joue pas »* est une règle de la base et pas une politesse de l'écran.

Ce qu'elle cesse d'être, c'est **un filtre pour une commande qui efface** : plus personne n'efface les lignes livrées, donc les quatre tests pgTAP du 2026-12-02 — ceux qui prouvaient que le seed ne touche pas aux débuts de l'utilisateur — perdent leur objet. Ils sont remplacés par des tests qui lisent ce que **la migration** a posé.

## `keep-as` disparaît — tranché le 2026-12-02

`keep-as <nom>` prenait une partie jouée au terminal et l'écrivait dans `replays/<nom>/match.json`, pour qu'elle soit livrée avec le jeu. **C'est comme ça que la partie du §11 du PRD est entrée dans le dépôt**, une fois, en octobre.

L'utilisateur, à qui on demandait ce que le verbe devait devenir : *« keep-as???????????????????????????? hein??? quoi???? »*. Et il a raison : **ce verbe ne sert qu'à l'agent qui écrit le jeu**, jamais au joueur, et il a servi une seule fois.

Donc il est **supprimé** — `KEEP_AS`, `keepReference`, `Answer.kept`, sa forme dans le mémo de la page, son test. La partie du §11 est déjà jouée : ses 54 coups entrent dans la migration de seed, générés depuis le fichier d'aujourd'hui par un script jetable, jamais recopiés à la main. Le jour où une deuxième partie de référence sera voulue, on écrira ce qu'il faut à ce moment-là.

## `npm run replay -- full` disparaît aussi — tranché le 2026-12-02

La commande écrivait la partie entière dans **deux fichiers texte** de `packages/simulation/matches/<partie>/` : un à lire, un pour un programme. La page `/simulation` appelait le même verbe, et écrivait donc dans ce dossier elle aussi.

Les mots de l'utilisateur : *« oui ça sert à rien et il faudra mettre à jour l'interface web qui je crois utilise cette commande pour exporter les fichiers dans un dossier, ce qui n'a plus lieu d'être »*.

Donc le verbe `full` est **supprimé** — de la commande, du mémo de la page, et du code de la page. Ce qui part avec lui : `keepFullReplay`, les deux noms de fichiers, `matchesAt`, `matchesNamed` et la constante `MATCHES`.

**Et c'est ce qui vide le dossier `matches/` pour de bon** : il était le dernier endroit où la simulation écrivait une partie. Après cette story, le seul fichier qu'elle écrit encore est `replay.json`, le signet qui dit où un rejeu en est — un numéro de coup, propre à la machine où l'on regarde.

## Ce qui ne change pas

- **`save-as` et `delete-position`** écrivent et effacent déjà en base, avec `shipped = false`. Ils ne sont pas touchés.
- **`packages/simulation/cards.json`** reste un fichier : les cartes sont un autre sujet, et c'est la story 4.4 qui les met en base.
- **Le signet du rejeu**, `replay.json` : un identifiant et un numéro de coup, propres à la machine où l'on regarde.

## Critère de fin

1. `git ls-files packages/simulation/positions packages/simulation/replays` ne rend **rien**.
2. `npm run db:reset` suffit : la page `/simulation` montre les deux débuts de partie **et** la partie du §11, sans qu'aucune commande de seed existe.
3. `grep -rn "db:seed" --include=*.json --include=*.ts --include=*.md .` ne rend plus que des archives datées.
4. `npm run db:test` au vert, avec des tests qui lisent ce que la migration a posé.
5. `npm test`, `npm run coverage` à 100 %, les deux `typecheck` à zéro — et **`vitest.config.ts` n'a plus de projets ordonnés**.

## Ce que la recette à la main a trouvé après la clôture — le 2026-12-03

> La story était close depuis la passe 5. L'utilisateur a demandé une recette : la base rejouée de zéro, puis la commande et la page utilisées comme un joueur les utilise. Elle a trouvé **trois défauts et un bruit**, qu'aucune des cinq passes n'avait vus. Sa consigne : *« non tu n'ouvres pas de story mais tu la mets à jour, tu corriges »*.

### 1 · Une partie livrée ouverte par son nom passait pour une des vôtres

Une partie livrée a **deux noms qu'on peut taper** : `mate-in-nine`, et l'empreinte que `idOfShipped()` en calcule, qui est sa clé en base. Le signet du rejeu garde **ce qui a été tapé** ; la page comparait cet identifiant à la liste des parties livrées, qui ne porte que l'empreinte. Mesuré sur la page, deux fois de suite, sur la même partie :

```
replay --from mate-in-nine   → Revoir « mate-in-nine » · coup 0 sur 54 · une des vôtres
replay --from ca6cdf78-…     → Revoir « le mat du §11 du PRD » · … · une partie livrée avec le jeu
```

**La seule distinction que cette story a construite, et la page la ratait.** Le paquet portait déjà `shippedAsTyped()` pour ce même problème, du côté des refus ; il n'y avait rien du côté de l'affichage.

Corrigé par `asTheBaseKnowsThem()`, dans `apps/web/lib/simulation.ts` — qui est mesuré. **Là et pas dans le paquet** : ce que le terminal imprime suit ce qu'on a tapé, et c'est bien ; la page, elle, **désigne une partie dans une liste**, et il lui faut la clé de cette liste.

### 2 · Le refus d'écrire sur une partie livrée répondait à côté

`<partie livrée> delete` imprimait *« it can be replayed, **not played** — try --from … »*. Trois gestes passent par cette porte — jouer un coup, renommer, effacer — et le joueur qui vient de taper `delete` n'a pas demandé à jouer. La phrase dit maintenant ce qui vaut pour les trois : *« nothing changes it — watch it with --from … »*.

### 3 · Effacer un début de partie livré renvoyait la phrase de Postgres

`delete-position armies-deployed` passait le verbe et n'était arrêté qu'en base. Rien n'était effacé — le déclencheur fait son travail —, mais le joueur lisait *« delete from match_start failed: … »*. C'est exactement ce que `checkedToWrite` existe pour éviter du côté des parties, et il n'y avait pas d'équivalent du côté des débuts.

Corrigé par `checkedToEraseShipped()`, **dans le verbe** : `Context` porte `shippedPositions`, `StartNamed` porte `shipped`, et `StartsInHand` rend la liste. Le déclencheur reste : c'est lui qui garantit, la porte est là pour la phrase.

### 4 · Et un bruit : `no files matched pattern: supabase/seed.sql`

Imprimé à chaque `db:reset`. `sql_paths` n'avait jamais été vidé dans `supabase/config.toml`, alors que cette story a décidé qu'il n'y aurait **aucun** fichier de seed.
