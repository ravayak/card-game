-- Story 4.3.1 — LES DONNÉES QUE LE DÉPÔT LIVRE, et le seul endroit où elles
-- vivent.
--
-- Deux débuts de partie, et la partie du §11 du PRD. Elles ne changent jamais,
-- elles sont les mêmes sur toutes les machines, et **elles sont écrites ici**.
--
-- ## ⚠️ Pourquoi ce fichier existe
--
-- La story 4.3 s'appelle « Tout en base, plus rien en fichier » — et elle avait
-- laissé ces trois lignes dans deux dossiers de fichiers JSON, recopiés en base
-- par une commande, `npm run db:seed`. Les mots de l'utilisateur, le
-- 2026-12-02 : « les fichiers locaux doivent disparaitre », et « il faut un
-- fichier de seed dédié ».
--
-- Ce que ça a emporté avec soi : `packages/simulation/positions/`,
-- `packages/simulation/replays/`, la commande et son point d'entrée, son
-- calcul, le verbe `keep-as`, et les deux projets ordonnés de
-- `vitest.config.ts` qui n'existaient que pour empêcher cette commande
-- d'écrire pendant que les autres tests lisaient.
--
-- ## ⚠️ Pourquoi une migration, et pas `supabase/seed.sql`
--
-- `supabase/seed.sql` n'est joué que par un `supabase db reset` local. La
-- partie du §11 doit exister dans **tous** les environnements, donc elle
-- voyage par une migration — c'est aussi ce que la règle du dépôt dit déjà :
-- « Les données de départ sont des migrations (`seed_data_*`), pas un
-- `seed.sql`. »
--
-- ## Les deux environnements, dans le même fichier
--
-- Chaque ligne est écrite deux fois, une par `scope`. Les deux environnements
-- sont deux mondes séparés et le dépôt livre la même chose aux deux. C'est ce
-- que les clés primaires `(name, scope)` et `(id, scope)` permettent.
--
-- ## Ce qui n'est pas écrit à la main
--
-- Les valeurs ci-dessous ont été **produites par le code qui écrivait déjà ces
-- lignes** — `rowOfStart`, `rowOfMatch` et `idOfShipped`, lancés une fois sur
-- les fichiers du dépôt avant qu'ils ne soient supprimés. Aucune n'a été
-- recopiée à la main. L'identifiant de la partie livrée est une empreinte de
-- son nom, pliée à la forme d'un `uuid` de version 5 : le même nom donne
-- toujours le même identifiant.
--
-- `shipped = true` sur chaque ligne : c'est ce mot qui fait que la base refuse
-- qu'on joue sur cette partie ou qu'on change sa ligne.
--
-- Non-destructive : elle n'ajoute que des lignes, dans deux tables que la
-- migration d'avant vient de créer vides.
--
-- ⚠️ POURQUOI UNE SEULE DES QUATRE POSITIONS PORTE DES CATÉGORIES (story 4.10)
--
-- Depuis la story 4.10, une pièce dit ce qu'elle est — `/kind-shooter`,
-- `/kind-melee`, `/kind-caster`. Les positions d'`armies-deployed` les portent,
-- celles de `checkmate-in-the-corner` non, et ce n'est pas un oubli.
--
-- `armies-deployed` est le plateau que le DÉPLOIEMENT du §11 du PRD produit :
-- chaque pièce y vient d'une carte, et le moteur recopie sur elle ce que sa
-- carte imprime. La position est donc engendrée, et un test l'épingle —
-- « writes the very position this deployment produces, in both environments »,
-- dans `packages/cards/armies-deployed.test.ts`.
--
-- `checkmate-in-the-corner` est un mat ÉCRIT À LA MAIN, et ses pièces ne
-- viennent d'aucune carte : son `archer` y atteint 1 case puis 7, là où la carte
-- `archer` imprime 4 ; son `pikeman` tient une étoile de 1, là où la carte
-- imprime une croix. Leur écrire une catégorie serait inventer une donnée que
-- personne n'a décidée — et aucune règle n'en lit une dans ce mat : il n'y a ni
-- hauteur qui donne de la portée, ni carte qui filtre sur une catégorie.
--
-- Ce que ça veut dire pour la suite : le jour où une carte visera `shooter`,
-- l'« archer » de ce début de partie ne sera pas visé. C'est voulu, et c'est
-- écrit ici pour que personne ne le prenne pour un défaut.

insert into public.match_start (name, scope, position, opening, decks, seed, shipped) values
  ('armies-deployed', 'local', 'f3:name-fortress+blocks-sight+protects+range-up-1 d6:name-fortress+blocks-sight+protects+range-up-1 b1:archer-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-1/hero:hunter b2:scout-1@lower/cross:1/move-4/kind-melee c2:halberdier-1@lower/star:1/move-1/kind-melee e2:halberdier-2@lower/star:1/move-1/kind-melee d7:halberdier-3@upper/star:1/move-1/kind-melee f7:slinger-1@upper/forwardDiagonals:3:s/move-1/kind-shooter e8:mage@upper/move-1/hero:mage', 'upper', '{"lower":["retreat","second-wind","hunters-eye","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare"],"upper":["bolt","frost-chains","dispel","blink","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall"]}'::jsonb, 2026, true),
  ('checkmate-in-the-corner', 'local', 'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage', 'lower', '{"lower":["snare","bolt"],"upper":[]}'::jsonb, null, true),
  ('armies-deployed', 'prod', 'f3:name-fortress+blocks-sight+protects+range-up-1 d6:name-fortress+blocks-sight+protects+range-up-1 b1:archer-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-1/hero:hunter b2:scout-1@lower/cross:1/move-4/kind-melee c2:halberdier-1@lower/star:1/move-1/kind-melee e2:halberdier-2@lower/star:1/move-1/kind-melee d7:halberdier-3@upper/star:1/move-1/kind-melee f7:slinger-1@upper/forwardDiagonals:3:s/move-1/kind-shooter e8:mage@upper/move-1/hero:mage', 'upper', '{"lower":["retreat","second-wind","hunters-eye","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare"],"upper":["bolt","frost-chains","dispel","blink","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall"]}'::jsonb, 2026, true),
  ('checkmate-in-the-corner', 'prod', 'a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage', 'lower', '{"lower":["snare","bolt"],"upper":[]}'::jsonb, null, true);

insert into public.match (shipped, id, scope, position, opening, seed, engine, name, played, rules, cards, decks, derived_from, derived_from_move) values
  (true, 'ca6cdf78-bd1f-5f51-858a-2a3831e8d81b', 'local', 'f3:name-fortress+blocks-sight+protects+range-up-1 d6:name-fortress+blocks-sight+protects+range-up-1 b1:archer-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-1/hero:hunter b2:scout-1@lower/cross:1/move-4/kind-melee c2:halberdier-1@lower/star:1/move-1/kind-melee e2:halberdier-2@lower/star:1/move-1/kind-melee d7:halberdier-3@upper/star:1/move-1/kind-melee f7:slinger-1@upper/forwardDiagonals:3:s/move-1/kind-shooter e8:mage@upper/move-1/hero:mage', 'upper', 2026, '0.36.0', 'le mat du §11 du PRD', '[{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d7:d6"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:b1:c1"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f7:f6"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:c1:d2"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d6:d5"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:d2:e3"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d5:d4"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e3:e4"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"playCard:blink:g8"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e2:e3"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d4:d3"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e3:f4"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"attack:d3:c2"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:f4:g5"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f6:f5"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:g5:g6"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f5:f4"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:g6:g7"},{"by":"lower","action":"endTurn"}]'::jsonb, '{"colors":["white","blue","black","green","red"],"crystalCap":10,"activationsPerTurn":1,"drawPerTurn":1,"heroSpeed":1,"homeZoneDepth":2,"genericCrystals":18,"handSize":4,"cascadeCap":64,"shelterRanks":[3],"shelterRangeBonus":1,"shelterName":"fortress","drawAfterTurnsWithoutAttack":50}'::jsonb, '[{"id":"archer","v":1},{"id":"scout","v":1},{"id":"halberdier","v":1},{"id":"slinger","v":1},{"id":"retreat","v":1},{"id":"second-wind","v":1},{"id":"hunters-eye","v":1},{"id":"precision-shot","v":1},{"id":"push-back","v":1},{"id":"snare","v":1},{"id":"bolt","v":1},{"id":"frost-chains","v":1},{"id":"dispel","v":1},{"id":"blink","v":1},{"id":"swap","v":1},{"id":"force-wall","v":1},{"id":"wildfire","v":1}]'::jsonb, '{"lower":["retreat","second-wind","hunters-eye","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare"],"upper":["bolt","frost-chains","dispel","blink","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall"]}'::jsonb, null, null),
  (true, 'ca6cdf78-bd1f-5f51-858a-2a3831e8d81b', 'prod', 'f3:name-fortress+blocks-sight+protects+range-up-1 d6:name-fortress+blocks-sight+protects+range-up-1 b1:archer-1@lower/ray:4:n/move-1/kind-shooter d1:hunter@lower/move-1/hero:hunter b2:scout-1@lower/cross:1/move-4/kind-melee c2:halberdier-1@lower/star:1/move-1/kind-melee e2:halberdier-2@lower/star:1/move-1/kind-melee d7:halberdier-3@upper/star:1/move-1/kind-melee f7:slinger-1@upper/forwardDiagonals:3:s/move-1/kind-shooter e8:mage@upper/move-1/hero:mage', 'upper', 2026, '0.36.0', 'le mat du §11 du PRD', '[{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d7:d6"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:b1:c1"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f7:f6"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:c1:d2"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d6:d5"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:d2:e3"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d5:d4"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e3:e4"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"playCard:blink:g8"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e2:e3"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:d4:d3"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:e3:f4"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"attack:d3:c2"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:f4:g5"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f6:f5"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:g5:g6"},{"by":"lower","action":"endTurn"},{"by":"upper","action":"consecrate:blue"},{"by":"upper","action":"move:f5:f4"},{"by":"upper","action":"endTurn"},{"by":"lower","action":"consecrate:white"},{"by":"lower","action":"move:g6:g7"},{"by":"lower","action":"endTurn"}]'::jsonb, '{"colors":["white","blue","black","green","red"],"crystalCap":10,"activationsPerTurn":1,"drawPerTurn":1,"heroSpeed":1,"homeZoneDepth":2,"genericCrystals":18,"handSize":4,"cascadeCap":64,"shelterRanks":[3],"shelterRangeBonus":1,"shelterName":"fortress","drawAfterTurnsWithoutAttack":50}'::jsonb, '[{"id":"archer","v":1},{"id":"scout","v":1},{"id":"halberdier","v":1},{"id":"slinger","v":1},{"id":"retreat","v":1},{"id":"second-wind","v":1},{"id":"hunters-eye","v":1},{"id":"precision-shot","v":1},{"id":"push-back","v":1},{"id":"snare","v":1},{"id":"bolt","v":1},{"id":"frost-chains","v":1},{"id":"dispel","v":1},{"id":"blink","v":1},{"id":"swap","v":1},{"id":"force-wall","v":1},{"id":"wildfire","v":1}]'::jsonb, '{"lower":["retreat","second-wind","hunters-eye","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare","retreat","hunters-eye","second-wind","precision-shot","push-back","snare"],"upper":["bolt","frost-chains","dispel","blink","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall","wildfire","bolt","dispel","frost-chains","swap","force-wall"]}'::jsonb, null, null);

