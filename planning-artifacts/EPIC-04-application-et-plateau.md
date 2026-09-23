# EPIC-04 — L'application et le plateau

## Objectif

Rendre le jeu jouable : deux joueurs sur la même machine, chacun son tour, du déploiement au mat. Moche, mais complet.

## Ce qui est dedans

- Le dépôt organisé en trois morceaux : l'application, le moteur, les cartes.
- L'application Next.js, avec **Legend State** pour l'état de l'interface (ADR-16).
- Le **contrat du plateau** : il reçoit les unités, les destinations permises et les cases à surligner ; il renvoie « telle unité vers telle case ». **Il ne connaît aucune règle.** C'est ce qui permettra de le remplacer plus tard par un rendu en volume sans toucher au reste.
- Le plateau en grille CSS, cases grises.
- L'affichage des menaces : les cases contrôlées autour du héros, les rayons d'une unité au survol, l'échec, l'acculé.
- La main, le déploiement, le déclenchement des actions.
- Le **panneau de réglages** : changer la vitesse du héros, la portée des tirs, le nombre d'activations — **en cours de partie**.
- La partie locale à deux.

## Ce qui n'y est pas

Le réseau · les comptes et la sauvegarde · l'art · le son (l'ADR-14 est prêt, l'implémentation vient après) · le rendu en volume · **l'horloge** — la règle est actée (PRD §4.4), le moteur reçoit déjà `timeout` (story 2.7), mais **l'algorithme de la pendule est à reprendre de lichess** (`lila`, `Clock` : délai réseau, incrément, déconnexion), pas à réinventer ; il viendra avec le serveur, qui doit faire autorité sur le temps.

**Un préalable côté moteur.** Le **Chasseur** est l'une des deux classes du MVP, et son trait — *un second pas gratuit dans le tour s'il l'éloigne de tout ennemi* (PRD §5.1, rétabli le 2026-09-22) — **n'est pas codé**. C'est un crochet de classe de plus, comme ceux du Guerrier et du Voleur (story 2.5) : une story courte, à faire avant de jouer.

**Ce qui n'y est pas non plus : le pouvoir de héros.** Le bouton réutilisable à la Hearthstone n'existe pas et n'est pas prévu. Si les traits de classe se révèlent trop maigres en jouant, le PRD §12 dit sous quelles formes on le rouvrira — notamment **une carte qui revient en main à chaque tour**.

## Ce dont elle dépend

Les Epics 1, 2 et 3. Décisions : ADR-04, 06, 07, 13, 16.

## Comment on sait que c'est fini

Deux personnes jouent trois parties d'affilée **et veulent en faire une quatrième**. C'est le critère du [PRD §13](../Docs/PRD.md).

Et, parce qu'on a sauté les parties sur papier : on peut changer un chiffre pendant une partie et voir immédiatement l'effet sur le plateau.

## Stories

- **4.1** — Le dépôt en trois morceaux et l'application Next.js
- **4.2** — Le contrat du plateau
- **4.3** — Le plateau en grille CSS
- **4.4** — L'affichage des menaces
- **4.5** — La main, le déploiement, les actions
- **4.6** — Le panneau de réglages
- **4.7** — La partie locale à deux
