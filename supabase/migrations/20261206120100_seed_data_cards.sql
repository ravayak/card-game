-- Story 4.4 — les cartes du dépôt, posées en base.
--
-- ⚠️ **CE FICHIER EST ENGENDRÉ.** Il s'écrit par `npm run write-card-seed`,
-- qui lit `packages/cards/` — la source — et depuis la branche `main`
-- seulement. On ne le modifie pas à la main : on corrige la carte dans son
-- dossier, et on relance la commande.
--
-- ⚠️ **Il se RÉÉCRIT EN PLACE**, toujours sous le même nom. Un nom horodaté
-- en fabriquait un de plus à chaque exécution, et `db:reset` cassait sur le
-- second : `duplicate key … card_pkey`. C'est aussi la règle du dépôt tant
-- qu'il n'y a pas de production — on réécrit une migration, on n'en empile pas.
--
-- 39 cartes, 42 versions × 2 environnements.
--
-- ⚠️ **Toutes les versions**, pas seulement la courante : une partie rejouée
-- demande la version avec laquelle elle a été jouée, et `read()` refuse de
-- répondre si elle manque.
--
-- ⚠️ **Non destructif** : il insère, et rien d'autre. La clé primaire
-- `(scope, id, v)` refuse une seconde ligne pour la même version.

insert into public.card (scope, id, v, body) values
  ('local', 'anointing', 1, '{"id":"anointing","heroClass":"priest","cost":{"white":1},"spell":{"choices":[{"what":"unit","whose":"friend","from":"hero","range":4}],"effects":[{"does":"armor","to":0,"count":1}]}}'::jsonb),
  ('local', 'archer', 1, '{"id":"archer","cost":{"generic":3},"unit":{"coverage":{"shape":"ray","range":4},"speed":1}}'::jsonb),
  ('local', 'arquebusier', 1, '{"id":"arquebusier","cost":{"generic":3},"unit":{"coverage":{"shape":"cone","range":2},"speed":2}}'::jsonb),
  ('local', 'awaken', 1, '{"id":"awaken","heroClass":"druid","cost":{"white":6},"unit":{"coverage":{"shape":"cross","range":1},"armor":1},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"wood"}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"}}]}}'::jsonb),
  ('local', 'awaken', 2, '{"id":"awaken","heroClass":"druid","cost":{"white":6},"unit":{"coverage":{"shape":"cross","range":1},"speed":1,"armor":3},"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"}}]}}'::jsonb),
  ('local', 'awaken', 3, '{"id":"awaken","heroClass":"druid","cost":{"green":6},"brings":["tree"],"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"},"card":"tree"}]}}'::jsonb),
  ('local', 'banneret', 1, '{"id":"banneret","cost":{"generic":3},"unit":{"speed":1,"gives":{"speed":1}}}'::jsonb),
  ('local', 'bark', 1, '{"id":"bark","heroClass":"druid","cost":{"white":2},"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"armor","to":0,"count":1,"zone":{"what":"unit","whose":"friend","shape":"star","range":1}}]}}'::jsonb),
  ('local', 'bastion', 1, '{"id":"bastion","cost":{"generic":3},"unit":{"coverage":{"shape":"cross","range":2}}}'::jsonb),
  ('local', 'blink', 1, '{"id":"blink","heroClass":"mage","cost":{"blue":4},"spell":{"choices":[{"what":"square","from":"hero","range":3,"must":["empty","uncontrolled"]}],"effects":[{"does":"teleport","who":"hero","to":0}]}}'::jsonb),
  ('local', 'bolt', 1, '{"id":"bolt","heroClass":"mage","cost":{"blue":3},"spell":{"choices":[{"what":"unit","whose":"enemy","role":"minion","from":"hero","range":4,"sight":false}],"effects":[{"does":"kill","what":0}]}}'::jsonb),
  ('local', 'chamberlain', 1, '{"id":"chamberlain","cost":{"generic":2},"unit":{"speed":1,"power":{"choices":[],"effects":[{"does":"discard"}]}}}'::jsonb),
  ('local', 'confessor', 1, '{"id":"confessor","cost":{"generic":3},"unit":{"speed":1,"power":{"choices":[{"what":"square","from":"self","range":1,"must":["empty"]}],"effects":[{"does":"hold","change":{"does":"freed"},"on":0,"turns":2}]}}}'::jsonb),
  ('local', 'cycle', 1, '{"id":"cycle","heroClass":"druid","cost":{"white":3},"unit":{"coverage":{"shape":"cross","range":1},"speed":1},"spell":{"choices":[],"effects":[{"does":"watch","turns":4,"trigger":{"when":"killed","does":{"choices":[{"what":"unit","from":"event","range":0,"whose":"friend"},{"what":"square","from":0,"range":0}],"effects":[{"does":"watch","where":1,"turns":3,"trigger":{"when":"turnBegan","does":{"choices":[{"what":"square","from":"event","range":0},{"what":"square","from":0,"range":0,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}}]}}'::jsonb),
  ('local', 'dispel', 1, '{"id":"dispel","heroClass":"mage","cost":{"blue":1},"spell":{"choices":[{"what":"unit","whose":"enemy"}],"effects":[{"does":"hold","change":{"does":"controlsNothing"},"on":0,"turns":1}]}}'::jsonb),
  ('local', 'escort', 1, '{"id":"escort","cost":{"generic":3},"unit":{"coverage":{"shape":"star","range":1},"speed":1,"followsHero":true,"letsHeroThrough":true}}'::jsonb),
  ('local', 'force-wall', 1, '{"id":"force-wall","heroClass":"mage","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"friend"},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksMovement":"everybody","blocksSight":true}},{"does":"hold","change":{"does":"unground"},"on":1,"turns":2}]}}'::jsonb),
  ('local', 'frost-chains', 1, '{"id":"frost-chains","heroClass":"mage","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"enemy"}],"effects":[{"does":"hold","change":{"does":"cannotAct"},"on":0,"turns":2},{"does":"hold","change":{"does":"controlsNothing"},"on":0,"turns":2}]}}'::jsonb),
  ('local', 'grove', 1, '{"id":"grove","heroClass":"druid","cost":{"green":4},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4}],"effects":[{"does":"ground","where":0,"ground":{"blocksSight":true,"name":"wood"},"zone":{"what":"square","must":["empty"],"shape":"star","range":1}}]}}'::jsonb),
  ('local', 'halberdier', 1, '{"id":"halberdier","cost":{"generic":3},"unit":{"coverage":{"shape":"star","range":1},"speed":1}}'::jsonb),
  ('local', 'hardwood', 1, '{"id":"hardwood","heroClass":"druid","cost":{"white":1},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksSight":true,"name":"wood"}}]}}'::jsonb),
  ('local', 'hardwood', 2, '{"id":"hardwood","heroClass":"druid","cost":{"green":1},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksSight":true,"name":"wood"}}]}}'::jsonb),
  ('local', 'herald', 1, '{"id":"herald","cost":{"generic":4},"unit":{"speed":1,"power":{"choices":[{"what":"unit","whose":"friend","from":"self","range":1}],"effects":[{"does":"giveActivation","to":0,"count":1}]}}}'::jsonb),
  ('local', 'hunters-eye', 1, '{"id":"hunters-eye","heroClass":"hunter","cost":{"blue":2},"spell":{"choices":[{"what":"unit","whose":"friend"}],"effects":[{"does":"hold","change":{"does":"range","by":2},"on":0,"turns":1}]}}'::jsonb),
  ('local', 'jester', 1, '{"id":"jester","cost":{"generic":2},"unit":{"speed":1,"gives":{"crystalsIfHeroStayed":1}}}'::jsonb),
  ('local', 'necrosis', 1, '{"id":"necrosis","heroClass":"druid","cost":{"black":2},"unit":{},"spell":{"choices":[],"effects":[{"does":"watch","turns":2,"trigger":{"when":"killed","does":{"choices":[{"what":"unit","from":"event","range":0,"whose":"enemy","role":"minion"},{"what":"square","from":0,"range":0,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}'::jsonb),
  ('local', 'old-stump', 1, '{"id":"old-stump","heroClass":"druid","cost":{"black":4},"unit":{},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4}],"effects":[{"does":"watch","on":0,"trigger":{"when":"killed","does":{"choices":[{"what":"square","from":"event","range":0},{"what":"square","from":"self","range":1,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}'::jsonb),
  ('local', 'pavise', 1, '{"id":"pavise","cost":{"generic":2},"unit":{"speed":1,"armor":3}}'::jsonb),
  ('local', 'pikeman', 1, '{"id":"pikeman","cost":{"generic":2},"unit":{"coverage":{"shape":"cross","range":1},"speed":2}}'::jsonb),
  ('local', 'precision-shot', 1, '{"id":"precision-shot","heroClass":"hunter","cost":{"green":3},"spell":{"choices":[{"what":"unit","whose":"enemy","role":"minion","from":"hero","range":6,"sight":false}],"effects":[{"does":"kill","what":0}]}}'::jsonb),
  ('local', 'push-back', 1, '{"id":"push-back","heroClass":"hunter","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"enemy","from":"hero","range":4}],"effects":[{"does":"push","who":0}]}}'::jsonb),
  ('local', 'ram', 1, '{"id":"ram","cost":{"generic":4},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"fortress"}],"effects":[{"does":"raze","where":0}]}}'::jsonb),
  ('local', 'retreat', 1, '{"id":"retreat","heroClass":"hunter","cost":{"blue":1},"spell":{"choices":[{"what":"square","from":"hero","range":2,"must":["empty","awayFromEnemies"]}],"effects":[{"does":"teleport","who":"hero","to":0}]}}'::jsonb),
  ('local', 'rider', 1, '{"id":"rider","cost":{"generic":4},"unit":{"coverage":{"shape":"star","range":1},"speed":3,"moves":"line"}}'::jsonb),
  ('local', 'scout', 1, '{"id":"scout","cost":{"generic":2},"unit":{"coverage":{"shape":"cross","range":1},"speed":4,"controlsNothingAfterMoving":true}}'::jsonb),
  ('local', 'second-wind', 1, '{"id":"second-wind","heroClass":"hunter","cost":{"blue":2},"spell":{"choices":[{"what":"unit","whose":"friend"}],"effects":[{"does":"face","who":0},{"does":"giveActivation","to":0,"count":1}]}}'::jsonb),
  ('local', 'slinger', 1, '{"id":"slinger","cost":{"generic":3},"unit":{"coverage":{"shape":"forwardDiagonals","range":3},"speed":1}}'::jsonb),
  ('local', 'snare', 1, '{"id":"snare","heroClass":"hunter","cost":{"white":2},"spell":{"choices":[{"what":"square","must":["empty","homeZone","hidesNothing","protectsNobody"]}],"effects":[{"does":"lay","where":0,"item":"killer"}]}}'::jsonb),
  ('local', 'swap', 1, '{"id":"swap","heroClass":"mage","cost":{"blue":3},"spell":{"choices":[{"what":"unit","whose":"friend"},{"what":"unit","whose":"friend"}],"effects":[{"does":"swapPlaces","a":0,"b":1}]}}'::jsonb),
  ('local', 'tree', 1, '{"id":"tree","heroClass":"druid","cost":{"green":3},"unit":{"coverage":{"shape":"cross","range":1},"speed":1,"armor":3,"damage":3}}'::jsonb),
  ('local', 'watchtower', 1, '{"id":"watchtower","cost":{"generic":2},"spell":{"choices":[{"what":"square","must":["homeZone"]}],"effects":[{"does":"ground","where":0,"ground":{"rangeBonus":2}}]}}'::jsonb),
  ('local', 'wildfire', 1, '{"id":"wildfire","heroClass":"mage","cost":{"red":1},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"wood"}],"effects":[{"does":"raze","where":0}]}}'::jsonb),
  ('prod', 'anointing', 1, '{"id":"anointing","heroClass":"priest","cost":{"white":1},"spell":{"choices":[{"what":"unit","whose":"friend","from":"hero","range":4}],"effects":[{"does":"armor","to":0,"count":1}]}}'::jsonb),
  ('prod', 'archer', 1, '{"id":"archer","cost":{"generic":3},"unit":{"coverage":{"shape":"ray","range":4},"speed":1}}'::jsonb),
  ('prod', 'arquebusier', 1, '{"id":"arquebusier","cost":{"generic":3},"unit":{"coverage":{"shape":"cone","range":2},"speed":2}}'::jsonb),
  ('prod', 'awaken', 1, '{"id":"awaken","heroClass":"druid","cost":{"white":6},"unit":{"coverage":{"shape":"cross","range":1},"armor":1},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"wood"}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"}}]}}'::jsonb),
  ('prod', 'awaken', 2, '{"id":"awaken","heroClass":"druid","cost":{"white":6},"unit":{"coverage":{"shape":"cross","range":1},"speed":1,"armor":3},"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"}}]}}'::jsonb),
  ('prod', 'awaken', 3, '{"id":"awaken","heroClass":"druid","cost":{"green":6},"brings":["tree"],"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"raise","where":0,"zone":{"what":"square","shape":"star","range":1,"must":["empty","hasGround"],"name":"wood"},"card":"tree"}]}}'::jsonb),
  ('prod', 'banneret', 1, '{"id":"banneret","cost":{"generic":3},"unit":{"speed":1,"gives":{"speed":1}}}'::jsonb),
  ('prod', 'bark', 1, '{"id":"bark","heroClass":"druid","cost":{"white":2},"spell":{"choices":[{"what":"square","from":"hero","range":4}],"effects":[{"does":"armor","to":0,"count":1,"zone":{"what":"unit","whose":"friend","shape":"star","range":1}}]}}'::jsonb),
  ('prod', 'bastion', 1, '{"id":"bastion","cost":{"generic":3},"unit":{"coverage":{"shape":"cross","range":2}}}'::jsonb),
  ('prod', 'blink', 1, '{"id":"blink","heroClass":"mage","cost":{"blue":4},"spell":{"choices":[{"what":"square","from":"hero","range":3,"must":["empty","uncontrolled"]}],"effects":[{"does":"teleport","who":"hero","to":0}]}}'::jsonb),
  ('prod', 'bolt', 1, '{"id":"bolt","heroClass":"mage","cost":{"blue":3},"spell":{"choices":[{"what":"unit","whose":"enemy","role":"minion","from":"hero","range":4,"sight":false}],"effects":[{"does":"kill","what":0}]}}'::jsonb),
  ('prod', 'chamberlain', 1, '{"id":"chamberlain","cost":{"generic":2},"unit":{"speed":1,"power":{"choices":[],"effects":[{"does":"discard"}]}}}'::jsonb),
  ('prod', 'confessor', 1, '{"id":"confessor","cost":{"generic":3},"unit":{"speed":1,"power":{"choices":[{"what":"square","from":"self","range":1,"must":["empty"]}],"effects":[{"does":"hold","change":{"does":"freed"},"on":0,"turns":2}]}}}'::jsonb),
  ('prod', 'cycle', 1, '{"id":"cycle","heroClass":"druid","cost":{"white":3},"unit":{"coverage":{"shape":"cross","range":1},"speed":1},"spell":{"choices":[],"effects":[{"does":"watch","turns":4,"trigger":{"when":"killed","does":{"choices":[{"what":"unit","from":"event","range":0,"whose":"friend"},{"what":"square","from":0,"range":0}],"effects":[{"does":"watch","where":1,"turns":3,"trigger":{"when":"turnBegan","does":{"choices":[{"what":"square","from":"event","range":0},{"what":"square","from":0,"range":0,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}}]}}'::jsonb),
  ('prod', 'dispel', 1, '{"id":"dispel","heroClass":"mage","cost":{"blue":1},"spell":{"choices":[{"what":"unit","whose":"enemy"}],"effects":[{"does":"hold","change":{"does":"controlsNothing"},"on":0,"turns":1}]}}'::jsonb),
  ('prod', 'escort', 1, '{"id":"escort","cost":{"generic":3},"unit":{"coverage":{"shape":"star","range":1},"speed":1,"followsHero":true,"letsHeroThrough":true}}'::jsonb),
  ('prod', 'force-wall', 1, '{"id":"force-wall","heroClass":"mage","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"friend"},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksMovement":"everybody","blocksSight":true}},{"does":"hold","change":{"does":"unground"},"on":1,"turns":2}]}}'::jsonb),
  ('prod', 'frost-chains', 1, '{"id":"frost-chains","heroClass":"mage","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"enemy"}],"effects":[{"does":"hold","change":{"does":"cannotAct"},"on":0,"turns":2},{"does":"hold","change":{"does":"controlsNothing"},"on":0,"turns":2}]}}'::jsonb),
  ('prod', 'grove', 1, '{"id":"grove","heroClass":"druid","cost":{"green":4},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4}],"effects":[{"does":"ground","where":0,"ground":{"blocksSight":true,"name":"wood"},"zone":{"what":"square","must":["empty"],"shape":"star","range":1}}]}}'::jsonb),
  ('prod', 'halberdier', 1, '{"id":"halberdier","cost":{"generic":3},"unit":{"coverage":{"shape":"star","range":1},"speed":1}}'::jsonb),
  ('prod', 'hardwood', 1, '{"id":"hardwood","heroClass":"druid","cost":{"white":1},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksSight":true,"name":"wood"}}]}}'::jsonb),
  ('prod', 'hardwood', 2, '{"id":"hardwood","heroClass":"druid","cost":{"green":1},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4},{"what":"square","from":0,"range":1,"must":["empty"]}],"effects":[{"does":"ground","where":1,"ground":{"blocksSight":true,"name":"wood"}}]}}'::jsonb),
  ('prod', 'herald', 1, '{"id":"herald","cost":{"generic":4},"unit":{"speed":1,"power":{"choices":[{"what":"unit","whose":"friend","from":"self","range":1}],"effects":[{"does":"giveActivation","to":0,"count":1}]}}}'::jsonb),
  ('prod', 'hunters-eye', 1, '{"id":"hunters-eye","heroClass":"hunter","cost":{"blue":2},"spell":{"choices":[{"what":"unit","whose":"friend"}],"effects":[{"does":"hold","change":{"does":"range","by":2},"on":0,"turns":1}]}}'::jsonb),
  ('prod', 'jester', 1, '{"id":"jester","cost":{"generic":2},"unit":{"speed":1,"gives":{"crystalsIfHeroStayed":1}}}'::jsonb),
  ('prod', 'necrosis', 1, '{"id":"necrosis","heroClass":"druid","cost":{"black":2},"unit":{},"spell":{"choices":[],"effects":[{"does":"watch","turns":2,"trigger":{"when":"killed","does":{"choices":[{"what":"unit","from":"event","range":0,"whose":"enemy","role":"minion"},{"what":"square","from":0,"range":0,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}'::jsonb),
  ('prod', 'old-stump', 1, '{"id":"old-stump","heroClass":"druid","cost":{"black":4},"unit":{},"spell":{"choices":[{"what":"unit","whose":"friend","role":"minion","from":"hero","range":4}],"effects":[{"does":"watch","on":0,"trigger":{"when":"killed","does":{"choices":[{"what":"square","from":"event","range":0},{"what":"square","from":"self","range":1,"must":["empty"]}],"effects":[{"does":"summon","where":1}]}}}]}}'::jsonb),
  ('prod', 'pavise', 1, '{"id":"pavise","cost":{"generic":2},"unit":{"speed":1,"armor":3}}'::jsonb),
  ('prod', 'pikeman', 1, '{"id":"pikeman","cost":{"generic":2},"unit":{"coverage":{"shape":"cross","range":1},"speed":2}}'::jsonb),
  ('prod', 'precision-shot', 1, '{"id":"precision-shot","heroClass":"hunter","cost":{"green":3},"spell":{"choices":[{"what":"unit","whose":"enemy","role":"minion","from":"hero","range":6,"sight":false}],"effects":[{"does":"kill","what":0}]}}'::jsonb),
  ('prod', 'push-back', 1, '{"id":"push-back","heroClass":"hunter","cost":{"white":2},"spell":{"choices":[{"what":"unit","whose":"enemy","from":"hero","range":4}],"effects":[{"does":"push","who":0}]}}'::jsonb),
  ('prod', 'ram', 1, '{"id":"ram","cost":{"generic":4},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"fortress"}],"effects":[{"does":"raze","where":0}]}}'::jsonb),
  ('prod', 'retreat', 1, '{"id":"retreat","heroClass":"hunter","cost":{"blue":1},"spell":{"choices":[{"what":"square","from":"hero","range":2,"must":["empty","awayFromEnemies"]}],"effects":[{"does":"teleport","who":"hero","to":0}]}}'::jsonb),
  ('prod', 'rider', 1, '{"id":"rider","cost":{"generic":4},"unit":{"coverage":{"shape":"star","range":1},"speed":3,"moves":"line"}}'::jsonb),
  ('prod', 'scout', 1, '{"id":"scout","cost":{"generic":2},"unit":{"coverage":{"shape":"cross","range":1},"speed":4,"controlsNothingAfterMoving":true}}'::jsonb),
  ('prod', 'second-wind', 1, '{"id":"second-wind","heroClass":"hunter","cost":{"blue":2},"spell":{"choices":[{"what":"unit","whose":"friend"}],"effects":[{"does":"face","who":0},{"does":"giveActivation","to":0,"count":1}]}}'::jsonb),
  ('prod', 'slinger', 1, '{"id":"slinger","cost":{"generic":3},"unit":{"coverage":{"shape":"forwardDiagonals","range":3},"speed":1}}'::jsonb),
  ('prod', 'snare', 1, '{"id":"snare","heroClass":"hunter","cost":{"white":2},"spell":{"choices":[{"what":"square","must":["empty","homeZone","hidesNothing","protectsNobody"]}],"effects":[{"does":"lay","where":0,"item":"killer"}]}}'::jsonb),
  ('prod', 'swap', 1, '{"id":"swap","heroClass":"mage","cost":{"blue":3},"spell":{"choices":[{"what":"unit","whose":"friend"},{"what":"unit","whose":"friend"}],"effects":[{"does":"swapPlaces","a":0,"b":1}]}}'::jsonb),
  ('prod', 'tree', 1, '{"id":"tree","heroClass":"druid","cost":{"green":3},"unit":{"coverage":{"shape":"cross","range":1},"speed":1,"armor":3,"damage":3}}'::jsonb),
  ('prod', 'watchtower', 1, '{"id":"watchtower","cost":{"generic":2},"spell":{"choices":[{"what":"square","must":["homeZone"]}],"effects":[{"does":"ground","where":0,"ground":{"rangeBonus":2}}]}}'::jsonb),
  ('prod', 'wildfire', 1, '{"id":"wildfire","heroClass":"mage","cost":{"red":1},"spell":{"choices":[{"what":"square","from":"hero","range":4,"must":["hasGround"],"name":"wood"}],"effects":[{"does":"raze","where":0}]}}'::jsonb);
