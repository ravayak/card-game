-- Story 4.2 — tout ce qui touche la base est testé en pgTAP.
--
-- Exigé par l'utilisateur le 2026-11-29 : « TOUT doit être testé via pgtap dès
-- lors qu'on travaille avec notre base postgres ».
--
-- ⚠️ Le test qui compte le plus est celui des droits : personne ne lit ni
-- n'écrit ces tables depuis le navigateur. Un schéma juste avec des droits
-- ouverts laisse la main de l'adversaire lisible par qui devine un identifiant
-- — c'est le défaut de Duelyst, dont l'archive de partie était en lecture
-- publique sur S3.

begin;
select plan(67);

-- ---------------------------------------------------------------------------
-- Les deux tables sont là, avec leurs colonnes
-- ---------------------------------------------------------------------------
select has_table('public', 'match', 'la table des parties existe');
select has_table('public', 'match_move', 'la table des coups existe');

select columns_are(
  'public', 'match',
  array['id', 'scope', 'name', 'position', 'opening', 'seed', 'rules', 'cards',
        'decks', 'played', 'engine', 'derived_from', 'derived_from_move',
        'created_at', 'updated_at'],
  'une partie porte exactement ces colonnes'
);

select columns_are(
  'public', 'match_move',
  -- ⚠️ Plus de colonne `action` : elle n'était jamais écrite et son
  -- commentaire laissait croire le contraire (relecture du 2026-11-30,
  -- constat 8). La ligne tapée fait foi, et les événements sont le témoin.
  array['match_id', 'n', 'scope', 'at', 'side', 'typed', 'events'],
  'un coup porte exactement ces colonnes'
);

-- ---------------------------------------------------------------------------
-- Les bons types — « timestamptz et pas timestamp », « bigint et pas int »
-- ---------------------------------------------------------------------------
select col_type_is('public', 'match', 'id', 'uuid', 'l''identifiant est un uuid');
select col_type_is('public', 'match', 'seed', 'bigint', 'la graine est un bigint, pas un int');
select col_type_is('public', 'match', 'rules', 'jsonb', 'les réglages sont du jsonb');
select col_type_is('public', 'match', 'played', 'jsonb', 'les lignes tapées sont du jsonb');
select col_type_is('public', 'match', 'created_at', 'timestamp with time zone',
  'la date de création porte son fuseau');
select col_type_is('public', 'match_move', 'at', 'timestamp with time zone',
  'l''heure d''un coup porte son fuseau');
select col_type_is('public', 'match_move', 'events', 'jsonb',
  'ce que le moteur a répondu est du jsonb');
select col_type_is('public', 'match_move', 'n', 'integer', 'le numéro d''un coup est un entier');

-- ---------------------------------------------------------------------------
-- Les clés
-- ---------------------------------------------------------------------------
select col_is_pk('public', 'match', 'id', 'une partie est identifiée par son id');
select col_is_pk('public', 'match_move', array['match_id', 'n'],
  'un coup est identifié par sa partie ET son numéro');

-- ⚠️ DEUX colonnes, pas une : un coup vit dans le même environnement que sa
-- partie, sans quoi un coup `prod` sous une partie `local` serait possible — et
-- invisible, puisque toute lecture filtre sur l'environnement.
select col_is_fk('public', 'match_move', array['match_id', 'scope'],
  'un coup appartient à une partie, DANS LE MÊME environnement');
-- ⚠️ **ET `derived_from` N'EN EST PAS UNE** (constat 25). Ce lien est de
-- l'histoire : « cette partie vient de celle-là » reste vrai quand l'originale
-- est effacée. Une clé étrangère obligeait à choisir entre emporter les
-- dérivées, interdire l'effacement, et leur faire perdre de quel coup elles
-- sont parties — les trois sont faux, et les fichiers n'en font aucun.
select hasnt_fk('public', 'match',
  'une partie n''est liée à son originale par AUCUNE clé étrangère — le lien est de l''histoire');

-- ---------------------------------------------------------------------------
-- Ce qui est obligatoire, et ce qui ne l'est pas
-- ---------------------------------------------------------------------------
select col_not_null('public', 'match', 'scope', 'l''environnement est obligatoire sur une partie');
select col_not_null('public', 'match_move', 'scope', 'l''environnement est obligatoire sur un coup');
select col_not_null('public', 'match', 'rules', 'les réglages sont obligatoires');
select col_not_null('public', 'match', 'engine', 'la version du moteur est obligatoire');
select col_not_null('public', 'match', 'played', 'les lignes tapées sont obligatoires');
select col_not_null('public', 'match_move', 'events', 'la réponse du moteur est obligatoire');
select col_is_null('public', 'match', 'name', 'une partie peut être sans nom');
select col_is_null('public', 'match', 'derived_from_move',
  'une partie qui n''est tirée de rien n''a pas de coup d''origine');

-- ---------------------------------------------------------------------------
-- Les index — chaque requête filtre l'environnement, il est donc en tête
-- ---------------------------------------------------------------------------
select has_index('public', 'match', 'match_scope_created_at_idx',
  'les dernières parties d''un environnement se trouvent par un index');
select has_index('public', 'match', 'match_scope_name_idx',
  'une partie se trouve par le nom que le joueur lui a donné');
select has_index('public', 'match', 'match_derived_from_idx',
  'les dérivées d''une partie se trouvent par un index');
select has_index('public', 'match_move', 'match_move_scope_at_idx',
  'les coups d''un environnement se trouvent par un index');

-- ---------------------------------------------------------------------------
-- Les listes fermées refusent ce qu'elles ne connaissent pas
-- ---------------------------------------------------------------------------
create or replace function pg_temp.a_match(s text default 'local')
returns uuid language sql as $$
  insert into public.match (scope, position, opening, seed, rules, cards, decks, engine)
  values (s, 'd1:king@lower/hero', 'lower', 42, '{"handSize":4}', '[]', '{}', '0.36.0')
  returning id;
$$;

select lives_ok(
  $$ select pg_temp.a_match('local') $$,
  'un environnement connu est accepté'
);

select throws_ok(
  $$ select pg_temp.a_match('staging') $$,
  '23514',
  null,
  'un environnement inconnu est refusé'
);

select throws_ok(
  $$ insert into public.match (scope, position, opening, seed, rules, cards, decks, engine)
     values ('local', 'd1:king@lower/hero', 'white', 42, '{}', '[]', '{}', '0.36.0') $$,
  '23514',
  null,
  'un camp qui n''est pas « lower » ou « upper » est refusé'
);

-- ---------------------------------------------------------------------------
-- Les contraintes d'une partie
-- ---------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.match (scope, position, opening, seed, rules, cards, decks, engine)
     values ('local', '', 'lower', 42, '{}', '[]', '{}', '0.36.0') $$,
  '23514', null,
  'une partie sans position est refusée'
);

select throws_ok(
  $$ insert into public.match (scope, name, position, opening, seed, rules, cards, decks, engine)
     values ('local', '', 'd1:king@lower/hero', 'lower', 42, '{}', '[]', '{}', '0.36.0') $$,
  '23514', null,
  'un nom vide est refusé — absent veut dire « sans nom », pas « nommé rien »'
);

-- Une partie ne peut pas être tirée d'elle-même.
-- ⚠️ `min(uuid)` n'existe pas en Postgres : on prend une ligne par son ordre,
-- pas par un agrégat.
select throws_ok(
  $$ update public.match set derived_from = id
     where id = (select id from public.match order by created_at limit 1) $$,
  '23514', null,
  'une partie ne peut pas être tirée d''elle-même'
);

-- ---------------------------------------------------------------------------
-- Les contraintes d'un coup
-- ---------------------------------------------------------------------------
create or replace function pg_temp.a_move(m uuid, num integer default 1, ev jsonb default '[]')
returns void language sql as $$
  insert into public.match_move (match_id, n, scope, at, side, typed, events)
  values (m, num, 'local', now(), 'lower', 'lower endTurn', ev);
$$;

select lives_ok(
  $$ select pg_temp.a_move((select pg_temp.a_match())) $$,
  'un coup s''écrit'
);

select throws_ok(
  $$ select pg_temp.a_move((select pg_temp.a_match()), 0) $$,
  '23514', null,
  'un coup numéro zéro est refusé — on compte à partir de 1'
);

select throws_ok(
  $$ select pg_temp.a_move((select pg_temp.a_match()), 1, '{}') $$,
  '23514', null,
  'la réponse du moteur doit être une liste, même vide'
);

select throws_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ((select pg_temp.a_match()), 1, 'local', now(), 'lower', '', '[]') $$,
  '23514', null,
  'un coup sans ligne tapée est refusé — c''est elle qui fait foi'
);

select throws_ok(
  $$ select pg_temp.a_move('00000000-0000-0000-0000-000000000000'::uuid) $$,
  '23503', null,
  'un coup qui ne rattache à aucune partie est refusé'
);

-- Le même coup ne peut pas être écrit deux fois.
do $$
declare m uuid;
begin
  m := pg_temp.a_match();
  perform pg_temp.a_move(m, 7);
  create temporary table twice_tried (id uuid) on commit drop;
  insert into twice_tried values (m);
end $$;

select throws_ok(
  $$ select pg_temp.a_move((select id from twice_tried), 7) $$,
  '23505', null,
  'le même coup ne peut pas être écrit deux fois'
);

-- ---------------------------------------------------------------------------
-- Ce que la base fait toute seule
-- ---------------------------------------------------------------------------
select isnt_empty(
  $$ select created_at from public.match where created_at is not null $$,
  'la date de création se remplit toute seule'
);

-- Effacer une partie efface ses coups.
do $$
declare m uuid;
begin
  m := pg_temp.a_match();
  perform pg_temp.a_move(m, 1);
  perform pg_temp.a_move(m, 2);
  create temporary table to_erase (id uuid) on commit drop;
  insert into to_erase values (m);
end $$;

select is(
  (select count(*)::int from public.match_move where match_id = (select id from to_erase)),
  2,
  'la partie à effacer porte bien ses deux coups'
);

delete from public.match where id = (select id from to_erase);

select is(
  (select count(*)::int from public.match_move where match_id = (select id from to_erase)),
  0,
  'effacer une partie efface ses coups'
);

-- Le cas témoin : effacer un coup n'efface pas la partie.
do $$
declare m uuid;
begin
  m := pg_temp.a_match();
  perform pg_temp.a_move(m, 1);
  create temporary table kept (id uuid) on commit drop;
  insert into kept values (m);
end $$;

delete from public.match_move where match_id = (select id from kept);

select is(
  (select count(*)::int from public.match where id = (select id from kept)),
  1,
  'effacer un coup n''efface pas sa partie'
);

-- ---------------------------------------------------------------------------
-- Effacer une partie qui a une dérivée — CONSTAT 25
--
-- ⚠️ **Ce bloc posait une MOITIÉ de lien jusqu'au 2026-11-30**, et c'est pour
-- ça qu'il passait : seul `derived_from` était rempli, `derived_from_move`
-- restait nul, donc la clé étrangère pouvait vider le premier sans casser la
-- contrainte. La forme que l'application écrit — **les deux colonnes
-- remplies** — rendait l'effacement impossible. Les deux sont remplies ici.
--
-- Et ce qu'on attend n'est pas que le lien se vide : **il survit**, comme dans
-- les fichiers. Une fille qui oublie de quel coup elle est partie recompte ses
-- coups depuis les lignes de sa mère et crie au loup au premier rejeu.
-- ---------------------------------------------------------------------------
do $$
declare origin uuid; child uuid;
begin
  origin := pg_temp.a_match();
  child := pg_temp.a_match();
  update public.match set derived_from = origin, derived_from_move = 3 where id = child;
  create temporary table derived (origin uuid, child uuid) on commit drop;
  insert into derived values (origin, child);
end $$;

select is(
  (select derived_from from public.match where id = (select child from derived)),
  (select origin from derived),
  'une partie tirée d''une autre garde son lien'
);

select is(
  (select derived_from_move from public.match where id = (select child from derived)),
  3,
  'et le coup où elle a été tirée'
);

-- **C'est l'assertion qui manquait** : l'effacement lui-même doit marcher.
select lives_ok(
  $$ delete from public.match where id = (select origin from derived) $$,
  'effacer une partie qui a une dérivée est possible'
);

select is(
  (select count(*)::int from public.match where id = (select child from derived)),
  1,
  'effacer l''originale n''efface pas celle qui en est tirée'
);

select is(
  (select derived_from from public.match where id = (select child from derived)),
  (select origin from derived),
  'et la dérivée garde son lien — un identifiant qui ne désigne plus rien est une partie effacée'
);

select is(
  (select derived_from_move from public.match where id = (select child from derived)),
  3,
  'elle garde SURTOUT le coup où elle est partie : sans lui elle recompte les coups de sa mère'
);


-- ---------------------------------------------------------------------------
-- Les droits — LE TEST QUI COMPTE LE PLUS
-- ---------------------------------------------------------------------------
select is(
  (select relrowsecurity from pg_class where oid = 'public.match'::regclass),
  true,
  'RLS est activé sur les parties'
);

select is(
  (select relforcerowsecurity from pg_class where oid = 'public.match'::regclass),
  true,
  'RLS est FORCÉ sur les parties — sans ça le propriétaire y échappe'
);

select is(
  (select relrowsecurity from pg_class where oid = 'public.match_move'::regclass),
  true,
  'RLS est activé sur les coups'
);

select is(
  (select relforcerowsecurity from pg_class where oid = 'public.match_move'::regclass),
  true,
  'RLS est forcé sur les coups'
);

select is_empty(
  $$ select policyname from pg_policies where schemaname = 'public' and tablename in ('match', 'match_move') $$,
  'aucune politique n''ouvre ces tables : les écritures passent par le serveur'
);

set local role anon;

select throws_ok(
  $$ select count(*) from public.match $$,
  '42501', null,
  'un visiteur ne peut pas lire les parties'
);

select throws_ok(
  $$ select count(*) from public.match_move $$,
  '42501', null,
  'un visiteur ne peut pas lire les coups'
);

select throws_ok(
  $$ insert into public.match (scope, position, opening, seed, rules, cards, decks, engine)
     values ('local', 'd1:king@lower/hero', 'lower', 1, '{}', '[]', '{}', '0.36.0') $$,
  '42501', null,
  'un visiteur ne peut pas écrire une partie'
);

reset role;
set local role authenticated;

select throws_ok(
  $$ select count(*) from public.match $$,
  '42501', null,
  'un joueur connecté ne peut pas lire les parties non plus'
);

select throws_ok(
  $$ delete from public.match_move $$,
  '42501', null,
  'un joueur connecté ne peut pas effacer un coup'
);

reset role;

-- ---------------------------------------------------------------------------
-- Les lignes tapées — la source du rejeu (4.2)
-- ---------------------------------------------------------------------------

-- ⚠️ Une partie neuve n'a rien joué, et la colonne le dit toute seule : sans
-- le défaut, chaque insertion devrait penser à écrire `[]`.
insert into public.match (id, scope, position, opening, seed, rules, cards, decks, engine)
values ('00000000-0000-7000-8000-00000000beef', 'local', 'd1:king@lower/hero', 'lower', 1,
        '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, '0.0.0');

select is(
  (select played from public.match where id = '00000000-0000-7000-8000-00000000beef'),
  '[]'::jsonb,
  'une partie neuve a une liste de lignes vide, sans qu''on l''écrive'
);

-- Un objet n'est pas une liste de lignes : la contrainte le refuse plutôt que
-- de laisser une partie qu'aucun rejeu ne saurait lire.
select throws_ok(
  $$ update public.match set played = '{"by":"lower"}'::jsonb
     where id = '00000000-0000-7000-8000-00000000beef' $$,
  '23514', null,
  'les lignes tapées doivent être une liste'
);

-- ---------------------------------------------------------------------------
-- ⚠️ Un coup ne peut pas vivre dans un autre environnement que sa partie
-- (relecture du 2026-11-30, constat 18)
-- ---------------------------------------------------------------------------

select throws_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ('00000000-0000-7000-8000-00000000beef', 1, 'prod', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  '23503', null,
  'un coup « prod » sous une partie « local » est refusé'
);

select lives_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ('00000000-0000-7000-8000-00000000beef', 1, 'local', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  'le même coup dans le même environnement que sa partie passe'
);

-- ---------------------------------------------------------------------------
-- Les deux moitiés d'une dérivation vont ensemble (constat 2)
-- ---------------------------------------------------------------------------

select throws_ok(
  $$ update public.match set derived_from = '00000000-0000-7000-8000-00000000beef'
     where id = '00000000-0000-7000-8000-00000000beef' $$,
  '23514', null,
  'une partie ne peut pas être tirée d''elle-même'
);

select throws_ok(
  $$ insert into public.match (id, scope, position, opening, seed, rules, cards, decks, engine, derived_from_move)
     values ('00000000-0000-7000-8000-00000000cafe', 'local', 'd1:king@lower/hero', 'lower', 1,
             '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, '0.0.0', 3) $$,
  '23514', null,
  'un coup d''origine sans partie d''origine est refusé'
);

-- ⚠️ **L'AUTRE SENS, et il passait.** `derived_from_move >= 0` vaut **inconnu**
-- quand la colonne est nulle, et un `check` ne refuse que sur `false` : la
-- moitié de lien entrait. C'est cette ligne-là que le test de l'effacement
-- posait, d'où sa fausse réussite (constat 25).
select throws_ok(
  $$ insert into public.match (id, scope, position, opening, seed, rules, cards, decks, engine, derived_from)
     values ('00000000-0000-7000-8000-00000000dead', 'local', 'd1:king@lower/hero', 'lower', 1,
             '{}'::jsonb, '[]'::jsonb, '{}'::jsonb, '0.0.0', '00000000-0000-7000-8000-00000000beef') $$,
  '23514', null,
  'une partie d''origine sans le coup où elle a été quittée est refusée'
);

select * from finish();
rollback;
