-- Story 4.2 — Les parties dans la base.
--
-- Deux tables : une partie, et un coup. Un coup S'AJOUTE, il ne réécrit jamais
-- la ligne de la partie — un programme coupé en plein coup garde tous les
-- précédents. C'est la correction d'un défaut de Duelyst, qui n'enregistrait
-- qu'à chaque fin de tour : un serveur qui tombait perdait le tour entier.
--
-- Rien n'est destructif ici : la base est vide, il n'existait aucune migration.

-- pgTAP, pour que tout ce qui touche la base soit testé — exigé par
-- l'utilisateur le 2026-11-29. L'extension vit dans son propre schéma, pour ne
-- pas répandre ses centaines de fonctions dans `public`.
create schema if not exists extensions;
create extension if not exists pgtap with schema extensions;

-- ---------------------------------------------------------------------------
-- Les listes fermées
--
-- Une contrainte `check` plutôt qu'un type `enum` : ajouter une valeur est une
-- ligne de migration, là où un `enum` demande de migrer le type lui-même.
-- ---------------------------------------------------------------------------

-- L'environnement. Demandé par l'utilisateur le 2026-11-29 : « on aura une
-- colonne scope partout dans chaque table pour pouvoir distinguer nos
-- environnements ». Elle est donc sur LES DEUX tables, pas seulement sur la
-- partie : une requête sur les coups doit pouvoir se filtrer sans jointure.
create domain public.scope as text
  constraint scope_is_known check (value in ('local', 'prod'));

-- Les deux camps du jeu. Ce sont les mots du moteur, et ils ne changent pas :
-- ce qui ne bouge jamais, c'est le bout du plateau où l'on déploie.
create domain public.side as text
  constraint side_is_known check (value in ('lower', 'upper'));

-- ---------------------------------------------------------------------------
-- La partie : comment elle a commencé
-- ---------------------------------------------------------------------------
create table public.match (
  -- ⚠️ L'IDENTIFIANT EST FABRIQUÉ PAR L'APPLICATION, en version 7 : les 48
  -- premiers bits sont la milliseconde, donc il se trie dans l'ordre des
  -- naissances et les écritures restent groupées dans l'index, ce que le skill
  -- `supabase-postgres-best-practices` demande. C'est `newMatchId()`, dans
  -- `packages/match-log` — tranché par l'utilisateur le 2026-11-29 : « on fait
  -- fabriquer l'uuid côté serveur ».
  --
  -- Pourquoi pas en SQL : `pg_uuidv7` n'existe pas dans l'image Supabase locale
  -- (`pg_available_extensions` ne rend que `pgcrypto` et `uuid-ossp`), et
  -- l'`uuidv7()` natif de Postgres arrive en 18 — `config.toml` fixe la 17.
  --
  -- Le défaut reste comme filet pour une insertion à la main ; RIEN DANS
  -- L'APPLICATION NE S'EN SERT, et un identifiant au hasard n'aurait pas la
  -- propriété de tri.
  id           uuid         not null default gen_random_uuid(),
  scope        public.scope not null,

  -- Le nom libre que le joueur donne à sa partie. Absent veut dire « sans nom ».
  name         text,

  -- La notation de la position de départ, telle que le moteur la relit.
  position     text         not null,
  opening      public.side  not null,

  -- De quoi la partie tire au sort. Deux parties de même graine et de mêmes
  -- réglages tirent pareil, ce qui est tout l'intérêt du rejeu.
  seed         bigint       not null,

  -- ⚠️ LES CHIFFRES DE CETTE PARTIE, et c'est le défaut que cette story ferme.
  -- Le moteur ne connaît aucun chiffre : on lui donne tout. Avant, ils étaient
  -- relus dans `packages/rules/default.json` à chaque rejeu, donc changer un
  -- chiffre là-dedans faisait rejouer autrement TOUTES les parties déjà
  -- enregistrées, sans que rien ne le signale.
  rules        jsonb        not null,

  -- Les cartes de la partie, par leur identifiant et leur numéro de version,
  -- jamais leur contenu — c'est la forme de `match.json` depuis la story 4.1.4.
  cards        jsonb        not null,

  -- Ce que chaque camp possédait au départ.
  decks        jsonb        not null,

  -- LES LIGNES TAPÉES, dans l'ordre : `[{"by":"lower","action":"endTurn"}, …]`.
  -- C'est **la source du rejeu** : on repart de la mise en place et on rejoue
  -- ces lignes. Une ligne refusée y reste et sera refusée de nouveau —
  -- l'histoire est ce qui a été tapé, pas ce qui a marché.
  --
  -- ⚠️ ET OUI, `match_move.typed` les porte aussi, une par ligne. Les deux
  -- rôles sont différents et la story les sépare déjà : celle-ci est la
  -- SOURCE, qu'on rejoue d'un bloc ; celle-là est le TÉMOIN, avec ce que le
  -- moteur a répondu et à quelle heure. Les faire se confronter est en soi un
  -- contrôle — `theyAgree()` le fait, et un désaccord est une trouvaille.
  --
  -- L'autre possibilité était de la reconstruire depuis `match_move`. Elle est
  -- IMPOSSIBLE : une partie DÉRIVÉE — repartie d'un coup antérieur — porte dans
  -- `played` les lignes de sa mère, jouées sous un AUTRE identifiant, donc
  -- absentes de `match_move` sous le sien. Mesuré : une dérivée à `played = 3`
  -- pour un seul coup joué. Reconstruire lui ferait perdre les trois quarts de
  -- son histoire.
  --
  -- ⚠️ Le commentaire disait autre chose jusqu'au 2026-11-30 — « il faudrait
  -- redécouper `typed` pour en retirer le camp » —, et c'était faux : `typed`
  -- vaut `side || ' ' || action`, et `side` est une colonne à côté.
  played       jsonb        not null default '[]'::jsonb,

  -- La version du jeu à la naissance de la partie. C'est la seule chose qui
  -- dit, des mois plus tard, quel moteur a produit cette partie.
  engine       text         not null,

  -- La partie dont celle-ci est tirée, quand on rejoue depuis un coup
  -- antérieur.
  --
  -- ## ⚠️ AUCUNE CLÉ ÉTRANGÈRE ICI, et c'est tout le sujet du constat 25
  --
  -- **Ce lien est de l'HISTOIRE, pas un pointeur** : il dit d'où cette partie
  -- vient, et cette phrase reste vraie quand l'originale est effacée. Les
  -- fichiers l'ont toujours fait ainsi — effacer la mère laisse la fille avec
  -- son `derivedFrom` intact, et elle se rouvre en silence. **Les deux
  -- supports doivent répondre pareil**, et c'est le fichier qui fait référence.
  --
  -- Ce qu'une clé étrangère coûtait, mesuré par la commande :
  --
  -- - `on delete set null` **ne peut vider qu'une colonne de la clé**, donc
  --   elle vidait `derived_from` en laissant `derived_from_move` plein — une
  --   moitié de lien, que `match_derived_from_is_whole` rejette. **Effacer une
  --   partie qui avait une dérivée devenait impossible**, avec une erreur brute
  --   de Postgres pour le joueur ;
  -- - les vider **toutes les deux** par un déclencheur effaçait bien, mais la
  --   fille **perdait de quel coup elle était partie**. Elle recomptait alors
  --   ses coups depuis la première ligne de sa mère, et rouvrir la branche
  --   criait au loup : *« 2 lines of its own, 1 moves recorded »*. C'était le
  --   bloquant B de la seconde passe, réintroduit par le remède ;
  -- - `cascade`, lui, emporterait les dérivées — jamais.
  --
  -- Donc : pas de clé étrangère. Un identifiant qui ne désigne plus rien est
  -- une partie effacée, et c'est une réponse, pas une incohérence. Ce qui n'est
  -- **pas** garanti en échange : rien n'empêche d'y écrire un identifiant qui
  -- n'a jamais existé — l'application ne l'écrit qu'en dérivant, et le prix
  -- d'une incohérence est nul (le lien ne sert qu'à dire d'où on vient).
  derived_from uuid,

  -- À QUEL COUP de l'autre partie celle-ci a été tirée. Les deux colonnes vont
  -- ensemble : sans le numéro, relire la ligne perdait la moitié du lien, et
  -- comme l'application réécrit la partie depuis ce qu'elle a relu, le lien
  -- entier disparaissait au coup suivant (relecture du 2026-11-30, constat 2).
  derived_from_move integer,

  -- ⚠️ CETTE PARTIE VIENT AVEC LE JEU, ON N'Y JOUE PAS (story 4.3). Elle est
  -- écrite dans la migration de seed, elle est finie, et on la regarde coup
  -- par coup. **Deux déclencheurs** la protègent, plus bas : l'un
  -- refuse qu'on lui ajoute un coup, l'autre qu'on change sa ligne. Sans eux,
  -- « on n'y joue pas » ne serait qu'une politesse de l'écran.
  shipped      boolean      not null default false,

  -- ⚠️ UNE PARTIE DE DÉMONSTRATION (story 4.3.3) — marquée depuis la page, pas
  -- livrée par le dépôt. Elle est finie, on la regarde, et le déclencheur
  -- ci-dessous refuse qu'on lui ajoute un coup, exactement comme pour une
  -- partie livrée.
  --
  -- ⚠️ **Ce n'est PAS `shipped`, et les deux colonnes ne se confondent pas** :
  -- une partie livrée est écrite en SQL, la même pour tout le monde, et rien
  -- ne peut la changer ; une démonstration est marquée par un joueur, dans son
  -- environnement, et il peut la démarquer, la renommer et l'effacer —
  -- décisions A et D de la story, tranchées par l'utilisateur le 2026-12-06.
  -- C'est pour ça que `refuse_to_change_a_shipped_match` ne la regarde pas.
  --
  -- ⚠️ **Et une partie EN COURS peut être marquée** *(décision C)* : marquer
  -- la gèle là où elle en est. Aucune contrainte ne demande qu'elle soit finie.
  demo         boolean      not null default false,

  created_at   timestamptz  not null default now(),
  updated_at   timestamptz,

  constraint match_position_not_empty check (length(position) > 0),
  constraint match_played_is_array    check (jsonb_typeof(played) = 'array'),
  constraint match_engine_not_empty   check (length(engine) > 0),
  constraint match_name_not_empty     check (name is null or length(name) > 0),
  -- **Une démonstration porte un nom** *(décision B du 2026-12-06)* : une liste
  -- de démonstrations qui n'afficherait que des uuid ne servirait à rien. Le
  -- verbe `demo-game` l'exige déjà et dit pourquoi en français ; cette
  -- contrainte est le second rempart, celui que rien ne contourne.
  constraint match_demo_is_named      check (not demo or name is not null),
  -- Une partie ne peut pas être tirée d'elle-même.
  constraint match_not_derived_from_itself check (derived_from is distinct from id),
  -- Les deux colonnes de la dérivation vont ensemble, ou aucune des deux.
  --
  -- ⚠️ **`derived_from_move is not null` est écrit, et il le fallait.** Sans
  -- lui, une ligne à moitié remplie passait : `null >= 0` vaut **inconnu**, et
  -- un `check` ne refuse que sur `false`, jamais sur l'inconnu. Et c'est ce
  -- trou qui rendait vert le test de l'effacement — il posait justement une
  -- moitié de lien, la forme que l'application n'écrit jamais. Les deux
  -- défauts se cachaient l'un l'autre (relecture du 2026-11-30, constat 25).
  constraint match_derived_from_is_whole check (
    (derived_from is null and derived_from_move is null)
    or (derived_from is not null and derived_from_move is not null and derived_from_move >= 0)
  ),
  -- ⚠️ **LA CLÉ EST LE COUPLE, PAS L'IDENTIFIANT SEUL** *(4.3)*. Les deux
  -- environnements sont deux mondes séparés, et **la même partie de
  -- démonstration vit dans les deux** : son identifiant est calculé depuis son
  -- **nom** — `idOfShipped('mate-in-nine')` —, donc il est le même ici et là.
  -- *(« Son nom de dossier » jusqu'au 2026-12-04, constat 50 : il n'y a plus
  -- de dossier depuis la 4.3.1.)* Avec `id` seul pour clé, la
  -- seconde insertion échouait — `duplicate key value violates unique
  -- constraint "match_pkey"`, mesuré. C'est aussi ce que la clé étrangère à
  -- deux colonnes de `match_move` exige.
  primary key (id, scope)
);

-- Chaque requête filtre l'environnement, donc il est en tête de l'index, et la
-- date de création derrière : « les dernières parties de cet environnement »
-- est la question qu'on posera tous les jours.
create index match_scope_created_at_idx on public.match (scope, created_at desc);

-- Retrouver une partie par le nom que le joueur lui a donné. Index partiel :
-- la plupart des parties n'ont pas de nom, et une ligne sans nom n'a rien à
-- faire dans cet index.
create index match_scope_name_idx on public.match (scope, name) where name is not null;

-- Une clé étrangère sans index fait un parcours complet à chaque effacement de
-- la ligne visée.
create index match_derived_from_idx on public.match (derived_from) where derived_from is not null;

-- ---------------------------------------------------------------------------
-- Un début de partie : le plateau tel qu'on le trouve avant le premier coup
--
-- ⚠️ CE N'EST PAS UNE PARTIE. Rien n'y a été joué, et on n'y joue pas : on en
-- COMMENCE une, qui est une partie neuve. D'où une table à elle, et un NOM
-- pour clé plutôt qu'un identifiant — c'est ce nom qu'on tape après
-- `start-game-from`, et c'est lui qu'on lit dans une liste.
--
-- Les débuts que le dépôt livre sont écrits dans la migration de seed,
-- `20261129120100_seed_data_matches.sql` : sans elle, une base neuve n'aurait
-- rien à montrer.
-- ---------------------------------------------------------------------------
create table public.match_start (
  -- Minuscules, chiffres et tirets : ça se tape après `start-game-from`.
  name       text         not null,
  scope      public.scope not null,

  -- La notation de la position, telle que le moteur la relit.
  position   text         not null,

  -- ⚠️ TOUT LE RESTE EST FACULTATIF, et les deux débuts que la migration de
  -- seed pose en profitent déjà *(« les fichiers du dépôt » jusqu'au
  -- 2026-12-04, constat 54 : il n'y en a plus depuis la 4.3.1)* :
  -- un début de partie peut ne dire ni qui ouvre ni ce que chacun a en
  -- main. Absents, le moteur prend ses valeurs par défaut — et écrire `lower`
  -- à la place de « rien » serait un mensonge, parce que la valeur par défaut
  -- peut changer.
  opening    public.side,
  decks      jsonb,

  -- De quoi la partie tirera au sort. Deux parties commencées du même début
  -- et des mêmes réglages tirent pareil.
  --
  -- ⚠️ FACULTATIVE, et c'est ce que les fichiers du dépôt écrivent déjà :
  -- `checkmate-in-the-corner` n'en porte pas. Absente, la partie qu'on
  -- commence en tire une neuve — on veut alors que chaque essai diffère.
  seed       bigint,

  -- ⚠️ **CE QUE LE DÉPÔT LIVRE, ou ce que vous avez écrit.** Les débuts de
  -- partie livrés sont posés par la migration de seed, et ce mot est ce qui
  -- les distingue des vôtres : un déclencheur, plus bas, refuse qu'on les
  -- change ou qu'on les efface.
  --
  -- Le miroir exact de `match.shipped`, qui protégeait déjà les parties.
  shipped    boolean      not null default false,

  created_at timestamptz  not null default now(),
  updated_at timestamptz,

  primary key (name, scope),

  constraint match_start_name_shape check (name ~ '^[a-z0-9-]+$'),
  constraint match_start_position_not_empty check (length(position) > 0)
);

-- « Les débuts de partie de cet environnement, par leur nom » est la seule
-- question qu'on pose, et la clé primaire y répond déjà.

-- ---------------------------------------------------------------------------
-- Un coup : ce qui a été joué, et ce que le moteur a répondu
-- ---------------------------------------------------------------------------
create table public.match_move (
  -- ⚠️ La clé étrangère est plus bas, et elle porte DEUX colonnes : voir
  -- `foreign key (match_id, scope)`.
  match_id uuid         not null,

  -- Le numéro du coup, à partir de 1. Avec `match_id`, il fait la clé primaire :
  -- le même coup ne peut pas être écrit deux fois.
  n        integer      not null,
  scope    public.scope not null,

  -- L'heure, posée par le programme qui appelle le moteur. ⚠️ ELLE NE VIENT
  -- JAMAIS DU MOTEUR : il ne la connaît pas, et c'est ce qui le garde
  -- déterministe. C'est la ligne dont toute l'architecture de Duelyst
  -- découlait — leur moteur posait l'heure lui-même.
  at       timestamptz  not null,
  side     public.side  not null,

  -- La ligne tapée, telle quelle. ⚠️ C'EST ELLE QUI FAIT FOI : le rejeu repart
  -- d'elle.
  typed    text         not null,

  -- Ce que le moteur a répondu, refus compris. ⚠️ Elle sert de CONTRÔLE, et
  -- c'est l'argument de l'utilisateur du 2026-11-29 : « c'est déterministe sauf
  -- si c'est buggé, d'où l'utilité d'avoir des logs ». Au rejeu on recalcule et
  -- on compare ; le premier coup qui diffère est le défaut.
  events   jsonb        not null,

  -- ⚠️ **LE COUPLE ET L'ENVIRONNEMENT** *(relecture du 2026-12-01, constat
  -- 11)*. La clé d'une partie est devenue `(id, scope)` : la même partie de
  -- démonstration vit dans les deux environnements. Sans `scope` ici, son
  -- premier coup aurait bloqué le premier coup de l'autre.
  primary key (match_id, n, scope),

  -- ⚠️ UN COUP VIT DANS LE MÊME ENVIRONNEMENT QUE SA PARTIE. La clé étrangère
  -- porte les deux colonnes, donc un coup `prod` sous une partie `local` est
  -- impossible — et il serait invisible, puisque toute lecture filtre sur
  -- l'environnement (relecture du 2026-11-30, constat 18).
  foreign key (match_id, scope) references public.match (id, scope) on delete cascade,

  constraint match_move_n_is_positive  check (n >= 1),
  constraint match_move_typed_not_empty check (length(typed) > 0),
  -- Le moteur répond toujours quelque chose, ne serait-ce qu'un refus.
  constraint match_move_events_is_array check (jsonb_typeof(events) = 'array')
);

-- « Les coups de cet environnement, dans l'ordre » — et la clé primaire couvre
-- déjà « les coups de cette partie, dans l'ordre ».
create index match_move_scope_at_idx on public.match_move (scope, at desc);

-- ---------------------------------------------------------------------------
-- ON NE JOUE PAS SUR UNE PARTIE LIVRÉE AVEC LE JEU (story 4.3)
--
-- Elle est finie, on la regarde. Le refus est ici, dans la base, et pas
-- seulement dans l'écran : la ligne de commande écrit par le même chemin, et
-- un seed relancé doit pouvoir la réécrire alors que rien d'autre ne le peut.
--
-- `search_path` est vide et tout est nommé en entier : sans ça, un schéma posé
-- devant `public` ferait exécuter autre chose que ce qui est écrit ici.
-- ---------------------------------------------------------------------------
create function public.refuse_to_play_a_shipped_match() returns trigger
  language plpgsql
  set search_path = ''
as $$
declare
  watched record;
begin
  select m.shipped, m.demo into watched
    from public.match m where m.id = new.match_id and m.scope = new.scope;

  if watched.shipped then
    raise exception 'a match shipped with the game is not played on: %', new.match_id
      using errcode = 'check_violation';
  end if;

  -- **Et une partie de démonstration non plus** (story 4.3.3). Deux messages,
  -- parce que ce qu'on en fait diffère : une partie livrée, on ne peut rien en
  -- faire ; une démonstration, on la démarque et on y rejoue.
  if watched.demo then
    raise exception 'a demonstration match is not played on: %', new.match_id
      using errcode = 'check_violation';
  end if;

  return new;
end $$;

comment on function public.refuse_to_play_a_shipped_match() is
  'Refuse un coup ajouté à une partie livrée avec le jeu, ou à une partie de démonstration. Stories 4.3 et 4.3.3.';

create trigger match_move_refuses_a_shipped_match
  before insert or update on public.match_move
  for each row execute function public.refuse_to_play_a_shipped_match();

-- ⚠️ **Et la LIGNE de la partie, pas seulement ses coups** *(relecture du
-- 2026-12-01, constat 10)*. Le commentaire de `shipped` promettait les deux,
-- et seuls les coups étaient tenus : `rename`, `deck` ou n'importe quelle
-- écriture pouvait écraser une partie livrée.
--
-- ⚠️ **UPDATE ET DELETE** *(4.3.1, relecture passe 1, constat 8)* — les deux
-- événements de Postgres, écrits en capitales pour qu'on ne les confonde pas
-- avec les verbes `delete-game` et `delete-position` de la simulation. Le
-- déclencheur ne couvrait que `update`, et `delete from public.match where
-- shipped` rendait `DELETE 1` — mesuré. Seule une porte du programme
-- l'arrêtait, dupliquée dans deux points d'entrée : en oublier un troisième
-- jour-là aurait fait disparaître la partie du §11 en silence, jusqu'au
-- `db:reset` suivant. C'est mot pour mot l'argument qui a fait écrire le
-- déclencheur des débuts de partie.
--
-- **Et la migration de seed n'en souffre pas** : elle insère, elle ne modifie
-- jamais, et elle ne tourne que sur une base neuve.
create function public.refuse_to_change_a_shipped_match() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  raise exception 'a match shipped with the game is not changed: %', old.id
    using errcode = 'check_violation';
end $$;

comment on function public.refuse_to_change_a_shipped_match() is
  'Refuse qu''on change ou qu''on efface une partie livrée avec le jeu. Stories 4.3 et 4.3.1.';

create trigger match_refuses_to_change_a_shipped_match
  before update or delete on public.match
  for each row when (old.shipped)
  execute function public.refuse_to_change_a_shipped_match();

-- ---------------------------------------------------------------------------
-- ET ON N'EFFACE PAS UN DÉBUT DE PARTIE QUE LE JEU LIVRE (story 4.3.1)
--
-- Le miroir exact des deux déclencheurs ci-dessus. Les débuts de partie que le
-- dépôt livre sont écrits dans une migration de seed ; `delete-position` les
-- effaçait sans rien dire, et la base divergeait du dépôt jusqu'au prochain
-- `db:reset` — en silence.
--
-- Ce que ça ne touche pas : un début gardé par `save-position` porte
-- `shipped = false`, donc il s'efface et se réécrit comme avant.
-- ---------------------------------------------------------------------------
create function public.refuse_to_change_a_shipped_start() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  raise exception 'a start of a match shipped with the game is not changed: %', old.name
    using errcode = 'check_violation';
end $$;

comment on function public.refuse_to_change_a_shipped_start() is
  'Refuse qu''on change ou qu''on efface un début de partie livré avec le jeu. Story 4.3.1.';

create trigger match_start_refuses_to_change_a_shipped_start
  before update or delete on public.match_start
  for each row when (old.shipped)
  execute function public.refuse_to_change_a_shipped_start();

-- ---------------------------------------------------------------------------
-- Qui a le droit d'écrire : personne, depuis le navigateur
--
-- RLS activé ET forcé, et AUCUNE politique permissive. Les écritures passent
-- par le serveur, avec la clé de service, qui contourne RLS.
--
-- ⚠️ C'est la correction d'un défaut de Duelyst : leur archive de partie sur S3
-- était en lecture publique, donc la main de l'adversaire était lisible par qui
-- devinait l'identifiant.
--
-- `force` compte autant que `enable` : sans lui, le propriétaire de la table
-- échappe aux politiques.
-- ---------------------------------------------------------------------------
alter table public.match_start enable row level security;
alter table public.match_start force  row level security;
alter table public.match       enable row level security;
alter table public.match       force  row level security;
alter table public.match_move  enable row level security;
alter table public.match_move  force  row level security;

-- Et les droits, en plus de RLS : une politique ne sert à rien si le rôle n'a
-- pas le droit d'exécuter la requête, et l'inverse est vrai aussi. On retire
-- les deux.
revoke all on public.match       from anon, authenticated;
revoke all on public.match_start from anon, authenticated;
revoke all on public.match_move from anon, authenticated;

comment on table public.match_start is
  'Un début de partie : le plateau avant le premier coup. On n''y joue pas, on en COMMENCE une partie. Story 4.3.';
comment on table public.match is
  'Une partie : comment elle a commencé. Story 4.2.';
comment on table public.match_move is
  'Un coup : ce qui a été joué, et ce que le moteur a répondu. Story 4.2.';
comment on column public.match.rules is
  'Les chiffres de CETTE partie. Le moteur n''en connaît aucun : on les lui donne.';
comment on column public.match_move.events is
  'Ce que le moteur a répondu. Sert de contrôle au rejeu : le premier coup qui diffère est le défaut.';
