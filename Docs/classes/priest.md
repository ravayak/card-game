# Le Prêtre — *ramener* · **PROPOSITION**

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **une aura de bénédiction**

*(Tranché par l'utilisateur le 2026-10-17. Il **remplace** la conversion — « une créature qu'il a endormie passe dans son camp » —, qui était le trait du 2026-10-15 et qui **ne pouvait pas se jouer** : voir l'encadré plus bas.)*

**Ses minions voisins sont bénis.** Tant qu'ils se tiennent à côté de lui, ils gagnent :

| | |
|---|---|
| **+1 armure** | un coup de plus à encaisser avant de mourir |
| **+1 attaque** | leur coup retire **2 jetons d'armure** au lieu d'1. Contre une pièce sans armure, ça ne change rien : elle mourait déjà |
| **Ce qu'il coûte** | **rien**, et il n'y a **rien à activer** : l'aura est là tant que le Prêtre est là |
| **Sa portée** | ses **8 voisines** |
| **Codé ?** | **oui**, story 3.18 — et les deux moitiés n'ont pas la même nature. **+1 attaque** est une vraie aura, relue à chaque fois et écrite nulle part. **+1 armure** est une aura **qui s'épuise** : le premier coup prend le jeton, et il ne revient jamais — sinon il suffirait de s'écarter du Prêtre et d'y revenir pour être intuable *(tranché le 2026-10-18)* |

**C'est un trait entièrement passif**, et c'est ce qui en fait un bon trait : rien à cliquer, rien à déclencher, et il se lit sur le plateau. Un Prêtre au milieu de ses hommes est un mur ; un Prêtre qui s'avance seul n'est rien.

> ⚠️ **L'aura est forte exactement quand l'adversaire a investi dans l'armure.** +1 attaque ne vaut rien contre une pièce nue, et vaut beaucoup contre un Pavois à deux jetons. C'est un trait qui se mérite contre un certain adversaire, pas contre tous.

> ### ⛔ Pourquoi la conversion est partie — et c'est une leçon d'interface
>
> L'ancien trait disait : *« une créature ennemie qu'il a endormie passe dans son camp »*. Il était fort, et il est tombé pour une raison qui n'a rien à voir avec l'équilibrage.
>
> **Il demandait de cliquer une unité ennemie — exactement comme son pouvoir.** Le joueur clique un ennemi endormi : veut-il l'endormir encore, ou le convertir ? Rien à l'écran ne pouvait le dire, et il aurait fallu un bouton, donc un mode, donc la fin de la règle du clic unique *(voir [`Docs/interface.md`](../interface.md))*.
>
> **La conversion devient une carte** — et là elle ne pose plus de problème : on clique la carte dans sa main, puis la cible. Elle reste donc dans le jeu, et elle reste la signature de la classe *(« ramener »)* ; elle n'est simplement plus gratuite.

## Son pouvoir — **il endort**

Il ne tue pas : il **endort** — un *mez*. L'unité visée ne peut plus ni marcher ni frapper, **et elle ne tient plus aucune case**.

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Sa portée** | **une étoile de portée 1 — ses 8 voisines** *(tranché le 2026-10-15)* |
| **Combien de temps** | **la pièce ne joue pas son prochain tour** *(ACTÉ le 2026-10-17)*. Il l'endort pendant **son** tour à lui ; elle dort pendant tout le tour d'en face ; elle se réveille au tour suivant du Prêtre |
| **Ce qu'il tient** | **ces 8 cases** — un héros tient exactement ce que son pouvoir atteint |

> ⚠️ **Il était à 16, il descend à 8** *(le 2026-10-15)*. Le 2026-10-08, l'utilisateur avait écrit pour le Prêtre *« de loin, 16 cases au lieu de 8 »*. Ce chiffre est revu, et pour une raison qui n'existait pas ce jour-là : depuis que **la portée du pouvoir est aussi ce que le héros tient**, 16 cases veut dire 16 cases fermées au héros adverse. Le [Druide](druid.md) descendant de 24 à 16, il fallait séparer les deux — et c'est le Prêtre qui bouge, pour garder la règle : *l'effet le plus fort a la portée la plus courte*.
| **Codé ?** | **oui**, story 3.13 — une étoile de 1, et le *mez* est les deux changements posés ensemble : `cannotAct` et `controlsNothing`, **jusqu'à son prochain tour** |

> ### Endormir n'est pas immobiliser
>
> Le Prêtre endort, le [Druide](druid.md) immobilise, et **c'est le contrôle qui les sépare** :
>
> | | Ce que la pièce ne peut plus faire | Tient-elle encore ses cases ? | Force |
> |---|---|---|---|
> | **immobiliser** *(le Druide)* | **marcher**, et rien d'autre | **oui** — elle gêne encore | le **moins** fort |
> | **endormir** *(le Prêtre)* | marcher **et** frapper | **non — elle ne ferme plus rien** | le **plus** fort |
>
> Une pièce immobilisée ferme toujours ses cases au héros d'en face. Une pièce endormie ne ferme plus rien — d'où son emploi pour mater.
>
> **Donc l'échange est juste** : le Prêtre a le plus fort des deux, à la plus courte portée ; le Druide le plus faible, à la plus longue.

⚠️ **Le Prêtre ne peut tuer personne avec son pouvoir.** Donc il ne peut jamais achever le héros d'en face d'un coup : il gagne **par le mat**, ou par la sanction de fin de tour qu'il provoque. Ce n'est pas un défaut, c'est son identité — mais il faut le savoir.

---

## Ses cartes

### Prêtre blanc — *remettre en place*

Il intervient. Ce qui est à lui le reste, et ce qu'on lui a pris revient.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Onction** `anointing` | 1 blanc | Donne un jeton d'**armure** à une de tes unités — **le héros compris** |
| **Rappel** `recall` | 1 blanc | Une de tes unités retourne sur la case qu'elle occupait au **début de ton tour précédent** |
| **Relève** `raise` | 2 blanc | Une unité alliée morte **ce tour-ci** revient **sur la case où elle est tombée**, **inerte**. ⚠️ *Cette case venait de l'ancien trait, retiré le 2026-10-15 : c'est maintenant **la carte** qui le dit. Le moteur ne retient pas encore où les pièces meurent* |
| **Sanctuaire** `sanctuary` | 2 blanc | Jusqu'à ton prochain tour, une case de ton choix **ne peut pas être attaquée** |
| **Bénédiction** `blessing` | 2 blanc | Jusqu'à ton prochain tour, **aucune carte adverse ne peut toucher** un de tes minions — ni le tuer, ni le pousser, ni le geler, ni le faire taire. **Jamais le héros.** Un coup porté par une unité, lui, l'atteint toujours |
| **Veille** `vigil` | 3 blanc | Choisis une de tes unités : la prochaine fois qu'elle mourrait, **elle survit** et perd cet effet |
| **Résurrection** `resurrection` | 4 blanc | Une unité alliée morte **à n'importe quel moment** revient dans ton camp, **inerte** |

> **Onction et Écorce donnent le même jeton, et ne sont pas la même carte** *(ACTÉ le 2026-10-03)*. L'*Onction* touche **une** unité pour 1 cristal ; l'*Écorce* du Druide touche **tout un carré de trois sur trois** pour 2. Elles se départagent par **la forme et le prix**, et sur rien d'autre : les deux peuvent protéger leur héros.

> **Bénédiction est la carte de protection qui manquait** *(ouverte le 2026-10-02)*. Trois bornes, et chacune a sa raison :
>
> - **un minion, jamais le héros.** Un héros que les cartes ne peuvent plus toucher, c'est Repousser, les Chaînes de givre et le Clignotement adverse qui cessent de fonctionner — et les Chaînes sur un héros en échec sont une carte de mat *(PRD §8.2)*. On ne retire pas une façon de gagner.
> - **les cartes, pas les coups.** Elle protège de ce que l'adversaire **joue**, pas de ce qu'il **frappe** : une unité bénie qu'on attaque meurt comme les autres. Sinon c'est une pièce invincible.
> - **jusqu'au prochain tour.** Comme tout ce qui dure dans ce jeu. Une protection permanente ne se contourne pas, elle se subit.
>
> **Et elle coûte 2, pas 3** *(ACTÉ le 2026-10-02)* : on la joue **avant** de savoir ce que l'adversaire fera. Payer trois cristaux à l'aveugle pour peut-être arrêter une carte qui en coûte trois, c'est un marché que personne ne prend — la carte serait morte. À 2, elle est au prix du **Sanctuaire**, et les deux se répondent : l'un met une **case** à l'abri des coups, l'autre met un **minion** à l'abri des cartes.
>
> Elle remplace *Enracinement*, retiré le même jour : une carte qui ne répondait qu'à Repousser. Celle-ci répond à **toute une famille** — et à celles qui n'existent pas encore.

### Prêtre noir — *reprendre aux morts*

Il paye avec ses propres corps, et prend ceux de l'adversaire.

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Offrande** `offering` | 1 noir | Tue une de tes unités : **pioche deux cartes** |
| **Legs** `bequest` | 2 noir | Tue une de tes unités : **une autre de tes unités reçoit une activation**, où qu'elle soit sur le plateau |
| **Charnier** `charnel` | 2 noir | Un **minion ennemi** mort ce tour-ci revient dans **ton** camp, sous ton contrôle, inerte |
| **Pacte** `pact` | 2 noir | Une de tes unités gagne **+2 de portée** jusqu'à la fin du tour, puis **meurt** |
| **Rançon** `ransom` | 3 noir | Tue une de tes unités : une unité ennemie à **portée 3** meurt |
| **Nécromancie** `necromancy` | 4 noir | Un **minion ennemi** mort à n'importe quel moment revient dans ton camp, sous ton contrôle, **inerte** |

---

## Notes de conception

- **Legs est la carte signature du noir** *(renommée le 2026-10-02 — elle s'appelait « Ligne de tir », un nom de chasseur, et elle ne servait qu'à un archer)*. Une unité meurt, et **son tour passe à une autre**. C'est le noir dit en une phrase : on paye avec ce qui est à soi.

  **Elle fait deux choses d'un coup, et la seconde est invisible.** La première est l'activation offerte — la ressource la plus rare du jeu. La seconde est **le corps qui s'en va**, et ça, c'est de la géométrie. Mesuré sur un plateau *(le 2026-10-02)* : un archer en `a1` qui tire vers l'est, son propre piquier en `c1`, le héros adverse en `e1` :

  ```
  avec le piquier     1   ⊙  ×  U  .  u        l'archer tient 2 cases
  sans le piquier     1   ⊙  ×  ×  ×  U        il en tient 4 — et la quatrième
                          a  b  c  d  e        est la case du héros : échec
  ```

  *Tuer son propre bloqueur pour ouvrir sa propre ligne de tir* est un geste que ce jeu rend possible et qu'aucun autre jeu de cartes ne peut exprimer. C'est elle qui donne le mat qu'on ne voyait pas.

  **Et elle coûte 2, pas 1.** Je l'avais baissée à 1 parce qu'elle faisait la même chose que le **Second souffle** du Chasseur en payant un corps en plus. Ce n'est plus vrai : elle donne l'activation à **n'importe quelle** unité, **où qu'elle soit**, là où Second souffle ne sert qu'à un tireur, à portée 4. L'effet s'est élargi, le prix remonte.

- **Offrande donne deux cartes, pas une** *(ACTÉ le 2026-10-02)*. Une unité vaut deux à trois cristaux à l'installation ; une carte en vaut un, peut-être deux. Tuer un corps pour en piocher une seule était un marché perdant dans toutes les parties.
- **Charnier** et **Nécromancie** ne donnent pas une unité, elles **retournent une case contrôlée** — double effet géométrique. Ce sont les cartes les plus fortes du kit et **les premières à surveiller**.
- **Nécromancie, ce qu'elle vaut.** Elle ne retire rien à l'adversaire — le minion était déjà mort — : elle **achète un corps à 4**, et le joueur choisit le meilleur cadavre du plateau, l'archer adverse s'il y en a un. Trois choses la bornent, et c'est ce qui la rend jouable : il faut qu'un minion ennemi soit **déjà** mort, donc qu'une bataille ait eu lieu ; elle arrive **inerte**, donc un tour en retard ; et 4 cristaux, c'est près de la moitié du plafond d'un tour. **Son prix est juste.**
- **Le prix d'une carte ne monte pas parce qu'on l'a déjà jouée** *(ACTÉ le 2026-10-02)*. Ce document a porté un temps l'idée que les cartes de retour coûteraient plus cher à chaque usage dans la partie. **Abandonné** : ça oblige le joueur à tenir un compte dans sa tête, et ça rend la carte illisible. Si une carte est trop forte pour son prix, on change son prix une fois pour toutes, ou on change la carte.
- **Ce qui reste une bonne idée, c'est qu'une carte change le prix d'une autre.** Une carte posée qui rend les suivantes moins chères, ou une qui rend celles d'en face plus chères : c'est un **combo**, il se voit sur le plateau, et Hearthstone en vit. **Gardé pour plus tard** — mais pas sur les cartes de retour du Prêtre.
- **Prêtre + noir reste le meilleur concept du système et son futur problème d'équilibrage** (ADR-17) : sacrifier ne coûte rien quand on sait ramener. Le réglage se fera sur les **prix** et sur les **conditions** des cartes — par exemple ce que Charnier exige déjà *(un minion mort **ce tour-ci**)* — pas sur un prix mouvant.
- **Sanctuaire** protège **une case**, pas une unité. C'est la traduction exacte du corollaire du PRD §6.4 : *on ne rend jamais résistant, on protège de l'espace.*
