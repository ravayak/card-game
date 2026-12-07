-- Story 4.4 — Les cartes dans la base.
--
-- La dernière chose que l'application lisait encore dans un fichier. Elle
-- ferme l'Epic 4, et elle est un préalable à l'Epic 5 : le serveur Colyseus et
-- le navigateur devront lire leurs cartes ailleurs que sur un disque.
--
-- ## ⚠️ Le dépôt reste la source — tranché par l'utilisateur le 2026-12-06
--
-- `packages/cards/` est ce qu'on relit en revue, compare et corrige. Cette
-- table en est une COPIE, posée par la migration de seed qui suit celle-ci.
-- Le jour où les deux divergent, c'est le dépôt qui a raison.
--
-- ## ⚠️ Une carte ne se modifie jamais
--
-- On en écrit une version de plus : `archer/2.json` à côté de `archer/1.json`.
-- La clé primaire `(scope, id, v)` le tient, et une partie déjà jouée garde
-- les versions avec lesquelles elle a été jouée — c'est ce que `SavedCards`
-- écrit depuis la 4.1.4.
--
-- Rien n'est destructif ici : la table n'existait pas.
--
-- ## ⚠️ Pourquoi pas les colonnes d'une table synchronisée
--
-- Pas de `id` uuid, pas de `updated_at`, pas de `deleted` : ces colonnes
-- servent à Legend State, et **le navigateur ne lit pas cette table**. Les
-- deux pages qui montrent des cartes sont des composants SERVEUR, et elles
-- passent sans compte — une collection `customSynced` attend une session et
-- les fermerait. L'écart est déclaré dans la story avant de coder, au §1
-- pour les colonnes absentes et au §5 pour le navigateur ;
-- les colonnes viendront avec les comptes, à l'Epic 6, le jour où le
-- navigateur lira pour de bon. Les poser aujourd'hui serait quatre colonnes
-- que personne ne lit et qu'aucun test ne tient.
--
-- La clé primaire est donc **naturelle**, `(scope, id, v)` : elle est ce
-- qu'on demande — « la carte archer, version 2, en local » —, elle sert les
-- trois questions du `CardStore` sans index de plus, et elle ne fragmente
-- rien, les insertions arrivant groupées par environnement.

-- ---------------------------------------------------------------------------
-- La table
-- ---------------------------------------------------------------------------
create table public.card (
  -- L'environnement, comme sur les trois tables de la 4.2 et de la 4.3.
  -- Demandé par l'utilisateur le 2026-11-29 : « on aura une colonne scope
  -- partout dans chaque table ». Ici elle a un emploi précis : essayer une
  -- carte neuve en `local` avant de la faire entrer en `prod`.
  scope      public.scope not null,

  -- L'identifiant de la carte — `archer`. C'est le nom de son dossier dans
  -- `packages/cards/`, et la clé que le moteur manipule.
  id         text         not null,

  -- Sa version — 1, 2, 3… C'est le nom de son fichier, `archer/2.json`, et
  -- avec `id` elle forme le `CardRef` qu'une partie écrit sous `cards`.
  v          integer      not null,

  -- La carte elle-même, le contenu exact du fichier. Le moteur la reçoit
  -- telle quelle : il ne sait pas d'où elle vient, et c'est ADR-02.
  body       jsonb        not null,

  created_at timestamptz  not null default now(),

  -- ⚠️ LA CLÉ EST LE TRIPLET. Deux environnements sont deux mondes séparés —
  -- la même carte y vit en double, comme la même partie livrée avec le jeu —,
  -- et deux versions d'une carte sont deux lignes.
  primary key (scope, id, v),

  constraint card_id_not_empty  check (length(id) > 0),
  constraint card_v_is_positive check (v > 0),
  -- Le corps est un objet JSON, pas une liste ni un nombre. Sans ça, une ligne
  -- de seed mal écrite ne se verrait qu'à la lecture, dans le moteur.
  constraint card_body_is_object check (jsonb_typeof(body) = 'object'),
  -- ⚠️ ET IL PORTE SON PROPRE IDENTIFIANT. Une ligne dont le `body` dit
  -- `pikeman` sous l'identifiant `archer` donnerait une carte que personne ne
  -- retrouve : `cardCalled('archer', …)` la trouverait, et le moteur lirait un
  -- piquier. C'est exactement la faute qu'un seed engendré peut commettre.
  constraint card_body_carries_its_id check (body->>'id' = id)
);

-- La question que `latest(ids)` pose : la plus grande version de chaque carte
-- demandée, dans un environnement. La clé primaire la sert déjà — `(scope, id,
-- v)` est un index, et `v` y est le dernier terme —, donc aucun index de plus.

-- ---------------------------------------------------------------------------
-- Qui a le droit de quoi
--
-- **Écrire : personne.** Les cartes entrent par la migration de seed, jouée
-- par `db:reset`. C'est ce qui tient « on ne modifie jamais une carte » :
-- aucun chemin de l'application ne peut l'écrire, même par erreur.
--
-- **Lire : `authenticated`.** Décision D16 de la story, tranchée le
-- 2026-12-01 : les droits sont provisoires, les joueurs sont identifiés par
-- une session anonyme, et tout sera revu à la mise en ligne. Une carte n'est
-- pas un secret — c'est le jeu, imprimé sur un carton.
--
-- ⚠️ **`anon` n'a rien**, et c'est le modèle d'Ecalis pour une table de
-- référence : `20260919100100_security_reference_tables_read_only.sql`.
--
-- ⚠️ **Le serveur, lui, lit avec la clé de service**, qui contourne RLS —
-- c'est par là que `/simulation` et `/cards` lisent aujourd'hui, et elles
-- n'ont pas de session.
-- ---------------------------------------------------------------------------
alter table public.card enable row level security;
alter table public.card force  row level security;

revoke all on public.card from anon, authenticated;
grant select on public.card to authenticated;

-- ⚠️ **Une politique dit SA COMMANDE.** Sans `for select`, elle vaudrait
-- `for all` — c'est la faute réelle SEC-038 d'Ecalis, où n'importe qui
-- pouvait supprimer le référentiel.
create policy card_is_read_by_anyone_signed_in on public.card
  for select to authenticated
  using (true);

comment on table public.card is
  'Une carte, à une version. Copie de packages/cards/, posée par la migration de seed. Story 4.4.';
comment on column public.card.body is
  'La carte elle-même, le contenu exact de son fichier. Le moteur la reçoit telle quelle (ADR-02).';
comment on column public.card.v is
  'Sa version. On ne modifie jamais une carte : on en écrit une de plus.';
