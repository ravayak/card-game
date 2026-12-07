# STORY 4.2 · Les parties dans la base

## Statut : ✅ **DONE** — close par la relecture le 2026-11-30

> **Close par l'agent de relecture**, sixième passe, et par lui seul : le développeur n'a touché aucun statut.
>
> **Ce qui a changé** : les quatre bloquants du socle — le témoin détruit à chaque commande en base, la dérivation effacée, les événements du moteur que rien ne tenait, deux critères de fin non livrés — puis les trois que les corrections ont ouverts : la comparaison qui criait au loup sur **toute** partie de la base *(`jsonb` réordonne les clés)*, sur **toute** dérivée *(la ligne qui dérive n'était pas enregistrée)*, et l'effacement rendu **impossible** en base par une clé étrangère qui ne pouvait vider qu'une moitié de lien.
>
> **Les mesures** : 2627 tests / 76 fichiers et 59 tests pgTAP le 2026-11-29 → **2664 tests / 77 fichiers** et **67 tests pgTAP** le 2026-11-30, couverture **100 %** (4450 instructions, 3051 branches), les deux `typecheck` à zéro. Le détail des vingt-cinq constats est dans [`REVIEW-STORY-4.2.md`](./REVIEW-STORY-4.2.md).

> **Validée par l'utilisateur**, le 2026-11-29, avec ces mots :
>
> > *« oui réécrit la story, met en place tout le socle technique , pense aux migrations. N'oublie jamais le skill supabase best practices /supabase-postgres-best-practices N'oublie pas qu'on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements, n'oublie pas que TOUT doit être testé via pgtap dés loors qu'on travaille avec notre base postgres. Nous travaillmons uniquement en local ici pour le moment donc on peut écraser les migrations précédemment écrites , les mettre à jour sans avoir besoin d'itérer »*
>
> Et l'idée qui a fait naître cette story, plus tôt le même jour :
>
> > *« Est ce qu'on ne devrait pas créer une seule et unique story qui garde les parties en local dans la DB comme on va conserver les parties dans la DB une fois notre jeu déployé? On change juste le scope de la table par local ou prod et inversement. Et on se simplifie la tâche? »*
>
> **Le socle est livré** — voir [`HANDOVER-STORY-4.2.md`](./HANDOVER-STORY-4.2.md). Je ne clôture rien : c'est la relecture qui le fait.

**Elle remplace les stories 4.2.0 et 4.2.1**, qui séparaient « le journal en local » et « le journal en base ». La séparation était une erreur, et c'est l'utilisateur qui l'a vue le 2026-11-29 :

> *« Est-ce qu'on ne devrait pas créer une seule et unique story qui garde les parties en local dans la DB comme on va conserver les parties dans la DB une fois notre jeu déployé ? On change juste le scope de la table par local ou prod et inversement. Et on se simplifie la tâche ? »*

---

## La question à laquelle cette story répond

**X et Y jouent une partie sur le jeu déployé. Elle semble boguée. Comment on l'analyse ?**

C'est la seule question qui compte, et aucune réponse n'existe aujourd'hui.

Ce qu'il faut pour y répondre :

1. la partie a été **enregistrée** quelque part que nous pouvons atteindre ;
2. on sait **la retrouver** parmi des milliers ;
3. on peut la **ramener** sur notre machine et la **rejouer coup par coup** ;
4. on voit **le premier coup où le moteur ne répond plus la même chose**.

---

## Ce qui existe aujourd'hui, et pourquoi ça ne suffit pas

Une partie jouée avec `npm run match` ou sur `/simulation` est écrite dans un **fichier**, `packages/simulation/matches/<id>/match.json`. Il contient la position de départ, la graine, les cartes avec leur version et les coups tapés.

Trois défauts, mesurés :

| | |
|---|---|
**un fichier ne survit pas au déploiement** | sur Vercel le disque est en lecture seule sauf `/tmp`, et `/tmp` est vidé entre deux appels |
**les réglages ne sont pas dedans** | ils sont relus dans `packages/rules/default.json` à chaque rejeu. Changer un chiffre là-dedans fait rejouer **autrement** toutes les parties déjà enregistrées, et rien ne le signale |
**ce que le moteur a répondu n'est pas gardé** | donc si le moteur se met à mal calculer, le rejeu donne un résultat propre et personne ne voit le défaut |

Le troisième défaut est celui que l'utilisateur a relevé le 2026-11-29, et son argument est meilleur que celui que les anciennes stories donnaient :

> *« c'est déterministe sauf si c'est buggé, d'où l'utilité d'avoir des logs »*

« Déterministe » est une **affirmation sur le moteur**, pas une garantie. Si une date, un tirage au hasard ou un ordre de parcours s'y glisse, le rejeu ne redonne pas ce qui s'est passé — et c'est exactement le jour où on en a besoin. Garder ce que le moteur a répondu est **le seul moyen de s'en apercevoir**.

---

## Ce qu'on construit

### Une seule porte, deux supports derrière

**Le dépôt a déjà résolu cette question pour les cartes**, à la story 4.1.4 : `CardStore` est une porte, et derrière c'est un dossier aujourd'hui, une table demain. Aucun appelant ne construit de chemin de fichier. C'est l'[ADR-20](../../Docs/architecture.md).

On fait pareil pour les parties :

```
  npm run match  ·  /simulation  ·  demain le serveur
                      ↓
                 MatchStore          ← la porte : « garde cette partie », « rends-moi cette partie »
                 ↙         ↘
      des fichiers        la base
   (aucune installation)   (locale, ou déployée)
```

**Pourquoi garder les fichiers derrière la porte, et pas la base seule.** Aujourd'hui `npm run match` et les 2493 tests tournent **sans rien installer**. Si la base devenait obligatoire, il faudrait Docker et `supabase start` pour jouer un coup ou lancer un test. La porte laisse le choix, et c'est ce qui garde le dépôt jouable par n'importe qui — un agent compris.

### La base : deux tables

**Une ligne par partie, et une ligne par coup.** Pas un tableau de coups qui grossit dans la ligne de la partie : un coup **s'ajoute**, il ne réécrit rien. Un programme coupé en plein coup garde tous les précédents.

> ### ⚠️ Ceci renverse la décision D7 de la story 4.2.1
>
> *Écrit le 2026-11-30, après que la relecture a relevé que le renversement n'était nommé nulle part (constat 15).*
>
> La story 4.2.1, aujourd'hui remplacée, posait la question et l'utilisateur avait tranché :
>
> > *« ok pour B »* — une écriture **à chaque fin de tour**, pour éviter *« beaucoup trop d'appels »*.
>
> **Cette story prend l'option C** : une ligne par coup. Ce qui a changé entre les deux, c'est une mesure et une question qu'il a posée lui-même le 2026-11-29 :
>
> > *« non mais est ce que c'est acceptable comme modèle d'avoir une insertion par coup ? avec la latence réseau que ça va induire ? qui déclenche l'insertion ? le serveur ? »*
>
> La réponse qui a fait changer d'avis : **l'écriture est hors du chemin de la réponse.** Le serveur répond aux deux joueurs, **puis** il écrit — donc sa latence ne se voit pas en jouant. Et grouper la partie entière perd précisément la partie plantée qu'on voulait analyser, qui est le défaut de Duelyst que cette story corrige.
>
> **L'idée de la mémoire tampon n'est pas abandonnée** : elle est devenue sa propre story, [« les parties en cours survivent au serveur »](./STORY-les-parties-en-cours-survivent-au-serveur.md), et elle sert à **jouer** — la reconnexion, le redémarrage du serveur —, pas à enregistrer.

C'est aussi la correction d'un défaut de Duelyst, mesuré dans [l'étude](../etudes/etude-journalisation-jeu-deploye.md) : ils n'enregistraient qu'**à chaque fin de tour**, donc un serveur qui tombait perdait le tour entier.

```sql
-- la partie : comment elle a commencé
create table public.match (
  id           uuid        primary key default gen_random_uuid(),
  scope        text        not null,
  name         text,
  position     text        not null,
  opening      text        not null,
  seed         bigint      not null,
  rules        jsonb       not null,
  cards        jsonb       not null,
  decks        jsonb       not null,
  played       jsonb       not null default '[]'::jsonb,
  engine       text        not null,
  derived_from uuid,   -- AUCUNE clé étrangère : le lien est de l'histoire, voir ci-dessous
  derived_from_move integer,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz,
  -- Référençable par la clé étrangère à deux colonnes de `match_move`.
  constraint match_id_and_scope unique (id, scope)
);

-- un coup : ce qui a été joué, et ce que le moteur a répondu
create table public.match_move (
  match_id uuid        not null,
  n        integer     not null,
  scope    text        not null,
  at       timestamptz not null,
  side     text        not null,
  typed    text        not null,
  events   jsonb       not null,
  primary key (match_id, n),
  -- ⚠️ DEUX colonnes : un coup vit dans le même environnement que sa partie.
  foreign key (match_id, scope) references public.match (id, scope) on delete cascade
);
```

> ⚠️ **Ce schéma est celui du code, et il a été remis à jour le 2026-11-30**, après que la relecture a relevé qu'il était en retard. Trois choses ont changé pendant l'implémentation, chacune pour une raison mesurée : la colonne `action` a été **retirée** — elle n'était jamais écrite —, `derived_from_move` **ajoutée** pour que le lien d'une dérivée ne se perde pas, et la clé étrangère d'un coup porte **deux** colonnes.

> ### ⚠️ Et `derived_from` ne porte **aucune** clé étrangère — constat 25, le 2026-11-30
>
> **Ce lien est de l'histoire, pas un pointeur.** *« Cette partie vient de celle-là »* reste vrai quand l'originale est effacée, et c'est ce que les fichiers font depuis toujours : effacer la mère laisse la fille avec son lien, et elle se rouvre en silence. **Les deux supports doivent répondre pareil, et c'est le fichier qui fait référence.**
>
> Les trois façons d'écrire une clé étrangère sont fausses, chacune mesurée par la commande :
>
> | | Ce que ça donnait |
> |---|---|
> | `on delete set null` | elle ne peut vider qu'**une** colonne de la clé, donc `derived_from_move` restait plein — une moitié de lien, que la contrainte rejette. **Effacer une partie qui a une dérivée devenait impossible**, avec une erreur brute de Postgres |
> | un déclencheur qui vide **les deux** | l'effacement marchait, mais la fille **oubliait de quel coup elle était partie**. Elle recomptait alors depuis les lignes de sa mère, et rouvrir la branche criait : *« 2 lines of its own, 1 moves recorded »* — le bloquant B de la seconde passe, réintroduit par son propre remède |
> | `cascade` | emporterait les dérivées. Jamais |
>
> **Ce qu'on perd en échange, dit en clair** : rien n'empêche d'écrire là un identifiant qui n'a jamais existé. L'application ne l'écrit qu'en dérivant, et une incohérence ne coûte rien — ce lien ne sert qu'à dire d'où l'on vient.
>
> **La migration reste la seule vérité** : [`supabase/migrations/20261129120000_match.sql`](../../supabase/migrations/20261129120000_match.sql), commentaire par commentaire.

| Colonne | Ce qu'elle dit |
|---|---|
`scope` | **l'environnement** — demandé par l'utilisateur le 2026-11-29 : *« on aura une colonne scope partout dans chaque table pour pouvoir distinguer nos environnements »*. Elle est sur **les deux** tables |
`rules` | les chiffres de **cette** partie. C'est ce qui ferme le deuxième défaut : la partie ne regarde plus jamais `default.json` |
`cards` | les cartes avec leur numéro de version, pas leur contenu — c'est déjà la forme de `match.json` depuis la 4.1.4 |
`engine` | la version du jeu à la naissance de la partie. C'est ce qui dit, des mois plus tard, quel moteur a produit cette partie |
`typed` | la ligne tapée, telle quelle. C'est elle qui **fait foi** : on rejoue depuis elle |
`events` | ce que le moteur a répondu, refus compris. Elle sert de **contrôle** : au rejeu on recalcule et on compare |
`derived_from` | la partie dont celle-ci est tirée, quand on rejoue depuis un coup antérieur |
`played` | **les lignes tapées**, dans l'ordre : c'est **la source du rejeu**. *(Colonne ajoutée le 2026-11-29, pendant l'implémentation : le tableau du dessus l'avait oubliée, et sans elle une partie ne se rejoue pas.)* |

> ### ⚠️ Oui, les lignes tapées sont gardées **deux fois**
>
> `match.played` les porte d'un bloc ; `match_move.typed` en porte une par ligne. Les deux rôles sont différents, et la story les séparait déjà : la première est **la source**, qu'on rejoue ; la seconde est **le témoin**, avec ce que le moteur a répondu et à quelle heure.
>
> **L'autre possibilité était de reconstruire `played` depuis `match_move`. Elle est IMPOSSIBLE, et pas seulement risquée** — corrigé le 2026-11-30, après que la relecture a montré que l'argument écrit ici était faux *(constat 9)*.
>
> ⚠️ **La mauvaise raison, celle qui était écrite** : *« il faudrait redécouper `typed` pour en retirer le camp »*. Elle ne tient pas. `typed` est construit comme `` `${side} ${action}` `` et `side` est une colonne à côté : l'action est exactement `typed.slice(side.length + 1)`. Rien d'approximatif là-dedans.
>
> ⚠️ **La vraie raison : une partie DÉRIVÉE.** Quand on repart d'un coup antérieur, la partie neuve porte dans `played` **les lignes de sa mère** — jouées sous un autre identifiant, donc absentes de `match_move` sous le sien. Mesuré par la relecture : une dérivée à `played = 3` pour **1** coup joué. Reconstruire lui ferait perdre trois quarts de son histoire, et elle ne se rejouerait plus du tout.
>
> **Et ce qui empêche les deux de divergir** est `theyAgree(source, witness)`, appelée par `npm run replay` à l'ouverture d'une partie. ⚠️ **Cette phrase était fausse aussi** jusqu'au 2026-11-30 : la fonction existait et **personne ne l'appelait** *(constat 7)*.

**Ce qu'on ne garde pas : la position après chaque coup.** Mesuré sur la partie de référence du dépôt, 18 coups : la mise en place et les coups font **6 ko**, les événements ajoutent **8 ko**, et la position après chaque coup ferait passer le tout à **190 ko** — treize fois plus. Elle se recalcule en rejouant.

À 14 ko par partie, le palier gratuit de Supabase (500 Mo) tient **environ 33 000 parties**.

### ⚠️ Le `scope` se tape, il ne se devine pas

*Demandé par l'utilisateur le 2026-11-29 : « il faudra préciser le scope dans la commande et documenter la commande dans `Docs/commandes/` ».*

**Aucune commande qui touche la base ne choisit l'environnement à notre place.** Elle le reçoit, ou elle refuse :

```bash
npm run match -- --store db --scope local start "…"
npm run replay -- --store db --scope local --from <uuid>
```

| | |
|---|---|
**pas de valeur par défaut** | la commande **refuse** et dit les deux valeurs possibles. Un défaut silencieux ferait lire `local` à qui voulait `prod`, ou l'inverse — et dans ce sens-là on écrit dans les vraies parties |
**la même base peut porter les deux** | c'est tout l'intérêt de la colonne : une requête sans `scope` traverse les deux environnements, donc **rien ne lit jamais sans le préciser** |
**le support se tape aussi** | `--store file` *(le défaut)* ou `--store db`. Les fichiers restent le défaut pour que jouer un coup ne demande pas Docker |
**le `scope` ne sert à rien sans la base** | avec `--store file`, le donner est une erreur, et la commande le dit plutöt que de l'ignorer |

Et **les deux commandes reçoivent leur page dans [`Docs/commandes/`](../../Docs/commandes/README.md) dans le même commit** — c'est déjà la règle du dépôt pour toute commande neuve, et elle vaut pour une option neuve qui change ce que la commande lit.

### Ce qui ne va PAS dans la base

Les messages techniques — *« le moteur a cassé la partie sur ce coup »*, *« l'enregistrement a échoué »*. Ils sont cent fois plus nombreux qu'une partie et ne servent que quelques jours. **Ils s'impriment**, et l'hébergeur les affiche. C'est le rôle de pino.

⚠️ **Et l'étude pose une condition que l'utilisateur a confirmée** : Duelyst avait installé une bibliothèque de journaux (winston) et ne l'a **jamais appelée** — deux dépendances pour rien pendant quatre ans. Donc **on installe pino et on écrit les lignes dans le même travail**, pas « on l'installe maintenant, on s'en servira plus tard ».

---

## Ce que les règles Postgres du dépôt imposent

Tirées du skill `supabase-postgres-best-practices`, que l'utilisateur impose de consulter à chaque fois qu'on touche à la base.

| Règle | Ce qu'on fait |
|---|---|
**identifiants en minuscules** | `match`, `match_move`, `match_id` — jamais de majuscule, jamais de guillemets |
**les bons types** | `bigint` et pas `int` · `text` et pas `varchar(n)` · `timestamptz` et pas `timestamp` |
**une liste fermée se tient par une contrainte** | `scope` et `side` portent un `check`, pas un type `enum` : une valeur de plus ne demande pas de migration de type |
**RLS obligatoire** | `enable row level security` **et** `force row level security` sur les deux tables |
**pas de `add constraint if not exists`** | Postgres ne connaît pas cette syntaxe. Chaque contrainte passe par un bloc `do $$ … $$` qui vérifie `pg_constraint` d'abord |
**un index sur ce que les requêtes filtrent** | `scope` est dans chaque index de tête, puisque chaque requête le filtre |
**un index sur une clé étrangère** | la clé primaire `(match_id, n)` de `match_move` couvre déjà `match_id` |
**un index GIN si on interroge le JSON** | **pas maintenant** : on lit `rules` et `events` par leur partie, jamais en cherchant dedans. Un index GIN qui ne sert pas coûte de l'écriture |

### Qui a le droit d'écrire

**Personne, depuis le navigateur.** Les deux tables ont RLS activé et **aucune politique permissive** pour `anon` ni `authenticated`. Les écritures passent par le serveur, avec la clé de service.

C'est cohérent avec ce qui existe : `/simulation` et `/cards` n'ont pas d'utilisateur — `needsNoAccount` les laisse passer le proxy exprès. Elles parlent au serveur, et c'est lui qui écrit.

⚠️ **Et c'est la correction d'un défaut de Duelyst** : leur archive de partie sur S3 était en `public-read`, donc la main de l'adversaire était lisible par qui devinait l'identifiant.

---

## Tout ce qui touche la base est testé en pgTAP

**Exigé par l'utilisateur le 2026-11-29** : *« TOUT doit être testé via pgtap dès lors qu'on travaille avec notre base postgres »*.

Les tests vivent dans `supabase/tests/`, et `supabase test db` les lance. Ce qu'ils doivent prouver :

- les deux tables existent, avec leurs colonnes et leurs types ;
- `scope` est **obligatoire** sur les deux, et une valeur inconnue est **refusée** ;
- `side` n'accepte que les deux camps ;
- la clé primaire de `match_move` est `(match_id, n)` — le même coup ne peut pas être écrit deux fois ;
- supprimer une partie **supprime ses coups** (`on delete cascade`), et un cas témoin : supprimer un coup ne supprime pas la partie ;
- RLS est **activé et forcé** sur les deux tables ;
- `anon` et `authenticated` ne peuvent **ni lire ni écrire** — c'est le test qui compte le plus ;
- `created_at` se remplit tout seul ;
- une partie tirée d'une autre garde son lien, et effacer la première met le lien à `null` sans effacer la seconde.

---

## Les migrations

**On écrase ce qui existe**, sur demande de l'utilisateur le 2026-11-29 : *« Nous travaillons uniquement en local ici pour le moment donc on peut écraser les migrations précédemment écrites, les mettre à jour sans avoir besoin d'itérer »*.

Il n'y a d'ailleurs **rien à écraser** : `supabase/` ne contient qu'un `config.toml`, et il n'existe aucune migration.

⚠️ **La règle sur les migrations destructives ne s'applique pas encore** : il n'y a ni base déployée ni donnée réelle. Le jour où il y en aura, toute opération destructive se demande avant de s'écrire.

---

## Les frontières

- **`packages/engine` n'importe rien** — ni pino, ni un client de base. Un test le tient.
- **`packages/match-log`** *(neuf)* porte le format d'une entrée, son écriture, sa lecture et la comparaison au rejeu. **Aucune dépendance, aucun accès au disque, aucun accès à la base.** Le serveur le reprendra tel quel.
- **`packages/simulation`** porte la porte `MatchStore` et son support « fichiers ».
- **Le support « base »** vit dans **`packages/simulation`**, à côté du support « fichiers ».

  ⚠️ **Cette ligne disait « dans l'application », et c'était faux** *(corrigé le 2026-11-29, pendant l'implémentation)*. `npm run match` en a besoin autant que la page `/simulation`, et un fichier de `scripts/` ne peut pas importer `apps/web` : le sens des dépendances est unique, `apps/*` → `packages/*`. Le seul endroit que les deux partagent est `packages/`. Et `packages/simulation` est le paquet qui a **le droit** de lire le disque et l'environnement — ce n'est pas le moteur, et il ne porte toujours aucune règle de jeu.
- **pino vit dans les programmes qui jouent** : `scripts/match.ts` et la route de `/simulation`.

---

## Les décisions à trancher

| | La question | Ce que je recommande |
|---|---|---|
~~**A**~~ | L'identifiant d'une partie | ✅ **REPRIS PAR L'UTILISATEUR, le 2026-11-29** : *« ok alors on fait fabriquer l'uuid côté serveur TOUT DOIT etre testé »*. C'est donc un **UUID de version 7 fabriqué en TypeScript** — 48 bits de milliseconde en tête, donc trié dans l'ordre des naissances **comme du texte**, et les écritures restent groupées dans l'index. La colonne garde son `default gen_random_uuid()` comme filet, mais rien ne s'en sert. Ce qui suit est la mesure qui avait mené à `gen_random_uuid()`, gardée parce qu'elle dit **pourquoi** l'extension n'est pas une option : ⟨**TRANCHÉ PAR LA MESURE** : `gen_random_uuid()`. Le skill préfère un identifiant **ordonné dans le temps**, parce qu'un identifiant au hasard disperse les écritures dans l'index. Mais `pg_uuidv7` **n'est pas disponible** dans l'image Supabase locale — `select … from pg_available_extensions` ne rend que `pgcrypto` et `uuid-ossp` — et l'`uuidv7()` natif de Postgres n'arrive qu'en **18**, alors que `config.toml` fixe la **17**. Il n'y avait donc pas de choix à faire. **À revoir le jour où l'une des deux conditions change⟩ |
**B** | Les valeurs de `scope` | **`local` et `prod`**, et rien d'autre pour l'instant. C'est une contrainte `check`, donc en ajouter une est une ligne de migration |
**C** | Quel support est utilisé par défaut quand on tape `npm run match` ? | **les fichiers.** Jouer un coup ne doit pas demander Docker. Une variable d'environnement choisit la base |
**D** | Combien de temps garde-t-on une partie en base ? | **sans limite.** Une partie est une donnée, pas un journal de dépannage. C'est l'asymétrie de Duelyst : court pour le technique, sans limite pour la partie |

---

## Les pièges

- **L'heure ne vient jamais du moteur.** Il ne la connaît pas, et c'est ce qui le garde déterministe. C'est l'hôte qui pose `at`.
- **`default.json` n'est pas un endroit où les parties sont rangées.** C'est la liste des valeurs de départ, lue **une fois**, à la création d'une partie, pour remplir sa colonne `rules`. Ensuite la partie ne le regarde plus.
- **Un enregistrement qui échoue ne casse pas la partie.** L'échec est dit par le journal technique, au niveau `warn`.
- **`npm run match` imprime déjà sa réponse.** pino écrit donc sur la **sortie d'erreur**, pour ne pas s'y mêler, et les tests qui lisent cette réponse ne doivent pas bouger.
- **Les parties de référence du dépôt** (`packages/simulation/replays/`) restent des **fichiers commités** : elles sont livrées avec le code, et une table n'est pas dans git.
- **Les mots neufs** entrent dans le glossaire de [`language.md`](../../.claude/rules/language.md) dans le même commit.
- **Un agent qui vérifie quelque chose** joue sous `CARD_SIMULATION`, jamais dans `packages/simulation/matches/`.

---

## Les tests attendus

En plus des tests pgTAP ci-dessus :

- **Une partie jouée écrit sa ligne de partie puis une ligne par coup**, `n` montant de 1 en 1 — valeurs écrites en dur dans le test, sur les deux supports.
- **Un refus est un coup comme un autre**, avec son événement `refused`.
- **Rejouer une partie redonne les mêmes événements** à chaque coup.
- **Une partie dont un événement a été modifié à la main est signalée au bon coup.** Cas témoin : la même partie non modifiée ne signale rien.
- **Changer `default.json` après une partie ne change pas son rejeu.** Cas témoin : une partie sans `rules` est refusée.
- **La porte rend la même chose sur les deux supports**, pour la même partie.
- **Chaque message de pino porte l'identifiant de la partie** — lu sur la sortie, pas supposé.
- **La réponse de `npm run match` ne change pas.**
- **`packages/engine` n'importe toujours rien.**
- Pour chaque règle neuve : **casser la ligne qui la tient**, et nommer le test qui échoue.

---

## Ce qui n'y est pas

Le serveur Colyseus · un écran pour lire une partie enregistrée · Sentry · une politique d'effacement automatique · l'authentification des joueurs *(Epic 5)* · **le choix du support depuis `/simulation`**, qui est la [story 4.2.2](./STORY-4.2.2-la-base-depuis-la-page.md).

---

## Critère de fin

*Récrit le 2026-11-30, après la relecture : l'ancienne version demandait que **`/simulation` choisisse son support**, ce qui n'a pas été livré. Plutôt que de le laisser passer dans une ligne de compte rendu — ce que la relecture a refusé, à juste titre, constat 4 — c'est sorti de cette story et nommé : la [story 4.2.2](./STORY-4.2.2-la-base-depuis-la-page.md).*

1. **Une partie jouée avec `npm run match` est enregistrée par la porte, sur les deux supports** — un fichier, ou la base locale avec `--store db --scope local`.
2. **Une partie jouée sur `/simulation` est enregistrée par la même porte**, sur les fichiers : sa mise en place **et** ses coups. *(Choisir la base depuis la page est la 4.2.2.)*
3. **Rejouer une partie signale au coup près** un moteur qui ne répond plus la même chose, et dit quand la source et le témoin ont décroché.
4. **Les deux tables portent `scope`**, ont RLS activé et forcé, et `supabase test db` passe.
5. **Chaque message technique porte l'identifiant de la partie.**
6. `npm test`, `npm run coverage` (100 %), `npm run typecheck` et `npm run typecheck:engine` passent.
