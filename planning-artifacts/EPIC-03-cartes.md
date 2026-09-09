# EPIC-03 — Les cartes

## Objectif

Décrire les cartes en **données**, pas en code, de façon à ce que le moteur puisse à la fois les **appliquer** quand un joueur clique et les **explorer** quand il cherche un mat.

## Le point difficile

C'est le sujet de conception le plus délicat du projet, et il n'est pas tranché.

Pour dire à un joueur « tu es mat », le moteur doit vérifier qu'**aucun sort de sa main ne le sauve**. Il doit donc pouvoir, tout seul, **lister les cibles possibles** de chaque sort — sans que personne ne clique.

Une carte doit donc déclarer deux choses : **qui elle peut viser** et **ce qu'elle fait**. Le moteur possède un petit vocabulaire fixe ; les cartes le combinent. Une carte qui n'utilise que du vocabulaire existant s'ajoute **sans une ligne de code**.

Concevoir ce vocabulaire — ni trop pauvre pour exprimer nos 32 cartes, ni si riche qu'il redevient un langage de programmation — est le vrai travail de cette epic.

## Ce qui est dedans

- Le vocabulaire des cibles et des effets.
- Le schéma JSON d'une carte, et un validateur qui refuse une carte mal écrite.
- Les 20 cartes du set commun.
- Les 12 sorts du Chasseur et du Mage.
- Le terrain, avec les champs déjà prévus (coût de déplacement, effet sur l'occupant…).

## Ce qui n'y est pas

Les créatures propres aux classes · le Guerrier et le Voleur · les cartes légendaires · l'art.

## Ce dont elle dépend

Les Epics 1 et 2. Décisions : ADR-05, 11, 15.

## Comment on sait que c'est fini

Les 32 cartes sont en JSON, le validateur passe, et la recherche de mat **trouve** qu'un Mage avec un Clignotement en main n'est pas mat — et qu'il l'est sans.

## Stories

- **3.1** — Le vocabulaire des cibles et des effets *(le gros morceau)*
- **3.2** — Le schéma JSON et son validateur
- **3.3** — Les 20 cartes du set commun
- **3.4** — Les 12 sorts du Chasseur et du Mage
- **3.5** — Le terrain
