# Les classes — kits de sorts

> Catalogue **vivant** des cartes de classe. Les **règles** vivent dans le [PRD](PRD.md), le set commun dans [set-commun.md](set-commun.md).
> Le deck piochable ne contient **que des cartes de classe** : le set commun s'achète en points avant la partie et ne se pioche jamais (PRD §7.3).
> **PROPOSITION** = non validé. Le MVP ne retient que **Chasseur** et **Mage**, et **aucune créature de classe** — uniquement des sorts.

---

## Règles de deck · **OUVERT**

Valeurs de départ : **20 cartes**, **2 exemplaires maximum** par sort. Main de départ et pioche par tour : voir PRD §7.3.

---

## Ce qu'un sort a le droit de faire

> **Un sort peut rediriger ou accélérer ce qui est déjà sur le plateau. Il ne peut pas faire apparaître du contrôle depuis rien.**

C'est la frontière qui protège l'invariant d'anticipation (PRD §7.4). Un archer qu'on fait pivoter était visible, sa portée était connue, son pivot était prévisible : la menace a « marché ». Un tir de barrage qui conjure du contrôle sur du vide, non.

Corollaire pour les cartes cachées : **une carte jouée depuis la main peut coûter du matériel, jamais la partie.** Un piège tue un minion, jamais un héros.

---

## Chasseur — *atteindre* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : son **second déplacement du tour est gratuit s'il recule** — s'il s'éloigne de toute unité ennemie.

| Sort | Mana | Effet |
|---|---|---|
| **Retraite** | 1 | Ton héros se déplace de 2 cases, **en s'éloignant** de toute unité ennemie |
| **Repousser** | 2 | Pousse une unité **ou un héros** d'une case, portée 4. Peut le pousser dans une case contrôlée |
| **Second souffle** | 2 | Un de tes tireurs **pivote et tire gratuitement** — une activation offerte |
| **Piège** | 2 | Sur une case vide de ton camp. Le premier **minion** ennemi qui y entre meurt. **Ne touche jamais un héros** |
| **Œil du chasseur** | 2 | Jusqu'à la fin du tour, un de tes tireurs gagne **+2 de portée** |
| **Tir de précision** | 3 | Tue une unité à portée 6, **en ignorant les obstacles** |

**Notes de conception**

- **Repousser** est la carte signature. C'est elle qui exécute l'arc stratégique du jeu : acculer le héros adverse au bord, où il n'a plus que 3 cases de fuite au lieu de 8. Elle peut le pousser **dans** un filet — il n'y va pas de son plein gré, ce n'est donc pas le suicide interdit par §4.1 ; il aura son tour entier pour s'en sortir. **Carte à surveiller en priorité.**
- **Second souffle** offre une activation, la ressource la plus rare. Bordé par le fait qu'il ne sert qu'à un tireur déjà posé : il accélère une menace existante, il n'en crée pas.
- **Le Piège** est la seule carte cachée du kit, et il ne tue que des minions. C'est ce qui le rend compatible avec l'anticipation.

---

## Mage — *déplacer* · **PROPOSITION**

**Trait du héros** (PRD §5.1) : il **traverse ses propres murs**.

| Sort | Mana | Effet |
|---|---|---|
| **Dissipation** | 2 | Annule le contrôle d'une unité ennemie jusqu'à la fin de ton tour |
| **Mur de force** | 2 | Une **Barricade temporaire** (2 tours) sur une case vide adjacente à une de tes unités |
| **Chaînes de givre** | 2 | Une unité ennemie ne peut pas être activée au prochain tour adverse |
| **Permutation** | 3 | Échange les positions de **deux de tes unités**, n'importe où sur le plateau |
| **Foudre** | 3 | Tue une unité à portée 4, **sans ligne de vue** |
| **Clignotement** | 4 | Ton héros se téléporte sur une case **libre et non contrôlée** à 3 cases |

**Notes de conception**

- **Clignotement** est bordé comme l'exige l'invariant n°1 : distance plafonnée, case d'arrivée libre et non contrôlée. On le contre en **couvrant son anneau d'arrivée**. À 4 mana pour une seule fuite, il ne se joue pas deux fois par partie sans y consacrer son économie.
- **Mur de force** doit être posé **adjacent à une de tes unités** : le mur a donc « marché » jusque-là, il ne surgit pas de nulle part.
- **Chaînes de givre** est la carte à surveiller du kit. Elle ne retire pas une activation, mais elle prive l'adversaire de l'unité qui portait son plan. Dans un jeu à 2 activations, geler la bonne pièce vaut presque un tour.

---

## Contraste des deux kits

Le **Chasseur** agit **sur l'adversaire, à distance** : il pousse, il tue de loin, il piège. Le **Mage** agit **sur le plateau et sur lui-même** : il coupe, il déplace, il annule. Aucun des deux ne se bat au corps à corps — c'est le rôle du set commun.

C'est le couple choisi pour le MVP parce qu'il oppose directement les deux moitiés de la mécanique centrale : **l'un ferme le filet, l'autre s'en échappe.**

---

## Guerrier et Voleur · *hors MVP, esquisses*

**Guerrier — tenir.** Trait : seul héros autorisé à terminer son déplacement sur une case contrôlée, et immunisé au déplacement forcé. Ses sorts tournent autour de l'armure (§6.1), du blocage et de la provocation.

**Voleur — contourner.** Trait : il échange sa case avec une unité amie adjacente. Sorts : **Substitution** (échange à portée 3), **Ordre** (force un minion ennemi à se déplacer d'une case).

---

## Journal des décisions

- **2026-09-04** — Création. Kits Chasseur et Mage proposés (6 sorts chacun, sans créature de classe). Frontière posée : *un sort redirige ou accélère ce qui est sur le plateau, il ne conjure pas de contrôle depuis rien*.
