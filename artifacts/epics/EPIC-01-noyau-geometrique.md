# EPIC-01 — Le noyau géométrique

## Statut : ✅ **DONE** — le 2026-09-12

**Les dix stories sont terminées et relues.** 485 tests, couverture **100 %** *(596 instructions · 300 branches · 129 fonctions · 541 lignes)*, les deux vérifications de types vertes, le moteur sans une seule dépendance.

Les critères d'acceptation, relancés le jour de la clôture :

| Le critère | Ce que le moteur répond |
|---|---|
| **§4.5** — héros h5, mêlée f5, archer **h2** | en échec, **0** case de fuite |
| **§5.2** — la dernière case fermée par sa propre garde | en échec, **0** case de fuite *(mat pour tout héros sauf le Voleur, dont le trait est l'Epic 2)* |
| **§4.4** — trois mêlées en f5, g3, g7 | **acculé** : 0 case de fuite, **pas** en échec |
| un terrain **barre un camp et pas l'autre** | `f4:blocks-upper` → **0** case barrée pour le camp bas, **1** pour le camp haut |
| une **forêt** coupe un rayon | archer en h1, portée 4 vers le nord : **4** cases, plus qu'**2** avec une forêt en h3 |
| un **marais** coûte double | piquier à 1 point : **8** cases sur sol nu, **7** avec un marais voisin |
| une **colline** donne une case de plus | archer en d1 : **4** cases contrôlées au sol, **5** sur la colline |

**Deux choses trouvées en la fermant**, et corrigées avant : *« le déplacement compté en points »* était au périmètre depuis le début et **aucune story ne l'avait pris** *(d'où la 1.10)* · et le critère du §5.2 annonçait *« une case de fuite reste »*, ce qui n'est vrai que du **Voleur** — il est passé à l'Epic 2, avec la story 2.5 qui portera son trait.

## Objectif

Écrire la partie du moteur qui répond à **une seule question** : *quelles cases sont contrôlées, et le héros peut-il encore aller quelque part ?*

Pas de tour, pas de cristaux, pas de cartes. Juste la géométrie.

## Pourquoi elle passe en premier

C'est là qu'est le risque technique réel, et tout le reste s'appuie dessus. Le contrôle décide de l'échec, l'échec décide du mat, le mat est la condition de victoire. Si cette couche est juste, le reste est de la comptabilité.

Elle se teste entièrement **sans interface et sans base de données**, en ligne de commande.

## Ce qui est dedans

- Le plateau 8×8 représenté par des nombres (bitboards en `BigInt`).
- Les **trois questions** posées à une case : occupée · traversable (et ça peut différer selon le camp) · les tirs la traversent-ils.
- Les formes de portée : mêlée à 4 et à 8 cases, rayon droit, diagonales, cône, croix — avec **orientation** et **portée maximale**, arrêtées au premier obstacle.
- Le **contrôle d'une unité**, calculé à partir de la case où elle se tient (donc du terrain sous elle).
- Le contrôle **par camp**, l'**échec**, les **cases de fuite**, l'état **acculé**.
- Le déplacement compté en **points**, pas en cases.
- Une **notation textuelle** d'une position, pour écrire un test en une ligne.

## Ce qui n'y est pas

Le tour et les activations · les cristaux et la pioche · les cartes · la recherche de mat · les classes · toute interface · Supabase.

## Ce dont elle dépend

Rien. C'est le point de départ. Décisions applicables : [architecture](../../Docs/architecture.md) ADR-02, 03, 10, 13, 15.

## Comment on teste, au fil de l'eau

Chaque story porte ses propres tests, dès la première. Exemples :

**Aucun de ces tests ne nomme une carte.** À ce stade, ni la Tour de guet ni l'Archer n'existent — ce sont des cartes, elles naîtront en JSON à l'Epic 3. Le plateau ne connaît que des **propriétés** : cette case barre-t-elle le passage — **et à qui** · bloque-t-elle les rayons · que coûte-t-elle · que donne-t-elle à qui l'occupe. Les tests fabriquent donc leurs données à la main *(code en anglais, cf. `.claude/rules/language.md`)* :

```ts
const board = { c3: { blocksMovement: "enemies", blocksSight: false } };
```

> **Bon indicateur :** si le **code du moteur** devait nommer une carte, ce serait le signe qu'il a des cartes en dur — précisément ce que l'ADR-05 interdit. Le test « la carte Tour de guet déclare-t-elle bien ces propriétés ? » existera aussi, mais à l'Epic 3.
>
> **Précision du 2026-09-10, après la relecture de la story 1.4.** Ce que cette règle interdit, c'est qu'un **nom de carte entre dans le moteur**. Elle n'interdit pas qu'un test *appelle* ses données d'essai `WALLED` ou `FORTRESS` : c'est une constante locale au fichier de test, et la nommer `TERRAIN_A` rendrait le test illisible sans rien protéger. *(Ces deux noms décrivent un sol, pas une carte — c'est justement pour ça qu'ils ont remplacé `BARRICADE` et `PORTCULLIS` le 2026-09-11.)* Le contrôle qui compte est mécanique : **`packages/engine/src/` ne contient aucun nom de carte hors commentaire**, et c'est vérifiable d'un `grep`. La story 1.4 nomme ses fixtures ; le moteur, lui, ne connaît que `blocksMovement`, `blocksSight` et `moveCost`.

| Story | Ce qui se teste immédiatement |
|---|---|
| 1.2 | « h5 est-elle dans cet ensemble de cases ? », union, intersection |
| 1.3 | a1 a 3 voisines, d4 en a 8 · entre h1 et h5 : h2, h3, h4 |
| 1.4 | une case qui bloque tout le monde arrête un déplacement · une case qui ne bloque que les ennemis laisse passer son propriétaire |
| 1.6 | une unité en forme de rayon, portée 4, orientée au nord, posée en h1 → couvre h2 à h5 · avec un obstacle en h3 → h2 et h3 seulement |
| 1.7 | la même unité posée sur une case qui donne +1 de portée → couvre une case de plus |
| 1.8 | héros en h5 + une unité ennemie de mêlée en f5 → 3 cases de fuite fermées |

C'est pour ça que **la notation vient tôt** (story 1.5, juste après le plateau) : à partir de là, chaque test s'écrit en une ligne au lieu de quinze.

## Comment on sait que l'epic est finie

C'est le critère d'acceptation de l'ensemble, pas le premier test qu'on écrit. Les trois positions de référence du [PRD](../../Docs/PRD.md) passent, chacune en une ligne de notation :

1. **§4.5** — le mat en deux unités : héros en h5, mêlée en f5, archer en **h2** → en échec, zéro case de fuite. *(Corrigé le 2026-09-12 : cette ligne disait h1, et de h1 le héros s'échappe par h6 — la story 1.9 en a fait un test.)*
2. **§5.2** — les mêmes cases fermées, mais h6 **occupée par un allié et non contrôlée** → **zéro case de fuite**, donc mat. *(Corrigé le 2026-09-12 : cette ligne disait « une case de fuite reste ». C'est vrai du **Voleur**, qui échange sa place avec sa garde — mais son trait est un crochet de classe, donc l'Epic 2. Pour tout autre héros, et donc pour ce moteur, cette position est un mat. Le critère « une case de fuite reste » est passé à l'Epic 2.)*
3. **§4.4** — l'acculé : trois mêlées en f5, g3, g7 → zéro case de fuite et **pas** en échec.

Plus : un terrain **barre la route à un camp et pas à l'autre** *(c'est ce qui oblige à un jeu de cases par camp, et non un seul)*, une forêt coupe un rayon, un marais coûte double, une unité posée sur une colline contrôle une case de plus.

## Stories

- **1.1** — Le paquet `engine` : squelette TypeScript, tests, zéro dépendance
- **1.2** — `SquareSet` : le plateau en `BigInt`
- **1.3** — Les tables précalculées : voisines, rayons, cases entre deux cases
- **1.4** — Le plateau et ses trois questions
- **1.5** — La notation textuelle d'une position *(remontée : elle rend tous les tests suivants lisibles)*
- **1.6** — Les formes de portée et l'orientation
- **1.7** — Le contrôle d'une unité, à partir de la case où elle se tient
- **1.8** — Contrôle par camp, échec, cases de fuite, acculé
- **1.9** — **Une batterie de positions**, pas seulement les deux du PRD
- **1.10** — Le déplacement compté en points *(ajoutée le 2026-09-12 : elle était dans le périmètre de l'epic depuis le début et aucune story ne l'avait prise)*

> **Ce que la 1.9 doit couvrir, décidé le 2026-09-10.** Deux positions de référence ne suffisent pas à éprouver un mat. Elle portera au minimum : le mat au **bord** et le mat au **coin** · un mat **manqué d'une case** pour chaque façon de le manquer — hors de portée, orientation tournée, rayon bloqué, case seulement occupée et non couverte · le héros au **centre**, qui ne se mate pas avec deux unités · les deux positions du PRD *(§4.5 et §5.2)* · et le cas du **voleur**, dont les gardes ne l'emprisonnent pas.
>
> Le principe : pour chaque mat, **la même position à une case près qui n'en est pas un**. Un test qui ne montre que des mats ne prouve pas qu'on sait les distinguer.

> **Ce que les couleurs (ADR-17) changent ici : rien.** Cette epic est de la géométrie pure — cases, ensembles, plateau, notation, portées, contrôle, échec. Aucune de ses stories ne connaît une carte, une couleur ou un cristal. Le troisième contenu d'une case, l'**objet** (PRD §3.1), s'ajoutera au `Board` comme une troisième carte de cases, **sans jeu de cases nouveau** et sans reprendre une ligne de ce qui est écrit — voir l'amendement de l'ADR-15.
