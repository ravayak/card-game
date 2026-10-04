# STORY 3.10 · Le déclencheur, et le tirage au sort

## Statut : ⏳ **À VALIDER**

> ✏️ **Ébauche, écrite le 2026-10-03.** Elle vient après la 3.8 et la 3.9. Rien n'est codé.

## En une phrase

Le moteur apprend à dire **« quand ceci arrive, fais cela »** — et à **tirer au sort** une case quand demander au joueur coûterait un clic par tour.

## Pourquoi les deux ensemble

Les mêmes cartes les réclament. *Nécrose* et *Vieille souche* **font pousser un spore à chaque mort** : sans déclencheur elles ne partent jamais, sans tirage elles demandent un clic à chaque fois. L'une sans l'autre ne livre aucune carte.

## 1. Le déclencheur

**Ce que le moteur ne sait pas faire**, mesuré le 2026-10-03 : rien dans `packages/engine` ne réagit à un événement. Les modificateurs tiennent un **état** pendant un temps *(ADR-15)* ; aucun ne regarde ce qui se passe.

**Quatre cartes l'attendent** : *Cycle* *(Druide blanc)*, *Nécrose* et *Vieille souche* *(noir)*, et le **Piège** du Chasseur — que la story 3.8 livre en **cousant son déclencheur à la main**, pour une carte et un seul événement.

**La forme retenue, celle de Duelyst** *(51 râles sur une seule classe de base)* : **un modificateur qui écoute passer les actions**. Chez nous les modificateurs existent déjà et vivent sur la partie ; il leur manque un crochet.

```
une action est jouée
  → le moteur produit ses événements
  → chaque modificateur qui écoute regarde ces événements
  → celui que ça concerne ajoute ses propres effets
```

**À trancher :**

1. **La liste des événements qui déclenchent est-elle fermée ?** *(recommandé : oui)* — une mort, une entrée sur une case, une invocation, un début de tour. Un déclencheur sur n'importe quoi est impossible à relire.
2. **Un déclencheur peut-il en réveiller un autre ?** Une cascade. Duelyst met l'arbre des actions à plat pour ça. **Il faut une borne**, sinon deux cartes se déclenchent l'une l'autre sans fin.
3. **Une pièce téléportée hors du plateau râle-t-elle ?** Chez Duelyst la condition est double : l'action est **une mort**, et la pièce est **réellement sortie**.
4. **Le piège de la 3.8 est-il repris par le mécanisme général**, ou reste-t-il cousu main ? Le reprendre est plus propre, et ça demande de retoucher une carte qui marche.

## 2. Le tirage au sort

**Décidé le 2026-10-03, et c'est l'[ADR-18](../Docs/architecture.md).** La raison est une raison de joueur : un spore qui pousse à chaque mort, désigné au clic, c'est **un clic par tour, tous les tours**, pour une carte posée une fois.

**Ce qu'on construit :**

- **une partie porte de quoi tirer** — une graine, et le compte des tirages déjà faits ;
- **un effet peut désigner sa case au hasard** parmi celles qui conviennent, au lieu de la demander ;
- **c'est le moteur qui tire, jamais l'écran.** Une règle du jeu ne vit pas dans l'interface.

**Les deux propriétés qui font que ça marche**, et chacune est un test :

- **rejouer une partie depuis ses actions redonne exactement la même partie** — ce dont le serveur a besoin, et la commande de la 3.8.1 pour rejouer coup par coup ;
- **un test choisit sa graine** et retrouve toujours le même tirage.

`play(match, action)` reste **déterministe** : le hasard est dans la partie qu'on lui donne, pas dans la fonction. Rien n'appelle `Math.random()`.

**À trancher :**

1. **Quel tirage ?** Un générateur écrit à la main, court et sans dépendance *(le moteur n'importe rien — ADR-01)*.
2. **Que voit le joueur ?** L'événement doit dire **quelle case est sortie**, sinon l'écran ne sait pas quoi montrer.
3. **S'il n'y a aucune case qui convienne**, que se passe-t-il ? *(recommandé : rien ne pousse, et un événement le dit — pas un refus : la carte était déjà jouée.)*

## Les pièges de cette story

- **Un déclencheur qui part deux fois.** Une unité meurt une fois ; si l'événement est lu à deux endroits, le spore pousse deux fois.
- **L'ordre des déclencheurs** quand deux pièces râlent sur la même mort. Il doit être **écrit**, pas dépendre de l'ordre d'une liste.
- **Le tirage qui se décale.** Si le compte des tirages n'est pas rangé dans la partie, deux relectures divergent et toute la promesse tombe.
- **Le déclencheur qui fait mourir pendant qu'on compte les morts.** Un spore qui pousse sur une case, un piège qui tue, une mort de plus — la borne de la cascade n'est pas une précaution, c'est la condition pour que ça termine.

## Les tests

- une mort fait partir un râle, **une seule fois** ;
- deux pièces qui râlent sur la même mort partent **dans l'ordre écrit** ;
- une cascade s'arrête à la borne ;
- une pièce téléportée hors du plateau **ne râle pas** *(selon ce qui est tranché)* ;
- **la même partie rejouée depuis ses actions donne la même partie**, tirages compris ;
- **deux graines différentes donnent deux tirages différents** sur la même position ;
- aucune case qui convienne : rien ne pousse, l'événement le dit ;
- `npm test`, `npm run typecheck`, `npm run typecheck:engine`, `npm run coverage` à 100 %, `npm run check-cards` propre.

## Comment on sait que c'est fini

Les quatre cartes qui l'attendent se jouent pour de vrai — *Cycle*, *Nécrose*, *Vieille souche*, et le *Piège* s'il est repris —, une partie se rejoue à l'identique, et les quatre commandes passent.

## Ce qui n'est pas dedans

- **Les cartes elles-mêmes.** Cette story livre les deux mécaniques ; les cartes du Druide viennent au second palier.
- **Les combos de râles** — déclencher un râle sans tuer la pièce, le déclencher deux fois, tout ramener d'un coup. Ils sont dans [`piste-rales-d-agonie.md`](../planning-artifacts/piste-rales-d-agonie.md), et le dernier demande la [pile des morts](../planning-artifacts/piste-pile-des-morts.md).
- **Tout autre usage du hasard** : ni pioche mélangée, ni dé. Une carte tire **seulement** quand demander au joueur coûterait un clic par tour.
