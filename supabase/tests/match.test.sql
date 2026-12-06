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
select plan(98);

-- ---------------------------------------------------------------------------
-- Les deux tables sont là, avec leurs colonnes
-- ---------------------------------------------------------------------------
select has_table('public', 'match', 'la table des parties existe');
select has_table('public', 'match_move', 'la table des coups existe');

select columns_are(
  'public', 'match',
  array['id', 'scope', 'name', 'position', 'opening', 'seed', 'rules', 'cards',
        'decks', 'played', 'engine', 'derived_from', 'derived_from_move',
        'shipped', 'demo', 'created_at', 'updated_at'],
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
-- ⚠️ **Le couple, pas l'identifiant seul** (4.3) : les deux environnements
-- sont deux mondes, et la même partie de démonstration vit dans les deux.
select col_is_pk('public', 'match', array['id', 'scope'],
  'une partie est identifiée par son id ET son environnement');
-- ⚠️ **Avec l'environnement** (relecture du 2026-12-01, constat 11) : la même
-- partie de démonstration vit dans les deux, donc son premier coup aussi.
select col_is_pk('public', 'match_move', array['match_id', 'n', 'scope'],
  'un coup est identifié par sa partie, son numéro ET son environnement');

-- ⚠️ DEUX colonnes, pas une : un coup vit dans le même environnement que sa
-- partie, sans quoi un coup `prod` sous une partie `local` serait possible — et
-- invisible, puisque toute lecture filtre sur l'environnement.
select col_is_fk('public', 'match_move', array['match_id', 'scope'],
  'un coup appartient à une partie, DANS LE MÊME environnement');
-- ⚠️ **ET `derived_from` N'EN EST PAS UNE** (constat 25). Ce lien est de
-- l'histoire : « cette partie vient de celle-là » reste vrai quand l'originale
-- est effacée. Une clé étrangère obligeait à choisir entre emporter les
-- dérivées, interdire l'effacement, et leur faire perdre de quel coup elles
-- sont parties — les trois sont faux. *(Cette ligne ajoutait « et les
-- fichiers n'en font aucun », un argument au présent sur un support supprimé
-- par la 4.3.1 — retiré le 2026-12-04, constat 54.)*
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
-- Un début de partie — story 4.3
--
-- ⚠️ CE N'EST PAS UNE PARTIE : rien n'y a été joué, et son nom est sa clé —
-- c'est lui qu'on tape après `start-game-from`.
-- ---------------------------------------------------------------------------
select has_table('public', 'match_start', 'la table des débuts de partie existe');

select columns_are(
  'public', 'match_start',
  array['name', 'scope', 'position', 'opening', 'decks', 'seed', 'shipped', 'created_at', 'updated_at'],
  'un début de partie porte exactement ces colonnes — ni coups, ni cartes, ni réglages'
);

select col_is_pk('public', 'match_start', array['name', 'scope'],
  'son NOM fait sa clé, avec l''environnement — pas un identifiant');

-- ⚠️ La graine est FACULTATIVE : `checkmate-in-the-corner` n'en porte pas, et
-- une partie commencée de là en tire une neuve.
select col_is_null('public', 'match_start', 'seed',
  'un début de partie peut n''avoir aucune graine');

-- ⚠️ **Un nom que le seed n'écrit pas, et l'environnement `prod`** (relecture
-- du 2026-12-01, bloquant 1). Ces deux insertions employaient
-- `checkmate-in-the-corner` et `armies-deployed` dans `local` — exactement les
-- deux lignes que **la migration de seed** pose *(4.3.1 ; une commande les
-- posait jusque-là)*. La clé est `(name, scope)`, donc `db:reset` puis
-- `db:test` était **rouge** pour quiconque suivait la documentation.
select lives_ok(
  $$ insert into public.match_start (name, scope, position, opening, decks)
     values ('a-start-with-no-seed', 'prod', 'd1:king@lower/hero', 'lower', '{}'::jsonb) $$,
  'et il s''écrit sans elle'
);

select throws_ok(
  $$ insert into public.match_start (name, scope, position, opening, decks, seed)
     values ('Pas Un Nom', 'local', 'd1:king@lower/hero', 'lower', '{}'::jsonb, 1) $$,
  '23514', null,
  'un nom qui ne se tape pas après start-game-from est refusé'
);

select lives_ok(
  $$ insert into public.match_start (name, scope, position, opening, decks, seed)
     values ('a-start-of-this-test', 'prod', 'd1:king@lower/hero', 'lower', '{}'::jsonb, 2026) $$,
  'un début de partie bien formé est accepté'
);

select is(
  (select count(*)::int from public.match_start where scope = 'local' and name = 'a-start-of-this-test'),
  0,
  'et il ne se voit pas dans l''autre environnement'
);

-- ---------------------------------------------------------------------------
-- ⚠️ CE QUI DISTINGUE UN DÉBUT LIVRÉ D'UN DÉBUT À SOI — stories 4.3 et 4.3.1
--
-- La colonne `shipped`. Elle est née le 2026-12-02 parce qu'une commande de
-- seed effaçait **tous** les débuts de l'environnement avant de réécrire les
-- siens — ceux que l'utilisateur avait gardés avec `save-position` y compris, mesuré
-- le même jour. **Cette commande n'existe plus** *(4.3.1)* : ce que le dépôt
-- livre est posé par une migration, qui insère et n'efface rien. Le mot reste,
-- et il sert maintenant aux trois déclencheurs qui refusent qu'on touche à ce
-- que le jeu livre.
--
-- Les cinq tests qui suivent épinglent la colonne, son défaut, et le
-- déclencheur qui refuse qu'on touche à un début livré *(4.3.1)*.
-- ---------------------------------------------------------------------------
select is(
  (select shipped from public.match_start where name = 'a-start-of-this-test' and scope = 'prod'),
  false,
  'un début de partie écrit sans rien dire N''EST PAS livré avec le jeu'
);

select lives_ok(
  $$ insert into public.match_start (name, scope, position, shipped)
     values ('a-start-the-game-ships', 'prod', 'd1:king@lower/hero', true) $$,
  'la migration de seed, elle, pose le mot'
);

-- ⚠️ **ON N'EFFACE PAS CE QUE LE JEU LIVRE** *(4.3.1)*. `delete-position` le
-- faisait sans rien dire, et la base divergeait du dépôt jusqu'au prochain
-- `db:reset`.
select throws_ok(
  $$ delete from public.match_start where scope = 'prod' and name = 'a-start-the-game-ships' $$,
  '23514', null,
  'effacer un début de partie livré avec le jeu est refusé'
);

select throws_ok(
  $$ update public.match_start set position = 'a1:king@lower/hero'
     where scope = 'prod' and name = 'a-start-the-game-ships' $$,
  '23514', null,
  'et le changer aussi'
);

-- Le cas témoin : le début de partie de l'utilisateur, lui, s'efface.
select lives_ok(
  $$ delete from public.match_start where scope = 'prod' and name = 'a-start-of-this-test' $$,
  'un début de partie qu''on a gardé soi-même s''efface'
);

-- ---------------------------------------------------------------------------
-- On ne joue pas sur une partie livrée avec le jeu — story 4.3
-- ---------------------------------------------------------------------------
do $$
declare comes_with_the_game uuid; mine uuid;
begin
  comes_with_the_game := pg_temp.a_match();
  mine := pg_temp.a_match();
  update public.match set shipped = true where id = comes_with_the_game;
  create temporary table given (shipped uuid, mine uuid) on commit drop;
  insert into given values (comes_with_the_game, mine);
end $$;

select throws_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ((select shipped from given), 1, 'local', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  '23514', null,
  'un coup ajouté à une partie livrée avec le jeu est refusé'
);

select lives_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ((select mine from given), 1, 'local', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  'le cas témoin : sur une partie à soi, le même coup passe'
);

select is(
  (select shipped from public.match where id = (select mine from given)),
  false,
  'une partie qu''on joue n''est pas livrée avec le jeu'
);


-- ⚠️ **Et la LIGNE d'une partie livrée ne se change pas non plus** — constat 10.
do $$
declare mine uuid;
begin
  mine := pg_temp.a_match();
  update public.match set shipped = true where id = mine;
  create temporary table given_shipped (id uuid) on commit drop;
  insert into given_shipped values (mine);
end $$;

select throws_ok(
  $$ update public.match set name = 'le mien' where id = (select id from given_shipped) $$,
  '23514', null,
  'renommer une partie livrée avec le jeu est refusé'
);

-- ⚠️ **ET ON NE L'EFFACE PAS NON PLUS** *(4.3.1, constat 8 de la relecture)*.
-- Le déclencheur ne couvrait que `update`, et ce test-là disait l'inverse : il
-- s'appelait « le seed peut la reposer, parce qu'il l'efface d'abord », pour
-- une commande de seed qui n'existe plus. La migration de seed insère et ne
-- modifie rien.
select throws_ok(
  $$ delete from public.match where id = (select id from given_shipped) $$,
  '23514', null,
  'effacer une partie livrée avec le jeu est refusé'
);

select is(
  (select count(*)::int from public.match where id = (select id from given_shipped)),
  1,
  'ET ELLE EST TOUJOURS LÀ'
);

-- Le cas témoin : une partie à nous, elle, s'efface.
select lives_ok(
  $$ delete from public.match where id = (select mine from given) $$,
  'une partie qu''on joue s''efface'
);


-- ---------------------------------------------------------------------------
-- Une partie de démonstration — story 4.3.3
--
-- ⚠️ **Elle n'est pas une partie livrée, et c'est TOUT l'enjeu de ces huit
-- tests** : on ne joue pas dessus, mais on la renomme, on la démarque et on
-- l'efface. Un seul déclencheur partagé avec `shipped` ferait les deux faux.
-- ---------------------------------------------------------------------------
do $$
declare shown uuid;
begin
  shown := pg_temp.a_match();
  update public.match set demo = true, name = 'le mat du PRD' where id = shown;
  create temporary table given_demo (id uuid) on commit drop;
  insert into given_demo values (shown);
end $$;

select throws_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ((select id from given_demo), 1, 'local', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  '23514', null,
  'un coup ajouté à une partie de démonstration est refusé'
);

select lives_ok(
  $$ update public.match set name = 'un autre nom' where id = (select id from given_demo) $$,
  'mais on la renomme — ce qu''une partie livrée ne permet pas'
);

select lives_ok(
  $$ update public.match set demo = false where id = (select id from given_demo) $$,
  'et on la démarque — décision A du 2026-12-06'
);

select lives_ok(
  $$ insert into public.match_move (match_id, n, scope, at, side, typed, events)
     values ((select id from given_demo), 1, 'local', now(), 'lower', 'lower endTurn', '[]'::jsonb) $$,
  'démarquée, elle se joue de nouveau'
);

select lives_ok(
  $$ delete from public.match where id = (select id from given_demo) $$,
  'et elle s''efface — décision D'
);

-- ⚠️ **Le nom est obligatoire** *(décision B)*, et c'est la base qui le tient,
-- pas seulement le verbe : marquer une partie sans nom est refusé, dans les
-- deux sens — en posant la marque, et en retirant le nom d'une démonstration.
do $$
declare nameless uuid;
begin
  nameless := pg_temp.a_match();
  create temporary table given_nameless (id uuid) on commit drop;
  insert into given_nameless values (nameless);
end $$;

select is(
  (select name from public.match where id = (select id from given_nameless)),
  null,
  'le cas témoin : cette partie-là n''a pas de nom'
);

select throws_ok(
  $$ update public.match set demo = true where id = (select id from given_nameless) $$,
  '23514', null,
  'marquer comme démonstration une partie sans nom est refusé'
);

select lives_ok(
  $$ update public.match set demo = true, name = 'avec un nom' where id = (select id from given_nameless) $$,
  'avec un nom, la même marque passe'
);

select throws_ok(
  $$ update public.match set name = null where id = (select id from given_nameless) $$,
  '23514', null,
  'et on ne retire pas son nom à une démonstration'
);

-- ---------------------------------------------------------------------------
-- CE QUE LA MIGRATION DE SEED A POSÉ — story 4.3.1
--
-- ⚠️ **Les seuls tests du fichier qui ne créent pas leurs propres lignes.** Ils
-- lisent ce que `20261129120100_seed_data_matches.sql` a écrit, et c'est le
-- critère de fin n° 4 de la story : « des tests qui lisent ce que la migration
-- a posé ». Sans eux, une migration de seed vidée laisserait les 86 autres
-- tests verts *(relecture passe 1, constat 12)*.
--
-- Ils comptent, ils ne nomment pas : ajouter un début de partie livré est une
-- ligne de migration, et personne n'ira corriger un test qui épingle « deux ».
-- ---------------------------------------------------------------------------
select ok(
  (select count(*) from public.match_start where shipped and scope = 'local') > 0,
  'la migration de seed a posé au moins un début de partie livré avec le jeu'
);

select ok(
  (select count(*) from public.match where shipped and scope = 'local') > 0,
  'et au moins une partie livrée avec le jeu'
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
