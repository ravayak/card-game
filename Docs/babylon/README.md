# Babylon.js — présentation et premier audit

> **But de ce document** : comprendre ce qu'est Babylon, comment il est bâti, et ce qu'on en utilisera. Une présentation, pas un manuel — aucun détail d'API au-delà du nécessaire.
> Contexte : [architecture.md](../architecture.md) ADR-06 (le plateau illustré est la cible), ADR-12 (les assets), ADR-14 (le son), ADR-16 (Legend State).
> Statut : **premier audit**, à approfondir story par story quand on y arrivera. Complété le 2026-09-28 : sommaire, et §9 sur les animations.

---

## Sommaire

1. [Ce que Babylon est — et ce qu'il n'est pas](#1-ce-que-babylon-est--et-ce-quil-nest-pas)
2. [Les trois objets à comprendre](#2-les-trois-objets-à-comprendre)
3. [Le graphe de scène : tout descend de quelque chose](#3-le-graphe-de-scène--tout-descend-de-quelque-chose)
4. [La boucle de rendu — et pourquoi elle ne se bat pas avec React](#4-la-boucle-de-rendu--et-pourquoi-elle-ne-se-bat-pas-avec-react)
5. [Le vocabulaire minimal](#5-le-vocabulaire-minimal)
6. [La caméra](#6-la-caméra)
7. [Le clic : comment on sait sur quelle case le joueur a tapé](#7-le-clic--comment-on-sait-sur-quelle-case-le-joueur-a-tapé)
8. [Les figurines : sprites et billboards](#8-les-figurines--sprites-et-billboards)
9. [Les animations](#9-les-animations)
   - [9.1 Trois façons d'animer](#91-trois-façons-danimer)
   - [9.2 De Blender à la scène : deux chemins](#92-de-blender-à-la-scène--deux-chemins)
   - [9.3 Préparer le fichier dans Blender](#93-préparer-le-fichier-dans-blender)
   - [9.4 Charger et jouer l'animation](#94-charger-et-jouer-lanimation)
   - [9.5 Poser une carte, comme dans Hearthstone](#95-poser-une-carte-comme-dans-hearthstone)
   - [9.6 Le vrai problème : le moteur a déjà fini](#96-le-vrai-problème--le-moteur-a-déjà-fini)
10. [Les paquets et le poids](#10-les-paquets-et-le-poids)
11. [Premier audit : ce qu'on utilisera, ce qu'on laissera](#11-premier-audit--ce-quon-utilisera-ce-quon-laissera)
12. [Où c'est décidé](#12-où-cest-décidé)

---

## 1. Ce que Babylon est — et ce qu'il n'est pas

**C'est un moteur de rendu 3D pour le navigateur.** Il transforme une description d'une scène (des objets, des lumières, une caméra) en images, soixante fois par seconde, en s'appuyant sur la carte graphique via WebGL ou WebGPU.

**Ce n'est pas un moteur de jeu au sens de Unity ou Phaser.** Il ne t'impose ni boucle de jeu, ni système de scènes, ni gestionnaire d'états, ni structure de projet. Il dessine, il écoute les clics, et il te laisse tout le reste. C'est précisément pour ça qu'il nous convient : **nos règles restent à nous**, dans le moteur pur (ADR-02), et Babylon ne fait que les donner à voir.

Trois faits qui comptent pour un solo :

- **Écrit en TypeScript**, donc les types sont natifs, pas rapportés.
- **Documentation et bac à sable** (*Playground*) exceptionnels : chaque concept a un exemple exécutable en ligne.
- **Un inspecteur** intégré, qui ouvre un panneau dans la page pour explorer la scène en direct — voir chaque objet, sa position, ses matériaux, et les modifier à chaud.

---

## 2. Les trois objets à comprendre

Tout Babylon tient sur trois notions. Le reste est du vocabulaire.

```mermaid
graph TD
    C["canvas HTML<br/>&lt;canvas&gt;"] --> E["Engine<br/>parle à la carte graphique"]
    E --> S["Scene<br/>contient tout le reste"]
    S --> N1["Camera<br/>d'où on regarde"]
    S --> N2["Light<br/>ce qui éclaire"]
    S --> N3["Mesh<br/>les objets"]
    S --> N4["Sprite<br/>les figurines :<br/>des images plates<br/>tournées vers la caméra"]
```

**`Engine`** — le pilote de la carte graphique. On en crée **un**, attaché à un `<canvas>` de la page. C'est lui qui tient la boucle de rendu.

**`Scene`** — le contenu. Une scène contient les objets, les lumières, les caméras. On peut en avoir plusieurs et basculer de l'une à l'autre (un menu, une partie…), mais **une seule nous suffira**.

**`Node`** — tout ce qui est *dans* une scène. Et c'est le point d'architecture le plus important : **une caméra, une lumière, un objet sont tous des `Node`.** Ils partagent donc une position, une rotation, une échelle — et surtout la possibilité d'avoir un **parent**.

---

## 3. Le graphe de scène : tout descend de quelque chose

Attacher un objet à un autre le fait bouger avec lui. C'est la seule idée à retenir de la hiérarchie, et elle sert en permanence.

```mermaid
graph TD
    R["Plateau (TransformNode)<br/>on l'incline, tout suit"] --> G["Grille des 64 cases"]
    R --> U["Unités"]
    G --> C1["case a1"]
    G --> C2["case a2"]
    G --> C3["… 62 autres"]
    U --> S1["figurine du héros"]
    U --> S2["figurine d'un piquier"]
    S1 --> B["barre de menace<br/>au-dessus de la tête"]
```

Un `TransformNode` est un nœud **invisible** qui ne sert qu'à grouper. On incline le plateau entier en tournant un seul nœud ; les 64 cases et toutes les figurines suivent. On accroche un indicateur au-dessus d'une figurine, il la suivra sans qu'on ait à le repositionner.

---

## 4. La boucle de rendu — et pourquoi elle ne se bat pas avec React

C'est le point qui inquiète le plus quand on mélange React et un moteur 3D. Voici comment ça se passe réellement.

```mermaid
sequenceDiagram
    participant J as Joueur
    participant B as Scène Babylon
    participant L as Legend State
    participant M as Moteur (règles)

    Note over B: dessine 60 fois par seconde,<br/>sans rien demander à personne
    J->>B: clique une case
    B->>M: « déplacer l'unité X vers h6 »
    M->>M: vérifie, applique
    M->>L: nouvel état
    L->>B: onChange → « h5 et h6 ont changé »
    B->>B: déplace UNE figurine
    Note over B: continue de dessiner
```

**Babylon dessine en continu ; Legend State ne prévient qu'au changement.** Les deux boucles ne se croisent jamais : la scène ne lit jamais l'état du jeu, elle est *modifiée* quand quelque chose bouge. Et React, de son côté, monte le canvas une fois et n'y touche plus — il garde la main, les menus, les réglages.

C'est ce que le récap appelait « deux mondes qui coexistent dans la page ». Ils coexistent parce qu'ils lisent le **même état**, chacun avec son outil : `use$` pour React, `onChange` pour la scène.

> ⚠️ Ce schéma vaut pour un plateau **sans animation** : la figurine saute de h5 à h6. Dès qu'une animation dure une seconde, l'état arrive trop tôt — voir [§9.6](#96-le-vrai-problème--le-moteur-a-déjà-fini).

---

## 5. Le vocabulaire minimal

| Terme | Ce que c'est | Chez nous |
|---|---|---|
| **Mesh** | Un objet 3D : une forme faite de triangles | Les cases du plateau, le décor |
| **Material** | Comment une surface réagit à la lumière (couleur, brillance, reflet) | L'aspect des cases : bois, pierre, herbe |
| **Texture** | Une image plaquée sur un matériau | Le motif d'une case, l'illustration d'une unité |
| **Light** | Une source lumineuse. Quatre familles : ambiante, directionnelle (le soleil), ponctuelle (une torche), conique (un projecteur) | Une ambiante douce + une directionnelle pour les ombres |
| **Camera** | D'où l'on regarde | Une caméra fixe, légèrement inclinée, au-dessus du plateau |
| **Sprite** | Une image plate qui fait toujours face à la caméra | **Les unités** — c'est notre choix principal |
| **ParticleSystem** | Des milliers de petits points animés (fumée, étincelles, magie) | Le « juice » : impacts, sorts, morts |
| **Animation** | Faire varier une valeur dans le temps (position, opacité, couleur) | Un déplacement fluide, un tremblement, un fondu |
| **AnimationGroup** | Plusieurs animations jouées ensemble, comme une seule — c'est la forme que prend une animation venue de Blender | L'effet d'invocation, la carte qui s'écrase |
| **glTF / `.glb`** | Le format de fichier 3D standard du web : formes, textures **et animations** dans un seul fichier | Ce que Blender exporte et que Babylon charge |
| **GUI** | Une interface 2D dessinée *dans* la scène | Étiquettes au-dessus des unités, indicateurs de menace |

---

## 6. La caméra

Quatre types principaux ; un seul nous concerne vraiment.

- **`ArcRotateCamera`** — tourne autour d'un point, comme si l'on inspectait un objet posé sur une table. C'est **la nôtre** : le plateau est le point, et on peut laisser le joueur pivoter un peu autour.
- **`UniversalCamera`** — la caméra à la première personne, pilotée au clavier et à la souris. Pas notre cas.
- **`FlyCamera`** — vol libre dans l'espace. Non.
- **`FollowCamera`** — suit un objet en mouvement. Non.

`camera.attachControl(canvas, true)` branche les entrées du joueur ; sans cet appel, la caméra est fixe — ce qui peut très bien être le choix final pour un jeu de plateau.

À noter : une caméra peut passer en mode **orthographique**, c'est-à-dire sans perspective. Un moteur 3D qui regarde droit vers le bas en orthographique *est* un moteur 2D. C'est la porte de sortie si l'on voulait finalement un rendu plat.

---

## 7. Le clic : comment on sait sur quelle case le joueur a tapé

Question centrale pour nous, et Babylon la traite très bien. L'opération s'appelle le **picking** : on lance un rayon depuis la caméra à travers le point cliqué, et on regarde ce qu'il touche.

- `scene.pick(x, y)` renvoie un objet qui dit `hit` (a-t-on touché quelque chose ?), `pickedMesh` (quoi), `pickedPoint` (où précisément), `distance`.
- `scene.onPointerObservable` permet d'écouter tous les clics et survols en un seul endroit.
- `mesh.isPickable = false` retire un objet du calcul — utile pour le décor, qui ne doit jamais intercepter un clic.
- Alternative plus déclarative : `ActionManager` + `ExecuteCodeAction` sur `OnPickTrigger`, qui attache directement du code à un objet cliquable.

Concrètement chez nous : chaque case du plateau est un objet cliquable qui connaît sa coordonnée. Le clic remonte `« case h6 »` au contrat du plateau (ADR-06), et le reste ne change pas d'un pouce par rapport à la version DOM.

---

## 8. Les figurines : sprites et billboards

> ⚠️ Depuis le 2026-12-07, **2D ou 3D n'est pas décidé** pour les figurines ([ADR-06](../architecture.md)). Cette section vaut pour le cas 2D.

C'est notre cas d'usage principal, déjà audité dans l'ADR-12. Résumé :

- **`SpriteManager`** — pour une planche à cellules régulières. On lui donne le PNG et la taille d'une cellule ; animer, c'est jouer une suite d'index. Toutes les figurines d'un manager sont dessinées **en un seul appel** à la carte graphique.
- **`SpritePackedManager`** — pour un atlas compacté (images de tailles différentes) : le PNG plus un JSON au format TexturePacker.
- **`SpriteMap`** — pour un sol en tuiles.

Un sprite **fait toujours face à la caméra**. Si l'on a besoin de plus de contrôle (matériau propre, éclairage), on utilise plutôt un plan avec `billboardMode` : le mode **`BILLBOARDMODE_Y`** ne pivote qu'autour de l'axe vertical, donc la figurine reste **debout comme un pion en carton** même avec une caméra inclinée. C'est exactement le rendu « figurine sur une table ».

---

## 9. Les animations

Le cas qui sert de fil conducteur : **le joueur pose l'Archer sur c2.** La carte quitte la main, vole jusqu'à la case, s'écrase dans un nuage de poussière, et la figurine apparaît. Une seconde environ, comme dans Hearthstone.

### 9.1 Trois façons d'animer

| Façon | Ce que c'est | Exemple chez nous | D'où ça vient |
|---|---|---|---|
| **`Animation`** | Une valeur qui change entre des images-clés : position, taille, opacité, rotation | La figurine glisse de h5 à h6 · elle tremble quand on la frappe · la caméra tremble à l'impact | Écrite dans le code |
| **Planche de sprites** | Une suite d'images jouée l'une après l'autre (§8) | L'Archer bande son arc | Dessinée, générée, ou **rendue depuis Blender** |
| **`AnimationGroup`** | Plusieurs animations lues ensemble dans un fichier `.glb` : des objets qui bougent, un squelette qui plie un personnage, une forme qui se déforme | Le cercle de runes qui s'ouvre sous la case · la carte en volume qui bascule et s'écrase | **Exportée depuis Blender** |

Les trois se mélangent librement dans la même scène. Une séquence d'invocation typique en utilise deux ou trois à la fois : le cercle de runes vient de Blender, le tremblement de caméra est codé, la poussière est un `ParticleSystem`.

### 9.2 De Blender à la scène : deux chemins

**Chemin A — exporter la 3D.** Blender exporte en **glTF** (`.glb`), Babylon charge le fichier et **joue lui-même** l'animation, en volume, éclairée par la scène. C'est le bon chemin pour **un objet ou un effet** : la carte qui s'écrase, un portail, un cristal qui éclate.

**Chemin B — rendre des images.** Blender **calcule** l'animation image par image, avec une caméra fixe et un fond transparent (*Render → Film → Transparent*). On range les images dans une planche (un outil comme TexturePacker ou *free-tex-packer* produit le PNG et son JSON), et Babylon la joue comme n'importe quelle figurine (§8). C'est le bon chemin pour **les figurines**, qui restent en 2D (ADR-06, ADR-12) : Blender sert alors d'atelier, pas de format.

| | A — glTF | B — planche d'images |
|---|---|---|
| Rendu | Vraie 3D, éclairée par la scène | Image plate, l'éclairage est « peint » dedans |
| Vue sous un autre angle | Oui | Non — l'angle est figé au rendu |
| Effets Blender complexes (fumée, feu, nœuds de matériau) | **Perdus** (voir §9.3) | **Conservés** — c'est une image |
| Poids | Léger | Lourd si l'animation est longue ou grande |
| Pour quoi | Objets, cartes, portails | Figurines, explosions « peintes » |

La couche verbe → visuel (ADR-12) rend ce choix **indifférent au reste du jeu** : on peut commencer par une planche et passer au `.glb` plus tard, carte par carte.

### 9.3 Préparer le fichier dans Blender

**Ce que glTF transporte :**

- le déplacement, la rotation et la taille des objets ;
- un **squelette** (Blender dit *armature* : des os qui plient un personnage) et la peau qu'il déforme ;
- les **shape keys** (des formes-clés entre lesquelles un objet se transforme — une carte qui se gondole) ;
- les objets vides (*Empty*) : ils arrivent dans Babylon comme des `TransformNode` et servent de **repères** — un vide nommé `fx_impact` dit à Babylon où faire partir la poussière.

**Ce qu'il ne transporte pas**, et comment le remplacer :

| Perdu à l'export | À la place |
|---|---|
| Les particules et simulations Blender (fumée, feu, tissu) | Un `ParticleSystem` Babylon, placé sur un vide exporté · ou le chemin B |
| Les matériaux calculés par des nœuds (un bois, une pierre que Blender invente par une formule au lieu de lire une image) | Seul le matériau standard (*Principled BSDF*) et ses images passent. Demander à Blender de **dessiner le résultat dans une image** (*Bake*), puis poser cette image sur l'objet |
| Les contraintes et la cinématique inverse (un os qui en suit un autre) | Demander à Blender d'**enregistrer la position de chaque os à chaque image**, pour que l'animation n'ait plus besoin de la règle qui la produisait (*Object → Animation → Bake Action*, ou l'option d'export *Always Sample Animations*) |
| Les marqueurs de la ligne de temps | Écrire l'instant du contact dans une table JSON (§9.4) |

**La liste à suivre avant chaque export :**

1. **Une Action Blender par animation, bien nommée** (`Summon`, `Slam`). Chacune devient un `AnimationGroup` du même nom dans Babylon.
2. **Appliquer les transformations** (*Ctrl+A → All Transforms*), sinon l'objet arrive tourné ou à la mauvaise taille.
3. **Garder l'échelle : 1 unité Blender = 1 unité Babylon.** Décider une fois pour toutes la taille d'une case (par exemple 1 unité) et modéliser à cette échelle.
4. Laisser l'option **+Y Up** cochée : Blender a l'axe vertical en Z, glTF en Y, l'exporteur convertit.
5. **Vérifier dans le bac à sable** [sandbox.babylonjs.com](https://sandbox.babylonjs.com) : on y glisse le `.glb`, et la liste de ses animations apparaît avec un bouton lecture. Si ça marche là, ça marchera chez nous.

### 9.4 Charger et jouer l'animation

Le principe : **charger le fichier une fois** au démarrage, puis en **poser une copie** à chaque invocation, la jouer, et la jeter quand elle a fini.

```ts
// Once, at startup: the file is read and kept in memory.
const summonFx = await LoadAssetContainerAsync('/fx/summon.glb', scene);

// Each time a unit is summoned: a copy on the square, played once, then thrown away.
export function playSummon(at: Vector3): Promise<void> {
  const copy = summonFx.instantiateModelsToScene();
  copy.rootNodes[0].position.copyFrom(at);
  const group = copy.animationGroups.find((g) => g.name === 'Summon')!;
  return new Promise((resolve) => {
    group.onAnimationGroupEndObservable.addOnce(() => {
      copy.dispose();
      resolve();
    });
    group.play(false); // false: once, not in a loop
  });
}
```

*Esquisse pour fixer les idées : les noms exacts des fonctions de chargement ont changé entre versions de Babylon, on les vérifiera au moment de coder.*

Trois points à retenir :

- **La fonction rend une promesse** (`Promise`) qui se résout quand l'animation est finie. C'est ce qui permet d'enchaîner les animations dans l'ordre (§9.6).
- **Par défaut, le chargeur glTF lance la première animation dès le chargement.** Il faut le désactiver (option `animationStartMode` à `NONE`), sinon l'effet se joue au démarrage, dans le vide.
- **L'instant du contact** — celui où la carte touche la case — ne vient pas de Blender (§9.3). On l'écrit dans une table JSON, à côté des sons (ADR-14) : `"summoned": { "fx": "summon.glb", "group": "Summon", "contactAt": 0.6 }`. À 0,6 seconde, la scène lance la poussière et le tremblement de caméra, et la couche audio joue le choc. Babylon sait appeler du code à une image précise d'une animation (`AnimationEvent`).

### 9.5 Poser une carte, comme dans Hearthstone

La séquence, découpée :

1. **La carte quitte la main** et vole vers c2, en grandissant.
2. **Elle bascule et s'écrase** sur la case. Contact : poussière, tremblement de caméra, son.
3. **La figurine apparaît** — elle monte du sol, ou le portail s'ouvre et la révèle.
4. **Retour au calme** ; le joueur reprend la main.

**La difficulté : la main n'est pas dans la scène.** Les cartes en main sont dessinées par React, en HTML (ADR-12), et la case c2 est dans le `<canvas>` de Babylon. Une carte HTML ne peut pas entrer dans le canvas. Deux façons de faire le passage :

- **Le relais — recommandé.** La carte HTML vole jusqu'au point de l'écran situé au-dessus de c2 — Babylon donne ce point (`Vector3.Project` convertit une position de la scène en pixels de l'écran). À l'arrivée, dans la même image, la carte HTML disparaît et une carte en volume (un plan texturé avec la même illustration, ou le `.glb` de Blender) prend sa place dans la scène pour l'écrasement. Si la taille et la position coïncident, l'œil ne voit pas la couture.
- **Tout dans la scène.** Dès que le joueur saisit la carte, elle devient un objet de la scène qui suit le pointeur. Plus cohérent en volume, mais il faut refaire dans Babylon ce que React fait bien : le survol de la main, le texte de la carte, l'accessibilité.

### 9.6 Le vrai problème : le moteur a déjà fini

Le joueur pose l'Archer sur c2. Le moteur répond **en moins d'une milliseconde** : une nouvelle partie où l'Archer est **déjà** sur c2, et une liste d'événements — `cardPlayed`, `crystalsSpent`, `summoned`.

Si la scène se contente de suivre l'état (le schéma du §4), l'Archer apparaît sur c2 **avant même que la carte ait quitté la main**. Et quand une seule action en produit plusieurs — un sort qui pousse une unité puis la tue — tout arrive en même temps.

> ### ⚠️ Et depuis la story 5.2, cette file reçoit ses événements du réseau
>
> [`artifacts/etudes/etude-colyseus.md`](../../artifacts/etudes/etude-colyseus.md) a tranché le 2026-12-13 : le moteur vit **sur le serveur**, et la salle envoie au navigateur **un seul message portant le tableau d'événements entier** — jamais un message par événement. Deux conséquences pour cette file :
>
> - **l'ordre n'est plus à garantir** : il est celui du tableau que `play()` a rendu, et ce tableau voyage d'un bloc ;
> - **le message porte `afterNextPatch: true`**, donc il arrive **après** la mise à jour du plateau partagé. Sans ce drapeau, un message part tout de suite et l'état jusqu'à 50 ms plus tard : la file animerait une mort avant de savoir que la pièce a bougé.

**La proposition : une file d'attente d'événements.** L'écran rejoue les événements **un par un**, chacun étant une animation qui rend une promesse, et n'attaque le suivant qu'une fois le précédent fini.

```mermaid
sequenceDiagram
    participant J as Joueur
    participant M as Moteur
    participant L as Legend State
    participant F as File d'attente
    participant S as Scène

    J->>M: poser l'Archer sur c2
    M-->>L: nouvel état (l'Archer est déjà sur c2)
    M-->>F: cardPlayed · crystalsSpent · summoned
    F->>S: cardPlayed → la carte vole (0,5 s)
    F->>S: summoned → impact, figurine (0,8 s)
    F-->>J: fini — la main se débloque
```

C'est ainsi que fonctionne Hearthstone : le serveur a tout résolu d'un coup, et le client rejoue l'historique pas à pas.

Ce que ça demande, et ce que ça ne demande pas :

- **Rien dans le moteur.** Les événements existent déjà (`summoned`, `moved`, `killed`, `pushed`…) et portent ce qu'il faut : quoi, d'où, vers où. C'est la couche verbe → visuel de l'ADR-12, étalée dans le temps.
- **L'état reste la vérité.** À la fin de la file, la scène vérifie qu'elle montre bien l'état. Et au chargement d'une partie ou à une reconnexion, il n'y a pas d'événements à rejouer : la scène dessine l'état directement, sans animation.
- **✅ Ce que le joueur fait pendant l'animation — tranché par l'utilisateur le 2026-12-13 : il attend qu'elle finisse.** Ses mots : « Attendre qu'elle finisse. » Donc **aucune accélération de la file à écrire**, et le plateau n'accepte pas de clic tant que la file n'est pas vide. L'autre voie — jouer par-dessus, la file rattrapant, comme Hearthstone — est écartée tant que personne ne se plaint de l'attente en jouant.
- **La version DOM aura le même besoin** dès sa première animation. La file se décide donc avant Babylon, pas avec.

⚠️ Cette proposition corrige ce qu'affirment l'ADR-06 et l'ADR-16 : ce n'est plus `onChange` de Legend State qui pilote les figurines, ce sont **les événements**. `onChange` reste utile pour tout ce qui ne s'anime pas (un compteur de cristaux, une case surlignée). À trancher, puis à reporter dans [architecture.md](../architecture.md).

---

## 10. Les paquets et le poids

Babylon se découpe en paquets npm sous `@babylonjs` : **`core`** (le moteur), **`gui`**, **`loaders`** (les formats de fichiers 3D), **`materials`**, **`post-processes`**, **`procedural-textures`**, **`serializers`**, **`inspector`**.

Le poids se maîtrise en **important précisément ce dont on se sert**, fichier par fichier plutôt que depuis l'index du paquet :

```ts
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder.js";
```

La documentation chiffre le gain : environ **700 Ko au lieu de 2,3 Mo** sur leur exemple. C'est une discipline à tenir dès le premier import, sinon on embarque tout le moteur.

Même discipline pour les `.glb` : on n'importe que le chargeur glTF, pas tous les formats de `loaders`. Et les fichiers eux-mêmes se compressent (Draco ou meshopt pour les formes, KTX2 pour les textures) — à regarder quand on en aura plus d'une poignée.

---

## 11. Premier audit : ce qu'on utilisera, ce qu'on laissera

| | Sujet | Décision |
|---|---|---|
| ✅ | `Engine` + `Scene`, une seule scène | Le socle |
| ✅ | `ArcRotateCamera`, éventuellement figée | Vue du plateau |
| ✅ | Lumière ambiante + directionnelle avec ombres | Ce qui donne le volume |
| ✅ | Les 64 cases en objets cliquables | Le plateau et le picking |
| ✅ | `SpriteManager` / `SpritePackedManager` | **Les unités** |
| ✅ | `scene.onPointerObservable` et le picking | Le clic du joueur |
| ✅ | `Animation` | Déplacements fluides, tremblements |
| ✅ | Import fichier par fichier | Maîtrise du poids |
| ✅ | `Inspector` | Outil de développement uniquement |
| 🕓 | `ParticleSystem` | Plus tard — le « juice » |
| 🕓 | `GUI` | Plus tard — étiquettes dans la scène |
| 🕓 | `loaders` + glTF/GLB, `AnimationGroup` | **Dès le premier effet venu de Blender** (§9) — plus seulement pour de vrais modèles 3D (ADR-12) |
| 🕓 | Blender → planche d'images | Pour animer les figurines sans quitter la 2D (§9.2, chemin B) |
| ❌ | Physique (Havok) | Aucun besoin : rien ne tombe, rien ne rebondit |
| ❌ | Réalité virtuelle / augmentée | Hors sujet |
| ❌ | Node Material Editor | Trop, pour l'instant |

**Ce qui reste à creuser**, story par story : comment construire les 64 cases sans créer 64 objets coûteux (il existe des mécanismes de copie légère) · comment brancher `onChange` de Legend State sur les figurines proprement · comment doser lumière et ombres pour un plateau lisible · si `NullEngine` — un moteur sans écran — peut servir à tester le rendu automatiquement.

**Ce qui reste à décider** sur les animations (§9) : la file d'attente d'événements, et où elle vit · ce que fait le joueur pendant qu'une animation se joue · le relais de la carte entre la main et la scène · ce qui vient de Blender et ce qui s'écrit dans le code.

---

## 12. Où c'est décidé

- **[ADR-06](../architecture.md)** — la cible est un plateau illustré en volume ; le DOM est la version 1.
- **[ADR-12](../architecture.md)** — la couche verbe → visuel, l'entrée des assets 2D, le chemin vers de vrais modèles 3D.
- **[ADR-14](../architecture.md)** — la couche son, qui écoute les mêmes événements que les animations et joue le choc au contact.
- **[ADR-16](../architecture.md)** — Legend State, et pourquoi son cœur pilote une scène Babylon aussi bien que du React.
