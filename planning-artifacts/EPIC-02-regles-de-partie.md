# EPIC-02 — Les règles de partie

## Objectif

Faire tourner une partie complète : deux joueurs, chacun son tour, jusqu'au mat. Toujours sans interface.

## Ce qui est dedans

- L'état d'une partie et le **journal des événements** : une action entre, des événements sortent, un nouvel état est produit. Rien n'est modifié sur place.
- Le tour : recharge de la mana, pioche, constat d'échec, **2 activations libres**, fin de tour.
- Le déplacement (en points) et l'attaque (**une activation, une cible, une mort**).
- Le déploiement à points avant la partie, et les cartes gardées en main.
- Les **crochets de classe** : les quatre traits de héros branchés, sans `if` dans le moteur.
- La **recherche de résolutions** et le mat : les deux moments — preuve à la fin du tour de l'attaquant, sanction à la fin du tour du défenseur.
- La fin de partie, et la limite de tours.
- La **configuration injectée** : tous les chiffres réglables, rien en dur.

## Ce qui n'y est pas

Les cartes (Epic 3, hors les cartes factices nécessaires aux tests) · l'interface · le réseau.

## Ce dont elle dépend

L'Epic 1 terminée. Décisions : ADR-02, 04, 11, 14.

## Comment on sait que c'est fini

La partie type du [PRD §11](../Docs/PRD.md) se rejoue en test, du déploiement au mat au tour 12, et le moteur produit le même résultat. Et : un héros en échec qui a une issue et ne la prend pas meurt en fin de son tour ; un héros sans aucune issue est déclaré mat à la fin du tour adverse et ne joue pas.

## Stories

- **2.1** — L'état de partie, les actions, le journal d'événements
- **2.2** — Le tour : mana, pioche, activations
- **2.3** — Déplacement et attaque
- **2.4** — Le déploiement à points et la main de départ
- **2.5** — Les crochets de classe
- **2.6** — La recherche de résolutions et le mat
- **2.7** — La fin de partie
- **2.8** — La configuration injectée
