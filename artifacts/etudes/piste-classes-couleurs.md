# Piste de design : croiser les classes et les couleurs

> ## ⛔ Ce document est une **source**, plus une spécification.
>
> Il vient d'une session Claude web et a servi de matière première. **Les décisions ont été prises et vivent ailleurs** — dans le [PRD](../../Docs/PRD.md) §3.1, §7, §8.1, §9 et §13, et dans l'[ADR-17](../../Docs/architecture.md). En cas de désaccord entre ce fichier et le PRD, **c'est le PRD qui fait foi**.
>
> **Ce qui a été repris :** l'axe classe × couleur, le verrouillage par classe, la consécration à la place des terrains, les cartes communes comme seul pool partagé, le coût par couleur sans part générique, les cartes bicolores.
>
> **Ce qui a été écarté, et pourquoi :**
>
> | Ce que dit ce document | Ce qui a été décidé |
> |---|---|
> | Soins, drain de vie, régénération | **Il n'y a pas de points de vie** (PRD §6.1). Les couleurs se disent en **cases et en activations**, jamais en dégâts. « Soigner » veut dire *rendre un jeton d'armure* |
> | Prêtre, Druide et Guerrier comme roster | Les classes **s'ajoutent** : Guerrier, Mage, Chasseur, Voleur restent. Prêtre et Druide arrivent en plus, et une classe se définit par un **verbe géométrique**, pas par un thème |
> | « Le seul pool partagé est le gris » vs le set commun du PRD | Tranché : **le set commun *est* les cartes communes**. Il s'achète à l'installation et ne se pioche jamais |
> | Points de déploiement + mana, deux monnaies | Une seule : le **cristal**. Un stock gris à l'installation, perdu ensuite, converti s'il n'est pas dépensé |
> | Le report de mana non dépensé (§6) | **Fermé.** Le PRD §8.1 acte la recharge intégrale à chaque tour ; reporter récompenserait le fait de ne rien faire |
> | `basePower` / `currentPower`, les couches de Magic (§2) | La leçon est juste, la cible est fausse : il n'y a ni force ni PV ici. L'attribut modifiable est la **portée**, donc le contrôle, donc le mat (ADR-15) |
>
> Le document original est conservé tel quel ci-dessous, comme trace du raisonnement.

---

## 1. Point de départ : ce que Magic apporte comme leçon technique

Magic est le jeu de cartes le plus difficile à implémenter, et ses choix d'architecture sont instructifs même quand on décide de ne pas les copier.

| Mécanisme | Ce que c'est | À retenir |
|---|---|---|
| **La pile** | Rien ne se résout immédiatement ; tout passe par une pile LIFO où les joueurs peuvent répondre | Impose un système de priorité. Hearthstone l'a supprimé volontairement |
| **Les couches** | 7 niveaux ordonnés pour appliquer les effets qui modifient une carte | Interdit de stocker `power = 3` sur une carte : il faut recalculer depuis la valeur de base |
| **Actions basées sur l'état** | Le moteur vérifie en continu (PV ≤ 0, créature détruite…) au lieu de déclencher | Modèle recommandé même pour un jeu simple |
| **Déclencheurs** | Empilés au prochain point de priorité, pas résolus sur-le-champ | Prévoir une protection anti-boucle |

**Principe transversal :** chaque carte est une donnée déclarative, jamais du code en dur. Passé la 50ᵉ carte, un moteur générique n'est plus optionnel.

---

## 2. Deux écoles pour gérer les modificateurs

**Hearthstone — impératif.** Le buff est écrit sur l'instance. Un 2/2 qui reçoit +1/+1 *devient* un 3/3. Toute transformation détruit l'entité et en crée une neuve : les buffs disparaissent. Simple, cohérent, mais incapable d'exprimer certains cas. Les auras sont traitées à part et restent une source de bugs historique.

**Magic — déclaratif.** La carte ne stocke que sa valeur imprimée ; sa force actuelle est une fonction recalculée à partir de tous les effets actifs. Lourd, mais nécessaire quand une carte de 1994 doit interagir avec une carte de 2026.

**Arbitrage :** une carte peut-elle changer de nature *tout en conservant* ses modifications acquises ?
- Non → l'impératif suffit.
- Oui → il faut du déclaratif.

**Précaution valable dans les deux cas :** séparer `basePower` et `currentPower` dès le début, et faire passer tout buff par un objet `Modifier` identifié (source, durée, valeur). Jamais `creature.power += 1` — un buff ajouté directement ne peut plus être retiré.

---

## 3. Les trois modèles de construction existants

| Modèle | Exemple | Ce qui limite le joueur |
|---|---|---|
| **Classe exclusive** | Hearthstone | Une règle d'accès stricte. Identités lisibles, monde cloisonné |
| **Couleur-ressource** | Magic | Rien n'est interdit ; c'est la base de mana qui casse si on mélange trop |
| **Tags libres** | Decks tribaux | Rien. Équilibrage vite ingérable |

**La question que tout système doit trancher :** qu'est-ce qui empêche un joueur de prendre les 30 meilleures cartes du jeu ?
Hearthstone répond « la classe ». Magic répond « ta base de mana ne tiendra pas ». Sans réponse, le métagame se réduit à une seule liste.

---

## 4. Le modèle retenu : classe **×** couleur

L'idée est de combiner les deux axes plutôt que de choisir.

- **La classe** définit l'identité.
- **La couleur** définit l'orientation, le thème.
- **La case à l'intersection** est un **pool de cartes à part entière**.

### Décision structurante : les cartes sont verrouillées par classe

Il n'existe **pas** de pool « blanc » partagé. « Prêtre blanc » et « Druide blanc » sont deux pools distincts qui n'ont aucune carte en commun.

Les seules cartes partagées entre toutes les classes sont les **génériques** (grises, incolores) — voir §7.

Conséquence directe : deux classes jouant la même couleur ne peuvent jamais converger vers le même deck. L'identité de classe est garantie **par construction**, sans aucune règle de quota.

### La couleur comme orientation

La couleur ne désigne pas une classe, elle désigne une **inclinaison** au sein d'une classe :

- Prêtre **blanc** → le prêtre classique : soins, protection, rédemption
- Prêtre **noir** → le nécromancien : mort, drain, transgression
- Prêtre **vert** → le chamane : nature, esprits, cycles

Même classe, trois visages. C'est cet axe qui remplace le « choix de spécialisation » des jeux de rôle.

### Le critère de réussite

Chaque case doit produire quelque chose qu'aucun des deux axes ne produirait seul. La couleur donne l'intention, la classe donne la forme.

|  | Blanc — *préserver* | Noir — *sacrifier* | Vert — *croître* |
|---|---|---|---|
| **Prêtre** | Résurrection, rédemption | Nécromancie, drain | Chamanisme, esprits |
| **Druide** | Symbiose, régénération | Pourriture, décomposition | Croissance, invocation |
| **Guerrier** | Discipline, formations | Rage sanglante, coût en PV | Endurance brute |

Le blanc veut dire « préserver » partout — mais le Prêtre préserve en ramenant les morts, le Druide en accélérant la repousse, le Guerrier en tenant la ligne. Une philosophie, trois formes.

**Piège identifié :** si le soin blanc du Druide est mécaniquement identique à celui du Prêtre, l'axe classe ne sert à rien sur cette case. Deux pools séparés qui contiennent les mêmes cartes, c'est du travail en double pour rien.

---

## 5. Le coût des cartes

**Décision :** une carte colorée se paie **uniquement** dans sa couleur. Pas de part générique dans les coûts colorés.

| Carte | Coût | Se paie avec |
|---|---|---|
| Résurrection (Prêtre blanc) | 4 blanc | 4 cristaux blancs |
| Drain de vie (Prêtre noir) | 3 noir | 3 cristaux noirs |
| Charognard (grise) | 3 | 3 cristaux de n'importe quelle couleur |
| Rituel impie (bicolore) | 2 blanc + 2 noir | 2 blancs **et** 2 noirs |

C'est plus simple que Magic, et surtout beaucoup plus lisible pour le joueur.

### La conséquence, qui est le cœur du système

**Ta répartition de cristaux plafonne directement le coût des cartes que tu peux jouer, couleur par couleur.**

Tour 8, huit cristaux, répartition 5 blanc / 3 noir :

- Carte blanche à 5 → jouable
- Carte noire à 3 → jouable
- Bombe noire à 6 → **injouable**, et le restera

En mono-blanc, huit cristaux blancs donnent accès à tout le haut de la courbe.

D'où un arbitrage net, sans hasard, compris immédiatement :

> **Mono-couleur = accès aux grosses cartes. Bicolore = tu joues petit dans les deux couleurs.**

### Pourquoi une troisième couleur est mécaniquement fragile

Un joueur qui répartit sur trois couleurs n'aura que 3 ou 4 cristaux dans chacune. Ses cartes y sont donc plafonnées à un coût de 3 ou 4 — un plan de jeu très court dans les trois directions.

Ce n'est pas interdit, mais ça ne s'impose pas tout seul. Le tricolore restera un choix de niche, ce qui est sain.

---

## 6. La consécration

**Décision retenue :** pas de terrains. Le *mana screw* (bloqué à 3 terrains au tour 6, main pleine de cartes injouables) et le *mana flood* (que des terrains, rien à jouer) font perdre sans avoir joué, sur du hasard pur. On les supprime.

**Le mécanisme :** +1 cristal par tour, comme Hearthstone. Mais au moment où on le gagne, on choisit sa couleur — **définitivement**.

Ce que ça produit :
- Zéro hasard sur les ressources ; tout est décision.
- L'engagement dans une couleur devient un **arc de partie** : on commence généraliste, on se spécialise sous la pression.
- Ouvrir une deuxième couleur reste possible mais coûte du tempo — exactement le prix voulu.
- Un axe de lecture et de bluff : la répartition adverse est visible et trahit un plan.

**Variante à tester :** une carte rare permettant de *reconsacrer* un cristal. Levier d'équilibrage propre et carte immédiatement désirable.

### Articulation avec le choix de couleurs

Les couleurs sont un **choix de deck**, pas un choix de partie. Les deux mécanismes font des jobs différents :

- **Le deck fixe la palette** — figé avant la partie.
- **La consécration fixe le tempo d'accès** — décidé pendant la partie.

Un Prêtre blanc/noir joue toujours du blanc et du noir. Mais il arbitre entre « je monte 4 blancs d'abord pour tenir » et « j'investis 2 noirs tôt pour menacer ». On n'improvise jamais ses couleurs, on improvise son rythme.

### Étaler l'investissement sur plusieurs tours

Un joueur qui a besoin de 3 cristaux d'une couleur n'a rien de spécial à faire : il consacre le premier à un tour, les suivants plus tard. C'est le fonctionnement normal, et c'est exactement là que se paie le coût — chaque cristal investi dans une couleur est un cristal qui manque à l'autre.

### ⚠ Question distincte : le mana non dépensé se reporte-t-il ?

À ne pas confondre avec ce qui précède. Il s'agit de savoir si un joueur qui termine son tour avec 3 cristaux inutilisés commence le tour suivant avec 3 de plus.

**Report illimité — mauvaise idée.** Récompense le fait de ne rien faire, permet des tours d'explosion imprévisibles, supprime la tension de la courbe et rend l'équilibrage très difficile. Ni Magic ni Hearthstone ne le font.

**Report plafonné et restreint — piste intéressante.** *Legends of Runeterra* met de côté jusqu'à 3 mana non dépensé, utilisable **uniquement pour des sorts**. Le joueur est récompensé de garder une réponse en main sans pouvoir accumuler indéfiniment.

Variante cohérente avec ce système : le mana reporté serait **incolore** — utilisable uniquement sur les cartes génériques, jamais pour payer une carte colorée. L'engagement resterait le seul moyen d'accéder aux cartes de couleur.

---

## 7. Les cartes génériques (grises)

**Décision :** il existe un pool de cartes **grises**, incolores, accessibles à toutes les classes. C'est le **seul** pool partagé du jeu.

- Elles se paient avec **n'importe quels cristaux**, de n'importe quelle couleur, y compris mélangés.
- Elles sont **moins puissantes** à coût égal que les cartes colorées.
- Elles constituent un fonds commun partagé par tous les joueurs.

### Leur rôle mécanique

Ce sont les seules cartes capables d'utiliser des cristaux de couleurs différentes dans un même paiement. C'est le **liant** du système : elles absorbent les cristaux mal répartis, lissent la courbe, et évitent les tours morts.

Elles remplissent aussi une fonction économique évidente : un nouveau joueur peut construire un deck fonctionnel dans n'importe quelle classe.

### ⚠ Le piège d'inversion

Point critique à surveiller. Une carte générique très chère est jouable par **tout le monde**, y compris un bicolore réparti 5/3 qui ne peut lancer aucune carte colorée à 6.

Conséquence : **les cartes génériques chères deviennent d'autant plus précieuses qu'on joue plusieurs couleurs.** C'est l'inverse de l'intention de départ, et c'est exactement ainsi que Hearthstone a produit ses decks « neutres » historiques, où la classe n'était plus qu'une décoration.

Deux garde-fous, à appliquer ensemble :

1. **Plafonner le coût des cartes génériques** — au-delà d'un certain seuil, seules les cartes colorées existent. Le haut de la courbe reste réservé à qui s'engage dans une couleur.
2. **Plafonner leur nombre dans un deck** — l'infériorité de puissance ne suffit pas à limiter leur présence, seul un quota le fait.

### Ce qu'une carte générique ne doit jamais faire

L'infériorité doit être **fonctionnelle**, pas seulement chiffrée. Une carte générique un peu plus faible reste jouée si elle fait la même chose.

Le générique fournit du **volume** : des corps, du retrait basique, de la pioche simple. Il ne fournit jamais d'**identité** : pas de résurrection, pas de nécromancie, pas de transformation. Ces effets appartiennent aux couleurs et n'en sortent jamais.

---

## 8. Les couleurs d'une classe

**Décision :** chaque classe dispose de plusieurs couleurs, chacune constituant une orientation jouable à part entière. Le rôle « principale / secondaire » est abandonné : ce n'est plus une hiérarchie, ce sont des voies parallèles.

### Pas de quota — et pourquoi il n'en faut pas

Un quota de deck aurait été un corps étranger : le reste du système ne dit jamais « interdit », il dit « ça te coûtera cher ». Le joueur arbitre, il ne bute pas sur un message d'erreur.

Il se trouve qu'aucun quota n'est nécessaire. Le verrouillage par classe (§4) fait déjà tout le travail : un Prêtre mono-noir et un Nécromancien mono-noir ne partagent aucune carte, donc ne peuvent pas converger. Le problème que le quota devait résoudre n'existe pas dans ce modèle.

### Les archétypes qui en découlent

Le mono-couleur étant le seul accès au haut de la courbe (§5), chaque classe se décline naturellement :

| Répartition des cristaux | Résultat |
|---|---|
| **Mono-couleur** | Archétype pur. Accès aux cartes les plus chères de la couleur |
| **Bicolore** | Hybride. Plus souple, mais plafonné en coût dans les deux couleurs |

Pour un Prêtre à trois couleurs : trois archétypes purs et puissants, trois hybrides flexibles. Six decks lisibles, sans qu'aucune règle n'ait à l'expliquer.

### Les cartes bicolores

**Décision : oui.** Une carte de classe exigeant deux couleurs — par exemple 2 blanc + 2 noir pour le Prêtre.

Ce ne sont pas des cartes-identité (l'identité est déjà garantie par le verrouillage), ce sont des cartes d'**orientation hybride** : le prêtre qui ressuscite en payant le prix, le druide qui fait pourrir pour faire croître. Elles récompensent le joueur qui a investi des deux côtés.

Coût structurel : une carte bicolore exige des cristaux dans deux couleurs, donc elle arrive **tard**. Les hybrides s'expriment en milieu et fin de partie, pas dans les premiers tours.

### Le filtre reste économique, jamais réglementaire

Rien n'interdit de glisser dans son deck une carte qu'on aura du mal à lancer. C'est le droit du joueur. Une répartition de cristaux ferme d'elle-même l'accès aux cartes chères de l'autre couleur — sans qu'aucune règle ne l'interdise.

---

## 9. Le MVP

Chaque croisement classe × couleur est un **pool de cartes complet à concevoir**. C'est la contrepartie directe du verrouillage : rien n'est mutualisé, sauf les cartes communes. 3 classes × 3 couleurs = 9 pools, pas 3.

**Démarrer à 2 classes × 2 couleurs** — quatre pools, plus le gris. C'est déjà un vrai jeu.

### Grille de départ

|  | Couleur A | Couleur B |
|---|---|---|
| **Prêtre** | Blanc — le prêtre classique | Noir — le nécromancien |
| **Druide** | Vert — la nature | Blanc — le gardien du vivant |

Le blanc apparaît chez les deux classes : c'est le meilleur banc d'essai possible. Deux pools blancs distincts, à comparer directement.

### Les quatre chantiers

1. Prêtre blanc
2. Prêtre noir
3. Druide vert
4. Druide blanc
5. Le pool **gris**, souvent oublié — sans lui les tests ne reflètent pas le jeu réel

Les cartes bicolores viennent après : elles n'ont de sens qu'une fois les pools purs stabilisés.

---

## 10. Le test qui validera ou tuera le concept

Le Prêtre et le Druide ont tous deux du blanc. Ce sont deux pools séparés.

> **Si leurs cartes blanches se ressemblent, le système ne vaut rien** — deux pools distincts contenant les mêmes cartes, c'est du travail en double pour zéro gain.

Elles doivent être lisiblement différentes :

- **Le blanc du Prêtre — la grâce.** Il préserve en intervenant : soins directs, protection, retour d'entre les morts. L'ordre restauré depuis l'extérieur.
- **Le blanc du Druide — l'équilibre.** Il préserve en laissant faire : régénération, symbiose, résilience. L'ordre qui se rétablit tout seul.

**À écrire en premier, avant tout le reste.** Si un joueur peut deviner la classe rien qu'en lisant la carte, le modèle fonctionne. Sinon, on le saura au bout de 20 cartes au lieu de 400.

---

## 11. Points de vigilance

**Le coût de production, désormais le risque n°1.** Le verrouillage par classe multiplie le travail par le nombre de classes. Chaque case est un pool complet à concevoir, équilibrer et illustrer. La combinatoire explose bien avant les ressources : 5 classes × 3 couleurs = 15 pools.

**Le gris qui mange les couleurs.** Voir §7. Si les cartes grises montent trop haut en coût ou en nombre, elles deviennent le socle commun de tous les decks et la classe redevient un décor. Plafonner les deux dès le départ.

**Les combos d'intersection.** Prêtre + noir est le meilleur concept du système *et* son futur problème d'équilibrage : sacrifier ses créatures ne coûte rien si on sait les ressusciter. Ce moteur naît spontanément à l'intersection, il est thématiquement parfait, et il casse les jeux. Prévoir un coût croissant sur les résurrections répétées.

**Les cases faibles.** Avec des pools verrouillés, une case ratée n'a aucun recours : le Guerrier vert médiocre reste médiocre, personne ne peut lui prêter de bonnes cartes. Chaque case doit tenir debout seule.

---

## 12. Questions encore ouvertes

- **Taille du deck ?** Jamais fixée.
- **Coût maximum d'une carte ?** Piste évoquée : **10**, chiffre rond, non arrêté. Découle de la durée moyenne d'une partie : la carte la plus chère d'une couleur ne peut dépasser ce qu'un joueur consacre raisonnablement dans cette couleur avant la fin. Conséquence notable — un bicolore réparti 6/4 ne pourra jamais lancer une carte à 10 : le sommet de la courbe devient **naturellement réservé au mono-couleur**.
- **Les cartes communes : quel plafond de coût, et quel quota par deck ?** Le seul endroit où un quota reste probablement nécessaire (§7).
- **Combien de couleurs par classe ?** Deux ou trois. Trois donne plus d'archétypes, mais multiplie d'autant la production.
- Le pouvoir de héros existe-t-il ? Et si oui, dépend-il de la classe seule, ou aussi de la couleur dominante ?
- La reconsécration : carte rare, ou mécanique de base ?
- Le mana non dépensé se reporte-t-il d'un tour à l'autre ? Si oui, plafonné à combien, et restreint à quoi (voir §6).
- Deux classes peuvent-elles partager une couleur, ou chaque couleur est-elle exclusive à une classe ? *(Position actuelle : partage autorisé — c'est même le cœur du test du §10.)*
