# EPIC-03 — Les cartes

## Objectif

Décrire les cartes en **données**, pas en code, de façon à ce que le moteur puisse à la fois les **appliquer** quand un joueur clique et **dire d'avance où il a le droit de cliquer**.

## Le point difficile

C'est le sujet de conception le plus délicat du projet.

Une carte déclare deux choses : **qui elle peut viser** et **ce qu'elle fait**. Le moteur possède un petit vocabulaire fixe ; les cartes le combinent. Une carte qui n'utilise que du vocabulaire existant s'ajoute **sans une ligne de code**.

Concevoir ce vocabulaire — ni trop pauvre pour exprimer nos 29 cartes, ni si riche qu'il redevient un langage de programmation — est le vrai travail de cette epic.

> ⚠️ **Corrigé le 2026-09-23.** Ces deux sections disaient : *« pour dire à un joueur tu es mat, le moteur doit vérifier qu'aucun sort de sa main ne le sauve ; il doit donc pouvoir lister les cibles possibles de chaque sort, sans que personne ne clique »*. **C'est l'ancien modèle du mat**, abandonné le 2026-09-12 : au tour de l'attaquant, le défenseur est passif, et seule une carte réactive **déjà en jeu** peut le sauver (ADR-11, PRD §4.3). Lister les cibles reste nécessaire — c'est ce qui permet à **l'écran** de montrer où cliquer, et au moteur de revérifier le clic reçu — mais ce n'est plus ce qui prononce le mat.

## Ce qui est dedans

- Le vocabulaire des cibles et des effets.
- Le schéma JSON d'une carte, **sa couleur et son coût par couleur** (ADR-17), et un validateur qui refuse une carte mal écrite.
- Les 17 cartes des **cartes communes**.
- Les 12 sorts du Chasseur et du Mage, **sans couleur** — la leur n'est pas décidée (voir `Docs/classes/`).
- Le terrain, avec les champs déjà prévus (coût de déplacement, effet sur l'occupant…).

## Ce qui n'y est pas

Les créatures propres aux classes · le Guerrier et le Voleur · les cartes légendaires · l'art · **les cinq pools colorés du Prêtre et du Druide**, qui font l'objet du palier suivant.

## Ce que les couleurs changent à cette epic

L'ADR-17 arrive **après** l'écriture de cette epic et en déplace le périmètre :

- **Le schéma d'une carte gagne deux choses** : sa `color` *(ou `generic`)*, et un `cost` **par couleur** — `{ "white": 4 }`, `{ "white": 2, "black": 2 }`, `{ "generic": 3 }`. Le moteur ne connaît que la liste des couleurs, injectée (ADR-04).
- **Le « set commun » devient les cartes communes.** Les 17 cartes restent, mais elles ne portent **jamais d'identité** : des corps, du blocage, du retrait simple. Ni résurrection, ni sacrifice, ni croissance.
- **Le périmètre double au palier suivant** : cinq pools classe × couleur — Prêtre blanc/noir, Druide blanc/noir/vert — soit **30 sorts de plus**, déjà proposés dans [`Docs/classes/`](../Docs/classes/README.md). On passe de 29 cartes à **59**. C'est le risque n°1 du modèle, et il est éditorial, pas technique.
- **Le test qui valide le modèle** est une carte, pas du code : le blanc du Prêtre et le blanc du Druide doivent être reconnaissables sans lire leur classe (PRD §13).

## Ce dont elle dépend

Les Epics 1 et 2. Décisions : ADR-05, 11, 15, **17**.

## Comment on sait que c'est fini

Les 29 cartes sont en JSON, le validateur passe, et un Mage qui a **déjà** un Clignotement en jeu n'est pas mat, alors qu'il l'est sans. *(Corrigé le 2026-09-22 : cette phrase disait que le moteur « essaie un par un les coups du défenseur ». Il ne le fait pas et ne le fera pas — au tour de l'attaquant le défenseur est passif, seule une carte réactive jouée avant peut le sauver ; ADR-11 et PRD §4.3, réécrits le 2026-09-12.)*

**Et le critère hérité de l'Epic 2** *(le 2026-09-22, à sa clôture)* : **la partie type du [PRD §11](../Docs/PRD.md) rejouée de bout en bout**, du déploiement au mat au tour 12. L'Epic 2 en a rejoué le déploiement et le tour 12 ; les tours 1 à 11 demandent le Clignotement, donc une carte — c'est ici que ça se joue.

## Stories

*(Découpage revu le 2026-09-23, à l'écriture de la 3.1 : quinze des vingt-neuf cartes demandent plus que viser et agir — onze durent ou attendent un déclencheur, quatre portent une règle à elles. Deux stories de plus, avant d'écrire les cartes.)*

- **3.1** — Ce qu'une carte vise, et ce qu'elle fait *(le gros morceau)*
- **3.2** — Ce qui dure : durées, auras, déclencheurs *(les onze)*
- **3.3** — Les pièces qui ont une règle à elles *(le Pavois, la Reine, l'Éclaireur, le Cavalier)*
- **3.4** — L'Escorte s'écarte quand le héros fuit *(petite story, ouverte le 2026-09-28)*
- **3.5** — Le schéma d'une carte et son validateur *(pas de fichier de schéma : le type est la référence, tranché le 2026-09-28)*
- **3.6** — Les cartes communes qui se jouent déjà *(13 des 17)*, et **la direction des tireurs** : l'action de tourner, et la direction donnée en posant la carte
- **3.7** — Les trois pouvoirs qu'une pièce posée déclenche une fois par tour *(Confesseur, Héraut, Chambellan)* — story ouverte le 2026-09-29, quand la 3.6 a constaté que le moteur ne savait pas faire ça
- **3.8** — Les 12 sorts du Chasseur et du Mage
- **3.8.1** — **La table de jeu** : une commande qui garde une partie en cours, pour la jouer coup par coup **des deux camps** — ouverte le 2026-10-02, parce qu'aucune commande ne sait montrer un mat aujourd'hui
- **3.8.2** — **Rejouer une partie**, coup par coup et dans les deux sens, depuis son journal — et `show deck` dans les deux commandes. Ouverte le 2026-10-04 : la 3.8.1 a mis en place le journal, et rien ne le relit
- **3.8.3** — **Le déroulé complet d'une partie** dans deux fichiers : un à lire, un bloc par coup avec le plateau dessiné, et un **pour une machine**, les mêmes coups avec les événements en objets — pour que l'écran de l'Epic 4 rejoue une partie sans relancer le moteur. Ouverte le 2026-10-05, parce que relire une partie entière demandait autant d'appels qu'elle a de coups
- **3.9** — **Le terrain** : séparer ce qui barre le passage de ce qui arrête les projectiles *(le ravin laisse passer les flèches, la forteresse non)*, **détruire** un terrain, et les unités qui **atteignent ce qui s'abrite** — ébauche écrite le 2026-10-03, à la conception du Druide blanc, dont les bois permanents n'avaient aucune réponse
- **3.10** — **Le déclencheur, et le tirage au sort** : « quand ceci arrive, fais cela », et une case désignée au hasard quand demander au joueur coûterait un clic par tour — ébauche écrite le 2026-10-03 ; quatre cartes l'attendent, dont le *Piège*, que la 3.8 livre en cousant son déclencheur à la main
- **3.11** — **Donner de l'armure, et l'effet de zone** — les deux validés le 2026-10-03, les deux réclamés par le kit du Druide blanc *(Écorce, Futaie, Animation)*. Ce n'est pas du terrain, d'où une story à part. **Écrite le 2026-10-11** : [STORY-3.11](../implementation-artifacts/STORY-3.11-armure-et-zone.md). ⚠️ **L'Animation en est sortie** — elle demande qu'une carte sache dire *de quel terrain* elle parle, ce qu'aucune condition ne fait : c'est la story 3.16
- **3.12** — **Un terrain qu'on possède** : la fontaine de mana, qui donne +1 cristal par tour à qui la tient. Elle touche l'**économie**, là où les six terrains de la 3.9 ne touchent que le mouvement, les rayons et la portée — noté le 2026-10-08
- **3.13** — **Le pouvoir de base de chaque classe** : un héros ne frappe plus « ce qui le touche » mais ce que sa classe lui donne — l'arc du Chasseur, le sort du Mage, l'épée du Guerrier, une activation chacun. Écrite le 2026-10-08, parce que le moteur laissait un héros-archer **fermer quatre cases qu'il ne pouvait pas atteindre**
- **3.14** — **Les objets cachés** : une carte pose un piège que l'adversaire **ne voit pas**, donc une position cesse d'être la même pour les deux camps — c'est la notation, le rejeu et les commandes qui coûtent, pas la règle. Écrite le 2026-10-09. ⚠️ **Rien n'y est tranché** — pas même qu'on veuille des objets cachés : la règle du §3.1 du PRD dit que tout ce qui est sur le plateau est vu, donc cette story demande une **exception**, pas un prolongement. **Après la 3.10**, qui livre le déclencheur
- **3.15** — **Les trois cartes du Druide** : les trois mécaniques que la 3.10 n'a pas pu livrer, décidées **ensemble** parce que ce sont les mêmes questions — une réaction portée par un **camp** et datée *(Nécrose)*, un sort qui **donne** une réaction à une pièce déjà posée *(Vieille souche)*, et une mort dont on **se souvient** jusqu'au tour suivant *(Cycle)*. Ouverte le 2026-10-10, quand la relecture de la 3.10 a mesuré que les trois cartes ne manquaient pas de temps mais de mécanique
- **3.16** — **Un terrain porte son nom** : une carte peut dire **de quel terrain elle parle**, comme le moteur dit déjà *de quelle couleur* sans en connaître aucune. C'est ce qui débloque **toute une famille** — le Bélier contre une forteresse, un incendie par classe contre un bois, l'assèchement d'un marais — et l'*Animation*, qui lève un bois en créature. Ouverte le 2026-10-11, sortie de la 3.11, et **réécrite le même jour** : le sujet n'était pas l'Animation

*(Découpage revu le 2026-09-29 : la 3.6 devait livrer les 17 cartes communes. Quatre ne peuvent pas s'écrire — la **Reine**, dont le pouvoir a été écarté le 2026-09-26 et attend d'être réécrit, et le **Confesseur**, le **Héraut**, le **Chambellan**, qui partagent une forme que le moteur ne connaît pas : une pièce déjà posée dont le joueur déclenche le pouvoir. D'où la 3.7, et deux stories décalées.)*
