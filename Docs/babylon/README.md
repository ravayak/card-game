# Babylon.js — présentation et premier audit

> **But de ce document** : comprendre ce qu'est Babylon, comment il est bâti, et ce qu'on en utilisera. Une présentation, pas un manuel — aucun détail d'API au-delà du nécessaire.
> Contexte : [architecture.md](../architecture.md) ADR-06 (le plateau illustré est la cible), ADR-12 (les assets), ADR-16 (Legend State).
> Statut : **premier audit**, à approfondir story par story quand on y arrivera.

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
    S --> N4["Sprite<br/>les images dressées"]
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

C'est notre cas d'usage principal, déjà audité dans l'ADR-12. Résumé :

- **`SpriteManager`** — pour une planche à cellules régulières. On lui donne le PNG et la taille d'une cellule ; animer, c'est jouer une suite d'index. Toutes les figurines d'un manager sont dessinées **en un seul appel** à la carte graphique.
- **`SpritePackedManager`** — pour un atlas compacté (images de tailles différentes) : le PNG plus un JSON au format TexturePacker.
- **`SpriteMap`** — pour un sol en tuiles.

Un sprite **fait toujours face à la caméra**. Si l'on a besoin de plus de contrôle (matériau propre, éclairage), on utilise plutôt un plan avec `billboardMode` : le mode **`BILLBOARDMODE_Y`** ne pivote qu'autour de l'axe vertical, donc la figurine reste **debout comme un pion en carton** même avec une caméra inclinée. C'est exactement le rendu « figurine sur une table ».

---

## 9. Les paquets et le poids

Babylon se découpe en paquets npm sous `@babylonjs` : **`core`** (le moteur), **`gui`**, **`loaders`** (les formats de fichiers 3D), **`materials`**, **`post-processes`**, **`procedural-textures`**, **`serializers`**, **`inspector`**.

Le poids se maîtrise en **important précisément ce dont on se sert**, fichier par fichier plutôt que depuis l'index du paquet :

```ts
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder.js";
```

La documentation chiffre le gain : environ **700 Ko au lieu de 2,3 Mo** sur leur exemple. C'est une discipline à tenir dès le premier import, sinon on embarque tout le moteur.

---

## 10. Premier audit : ce qu'on utilisera, ce qu'on laissera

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
| 🕓 | `loaders` + glTF/GLB | Seulement si un jour on veut de vrais modèles 3D (ADR-12) |
| ❌ | Physique (Havok) | Aucun besoin : rien ne tombe, rien ne rebondit |
| ❌ | Réalité virtuelle / augmentée | Hors sujet |
| ❌ | Node Material Editor | Trop, pour l'instant |

**Ce qui reste à creuser**, story par story : comment construire les 64 cases sans créer 64 objets coûteux (il existe des mécanismes de copie légère) · comment brancher `onChange` de Legend State sur les figurines proprement · comment doser lumière et ombres pour un plateau lisible · si `NullEngine` — un moteur sans écran — peut servir à tester le rendu automatiquement.

---

## 11. Où c'est décidé

- **[ADR-06](../architecture.md)** — la cible est un plateau illustré en volume ; le DOM est la version 1.
- **[ADR-12](../architecture.md)** — la couche verbe → visuel, l'entrée des assets 2D, le chemin vers de vrais modèles 3D.
- **[ADR-16](../architecture.md)** — Legend State, et pourquoi son cœur pilote une scène Babylon aussi bien que du React.
