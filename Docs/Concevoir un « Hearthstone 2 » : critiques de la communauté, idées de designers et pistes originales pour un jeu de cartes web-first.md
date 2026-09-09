# Concevoir un « Hearthstone 2 » : critiques de la communauté, idées de designers et pistes originales pour un jeu de cartes web-first

## TL;DR
- **Le principal reproche fait à Hearthstone est le manque d'interaction et l'excès de RNG** (« highroll », cartes générées aléatoirement, tours « solitaire »/combo), alors que la communauté salue chez les concurrents ce que Hearthstone n'a pas : interaction au tour adverse (LoR, Magic), positionnement (Duelyst, Faeria), parties courtes structurées (Marvel Snap), et économies généreuses (LoR, Snap).
- **Pour un développeur solo web-first, les pistes « faciles à fort impact » sont** : le « mana de sort » façon LoR (mana d'interruption), la mécanique d'évolution de Shadowverse, un board 2D/grille façon Duelyst comme différenciateur central, une économie sans packs aléatoires (wildcards/crafting ciblé), et un soin extrême du game feel (le vrai « secret » de la réussite de Hearthstone).
- **Le socle technique recommandé** : moteur de rendu Phaser 3/4 ou PixiJS, netcode serveur-autoritaire via boardgame.io (MIT, état secret intégré) ou Colyseus (MIT) ; OpenDuelyst (licence CC0) comme référence de code ET d'assets pour la variante grille tactique.

## Key Findings

1. **La RNG et l'absence d'interaction sont les deux griefs structurels majeurs.** La communauté décrit Hearthstone comme un jeu où l'on « peut jouer mieux que l'adversaire pendant 8 tours et perdre à cause d'un topdeck ou d'un Discover chanceux », et où « on joue son tour, on passe, et l'adversaire joue le sien sans réelle interaction entre les deux ».

2. **Les concurrents sont loués précisément là où Hearthstone est faible.** LoR (mana de sort, phases attaque/blocage, réponses), Magic Arena (pile/priorité, instants), Duelyst/Faeria (positionnement sur grille), Gwent (pas de RNG de pioche, manches, gestion d'une main finie), Shadowverse (évolution), Marvel Snap (6 tours, zones/localisations, mécanique de « snap »).

3. **L'économie de Hearthstone est jugée prédatrice ; les modèles LoR et Snap sont le contre-exemple salué.** Le coût d'une collection complète a été estimé à plusieurs milliers de dollars ; LoR supprime les packs aléatoires (wildcards ciblées) ; Snap permet théoriquement d'obtenir toutes les cartes gratuitement.

4. **Les modes annexes ont sauvé/prolongé Hearthstone** — Battlegrounds (autobattler) est devenu un pilier, et le genre roguelike deckbuilder (Slay the Spire, Balatro) domine le jeu indé en 2026.

5. **Le vrai « secret de la réussite » de Hearthstone n'est pas ses règles mais son game feel** : poids physique des cartes, sons, animations, impact. C'est reproductible et à fort ROI pour un solo dev.

6. **Attention aux modèles trop généreux et non viables** : LoR, malgré les éloges, a vu son équipe réduite. Riot a déclaré (22 janvier 2024) que « LoR fait face à des difficultés financières depuis son lancement, coûtant significativement plus cher à développer et à supporter qu'il ne génère », dans le cadre d'un plan de 530 licenciements (≈11 % des effectifs). Le CEO Dylan Jadeja : « Nous avons subventionné le coût de développement de LoR via nos autres jeux, mais à ce stade, ce n'est tout simplement plus viable. » L'équilibre économique compte autant que la générosité.

## Details

### Axe 1 — Critiques de fond de Hearthstone

**RNG et « highroll ».** C'est le grief n°1. Sur les forums officiels Blizzard, un fil résume : « Ce méta est le pire festival de RNG qui ait jamais existé. Avec autant de cartes qui génèrent autant de ressources aléatoires que ni vous ni l'adversaire ne pouvez anticiper ou gérer, ça ne peut plus être considéré comme un jeu compétitif. » Sur HearthPwn : « la quantité de "découvrez ceci, ajoutez un tel aléatoire" a transformé le jeu en blague. Vous pouvez surclasser votre adversaire pendant 8 tours et perdre en 1-3 tours à cause d'un Dragonqueen chanceux. » La distinction clé que font les designers : la RNG *d'input* (aléatoire connu avant de décider, comme les localisations de Snap) est saine ; la RNG *d'output* (résultat aléatoire après la décision, comme un effet « dégât aléatoire ») est frustrante.

**Absence d'interaction au tour adverse.** C'est le point le plus souvent opposé à Magic et LoR. Un joueur : « Vous ne jouez pas simplement votre tour, passez, puis laissez l'adversaire répondre sans réelle interaction. Dans LoR, les joueurs réagissent et interagissent tout au long du tour. »

**Board 1D sans positionnement.** L'ordre des serviteurs sur la ligne compte à peine (buffs adjacents), et il n'y a pas de vraie dimension spatiale — d'où l'attrait de Duelyst et Faeria.

**Power creep et santé du méta.** La série Extra Credits a popularisé le terme via Hearthstone (le Piloted Shredder comme exemple canonique de power creep : « une valeur si élevée pour son coût qu'il devient le meilleur choix dans presque tous les decks »). La communauté observe la réduction de la durée des parties, la surchauffe des dégâts « à la face », et la disparition des serviteurs « collants » (on s'attend à ce que l'adversaire ait une réponse ~80 % du temps).

**Decks « solitaire »/combo et OTK.** Le principe posé par Blizzard lui-même : « Hearthstone est à son meilleur quand les deux adversaires interagissent » et « mourir instantanément depuis la main n'est pas amusant ». Les decks combo/OTK sont récurremment perçus comme toxiques car ils offrent peu de contre-jeu.

### Axe 2 — Idées mécaniques pour renouveler

**Mana d'interruption / « mana de sort » (LoR).** Le système le plus salué : le mana non dépensé se convertit (jusqu'à 3) en « mana de sort » réservé aux sorts, permettant de garder de la réactivité. Combiné aux sorts « rapides/burst » et à un système de priorité qui passe entre les joueurs, cela crée « des tours dans le tour » — la tension de timing que la communauté réclame.

**Phases attaque/blocage (LoR/Magic).** Plutôt que « chaque serviteur attaque qui il veut », l'attaquant déclare, le défenseur assigne ses bloqueurs. Cela donne du sens au positionnement et à la temporisation, sans la lourdeur de la pile complète de Magic.

**Pile/priorité simplifiée (Magic).** Le stack (LIFO) et la priorité sont profonds mais déroutants pour les débutants (« Wait — what just happened ? »). Une version allégée — une seule « fenêtre de réponse » après chaque action, sans pile récursive complète — capte l'essentiel de l'interaction sans le coût cognitif.

**Évolution (Shadowverse).** Mécanique « simple à expliquer, infiniment profonde tactiquement » : chaque suiveur a deux versions ; l'évolution donne typiquement +2/+2 et Rush, avec un nombre limité de charges (2 pour le premier joueur, 3 pour le second — un correctif élégant du désavantage du second joueur). Cela crée une ressource de tempo à gérer et des décisions « maintenant ou plus tard ».

**Positionnement / grille tactique (Duelyst/Faeria).** Duelyst se joue sur une grille 9×5 où « le positionnement est l'âme du jeu compétitif » : couper les options de déplacement de l'adversaire crée un avantage « gratuit » sans dépenser de ressource. Les « tuiles de mana » sur la grille récompensent le contrôle spatial. Faeria pousse plus loin : les joueurs *construisent* le plateau en posant des tuiles de terrain (forêt/montagne/lac/désert) qui servent à la fois de champ de bataille ET de condition pour jouer les cartes de la couleur correspondante.

**Ressource de mana alternative.** Faeria : le mana (« Faeria ») se banque indéfiniment, permettant soit un rush, soit un énorme tour combo. Gwent : pas de mana du tout — une main finie de cartes doit durer 3 manches, ce qui transforme chaque carte jouée en arbitrage. Ces systèmes suppriment le « mana screw/flood » de Magic tout en évitant la trivialité du mana automatique de Hearthstone.

### Axe 3 — Ce que les concurrents font mieux (idées transférables)

- **Legends of Runeterra** : interaction constante, mana de sort, pas de packs aléatoires, explication des mots-clés au survol (« ouvre l'espace de design sans surcharger le joueur »), draft par « buckets » de 2-3 cartes synergiques (Expedition) donnant de vrais decks cohérents plutôt que des « monstres de Frankenstein » comme l'Arène de Hearthstone.
- **Marvel Snap** : parties de 6 tours (structure de planification), 3 localisations à effets qui forcent à varier la stratégie (RNG d'input saine), et 12 cartes seulement par deck. Le cofondateur de Second Dinner Ben Brode (au Guardian, 12 nov. 2022) décrit « deux decks de 12 cartes de super-héros Marvel – sans doublons – et sur six manches, on joue ces cartes sur l'une des trois localisations », pour une partie qui dure « à peine cinq minutes ». Tours simultanés, et surtout le **« Snap »** — un système d'enjeu (doubler la mise, projeter la confiance, bluffer) qui crée du drame. Kent-Erik Hagman, Associate Design Director de Marvel Snap (à GamesHub) : « Aucune partie de Snap ne se déroule de la même façon, car il faut composer avec les puzzles que les localisations vous lancent. »
- **Gwent** : « la compétence, pas la chance » — pas de pioche par tour dans la version originale, gestion d'une main finie sur 3 manches, mécanique de « pass » qui récompense la conservation des ressources, bluff. « Gagner une manche n'est pas le but ; la gagner *efficacement* l'est. »
- **Shadowverse** : évolution, board limité à 5, moins de RNG, généreux (42 packs offerts au départ historiquement).
- **Slay the Spire / Balatro** : le « moment de synergie que vous avez découvert vous-même » est le cœur émotionnel du deckbuilder ; « facile à apprendre, difficile à maîtriser » ; structure de session (30 min à 2 h) sans FOMO. StS mitige la malchance (retrait de cartes, boutiques, événements) — « une RNG qui semble juste ».
- **Duelyst : Blitz** (réédition mobile 2026) montre l'appétit pour des versions rapides (cap de 6 mana, pioche de 2 cartes/tour).

### Axe 4 — Économie et monétisation

**Le procès de Hearthstone.** Estimations communautaires : ~260 packs pour compléter un set. Lors de l'extension Descent of Dragons (déc. 2019), l'estimation de l'utilisateur Reddit « lexared » relayée par Dexerto indiquait qu'« un nouveau joueur devrait ouvrir 3 800 packs et acheter les 4 aventures » ; le calcul de l'utilisateur « LukeZaz » : « 3 800 packs à 70 $ les 60, plus 4 aventures à 20 $ chacune. Ça fait environ 4 513 $. » Une collection dorée complète a été chiffrée à plus de 3 millions de poussière (estimations communautaires atteignant ~10 000 $). Un développeur a même publié une satire open source (« DinoWithBlackjack ») ciblant « la monétisation prédatrice » et « les mécaniques de gambling cachées avec des cotes dégoûtantes ».

**Les modèles salués.** LoR : « Vous n'achèterez jamais un pack. » Wildcards échangeables contre la carte précise voulue ; récompenses régionales ; « le taux de récompense le plus généreux du royaume des CCG ». Snap : le « Collection Level » — on améliore cosmétiquement ses cartes pour monter de niveau et débloquer de nouvelles cartes, sans gacha direct de cartes (avant 2025) ; « les joueurs peuvent théoriquement obtenir toutes les cartes gratuitement, ce qui rend le jeu bien moins pay-to-win ».

**Les limites.** Snap est critiqué pour la dilution du pool en fin de partie (les nouvelles cartes tombent en Série 5, « 500-800 niveaux sans une seule nouvelle carte »). LoR : l'Emporium 2023 (coffres aléatoires) a été perçu comme trahissant la promesse initiale ; et surtout l'économie trop généreuse est liée à la réduction de l'équipe (voir Key Finding 6).

**Pistes pour un jeu solo/indé.** Vente de cosmétiques uniquement (skins, dos de cartes, plateaux, effets), battle pass généreux, crafting ciblé sans packs aléatoires (ou packs à « pity timer »/duplicatas protégés), collection complète atteignable en jouant (modèle Faeria : « le seul jeu de cartes où l'on obtient les 300 cartes en moins de 50 h »), et éventuellement propriété/partage réel des decks.

### Axe 5 — Modes de jeu

**Ce qui a cartonné.** Battlegrounds (autobattler 8 joueurs) : né d'un Tavern Brawl, conçu par Conor Kou après avoir joué à Dota Auto Chess ; sa force est « la variété » (pool de serviteurs + héros + systèmes), et il génère bien moins de rage que le mode constructed. Il monétise pourtant mal (« il n'y a presque rien à acheter »). Duos (2v2) ajouté ensuite. Arena/draft, Duels (roguelike), Mercenaries, Tavern Brawls (mode d'expérimentation).

**Le roguelike deckbuilder.** Balatro — jeu solo de LocalThunk sorti en février 2024 — a franchi les 5 millions d'unités vendues, chiffre confirmé par l'éditeur Playstack au Pocket Gamer Connects London le 20 janvier 2025 (soit +1,5 M en un peu plus d'un mois après 3,5 M le 11 déc. 2024). Slay the Spire 2 (Mega Crit), sorti en accès anticipé Steam le 5 mars 2026 à 25 $, aurait selon les estimations d'Alinea Analytics (analyste Rhys Elliott) « vendu 4,6 M de copies sur Steam, générant plus de 92 M$ » en deux semaines — dépassant les revenus Steam à vie de Hades II (82 M$) et Hollow Knight: Silksong (83 M$) ; le seul chiffre officiel de Mega Crit étant 3 M en une semaine. Le genre domine l'indé en 2026. LoR lui-même a pivoté vers son mode roguelite PvE « Path of Champions » (65+ champions).

**Idées de modes originaux.** Draft par buckets synergiques (LoR) ; mode « manches » façon Gwent ; puzzles quotidiens (Faeria) ; PvE narratif avec méta-progression (Path of Champions) ; formats singleton/highlander ; modes asynchrones adaptés au mobile ; un mode roguelike PvP hybride où l'on construit un deck run-par-run.

### Axe 6 — Progression, rétention, nouveaux joueurs

Onboarding : Snap ne présente qu'une localisation (New York) au début et introduit les mécaniques progressivement. LoR explique chaque mot-clé au survol. Hearthstone 2026 est loué pour un early game « plus amical qu'il ne l'a jamais été ». Le matchmaking des débutants (contre d'autres débutants les ~10 premières parties) est une bonne pratique. Écueil : ne pas noyer le nouveau joueur sous 10 ans d'historique de cartes.

### Axe 7 — Social et communauté

Hearthstone limite volontairement le chat à des emotes (anti-toxicité). Idées : spectateur, tournois intégrés, partage de codes de deck, et surtout **cartes créées par la communauté** — le modèle Spellsource (moteur open source, cartes en JSON, « couvre 100 % des cartes Hearthstone + des centaines de cartes communautaires », contributions via pull requests). C'est un levier de contenu quasi infini pour un solo dev.

### Axe 8 — UX / game feel / accessibilité

C'est LE facteur de réussite majeure de Hearthstone, unanimement reconnu par les designers : « chaque carte ressemble à un objet physique... elles se déplacent avec un vrai poids, projettent des ombres, les gros serviteurs s'écrasent sur le plateau en fissurant la terre. Ça a l'air, le son et la *sensation* d'être incroyable. » Le concept clé est le **« juice »** (feedback non-fonctionnel : sons de bois/parchemin, squash-and-stretch, hit-pause, particules) : « Ça ne change pas les règles, ça change l'expérience. » Pour un solo dev, c'est le meilleur ratio impact/effort. Accessibilité : lisibilité, durée courte (5-15 min), ergonomie mobile, options daltonisme.

### Axe 9 — Équilibrage et santé du méta

Patchs fréquents plutôt que rotations rares (LoR : équilibrage mensuel, nouvelle extension tous les 4 mois, pas de rotation à la Hearthstone). Les designers de Battlegrounds font tourner régulièrement les héros/serviteurs sous-performants pour « garder le mode frais sans sacrifier ce qui le rendait fun », facilité par le fait que le mode est gratuit (pas de rage sur des crafts gâchés). Leçon d'équilibrage : les cartes « must-include » appauvrissent le deckbuilding ; viser la diversité agro/contrôle/combo.

### Axe 10 — Idées originales et prospectives

- **Grille tactique + interaction LoR** : croiser le positionnement de Duelyst avec le mana de sort/phase de blocage de LoR — un espace de design peu exploité.
- **Board « vivant » construit par les joueurs** (Faeria) comme différenciateur fort et thématique.
- **Cartes qui évoluent/persistent entre parties** (méta-progression façon roguelite + PvP).
- **Contenu communautaire** (éditeur de cartes façon Spellsource, potentiellement assisté par IA générative pour l'art).
- **Mécanique de « snap »/enjeu** transférée à un jeu à PV pour créer du drame et raccourcir les parties.
- **Format court structuré** (6 tours façon Snap ou cap de mana bas façon Duelyst Blitz) idéal pour le mobile.

### Socle technique pour un développeur solo web-first

- **Rendu** : Phaser 3/4 (framework tout-en-un, le plus adapté à un solo dev + agents IA de code) ou PixiJS (renderer plus léger sous une UI React). Pattern courant : React (menus/deckbuilder) + canvas Phaser/Pixi (plateau) reliés par un EventBus. Exemples réels : MOOgiwara (TypeScript + Phaser), DanZC/phaser-tcg (Node.js + Socket.IO + Phaser).
- **Netcode serveur-autoritaire** : indispensable en jeu de cartes à information cachée — « le serveur doit être autoritaire, sinon tous les paris sont ouverts » ; le client ne doit jamais recevoir la main cachée de l'adversaire. **boardgame.io** (MIT) est le plus adapté aux jeux tour par tour : « Secret State : l'information secrète (comme les cartes de l'adversaire) peut être cachée du client », état persistant (jeu asynchrone possible), agnostique vis-à-vis de la vue. Alternative : **Colyseus** (MIT, serveurs autoritaires, matchmaking, à partir de ~15 $/mois en cloud managé). Nakama (Go) plus puissant mais plus lourd à auto-héberger.
- **Référence de code** : **OpenDuelyst** (licence CC0, code ET assets libres de droits, y compris commercial) — la meilleure référence pour la variante grille tactique ; le producteur Richard Heyne : « vous pouvez sortir votre propre version de Duelyst, créer vos propres cartes, faire tourner vos serveurs. » **Spellsource** (AGPL 3.0 — attention : le copyleft impose d'ouvrir vos modifications serveur) comme référence de moteur de règles.
- **Économie de production** : le genre est prouvé à 1-10 personnes (Balatro = 1 dev en ~2,5 ans sous LÖVE ; Slay the Spire 2 ≈ 10 devs). Les jeux de cartes tour par tour sont le genre multijoueur le moins cher à héberger (~2 KB/s par joueur selon AWS ; coûts indie de quelques dollars à quelques dizaines de dollars par mois).

## Recommendations

**Étape 1 — Fondations à fort impact et faciles (0-3 mois).**
1. Choisir Phaser 3/4 + boardgame.io (serveur-autoritaire, état secret intégré). Étudier OpenDuelyst comme référence.
2. Investir massivement dans le **game feel** dès le prototype (sons de pose, squash-and-stretch, hit-pause) — c'est le facteur de « réussite majeure » le plus reproductible.
3. Adopter le **mana de sort/fenêtre de réponse** (version simplifiée de LoR) pour résoudre le grief n°1 (interaction) sans la complexité de la pile de Magic.
4. Économie sans packs aléatoires : crafting ciblé + cosmétiques, collection atteignable en jouant.

**Étape 2 — Différenciateur central (3-9 mois).**
5. Trancher entre les deux identités : soit **grille tactique** (Duelyst — positionnement comme âme du jeu, avec OpenDuelyst en référence directe), soit **board vivant** (Faeria). La grille tactique est le différenciateur le plus fort vs Hearthstone et le mieux documenté techniquement.
6. Ajouter la **mécanique d'évolution** (Shadowverse) comme ressource de tempo et correctif du désavantage du second joueur.
7. Format court structuré (6 tours ou cap de mana bas) pour le mobile.

**Étape 3 — Rétention et ambition (9 mois+).**
8. Mode roguelite PvE (Path of Champions/Slay the Spire) pour la rétention solo et l'onboarding.
9. Éditeur de cartes communautaire (modèle Spellsource) pour du contenu quasi infini.
10. Mode autobattler ou mécanique de « snap » comme mode annexe à forte rétention.

**Seuils de décision.** Si le budget d'hébergement devient un problème → rester sur du 1v1 asynchrone (le moins cher). Si la rétention solo est faible → prioriser le PvE narratif. Si la générosité économique menace la viabilité (leçon LoR) → resserrer vers cosmétiques + battle pass plutôt que d'ouvrir les cartes gratuitement à outrance.

## Caveats
- Beaucoup de sources « communautaires » (forums, Reddit, Steam) sont anecdotiques et biaisées par la frustration ; les accusations de RNG « truquée » ne sont pas étayées et sont rejetées par d'autres joueurs.
- Certaines sources sont des blogs marketing ou des agrégateurs ; les chiffres de coûts d'hébergement et de ventes (notamment les 92 M$ de Slay the Spire 2, estimation Alinea Analytics) doivent être traités comme directionnels et non officiels.
- L'exemple de LoR est un avertissement : une économie très généreuse peut être insoutenable ; générosité et viabilité doivent être équilibrées.
- Les estimations de coût de collection Hearthstone datent de plusieurs années (Descent of Dragons, 2019) et varient selon les méthodes de calcul.
- Les licences comptent : OpenDuelyst (CC0) est réutilisable commercialement ; Spellsource (AGPL) impose l'ouverture du code serveur.