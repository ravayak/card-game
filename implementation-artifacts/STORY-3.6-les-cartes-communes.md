# STORY 3.6 · Les cartes communes, et la direction des tireurs

## Statut : ✅ **DONE** — relue et acceptée le 2026-09-29, tous les défauts traités

*Écrite le 2026-09-29, réécrite le même jour : la première version était incompréhensible. Validée le même jour.*

## D'abord un exemple

Un archer sur **d4**. Voilà les cases qu'il tient :

```
 8   .  .  .  U  .  .  .  .         8   .  .  .  u  .  .  .  .
 7   .  .  .  ×  .  .  .  .         7   .  .  .  .  .  .  .  .
 6   .  .  .  ×  .  .  .  .         6   .  .  .  .  .  .  .  .
 5   .  .  .  ×  .  .  .  .         5   .  .  .  .  .  .  .  .
 4   .  .  .  ⊙  .  .  .  .         4   .  .  .  ⊙  ×  ×  ×  ×
 3   .  .  .  .  .  .  .  .         3   .  .  .  .  .  .  .  .
 2   .  .  .  .  .  .  .  .         2   .  .  .  .  .  .  .  .
 1   .  .  .  .  .  .  .  .         1   .  .  .  .  .  .  .  .

   il tire vers le nord                  le même archer, vers l'est
   il tient d5 d6 d7 d8                  il tient e4 f4 g4 h4
   le héros adverse en d8 est tenu       le héros en d8 ne l'est plus
```

**C'est la même pièce, sur la même case.** Ce qui change, c'est la direction dans laquelle elle tire. Un archer tient **quatre cases sur une seule ligne**, et il y a huit lignes possibles à partir de sa case. La direction n'est donc pas un détail de la carte : c'est ce que le joueur décide, et redécide, tout au long de la partie.

C'est ce que tu as dit : *« quand le joueur voudra jouer l'archer, il choisira, à partir de l'archer sur le plateau, dans quelle direction il veut tirer »*. **Le moteur ne sait pas faire ça.** Il n'y a aucune façon, aujourd'hui, de dire à un archer déjà posé de regarder ailleurs. Un archer posé au tour zéro vers le nord tire vers le nord jusqu'à la fin de la partie.

C'est le premier morceau de cette story.

## Le second morceau : l'archer gardé en main

Le document dit : *« Celles qu'il ne pose pas restent en main et sont jouables à tout moment. »*

J'ai essayé. Le moteur **casse la partie** :

```
archer prints a ray, which needs a facing: it cannot be summoned
```

Il refuse de poser l'archer parce que personne ne lui dit vers où il tire. Trois cartes sur dix-sept sont dans ce cas : l'**Archer**, le **Frondeur**, l'**Arquebusier** — les trois qui tirent dans une direction. Achetables et posables au tour zéro, injouables ensuite.

*(Corrigé le 2026-09-29, après relecture : cette story disait ici que **le validateur acceptait cette carte** et que le moteur cassait la partie en la jouant. C'est faux. Le validateur la refusait aussi, sous le nom `needsAFacing` — mais il refusait **trop** : il déclarait impossible une carte parfaitement jouable. Le défaut était du côté du **moteur**, qui n'avait personne à qui demander la direction, et c'est là que la correction se fait. Le nom `needsAFacing` disparaît avec l'erreur qu'il devançait.)*

## Ce qu'on construit

### 1. Choisir la direction d'un tireur déjà posé

Une action neuve. Le joueur clique son archer, puis une des huit directions :

```ts
{ type: 'face', by: Side, from: Square, facing: Direction }
```

L'unité est nommée par sa case, comme pour marcher et pour attaquer. L'événement s'appelle `faced` — **il existe déjà**, c'est celui du sort Second souffle, qui fait exactement ça. Une action et une carte qui font la même chose disent le même mot.

**Ce que ça coûte.** Le PRD §5 dit *« pivoter coûte une activation »*. Comme il n'y a **qu'une activation par tour**, changer la direction d'un archer **prend le tour entier** : ce tour-là, tu ne marches pas et tu n'attaques pas. Le PRD §12 en fait même le réglage principal du jeu : *« si le mat tombe trop vite, le levier est de rendre le changement de direction plus cher, pas de ralentir les déplacements »*.

⚠️ **Mais ces deux phrases ont été écrites quand il y avait deux activations par tour.** À une seule, c'est très cher. **C'est la question 1 pour toi**, plus bas.

Ce qui est refusé, et pourquoi :

| Refus | Quand |
|---|---|
| `notYourUnit` | la case est vide, ou la pièce est à l'adversaire |
| `nothingToTurn` | cette pièce ne tire pas dans une direction — un piquier tient ses quatre voisines quoi qu'il arrive, un pavois ne tient rien. **Refusé et pas ignoré** : donner une diagonale à un piquier lui donnerait silencieusement ses quatre diagonales au lieu de ses quatre orthogonales |
| `unknownFacing` | ce n'est pas une des huit directions |
| `notEnoughActivations` · `unitIsInert` · `unitCannotAct` | comme pour marcher : plus d'activation, pièce qui vient d'arriver, pièce gelée |

**Changer de direction n'est pas marcher.** La pièce n'entre pas dans la liste de celles qui ont marché ce tour : un Éclaireur qui change de direction continue de tenir ses cases, une Escorte qui change de direction peut encore suivre son héros. Seul le compteur d'activations les sépare.

### 2. Donner sa direction à un tireur qu'on joue de la main

L'action de jouer une carte porte une direction, facultative :

```ts
{ type: 'playCard', by, card, choices, pay, facing?: Direction }
```

C'est déjà comme ça au tour zéro : quand on pose un archer à l'installation, on dit vers où il regarde. Une carte posée et une carte jouée doivent se dire pareil.

| Refus | Quand |
|---|---|
| `noFacingGiven` | la carte pose un tireur, et aucune direction n'est venue |
| `unknownFacing` | ce n'est pas une des huit directions |
| `nothingToTurn` | une direction est venue, et la pièce n'en lit aucune |

### 3. Les treize cartes, en données

Dans `packages/cards/generic.json`. Je les ai écrites et données au validateur : **il les accepte toutes les treize** — mesuré aujourd'hui, aucun problème trouvé.

| Carte | Ce qu'elle tient · combien de cases elle avance | Coût |
|---|---|---|
| `archer` | 4 cases sur une ligne, dans **une** direction · avance de 1 | 3 |
| `slinger` | 6 cases, sur ses **deux diagonales avant** · avance de 1 | 3 |
| `arquebusier` | 6 cases devant lui, en éventail sur 2 cases · avance de 2 | 3 |
| `bastion` | ses 4 orthogonales sur 2 cases, soit 8 · **n'avance jamais** | 3 |
| `scout` | ses 4 cases voisines · avance de 4 · **ne tient rien le tour où il a avancé** | 2 |
| `pavise` | **aucune case** · avance de 1 · encaisse **3 coups** avant de mourir | 2 |
| `pikeman` | ses 4 cases voisines · avance de 2 | 2 |
| `escort` | ses 8 cases voisines · avance de 1 · suit son héros gratuitement · s'écarte quand il est en échec | 3 |
| `halberdier` | ses 8 cases voisines · avance de 1 | 3 |
| `jester` | aucune case · avance de 1 · donne **1 cristal** par tour où le héros n'a pas bougé | 2 |
| `banneret` | aucune case · avance de 1 · **+1 case d'avance** à ses voisins amis | 3 |
| `rider` | ses 8 cases voisines · avance de **3 en ligne droite, et il saute** ce qui est en chemin | 4 |
| `watchtower` | pas une créature : **un sort qui pose une plateforme** dans son camp. Qui s'y tient tire **2 cases plus loin** | 2 |

Les nombres viennent du document, colonne par colonne, et les formes donnent bien les comptes qu'il annonce : une ligne de 4 → 4 cases · deux diagonales de 3 → 6 · éventail de 2 → 6 · quatre orthogonales de 2 → 8 · quatre voisines → 4 · huit voisines → 8. **Vérifié un par un.**

## Les quatre cartes qui ne peuvent pas entrer

| Carte | Ce qui manque |
|---|---|
| **Reine** `queen` | **Son pouvoir n'existe pas.** Il a été écarté le 2026-09-26 et rien ne l'a remplacé. Tu as dit : pas pour le moment. Elle reste dehors |
| **Confesseur** `confessor` | *« Chaque tour, annule le contrôle ennemi sur une case voisine de son choix »* |
| **Héraut** `herald` | *« Une fois par tour, offre une activation à une unité amie voisine »* |
| **Chambellan** `chamberlain` | *« Une fois par tour : tu peux refuser la carte que tu viens de piocher »* |

Les trois dernières ont la même forme, et c'est elle qui manque au moteur : **une pièce déjà posée sur le plateau a un pouvoir que le joueur déclenche, une fois par tour, gratuitement.** Le moteur sait ce qu'une **carte jouée depuis la main** fait *(story 3.1)* ; il ne sait pas qu'une **pièce déjà là** fait quelque chose.

Le Chambellan est le plus à part des trois : son moment est **la pioche**, au tout début du tour. Il faudrait que le tour s'arrête pour lui poser la question — comme il s'arrête déjà pour demander la couleur d'un cristal.

## Ce que tu as tranché — le 2026-09-29

| Question | Ta réponse |
|---|---|
| **Tourner un tireur coûte-t-il le tour entier ?** | **Oui.** Une activation, comme un pas et comme un coup. À une activation par tour, c'est le tour |
| **Un tireur joué depuis la main, il regarde où ?** | **Le joueur donne la direction en jouant la carte**, comme il le fait déjà au tour zéro |
| **De combien avancent les cartes de la cour ?** | **1 case**, et aucune case tenue. Écrit dans `Docs/cartes-communes.md` — la colonne « Dépl. » existe maintenant dans le tableau de la cour |
| **La Tour de guet sous une pièce déjà là ?** | **Oui.** Écrit dans le document, avec la raison |
| **La Reine** | Dehors, pas pour le moment |
| **Le découpage** | **A** — cette story, puis une 3.7 pour les trois pouvoirs une fois par tour |

**Un réglage n'a pas été ajouté.** J'avais proposé de mettre le prix du changement de direction dans `Rules`. Il n'y en a pas : tourner coûte **une** activation, exactement comme marcher et comme attaquer, et ces deux-là n'ont pas de réglage non plus. Le levier existe déjà et c'est `activationsPerTurn`. Le jour où l'on voudra un tour à demi-prix, ce sera un réglage neuf, et une décision à prendre ce jour-là.

## Les pièges de cette story

**Croire que treize cartes en JSON sont treize lignes de données.** Le validateur les accepte déjà, et ça ne prouve **rien** sur leur jouabilité — c'est comme ça que l'archer injouable est passé. Le seul test qui compte : chaque carte est achetée, posée ou jouée, et **ce que le document promet est mesuré sur le plateau**.

**Une direction qui contournerait les règles.** Changer de direction est presque gratuit à écrire et c'est le geste le plus fort du jeu : quatre cases fermées sans bouger d'un pas. Il faut vérifier qu'on ne peut pas tourner la pièce d'en face, ni une pièce gelée, ni une pièce qui vient juste d'arriver.

**Un mat obtenu en tournant.** Tourner un archer ferme des cases, donc **ça peut mater**. La lecture de fin de tour doit se faire après un changement de direction comme après un pas. Si elle ne se fait pas, un mat passe inaperçu — et ça, seul un test de position l'attrape.

**Le document et les données qui divergent.** Treize cartes, treize lignes de tableau. Un test doit épingler la correspondance — les identifiants **et** les chiffres — sinon le document rouille en trois semaines.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **les treize cartes passent le validateur** | aucun problème, avec les réglages de `packages/rules/default.json` |
| **les identifiants, en clair** | une carte ajoutée ou renommée sans sa ligne dans le document fait rougir |
| **chaque carte, jouée** | treize cas : l'Archer tient 4 cases en ligne · le Frondeur 6 en diagonale et **aucune orthogonale** · l'Arquebusier 6 devant lui · le Bastion 8 et **n'avance pas** · l'Éclaireur ne tient rien après avoir avancé · le Pavois encaisse **trois** coups · le Piquier 4 · l'Escorte suit et s'écarte · le Hallebardier 8 · le Fou du Roi donne son cristal · le Banneret donne sa case d'avance · le Cavalier saute une pièce · la Tour de guet donne 2 cases de portée |
| **la direction d'un tireur posé** | elle change les cases qu'il tient · elle coûte le tour · les six refus, un par un |
| **tourner peut mater** | une position où tourner un seul archer ferme la dernière case de fuite du héros, et le mat sort |
| **la direction à l'arrivée** | un Archer joué de la main regarde où le joueur dit · sans direction, refusé · un Piquier à qui on en donne une, refusé |
| **le validateur et le moteur, toujours d'accord** | la créature ordinaire qui tire dans une direction rejoint la liste de `caught-first.test.ts`, pour que le trou ne se rouvre pas |
| **les 18 cristaux** | l'armée que le document décrit — deux tireurs et de la troupe — s'achète dans le stock, et quatre tireurs ne laissent pas de quoi les garder |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **`npm run check-cards` sort en 0** sur les treize cartes.
- **Chacune des treize est jouée par un test**, pas seulement validée.
- **Un archer posé peut changer de direction, et un archer joué de la main regarde où on lui dit.**
- Le glossaire connaît l'action `face` et les refus neufs.
- **Le document dit de combien avancent les cartes de la cour** — le trou trouvé aujourd'hui est comblé.

## Ce qui n'est pas dedans

- **La Reine** — son pouvoir n'existe pas, et tu l'as laissée dehors pour l'instant.
- **Le Confesseur, le Héraut, le Chambellan** — un pouvoir une fois par tour, story à part *(si tu prends A)*.
- **Les noms français.** Ils vivront dans un fichier de traduction, à l'Epic 4. Le JSON ne porte que des identifiants.
- **Les 12 sorts du Chasseur et du Mage.**
- **Le terrain du plateau** *(forêt, marais, colline…)*. La Tour de guet entre ici parce que c'est une **carte**.
- **Régler les prix.** Ce sont ceux du document. Les ajuster demande de vraies parties, pas un test.
