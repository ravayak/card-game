-- Story 4.4 — les cartes dans la base, testées en pgTAP.
--
-- Exigé par l'utilisateur le 2026-11-29 : « TOUT doit être testé via pgtap dès
-- lors qu'on travaille avec notre base postgres ».
--
-- ⚠️ Deux familles comptent ici, et elles ne disent pas la même chose :
--
--   - **les droits** : une carte se lit, et ne s'écrit par personne. C'est ce
--     qui tient la règle « on ne modifie jamais une carte » ailleurs que dans
--     un commentaire ;
--   - **ce qu'une ligne doit porter** : un corps qui ment sur son identifiant
--     donnerait une carte que personne ne retrouve, et le moteur lirait autre
--     chose que ce que la partie nomme.

begin;
select plan(22);

-- ---------------------------------------------------------------------------
-- La table est là, avec ses colonnes et sa clé
-- ---------------------------------------------------------------------------
select has_table('public', 'card', 'la table des cartes existe');

select columns_are(
  'public', 'card',
  array['scope', 'id', 'v', 'body', 'created_at'],
  'une carte porte exactement ces colonnes'
);

select col_is_pk(
  'public', 'card', array['scope', 'id', 'v'],
  'la clé est le triplet : deux environnements sont deux mondes, et deux versions deux lignes'
);

-- ---------------------------------------------------------------------------
-- Ce qu'une ligne doit porter
-- ---------------------------------------------------------------------------
-- ⚠️ **Une carte inventée, pas une du seed.** Le seed a déjà posé les 38 du
-- dépôt dans les deux environnements : réemployer `archer` ferait échouer la
-- première insertion pour une raison qui n'a rien à voir avec ce qu'on teste.
select lives_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('local', 'a-card-of-this-test', 1, '{"id":"a-card-of-this-test","cost":{"generic":3}}'::jsonb) $$,
  'une carte bien écrite entre'
);

select is(
  (select body->>'id' from public.card where scope = 'local' and id = 'a-card-of-this-test' and v = 1),
  'a-card-of-this-test',
  'et on la relit telle quelle'
);

select lives_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('local', 'a-card-of-this-test', 2, '{"id":"a-card-of-this-test","cost":{"generic":4}}'::jsonb) $$,
  'une version de plus est une ligne de plus — on ne modifie jamais une carte'
);

select is(
  (select max(v)::int from public.card where scope = 'local' and id = 'a-card-of-this-test'),
  2,
  'et c''est la plus grande version que `latest` demandera'
);

select lives_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('prod', 'a-card-of-this-test', 1, '{"id":"a-card-of-this-test","cost":{"generic":3}}'::jsonb) $$,
  'la même carte vit dans les deux environnements'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('local', 'a-card-of-this-test', 1, '{"id":"a-card-of-this-test"}'::jsonb) $$,
  '23505', null,
  'mais pas deux fois la même version dans le même environnement'
);

-- ⚠️ **La faute qu'un seed engendré peut commettre** : la ligne dit `archer`,
-- le corps dit autre chose. `cardCalled('archer', …)` la trouverait, et le
-- moteur lirait un piquier.
select throws_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('local', 'escort', 1, '{"id":"pikeman"}'::jsonb) $$,
  '23514', null,
  'un corps qui ment sur son identifiant est refusé'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body) values ('local', '', 1, '{"id":""}'::jsonb) $$,
  '23514', null,
  'un identifiant vide est refusé'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body) values ('local', 'bolt', 0, '{"id":"bolt"}'::jsonb) $$,
  '23514', null,
  'une version zéro est refusée : les fichiers commencent à 1'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body) values ('local', 'bolt', 1, '[]'::jsonb) $$,
  '23514', null,
  'un corps qui n''est pas un objet est refusé'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('nowhere', 'bolt', 1, '{"id":"bolt"}'::jsonb) $$,
  '23514', null,
  'un environnement inconnu est refusé'
);

-- ---------------------------------------------------------------------------
-- Ce que le seed a posé
-- ---------------------------------------------------------------------------
select ok(
  (select count(*) from public.card where scope = 'local' and id = 'snare') > 0,
  'le seed a posé les cartes du dépôt en local'
);

select ok(
  (select count(*) from public.card where scope = 'prod' and id = 'snare') > 0,
  'et en prod : une carte doit exister partout, sinon il n''y a rien à jouer'
);

select is(
  (select count(distinct id)::int from public.card where scope = 'local'),
  (select count(distinct id)::int from public.card where scope = 'prod'),
  'les deux environnements portent les mêmes cartes'
);

-- ---------------------------------------------------------------------------
-- Les droits — LE TEST QUI COMPTE LE PLUS
-- ---------------------------------------------------------------------------
select is(
  (select relrowsecurity from pg_class where oid = 'public.card'::regclass),
  true,
  'RLS est activé sur les cartes'
);

select is(
  (select relforcerowsecurity from pg_class where oid = 'public.card'::regclass),
  true,
  'RLS est FORCÉ — sans ça le propriétaire y échappe'
);

set local role anon;

select throws_ok(
  $$ select count(*) from public.card $$,
  '42501', null,
  'un visiteur sans compte ne lit pas les cartes'
);

reset role;
set local role authenticated;

-- Le cas témoin de celui du dessus **et** de celui du dessous : la lecture
-- passe, et elle seule.
select lives_ok(
  $$ select count(*) from public.card $$,
  'un joueur connecté les lit — c''est le jeu, pas un secret'
);

select throws_ok(
  $$ insert into public.card (scope, id, v, body)
     values ('local', 'wyvern', 1, '{"id":"wyvern"}'::jsonb) $$,
  '42501', null,
  'mais il n''en écrit aucune : une carte entre par une migration, et par rien d''autre'
);

reset role;

select * from finish();
rollback;
