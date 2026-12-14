# STORY 5.2 — Étude Colyseus

## Statut : ✅ **DONE** — le 2026-12-14, clos par la relecture *(le compte des passes et des constats est dans [`REVIEW-STORY-5.2.md`](./REVIEW-STORY-5.2.md), qui seul peut le tenir à jour)*

> ⚠️ **Ce fichier est écrit APRÈS le travail, le 2026-12-14, et c'est un défaut de méthode, pas une façon de faire.**
>
> L'étude a été livrée le 2026-12-13 sous la forme d'un document de `artifacts/etudes/`, **sans aucun des trois fichiers qu'une story numérotée doit porter**. Je m'étais appuyé sur le précédent de l'étude Babylon.js — mais celle-là **ne porte aucun numéro** dans l'epic, alors que la 5.2 en porte un, et que les cinquante stories numérotées du dépôt ont toutes leurs fichiers ici.
>
> L'utilisateur l'a relevé le 2026-12-14 : *« ou est la 5.2 dans artifacts/stories/ ? »*, puis *« mais c'est toi qui a commis une erreur énorme et donc c'est à toi à tout corriger !!?? »*.
>
> **Donc cette story ne décrit pas un plan à valider** : elle dit la question qui était posée, ce que l'étude devait trancher, et ce que la relecture doit vérifier. [`story-workflow.md`](../../.claude/rules/story-workflow.md) demande l'inverse — la story d'abord, le code ensuite — et cette inversion est à mettre au passif de la story.

*Deuxième story de l'[Epic 5](../epics/EPIC-05-ecran-de-jeu.md), après la [5.1](./STORY-5.1-la-partie-vue-par-un-camp.md).*

---

## En une phrase

Lire Colyseus pour trancher **ce qui descend du serveur vers les deux navigateurs** — l'état du moteur recopié, ou ses événements —, et répondre aux trois questions que `Docs/colyseus/README.md` §10 laissait ouvertes : tester une salle, la reconnexion, l'hébergement.

## La question, telle qu'elle était posée

[`Docs/colyseus/README.md`](../../Docs/colyseus/README.md) §9 et l'[ADR-09](../../Docs/architecture.md) posaient la même depuis un an, et écrivaient tous les deux le même penchant :

> **A.** recopier l'état du moteur dans des classes `Schema`, que Colyseus synchronise tout seul.
> **B.** faire descendre les **événements** que `play()` rend, et laisser le navigateur reconstruire.
> *« Le penchant est la seconde. »*

**Elle vient tôt dans l'epic pour une raison précise** : les stories 5.5 à 5.21 dessinent l'écran. Les écrire avant de savoir ce qui voyage, c'est risquer de découvrir à la 5.22 que la forme choisie ne passe pas le réseau.

## Ce qu'on construit

**Un document, pas du code.** Aucun fichier de `packages/` ni d'`apps/` n'est touché par cette story. Ce qu'elle produit :

| Fichier | Ce qu'il porte |
|---|---|
| [`artifacts/etudes/etude-colyseus.md`](../etudes/etude-colyseus.md) | l'étude : la décision, ses mesures, ses sources |
| [`Docs/architecture/a-match-over-the-network.md`](../../Docs/architecture/a-match-over-the-network.md) | **demandé par l'utilisateur le 2026-12-13** : le dessin de ce qui circule, en mermaid |

Et trois documents qu'elle corrige, parce qu'ils affirmaient autre chose : `Docs/colyseus/README.md`, `Docs/architecture.md` (ADR-09), `Docs/babylon/README.md` §9.6.

## Ce que l'étude devait trancher, et ce qu'elle a répondu

1. **A ou B ?** — **Ni l'un ni l'autre.** A ne s'écrit pas : `Schema` n'a pas de type union, et le moteur exporte des unions de mots. B laisse un trou que Colyseus ne bouche pas : il renvoie l'état complet tout seul à l'arrivée d'un joueur et à sa reconnexion, et rien ne rejoue un message manqué. **La réponse est : le `Schema` porte ce que l'ÉCRAN DESSINE**, donc le contrat du plateau de la story 5.13, et les événements descendent quand même pour ce qui ne dure pas.
2. **Comment on teste une salle** — `@colyseus/testing` sous vitest, avec deux pièges mesurés.
3. **La reconnexion, et la mort du processus** — deux problèmes distincts ; le second est à nous.
4. **L'hébergement** — les deux voies chiffrées.

## Les décisions de l'utilisateur, avec ses mots

| Quand | Ses mots | Ce que ça règle |
|---|---|---|
| **2026-12-13** | *« pour l'instant on se fout de savoir ou on va héberger colyseus, on va fle faire tourner en local »* | **aucun hébergeur n'est choisi.** La salle tourne en local, et aucune story de l'Epic 5 n'en dépend. Le §7 de l'étude reste écrit pour le jour où la question se reposera |
| **2026-12-13** | *« Attendre qu'elle finisse. »* | **ce que le joueur fait pendant une animation** : il attend. Donc aucune accélération de la file à écrire, et le plateau n'accepte aucun clic tant qu'elle tourne. Consigné dans [`Docs/babylon/README.md`](../../Docs/babylon/README.md) §9.6 |
| **2026-12-13** | *« rajoute dans un doc dans Docs/ un diagramme de flux avec la connexion des 2 joueurs dans une room, une partie qui démarre avec l'envoi des messages et du state du moteur vers colyseus de colyseus vers le navigateur des joueurs et inversement / ca me permettra de garder une image de ce qui se passe plus simplement. Réalise ça en mermaid proprement »* | le second fichier livré, `a-match-over-the-network.md` — et ses trois `sequenceDiagram` suivent l'ordre demandé : l'entrée des deux joueurs, le démarrage, puis un coup aller et retour |
| **2026-12-13** | *« la pièce est déjà pliée ne veut strictement rien dire »* | une entrée neuve dans [`parler-clair.md`](../../.claude/rules/parler-clair.md), et quatre phrases corrigées dans `language.md`. ⚠️ **Quatre autres ont été manquées**, trouvées par la relecture du 2026-12-14 et corrigées alors — voir le compte rendu |
| **2026-12-13** | *« C'est incompréhensible »* *(sur une phrase qui empilait trois idées et employait « une projection »)* | une seconde entrée dans [`parler-clair.md`](../../.claude/rules/parler-clair.md), et la phrase entière — *« la salle recopie, dans l'état que Colyseus envoie aux deux navigateurs, seulement ce que l'écran a besoin de dessiner »* — écrite partout à la place du mot |

## Ce sur quoi la relecture doit insister

**Chaque chiffre et chaque citation de l'étude est vérifiable, et c'est là que le risque est.** Un document ne casse aucun test : rien dans le dépôt ne le contredit s'il ment. Les affirmations à refaire une par une sont listées dans [`HANDOVER-STORY-5.2.md`](./HANDOVER-STORY-5.2.md).

## Critère de fin

- L'étude tranche la question, avec ses mesures et ses sources numérotées.
- Les trois documents qui affirmaient le penchant inverse sont corrigés, et renvoient vers elle.
- Le diagramme demandé existe, et ses blocs mermaid sont lus par un analyseur, pas seulement par l'œil.
- L'epic porte ce que la story a tranché et les décisions de l'utilisateur.
- `npm run verify` vert.
