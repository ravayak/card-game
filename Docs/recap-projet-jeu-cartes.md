# Projet de jeu de cartes tactique sur grille — Dossier de conception & de reprise

> Document de synthèse **exhaustif** de la réflexion menée jusqu'ici. Sert de point de reprise (embryon de PRD) ET de dossier technique de référence.
> Conventions : **ACTÉ** = décision stable · **OUVERT** = à trancher · les chemins de fichiers `app/sdk/...` renvoient au dépôt OpenDuelyst analysé localement.

---

# PARTIE I — LE JEU

## 1. Vision (le concept central)

Un jeu de cartes **tactique sur grille** (type échiquier), inspiré de Hearthstone pour l'attachement au genre, mais qui s'en distingue nettement. Web-first (navigateur, sans store, compatible mobile), développé en **solo** avec l'aide d'agents IA de code.

**Hook fondateur :** le héros est une pièce **fragile mais puissante** — comme un roi aux échecs. Il ne meurt pas en vidant une barre de vie (modèle Hearthstone/Duelyst) mais par un **état de position, type échec et mat**. Il dispose de **pouvoirs magiques** (sorts) qui en font une menace, mais reste vulnérable et doit être protégé.

**Différenciation :** ce n'est PAS Duelyst (dont le « Général » est un tank à 25 PV joué en première ligne). Ici le héros est un roi à protéger. La mort par la position est la **signature originale** — aucune source CCG existante ne la propose.

**Nature réelle :** plus proche d'un **tactics au tour par tour avec draft d'armée** (famille Into the Breach, Hero Academy, Duelyst) que d'un CCG classique. À assumer, y compris côté modèle économique (cosmétiques/classes, pas des boosters).

---

## 2. Mécaniques de jeu

### 2.1 Décisions actées

- **ACTÉ — Mort du héros par échec et mat géométrique** (menacé + sans échappatoire), pas par barre de vie. Héros fragile mais grands pouvoirs magiques.
- **ACTÉ — Information cachée conservée.** Base commune déployée visible (petite) ; restent cachés : les sorts sélectionnés au deckbuilding + les minions joués au fil des tours. Les cartes qui font apparaître des minions en cours de partie entretiennent la menace de l'inconnu → en garder beaucoup.
- **ACTÉ — Protection du héros par la géométrie**, pas par règle binaire. « Inatteignable » tant qu'on ne peut pas l'atteindre (portée, ligne de vue, cases bloquées par ses propres unités). On abandonne « invulnérable tant qu'un garde vit » (qui recréait une mort subite déguisée : à la mort du dernier garde, exposition totale d'un coup).
- **ACTÉ — Attaque du héros = un pari qui expose.** Seul un héros peut lancer un sort mortel sur le héros adverse ; pour le tuer il doit s'avancer à portée, donc s'exposer. Récompense l'audace calculée (logique du roi agressif en finale d'échecs).
- **ACTÉ — Les sorts d'attaque sur le héros obéissent à la portée/géométrie.** Pas de frappe magique gratuite ignorant le placement. (Sorts visant d'autres minions : à discuter.)
- **ACTÉ — Système de classes conservé.** Base de cartes commune + sorts spécifiques par classe (guerrier→armure, mage→auras de protection, voleur→camouflage…). Tous les sorts connus à l'avance de tous, coût en mana qui se recharge chaque tour.
- **ACTÉ — Pas de grande armée.** Nombre d'unités plafonné et bas (« pas plus qu'aux échecs »). C'est LE levier du rythme : peu d'unités + mobilité = une action/tour jouable et rapide. Si le nombre d'unités dérape, le rythme s'effondre.
- **ACTÉ — Pas de mode solo prévu** (jeu pensé multijoueur).

### 2.2 Mécaniques en cours de définition

- **Déploiement :** au tour 1, chaque joueur déploie sa garde + des unités d'un **pool commun limité** (nombre ET puissance). Puis des cartes du deck font **apparaître de nouveaux minions** au fil des tours (montée en puissance progressive). Les sorts de classe font partie du deck et de ses limites.
- **Économie de déploiement — garde-fous (recommandation : combiner A + B + C) :**
  - **(A) Budget de points** : chaque unité coûte des points, plafond global au déploiement. Modèle « jeu de figurines » (Warhammer), le plus lisible. → socle recommandé.
  - **(B) Plafond d'exemplaires** par carte (ex. max 2 d'une pièce type « tour »). Standard CCG. Limite la redondance là où (A) limite la puissance totale.
  - **(C) Équilibrage par le rôle, pas la puissance brute** : unités spécialisées à faiblesse structurelle (le garde ne peut jamais attaquer ; la mobile est fragile ; la costaude est lente). Meilleure idée retenue — équilibre par la fonction, pas les chiffres.
  - **(D) Déblocage échelonné dans le temps** pour les renforts (palier de mana/tours).
- **Pièces du pool commun** : peuvent conférer de **petits** bonus orientés classe (ex. un « fou » qui aide à lancer un sort). Garde-fou : bonus qui *inclinent* vers un style, jamais qui *obligent*. Test : « un joueur pourrait-il raisonnablement s'en passer ? » Si « jamais », c'est trop fort. **Ne pas transposer littéralement les pièces d'échecs** : la reine est équilibrée parce que *les deux* l'ont ; en carte à choisir, elle devient un no-brainer. Transposer la *logique de rôles*, pas les pièces.
- **Système d'actions par tour :** OUVERT — trancher entre « 1 action de chaque type (1 sort + 1 minion) » (rigide, force à faire un peu des deux) et « budget d'activations libres » (flexible : 2 déplacements, ou 2 sorts si le mana suit). Avec peu d'unités, une action/tour est viable. NB : « 1 sort + 1 minion » n'est PAS « 2 actions libres ».

### 2.3 Questions ouvertes (mécaniques)

- **OUVERT — Détail du « mat »** : compteur de N créatures (simple) vs vrai mat géométrique « menacé sans case de fuite » (profond, fidèle aux échecs). Décision de principe = mat géométrique ; implémentation repoussée. Conseil : **commencer par une seule règle de menace** (ex. encerclement : « héros à portée d'attaque + toutes ses cases de fuite adjacentes occupées ou menacées »), la faire marcher parfaitement, puis enrichir source par source.
- **OUVERT — Gestion du « pat »** (héros ni maté ni capable de bouger sans mourir) : nulle ? victoire aux points ? autre condition ? À décider pour éviter les parties sans fin.
- **OUVERT — Signalement des menaces (UI)** : surligner les cases dangereuses, indiquer « échec », montrer d'où vient le danger. Indispensable : un mat n'est juste que s'il était anticipable. Gros poste d'UI, pas seulement de moteur.
- **OUVERT — Chiffres de cadrage** : durée cible d'une partie, nombre exact d'unités, dimensions de la grille, nombre de classes de départ (viser 3-4).

### 2.4 Difficulté technique reconnue : la détection du mat

Aux échecs, mat = roi en échec (capturable au prochain coup) + aucun coup légal ne supprime la menace (fuir / bloquer / capturer l'attaquant). Le moteur simule tous les coups et cherche s'il en existe un qui sauve.
**Piège spécifique à ce jeu :** « menacé » y est bien plus complexe qu'aux échecs (corps-à-corps, encerclement par N unités, sort de héros à distance, éventuellement unité à distance — chacun avec sa géométrie propre). Le moteur doit répondre en continu : « compte tenu de TOUTES les façons de tuer un héros, celui-ci est-il menacé et peut-il s'en sortir ? ». La complexité croît avec le nombre de sources de menace autorisées → d'où le conseil de démarrer avec **une seule** source.

---

# PARTIE II — ARCHITECTURE TECHNIQUE

> **Statut (2026-09-07)** : cette partie est **remplacée** par [architecture.md](architecture.md), qui fait foi pour toutes les décisions techniques. Les « ACTÉ » ci-dessous peuvent avoir été rouverts (ex. Colyseus → ADR-09). La Partie I (le jeu) est remplacée par [PRD.md](PRD.md).

## 3. Le schéma en couches (fil rouge du projet)

**Client (affichage) → Porte réseau (transport) → Cerveau (règles).** Chaque couche ignore les autres.

- Les **actions montent** (« je veux jouer la carte X sur la case Y ») ; les **événements descendent** (« posée, −2 PV, mort ») ; **les règles ne circulent jamais** (elles restent dans le cerveau).
- **Serveur autoritaire** : le serveur détient la vérité de la partie et renvoie à chaque joueur une **vue filtrée** (anti-triche + protection de l'information cachée : A voit sa main, pas celle de B).
- Conséquence : on peut **commencer moche et embellir plus tard** sans toucher aux règles.

## 4. Le cœur du moteur : actions + triggers + auras

Modèle commun à Fireplace, SabberStone, Duelyst (et hérité par Spellsource) :

- **Cartes = données**, pas du code en dur. Une carte déclare « j'écoute tel événement → je fais telle chose ».
- **Système d'événements/triggers** : un effet émet un événement → le moteur notifie les cartes abonnées → leurs réactions émettent d'autres événements → **cascade** résolue via une file, jusqu'à épuisement. Tout ce qui s'est passé pendant la vidange = la liste d'événements renvoyée aux clients.
  - Exemple de cascade validé : « je joue Novice (cri de guerre : 2 dégâts) » → dégâts → un serviteur ennemi tombe à 0 → meurt → déclenche 4a « Râle d'agonie → pioche » ET 4b « Vengeur qui écoutait les morts → +1 attaque ». 1 action → 4 événements.
- **Système « oignon » (auras / effets continus)** : « tant que je suis là, +X aux autres » ne sont pas des événements ponctuels ; il faut les appliquer / suivre / retirer séparément et recalculer. Référence de qualité : SabberStone. Pertinent ici car les classes auront des auras de protection.
- **Avant résolution : validation de légalité** (bon tour, mana suffisant, cible valide) → rejet si illégal.

## 5. Décisions de stack

- **ACTÉ (fort) — Tout TypeScript**, du front au back. Un seul langage = une seule base de code pour un solo. Cohérent avec Duelyst (JS/Node, prouvé en prod).
- **ACTÉ — Moteur de règles en TypeScript, dans le même processus que Colyseus.** Raisonnement : le moteur s'exécute à chaque action, en accès direct à l'état ; le sortir en Go/Python imposerait deux programmes séparés dialoguant à chaque micro-action (couche réseau interne, sérialisation constante, 2 bases de code, 2 langages à maintenir seul) = complexité énorme pour un bénéfice nul. Un jeu tour par tour ne calcule quasi rien (quelques dizaines d'actions/tour, un humain réfléchit entre chaque) → **aucune pression de performance**, donc l'avantage de vitesse de Go n'apporte rien de perceptible. La perf n'est décisive que pour la simulation massive (entraîner une IA sur des millions de parties → cas de SabberStone en C#), ce qui n'est pas le cas ici.
- **Où Go redevient pertinent** : uniquement si on abandonne Colyseus pour écrire son serveur soi-même from scratch — précisément le travail pénible que Colyseus existe pour éviter. Choix défendable seulement si l'objectif devient « maîtriser/apprendre en profondeur » plutôt que « livrer efficacement ». Sinon, garder Go pour des services backend classiques / outils / API.
- **ACTÉ — Réseau/multijoueur : Colyseus** (Node, serveur autoritaire, matchmaking, synchro d'état, licence MIT). Alternative sérieuse : **boardgame.io** (MIT, très adapté au tour par tour, gère nativement l'état secret — « Secret State » cache l'info de l'adversaire au client, état persistant pour jeu asynchrone, agnostique de la vue).
- **Front UI : React + Next.js** (menus, deckbuilder, profil, matchmaking). Image mentale : deux mondes coexistent dans la page — React gère « ce qui ressemble à un site », le moteur de rendu gère « ce qui ressemble à un jeu » (une surface de rendu que React héberge sans la piloter image par image) ; les deux se parlent par messages.
- **OUVERT — Moteur de rendu du plateau : 2D vs 3D** (voir §7). Détermine PixiJS/Phaser (2D) vs Babylon.js (3D). Décision la plus structurante encore en suspens.

## 6. ADR à formaliser (quand mûrs)

Moteur en TypeScript · Colyseus vs boardgame.io vs serveur maison Go · 2D vs 3D (moteur de rendu) · format d'habillage des assets (couche verbe→visuel) · format de définition des cartes (viser du JSON, cf. Spellsource) · règle de menace initiale pour le mat.

---

# PARTIE III — DIRECTION ARTISTIQUE & PRODUCTION

## 7. Production graphique

**Principe clé :** l'art est le poste le plus lourd, très loin devant le code. Vrai goulot d'étranglement du solo. Les mécaniques se codent en semaines (avec agents IA) ; remplir le jeu d'assets se compte en mois et ne se délègue pas à un agent de code.

**Décomposition des postes (du moins au plus coûteux) :**
1. **Terrain/cases** — le plus facile. Une grille se **génère par le code**, quasi gratuit en 3D comme en 2D.
2. **Cartes en main** — moyen, surtout du gabarit (cadre dessiné une fois + illustration centrale par carte). Vrai coût = l'illustration de chaque carte.
3. **Pièces/créatures** — LE poste lourd si on veut des cycles d'animation complets (cf. Duelyst : des milliers d'images).
4. **Effets « juice »** (impact, particules, secousses, sons) — relève surtout du **code**, pas du dessin. Meilleur rapport qualité/effort ; c'est ce qui fait « pro ». C'est le vrai « secret » de la réussite perçue de Hearthstone.

**Modèle visé : « façon Hearthstone ».** Sur HS, une créature posée est essentiellement une **illustration 2D plate** + micro-animations (respiration, tremblement au survol/attaque/impact) **produites par le code**, pas des cycles dessinés. Économe et suffisant.

**IA générative — ce qui marche / ne marche pas :**
- ✅ **Une illustration fixe par créature** : point fort de l'IA aujourd'hui.
- ✅ **Quelques poses-clés cohérentes** à partir d'une même référence (repos / attaque / touché / mort) : atteignable (exemple concret produit : un démon en 2 poses cohérentes, repos + attaque enflammée). Suffit au modèle Hearthstone (changements d'état ponctuels, pas d'animation continue).
- ❌ **Cycle d'animation fluide (10-30 frames sans saut)** : l'IA dérive image à image (un doigt/une corne/une ombre change) → scintillement visible. Non fiable.
- ❌ **Modèles 3D animés propres** : hors de portée.
- ⚠️ **Planche d'assets** (plusieurs poses en une image) : jouable mais l'IA perd en cohérence/résolution par case ; générer les poses **une par une depuis une référence** donne un meilleur résultat.
- **Blender + serveur MCP** : permet de *piloter* Blender (commandes, scripts), PAS de créer un beau personnage 3D animé à partir de rien. Accélérateur pour initié, pas baguette magique. Ne pas compter dessus pour peupler le jeu sans compétence 3D.

**Choix 2D vs 3D (OUVERT, structurant) — la décision qui commande tout :**
- **2D pure vue de dessus** → moteur 2D (PixiJS/Phaser), plus simple, plat, « jeu de société à l'écran ». Coût faible et fini. Bénéficie directement des assets 2D animés de Duelyst.
- **3D avec billboards** → Babylon.js. Rendu « posé sur une table » type Hearthstone (profondeur, ombres, effets volumétriques, caméra inclinée). Plateau minimal quasi gratuit (grille générée). Coût réel = habillage du décor + réglage lumière/caméra (repoussable). Ticket d'entrée 3D **fixe et bas** (apprendre caméra/lumière/matériau une fois), non proportionnel à la taille du jeu.
- Question qui tranche : **plateau en volume (→ Babylon + billboards) ou plateau plat vu de dessus (→ moteur 2D) ?** Tout le reste de la production en découle. Les deux sont défendables ; le 2D pur est parfaitement légitime pour un jeu d'échiquier et permet un passage en 3D plus tard.

**Le « billboard » :** une image plate plantée dans un décor 3D, qui **pivote pour rester face caméra** (comme les arbres/ennemis de Doom). Permet un plateau 3D avec des créatures = simples illustrations 2D (générées par IA), sans jamais modéliser de personnage. Seule contrainte : garder la caméra à peu près de face/en légère plongée (cas d'un jeu de plateau) pour que le billboard ne « s'aplatisse » pas.

## 8. Conseils de production (transverses)

- **Commencer avec des cubes/cylindres gris** sur un damier. Valider que le jeu est **fun** avant tout investissement dans l'art. Un bon jeu est fun même en primitives. Erreur fatale du solo = 3 mois sur l'art avant de découvrir que le jeu n'amuse pas. **Inverser l'ordre.**
- **Moteur de rendu généraliste (bon réflexe validé) :** le jeu raisonne en **verbes** (attaquer, mourir, se déplacer) ; une **couche d'habillage** traduit chaque verbe en « ce qui existe pour cette unité » (1 image fixe → image + tremblement codé ; 20 frames → animation jouée). Le reste du jeu ne voit aucune différence → on remplace les placeholders (Duelyst) par l'art maison **sans toucher à la logique**. À construire à partir de **2 cas réels** concrets (une image fixe ; une planche récupérée), pas d'une abstraction spéculative.
- **Identité visuelle propre souhaitée** → assets Duelyst = **placeholders temporaires** pour développer/tester, remplacés progressivement.
- Le seul vrai travail d'art « humain » qui reste = **diriger et trier** la production IA pour la cohérence (même style/palette/ambiance). Question de goût, pas de technique.

---

# PARTIE IV — SOURCES & RÉFÉRENCES

## 9. Principe de réutilisation

Trois formes de récupération à ne pas confondre :
1. **Code** (copier des fichiers) — **rarissime ici** : rien n'est en TypeScript, code trop couplé. Seules les *données* sont parfois transplantables.
2. **Architecture** (lire la conception, réimplémenter l'idée en TS) — **le gros du gain réel**. On copie les *décisions*, pas les lignes.
3. **Assets** (images/sons/défs de cartes) — concentré sur Duelyst.

> On se sert des sources comme **manuels de conception**, pas comme briques à assembler. Le gain de temps = ne jamais partir de la page blanche sur les décisions déjà résolues ailleurs.

## 10. Tableau des sources

| Source | Langage / stack | Ce qu'on en tire | Licence | À faire |
|---|---|---|---|---|
| **OpenDuelyst** | CoffeeScript/JS ; Backbone.js+Marionette (client), Cocos2d-JS (rendu), Socket.io, Redis+Kue, Postgres, Firebase | **Source n°1** : archi grille + déplacement + portée + client/serveur **prouvé en prod** ; **assets 2D animés CC0** ; modèle d'UI | **CC0** (domaine public, réutilisable même commercialement, code ET assets) | Auditer / réutiliser assets / lire l'archi |
| **SabberStone** | C# | Système **« oignon »** des auras/effets continus (chirurgical) ; idée de clonage rapide d'état (pour IA) | à vérifier avant toute copie | Lire pour les auras |
| **Fireplace** | Python (jleclanche) | Élégance de la **définition déclarative** des cartes (DSL concis, ex. `play = Hit(TARGET, 1)`) ; a créé le protocole Kettle | à vérifier avant copie | Inspiration de style |
| **Spellsource** | Java (héritier de MetaStone, par Hidden Switch) | **« une carte = un fichier JSON »** (modèle de données à viser) ; jeu en ligne complet (matchmaking, collection, 100% cartes HS + communautaires) | **AGPL 3.0** (contaminante : copier du code = devoir ouvrir le sien) | **Lire sans copier** |
| **MetaStone** | Java | — (ancien, non maintenu, absorbé par Spellsource) | — | Ignorer |

**Gain le plus concret et immédiat de toute la liste : les assets CC0 de Duelyst.** L'art étant le poste le plus lourd, une bibliothèque entière d'unités animées libres de droits peut épargner des mois, même en réécrivant 100 % du code.

## 11. Analyse technique du dépôt OpenDuelyst (audit du moteur)

Dépôt cloné et audité localement. Constats vérifiés dans le code :

**Le moteur = `app/sdk/`** (1375 fichiers `.coffee`). Sous-dossiers clés :
`actions/` `modifiers/` `cards/` `entities/` `spells/` `playerModifiers/` `gameSessionModifiers/` `validators/` `agents/` (IA) ; fichiers `gameSession.coffee`, `board.coffee`, `step.coffee`, `gameTurn.coffee`, `player.coffee`, `networkManager.coffee`.

**Confirmé : même famille que Fireplace/SabberStone (actions + modifiers/triggers + auras) :**

- **Actions = les événements/étapes** (~65 types dans `actions/`). Classe de base `app/sdk/actions/action.coffee`. Champs révélateurs de la **cascade** :
  - `parentActionIndex` = « index de l'action dont celle-ci découle »
  - `subActionsOrderedByEventType` = « actions exécutées, classées par type d'événement »
  - `triggeringModifierIndex` = « quel modifier a déclenché cette action »
  - `resolveSubActionIndices`, `resolveParentActionIndex` = ordre de résolution
  - `sourcePosition`, `targetPosition` = **coordonnées sur la grille** ; `manaCost` = coût en mana
  → c'est littéralement l'arbre parent/enfant de la cascade décrite en conception.

- **Modifiers = les triggers/auras** (**718** fichiers dans `modifiers/`). Classe de base `app/sdk/modifiers/modifier.coffee` :
  - `onEvent: (event)` (ligne ~251) → `_onAction(event)` (ligne ~2085) : chaque modifier **s'abonne aux événements** et réagit.
  - `isAura: false` (ligne 66), `contextObject.isAura = true` (ligne 202), tests `if @isAura` (ligne 2191) et `if @isAura and @_private.cachedIsActive` (ligne 2203) : **système d'aura** = le « oignon » des effets continus.
  - Le suffixe **`...Watch`** dans des centaines de noms = pattern « écoute tel événement ». Ex. `modifierAnySummonWatch.coffee` : surveille l'invocation d'une unité par n'importe quel joueur, vérifie la pertinence de l'action, déclenche sa réaction. `onActivate` **rejoue les actions passées** pour rattraper les déclenchements manqués quand le modifier apparaît en cours de partie.
  - **Aura positionnelle native** : `modifierAuraAboveAndBelow.coffee` = bonus aux unités situées au-dessus/en dessous → mécanique d'adjacence sur grille, déjà présente.

- **La grille** : `app/sdk/board.coffee` → `Board(gameSession, columnCount, rowCount)` avec `CONFIG.BOARDCOL` × `CONFIG.BOARDROW` (dimensions historiques de Duelyst : **9 colonnes × 5 lignes**). Double boucle `for x in [0...columnCount] / for y in [0...rowCount]`.

- **Condition de victoire** : `app/sdk/gameSession.coffee` — clé `"isGeneral"` (ligne ~113), `gameOverRequested` (lignes 417/702/928), émission `EVENTS.game_over, winner: @getWinner()` (ligne ~981). **Tuer le Général (0 PV) = fin de partie.** ⚠️ Aucune notion de « mat » : le Général a 25 PV, se déplace, attaque et encaisse en première ligne. Pour la mécanique de mat, **Duelyst n'offre aucun modèle** → s'inspirer d'un moteur d'échecs, pas d'un CCG.

**Assets d'unités (vérifiés) :** `1042` PNG dans `app/original_resources/units/` + `696` planches `.plist` dans `app/resources/units/`. En ouvrant une planche (ex. `f1_general.plist`), les états d'animation présents : `idle`, `breathing`, `run`, `attack`, `hit`, `death`, `cast` (décomposé `caststart` / `castloop` / `castend`). → **cycles d'animation complets**, pour ~1000 unités, en CC0. États pile utiles au jeu (déplacement, attaque, mort).

**Format `.png` + `.plist` :** couple de sprite-sheet Cocos2d. Le **PNG est universel** (grande planche de toutes les frames). Le **`.plist`** (coordonnées de chaque frame) est au format **Cocos2d**, non lu nativement par Babylon → **transposable via une conversion de format** (petit convertisseur unique .plist → JSON Babylon), ou en redécoupant soi-même le PNG. Pas un mur, juste une traduction.

## 12. L'écosystème HearthSim (contexte des sources CCG)

Architecture en couches interchangeables observée dans l'écosystème Hearthstone open source (utile comme modèle mental) :
- **Cerveau (règles)** : Fireplace / SabberStone — ignore réseau et affichage.
- **Porte réseau** : **Stove** (serveur Battle.net/Hearthstone en **Go**, stade précoce) — se fait passer pour le serveur Blizzard ; ne connaît pas les règles.
- **Affichage** : **Joust** (client web **TypeScript + React**) — rejoue des parties (format **HSReplay**) ou joue en direct via Stove ; ne connaît pas les règles non plus.
- **Langue commune** : protocole **Kettle** / format HSReplay.
- **Émulation de client** (SabberStone + Kettle + Stove peut piloter le vrai client Blizzard) : possible car le client Hearthstone est « bête » (la logique tourne côté serveur). Même technique que les serveurs privés de WoW. **Sans intérêt pour ce projet** (on possède client ET serveur → pas de rétro-ingénierie, on définit son propre protocole). Confirme surtout la bonne séparation moteur/réseau/affichage.
- **HearthstoneJSON** : exporte toutes les données de cartes HS en JSON (exemple de « cartes = données »).

---

# PARTIE V — ORGANISATION

## 13. Roadmap (à grandes mailles)

**Principe directeur :** empiler les couches **dans l'ordre du risque**, pas du plaisir. Valider le plus *incertain* tôt (est-ce fun ?), repousser le plus *coûteux* tard (l'art). Le plus incertain n'est pas technique : c'est « mon idée est-elle amusante ? ».

1. **Phase 1 — Conception papier.** Règles cohérentes au point d'être jouables à la main (échiquier + jetons de papier). Si injouable en carton, aucun code ne le sauvera. → donne le **PRD**.
2. **Phase 2 — Jeu moche et local.** Moteur + plateau + déplacement + mat, en cubes gris, en local (même contre soi-même). Seul but : **est-ce fun ?** → cœur du **MVP**.
3. **Phase 3 — Jouable à deux à distance.** Ajout de Colyseus sur des règles déjà stables (on ne débogue pas « jeu » et « réseau » en même temps).
4. **Phase 4 — Beau et « à soi ».** Art, identité visuelle, game feel, effets — sur des fondations validées, en confiance.

## 14. Outils de formalisation (dans l'ordre)

- **PRD** (*Product Requirements Document*) = **ce qu'on fait** : à quoi on joue, règles, boucle de jeu, public, différenciateur. Pas technique. = Phase 1.
- **MVP** (*Minimum Viable Product*) = la plus petite tranche qui répond à « **est-ce fun ?** ». Se déduit du PRD. **Définir ce qu'il EXCLUT est le plus important** : pas de comptes, pas de collection, peu d'unités, une seule règle de menace, pas de joli, peu de classes.
- **ADR** (*Architecture Decision Records*) = courtes notes traçant **pourquoi** une décision technique (et ce qu'on a écarté). **Au fil de l'eau**, un par décision, au moment de construire — pas maintenant.

Ordre logique : **PRD → (MVP déduit du PRD) → ADR au moment de bâtir le MVP.**

## 15. Chaînon manquant & prochaine étape

On a beaucoup traité le **comment** (archi, moteur, assets) mais pas encore verrouillé le **quoi** de bout en bout. Les mécaniques existent en vrac (mat, garde, déploiement, sorts, pool commun) mais ne forment pas encore **une boucle de jeu unique** déroulable du début à la fin.

**Prochaine étape recommandée : dérouler une partie type de A à Z** — déroulé d'un tour, condition de victoire concrète, nombre d'unités, durée cible, 3-4 classes de départ. Une fois qu'on peut *raconter une partie complète*, le PRD est en germe, le MVP se dessine, les ADR tombent d'évidence.

---

# PARTIE VI — POINTS DE VIGILANCE TRANSVERSES

- **Équilibrage en solo** = tâche continue et lourde (N classes asymétriques × kits de sorts × pool d'unités). En **information parfaite**, un déséquilibre 55/45 devient visible et oppressant au haut niveau (régime des jeux de combat). L'information cachée/la RNG **masquent** les déséquilibres, ne les **corrigent** pas. **Tension permanente** entre « pur comme les échecs » (peu de hasard) et « équilibrable seul » (le hasard pardonne) : chaque dose de hasard ajoutée pour aider l'équilibrage est une petite trahison du concept fondateur. Curseur à régler consciemment.
- **Rythme mobile** : tient tant que le nombre d'unités reste bas et plafonné (c'est le nombre d'unités, pas la vitesse, le vrai levier). Le blitz/bullet aux échecs marche parce que les joueurs **maîtrisent déjà** le jeu — ne pas compter là-dessus pour l'onboarding d'un jeu inconnu.
- **Le mat doit être lisible/anticipable** : mourir d'une menace non anticipée (portée d'un sort méconnue) est très frustrant → UI de signalement des menaces indispensable. Prévoir aussi le **mat accidentel** (trop facile = mats-surprise perçus comme aléatoires ; trop dur = parties sans fin) et le **pat**.
- **Ne pas transposer littéralement les pièces d'échecs** (équilibrées en tant qu'ensemble fixe et symétrique, pas en options à piocher). Transposer la logique de **rôles**, pas les pièces.
- **Licences** : Duelyst (CC0) réutilisable sans condition, même commercialement ; Spellsource (AGPL) → lire, ne pas copier de code ; Fireplace/SabberStone → vérifier avant toute copie (mais on ne transplante pas de Python/C# de toute façon).

---

## Annexe — Idées issues de la recherche « Hearthstone 2 » (réservoir, pour plus tard)

Pistes à fort impact et réalistes retenues de l'étude comparative des concurrents :
- **Mana d'interruption / « mana de sort » (Legends of Runeterra)** : le mana non dépensé (jusqu'à 3) se réserve aux sorts → permet de **réagir au tour adverse** ; règle le grief n°1 des CCG (manque d'interaction) sans la lourdeur de la « pile » de Magic.
- **Évolution (Shadowverse)** : jetons d'évolution en nombre limité (2-3/partie) → ressource de tempo rare à arbitrer ; le 2e joueur en reçoit un de plus (correctif élégant du désavantage de jouer second).
- **RNG d'input vs d'output** : l'aléatoire *connu avant de décider* (localisations de Marvel Snap) est sain ; l'aléatoire *après la décision* (effet « dégât aléatoire ») frustre.
- **Économie non-prédatrice** : pas de packs aléatoires ; crafting ciblé / wildcards ; collection atteignable en jouant. ⚠️ Mais générosité ≠ viabilité (leçon LoR : économie trop généreuse → difficultés financières, réduction d'équipe). Pour un indé : cosmétiques + battle pass.
- **Game feel (« juice »)** : le vrai secret de la réussite perçue de Hearthstone ; meilleur ratio impact/effort ; relève du code.
- Autres réservoirs : parties courtes structurées (Marvel Snap, 6 tours) ; « manches » (Gwent) ; mode roguelite PvE pour la rétention (Slay the Spire, LoR Path of Champions) ; éditeur de cartes communautaire (Spellsource).

---

*Fin du dossier. Prochaine étape suggérée : dérouler une partie type de bout en bout (§15) pour verrouiller la boucle de jeu et rédiger le PRD.*
