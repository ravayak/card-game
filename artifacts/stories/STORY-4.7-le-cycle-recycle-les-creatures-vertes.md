# STORY 4.7 — Le Cycle recycle les créatures vertes, et toutes les créatures disent leurs chiffres

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-09, rien n'est codé

> Elle naît d'un défaut du jeu, trouvé le 2026-12-09 : **la carte Cycle ne fait pas ce qu'elle dit**, et personne ne s'en était aperçu depuis la story 3.15.
>
> ⚠️ **Et l'utilisateur ne l'a pas réparée : il a refait la carte.** En la relisant, il a trouvé qu'elle était incompréhensible pour une raison plus profonde qu'un défaut de moteur — ses mots, le 2026-12-09 : *« Bref tout est faux et extremement mal concu. »* Cette story porte donc **la carte neuve**, pas la réparation de l'ancienne.
>
> *Une première version de cette story, écrite le même jour sous le titre « Invoquer une copie d'une créature », partait de l'ancienne carte et de la question « copier la ciblée ou la morte ? ». Elle est remplacée : la carte neuve ne cible plus de créature du tout.*
>
> **Aucune ligne de code n'est écrite.** Deux des trois questions de la fin ont été tranchées le 2026-12-09 ; **il ne reste que le prix.**

---

## Le défaut, et pourquoi il valait mieux refaire la carte

La carte **Cycle** imprime aujourd'hui, en français :

> *« Jusqu'à la fin du deuxième tour adverse, chaque fois qu'une unité amie meurt, une créature identique à celle-ci pousse sur sa case au début de votre tour suivant, si la case est libre. »*

**Ce que le moteur fait, mesuré** : il pose **une copie du Cycle lui-même** — une croix 1, déplacement 1, sans dégâts ni armure. Pas une copie d'une autre créature.

Mais la story 4.6 a mis la carte entière sous les yeux de l'utilisateur, et **trois autres fautes sont sorties avec celle-là**. Ses mots :

> *« La question est de savoir de quelle créature on parle? une créature qu'on a ciblé au déaprt et cest elle qui pousse sur la case de la créature qui est morte ou alors c'est un sort à portée générale et chaque fois qu'une unité amie meurt, la meme créature repousse là ou elle est morte. Et comme la carte cible une zone : "Créature 3 cristaux blancs Portée croix 1" on n'y comprend plus rien. il faut revoir cette carte »*

> *« Pourquoi une croix? pourquoi croix 1 ? ca veut dire quoi? pourquoi déplacement 1 ? ca veut dire quoi? c'est un sort pourquoi on a créature estampillé sur cette carte ? Bref tout est faux et extremement mal concu. »*

**Les quatre fautes, et elles ont toutes la même cause.**

| Ce qu'on lit sur la carte | Pourquoi c'est là | Pourquoi c'est faux |
|---|---|---|
| *« Créature »* | la carte **imprime une unité** | c'est un sort : cette unité n'est jamais posée sur le plateau, elle sert de **modèle** à ce que la carte fait pousser |
| *« Portée croix 1 »* | lue sur cette même unité | elle dit la portée de **la copie**, affichée comme si c'était celle de la carte |
| *« Déplacement 1 »* | idem | idem |
| *« identique à celle-ci »* | « celle-ci » = l'unité imprimée | le joueur lit *« identique à celle qui est morte »*, et il a raison de le lire comme ça |

**Donc la cause est unique** : cette carte s'est servie de son propre corps imprimé comme d'un modèle, et tout ce que le joueur lit sur elle décrit ce modèle au lieu de la décrire. **C'est ce qui la rend illisible, et c'est pour ça qu'on la refait au lieu de la réparer.**

---

## La carte neuve — **dictée par l'utilisateur le 2026-12-09**

Ses mots, en entier :

> *« On va donc simplifier , le but de cette carte est de recycler les créatures qui meurent (donc comme une résurection) mais on ne cible que les créatures avec du mana vert. Pourquoi? parceque ce sont ldes créatures qui seront générées par le druide vert, ce qui représentera u ntype de crature en particulier et pas tout et ensuite des plantes / arbres etc cequi correspond bien à l'idée de cyle. Le but de cette cartte est donc de cibler une zone qui va recycler les créatures vertes mortes dans une zone d'effet sur 8 cases jusqu'au début du tour suivant. »*

**La carte, en une phrase** :

> **Cycle** — un **sort**. Tu cibles une case. Jusqu'au début de ton tour suivant, chacune de tes **créatures vertes** qui meurt dans cette zone **repousse aussitôt sur sa case**.

### Ce que l'utilisateur a tranché, et quand

| | La décision | Quand, et comment |
|---|---|---|
| **A** | **C'est un sort.** Plus d'unité imprimée, donc plus de « Créature », plus de portée et plus de déplacement sur la carte | **2026-12-09**, ses mots : *« c'est un sort pourquoi on a créature estampillé sur cette carte ? »*, puis en confirmant ma reformulation : *« Exactement t'as tout compris »* |
| **B** | **Ça recycle — c'est une résurrection**, pas la copie d'une créature choisie à l'avance | **2026-12-09** : *« le but de cette carte est de recycler les créatures qui meurent (donc comme une résurection) »* |
| **C** | **Seules les créatures vertes**, parce que ce sont celles que le Druide vert engendre — les plantes et les arbres —, et que c'est ça, un cycle | **2026-12-09** : *« on ne cible que les créatures avec du mana vert … ce qui correspond bien à l'idée de cycle »* |
| **D** | **La zone fait 9 cases** : la case visée et ses huit voisines | **2026-12-09**, choisi parmi deux options qu'on lui a montrées. ⚠️ **Il avait écrit « 8 cases »** ; les zones du moteur partent du centre et l'incluent toujours, donc un carré de trois sur trois en fait **neuf**. Il a choisi les neuf plutôt que d'ajouter au moteur une façon d'exclure le centre |
| **E** | **Tes créatures seulement**, pas celles d'en face | **2026-12-09**, choisi parmi deux options. C'est aussi ce que l'ancienne carte disait — *« une unité amie »* |
| **F** | **Elle repousse tout de suite, à sa mort** — pas au début du tour suivant | **2026-12-09**, choisi parmi deux options. ⚠️ **Ça change la carte** : l'ancienne laissait un tour à l'adversaire pour occuper la case et empêcher la pousse. Désormais il doit **tuer deux fois dans le même tour** |
| **G** | **La carte passe au vert** | **2026-12-09**, choisi parmi deux options. Cohérent avec la décision F de la story 4.6, qui a fait passer l'Animation et le Bois dur au vert. **Le chiffre reste à fixer** — question **1** de la fin |

### ⚠️ Et une chose qu'il n'a pas tranchée, où j'ai lu ses mots

**Ce qu'est « une créature verte ».** Deux lectures : une carte qui **coûte du vert**, même mêlé à une autre couleur, ou une carte qui ne coûte **que** du vert.

**Je retiens la première** — *« les créatures avec du mana vert »*, ce sont ses mots, et une carte à `{green: 2, white: 1}` coûte bien du mana vert. **Mais c'est ma lecture de sa phrase, pas sa réponse**, et elle se défait d'un mot. ⚠️ **Aujourd'hui ça ne change rien** : aucune carte du jeu n'a deux couleurs. Ça comptera le jour où l'une en aura.

---

## Ce que le moteur sait faire, et ce qui manque — **mesuré, pas supposé**

### ✅ Ce qui marche déjà, et qui fait presque tout

| Ce qui existe | Où |
|---|---|
| une carte pose une **réaction sur une case**, pour un nombre de tours | `Effect.watch` — `where` et `turns`, story 3.15 |
| la réaction entend les morts **à une distance de sa case** | `Trigger.within` — et `distance` est le maximum des deux écarts, donc `within: 1` est exactement le carré de trois sur trois, **neuf cases** |
| **le mort est encore visible par le premier choix** de la réaction | `whereItHappened` — `match/triggers.ts`. Il est remis sur sa case **pour ce seul choix**, et c'est ce qui permet à la Nécrose de filtrer *« un minion ennemi qui meurt »* |
| les cases choisies ensuite sont lues sur **le vrai plateau**, où la case est libre | même fonction — c'est ce qui laisse pousser quelque chose **sur** le cadavre |

**Donc la résurrection ne demande aucun transport.** Le premier choix voit la morte, le second voit sa case libre, et l'invocation a les deux sous la main **dans la même réaction**. C'est tout l'intérêt de la carte neuve par rapport à l'ancienne : celle-ci demandait de faire voyager une cible choisie **deux niveaux plus haut**, et rien ne voyage entre deux réactions emboîtées.

### ❌ Les deux choses qui manquent

**1. Poser une copie d'une pièce du plateau.** `summon` pose l'unité que la carte imprime, ou celle d'une **carte nommée** depuis la story 4.6 — jamais une pièce.

**2. Savoir qu'une pièce est verte.** Et celle-là est la vraie difficulté :

> ⚠️ **Une pièce posée ne sait pas de quelle carte elle vient.**

Mesuré sur `Unit`, `packages/engine/src/board/board.ts` : elle porte `id`, `side`, `square`, `coverage`, `speed`, `gives`, `moves`, `armor`, `damage`, ses traits — **ses caractéristiques, jamais son identité**. Le moteur ne peut donc pas distinguer un arbre vert d'un piquier blanc.

**Et le catalogue n'est pas là non plus** : `Aiming`, ce qu'un choix reçoit pour décider si une case est permise, porte `board`, `side`, `chosen`, `homeZoneDepth`, `leaving`, `self`, `event` — **pas les cartes de la partie**.

---

## Ce qu'on construit

### 1. La couleur s'écrit sur la pièce quand on la pose

**C'est ce que je recommande, et c'est la question 2 de la fin.**

```ts
// packages/engine/src/board/board.ts
export type Unit = {
  // …
  /** Les couleurs que sa carte coûte (4.7) — écrites en la posant, jamais lues ailleurs. */
  readonly colors?: readonly Color[];
};
```

**Pourquoi la couleur et non l'identifiant de la carte.** Parce que **c'est déjà ce que le plateau fait de tout le reste** : la portée, le déplacement, l'armure et les dégâts d'une pièce sont **recopiés de sa carte** au moment où on la pose, et plus personne ne retourne lire la carte ensuite. Une couleur de plus suit exactement le même chemin, et le filtre se lit **sur le plateau**, où `Aiming` regarde déjà.

Ce que ça demande, en entier :

| Où | Quoi |
|---|---|
| `Unit.colors?` | une clé de plus |
| `summoned()` — `match/spell.ts` | les couleurs de `card.cost` recopiées, comme `damage` l'est depuis la 4.6 |
| le déploiement — `match/setup.ts` | pareil, pour les pièces posées à l'installation |
| la notation — `board/notation.ts` | `/green`, écrit et relu, pour qu'une position puisse dire *« un arbre vert se tient là »* |
| `Target.color?` | la condition du choix : *« une pièce dont la carte coûte cette couleur »* |

⚠️ **Et le moteur ne connaît toujours aucune couleur** : il compare le mot que la carte imprime à celui que la pièce porte, comme il compare déjà `white` et `black` sans savoir ce qu'est une couleur. La liste vient des réglages.

### 2. Un `summon` qui pose la copie d'une pièce désignée par un choix

```ts
// packages/engine/src/cards/effect.ts
| { readonly does: typeof SUMMON; readonly where: number; readonly zone?: Zone;
    readonly card?: CardId;
    /** Le numéro d'un choix qui désigne une PIÈCE : on en pose une copie (4.7). */
    readonly like?: number }
```

**Trois clés qui s'excluent** : `card` nomme une carte, `like` désigne une pièce, et aucune des deux veut dire *« l'unité que cette carte imprime »*. Le validateur refuse les deux ensemble, et refuse un `like` qui pointe sur un choix dont `what` n'est pas `unit`.

**Ce que la copie emporte, et ce qu'elle n'emporte pas :**

| | Pourquoi |
|---|---|
| ✅ ses caractéristiques — portée, déplacement, armure **imprimée**, dégâts, ses traits, **ses couleurs** | c'est « la même créature » |
| ⛔ pas son **identifiant** : c'est une pièce neuve | deux pièces ne partagent pas un identifiant |
| ⛔ pas ses jetons d'armure **dépensés**, ni ce qui durait sur elle | un modificateur est écrit sur une pièce, pas sur une espèce. Une créature empoisonnée qui meurt ne revient pas empoisonnée |
| ⛔ pas son **camp** : la copie est au camp de celui qui a joué la carte | la décision **E** ne recycle que tes créatures, donc les deux coïncident — mais le moteur ne doit pas en dépendre |
| ✅ **elle est inerte en arrivant**, comme toute créature invoquée *(PRD §7.1)* | rien de neuf : c'est la règle de toute invocation, et elle s'applique ici sans qu'on écrive rien |

### 3. Le Cycle, récrit — `packages/cards/cycle/2.json`

**Une nouvelle version, jamais une modification** : `1.json` reste intacte, et une partie enregistrée avec elle se rejoue.

```json
{
  "id": "cycle",
  "heroClass": "druid",
  "cost": { "green": 3 },
  "spell": {
    "choices": [{ "what": "square", "from": "hero", "range": 4 }],
    "effects": [
      {
        "does": "watch",
        "where": 0,
        "turns": 2,
        "trigger": {
          "when": "killed",
          "within": 1,
          "does": {
            "choices": [
              { "what": "unit", "from": "event", "range": 0, "whose": "friend", "role": "minion", "color": "green" },
              { "what": "square", "from": "event", "range": 0, "must": ["empty"] }
            ],
            "effects": [{ "does": "summon", "where": 1, "like": 0 }]
          }
        }
      }
    ]
  }
}
```

**Trois chiffres à lire dans ce fichier** :

- **`range: 4`** — jusqu'où le héros peut poser la zone. C'est celui de l'Animation et de la Futaie, les deux autres cartes de zone du Druide. **Proposé, pas tranché.**
- **`within: 1`** — la zone : la case visée et ses huit voisines, **neuf cases**, décision **D**.
- **`turns: 2`** — jusqu'au début de ton tour suivant : ton tour, puis celui d'en face. ⚠️ **À vérifier en jouant**, pas à déduire : `turns` compte les passages de main, celui en cours compris, et une erreur d'un ici donne un tour de trop ou de moins.

**Et plus aucun chiffre ne s'affiche sur elle** : elle n'imprime plus d'unité, donc ni « Créature », ni portée, ni déplacement. ⚠️ **L'exception à la décision H de la story 4.6 — la liste `COPIES` — devient alors inutile pour cette carte** : elle ne posera plus sa propre unité, donc la ligne des dégâts ne s'écrirait plus de toute façon. Voir la question 3.

### 4. Sa phrase, dans les deux langues

À écrire après l'arbitrage, parce que les trois questions la changent. La forme visée, pour donner le ton :

```
Cycle (cycle) — Sort — 3 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Jusqu'au début de votre tour suivant, chacune de vos créatures vertes qui
  meurt sur cette case ou sur ses voisines repousse aussitôt sur sa case.
```

⚠️ **« créature verte » est un mot neuf pour le joueur**, et il faut qu'il se comprenne seul. *(La règle de compréhension de la story 4.1.6 : un joueur qui n'a jamais vu ce jeu comprend-il cette phrase ?)*

---

## ⚠️ Et un second chantier dans la même story — **toutes les créatures disent leurs dégâts et leur armure**

*Demandé par l'utilisateur le 2026-12-09, en deux messages :*

> *« rajoute dans la story qu'il y a plein de cartes qui n'affichent pas encore leurs dégats parmi les créatures (archer arquebusier etc etc etc) il faut toute les faire »*

> *« ni leur armure d'ailleurs par défaut si ce n'est pas indiqué met 1 pour le moment »*

**Mesuré le 2026-12-09.** Dix-neuf cartes du dépôt impriment une créature :

| | Combien | Lesquelles |
|---|---|---|
| **sans `damage`** | **18 sur 19** | toutes sauf l'Arbre |
| **sans `armor`** | **17 sur 19** | toutes sauf l'Arbre et le **Pavois** *(armure 3)* |

**Ce qu'on fait** : une **nouvelle version** de chacune de ces cartes, qui écrit les deux chiffres en clair. Jamais une modification — `1.json` reste intacte partout, c'est la règle du dépôt.

**La valeur par défaut, dans ses mots** : *« si ce n'est pas indiqué met 1 pour le moment »*. Donc **1** là où le chiffre n'est pas décidé, dégâts comme armure, et ça se relira carte par carte à l'équilibrage.

### ⚠️ Deux conséquences qu'il faut dire avant de coder

**1. La règle « au moins 2 » sur les dégâts doit tomber.** C'est **moi** qui l'avais posée à la story 4.6, et le compte rendu la déclarait comme mienne : `damage: 1` était refusé par le validateur, parce qu'un chiffre qui répète le défaut du jeu n'apprend rien. **Le doute que j'avais écrit à ce moment-là est exactement ce qui arrive** :

> *« Une carte pourrait vouloir écrire 1 exprès, pour dire au joueur qu'elle ne frappe pas plus fort qu'un autre : personne ne l'a demandé, et je n'ai pas posé la question. »*

Quelqu'un l'a demandé. **Donc `damage: 1` devient permis**, le refus `givesNothing` sur les dégâts est retiré, et le glossaire de [`language.md`](../../.claude/rules/language.md) perd son *« deux au moins »*. ⚠️ **`damage: 0` reste refusé** : une pièce qui frappe sans rien retirer n'est pas une pièce qui frappe.

**2. Mettre 1 d'armure partout CHANGE LE JEU, et ce n'est pas un détail d'affichage.** Aujourd'hui une créature sans `armor` n'en porte **aucune** : elle meurt du premier coup. Avec `armor: 1`, il en faut **deux** — et à **une activation par tour**, ça double le temps qu'il faut pour retirer n'importe quelle pièce du plateau.

| Ce qui change | Avant | Après |
|---|---|---|
| tuer un minion ordinaire | **1 coup**, donc 1 tour | **2 coups**, donc **2 tours** |
| dégager une case que l'adversaire tient | 1 tour | 2 tours |
| la lecture du mat | un corps se retire en un tour | il en faut deux, donc **les positions de mat se desserrent** |

⚠️ **Et la partie du §11 du PRD est en jeu.** Elle est livrée avec le jeu, rejouée par un test, et elle mate en neuf coups sur des pièces qui meurent d'un coup. **Il faudra la rejouer**, et peut-être la réécrire — *« quand le moteur et le récit divergent, le récit est réécrit sur le moteur, et on dit ce qui a changé et pourquoi »*.

**C'est pour ça que ses mots « pour le moment » comptent** : la story écrit les chiffres et **mesure ce que ça change**, elle ne prétend pas que 1 est le bon nombre. Le compte rendu devra dire, noir sur blanc, combien de tours une position type demande avant et après.

### Ce que ce chantier demande

| Où | Quoi |
|---|---|
| `packages/cards/*/` | **18 nouvelles versions** — une par créature sans ses chiffres |
| `packages/engine/src/cards/problems.ts` | `damage: 1` permis · `damage: 0` toujours refusé |
| `.claude/rules/language.md` | l'entrée **dégâts** perd son *« deux au moins »* |
| `Docs/moteur/reference.md` | §2, la même correction |
| `packages/card-text/` | rien à écrire : les deux étiquettes s'affichent déjà **dès que la carte porte le chiffre**. C'est tout l'intérêt de les avoir faites conditionnelles à la 4.6 |
| les deux feuilles `cards.en.txt` et `cards.fr.txt` | refabriquées — **19 créatures** y gagnent leurs deux étiquettes |
| le seed | refait : **61 versions** *(42 + 18 + le Cycle)*, à remesurer |
| la partie du §11 du PRD | **rejouée**, et le compte rendu dit ce qui a changé |

⚠️ **Ce chantier est indépendant du Cycle**, et il est plus gros que lui. S'il alourdit trop la story, il se détache en **4.8** — à toi de le dire.

---

## Ce que cette story ne fait pas

- **Les autres cartes qui invoquent** — l'Animation, la Nécrose, la Vieille souche — ne changent pas. Elles nomment une carte ou impriment leur unité, et la décision H de la story 4.6 continue de leur faire écrire leurs chiffres.
- **Écrire d'autres créatures vertes.** ⚠️ **L'Arbre est aujourd'hui la seule créature verte du jeu** : les trois autres cartes vertes du Druide — l'Animation, la Futaie, le Bois dur — sont des sorts. Le Cycle ne recyclera donc que des arbres jusqu'à ce que d'autres plantes existent. **Et il y en aura** — l'utilisateur, le 2026-12-09 : *« on va évidemment avoir plus de créatures verrtes que ça »*. Donc la carte est **étroite aujourd'hui et large demain**, et c'est sur demain qu'on la paie.
- **La faiblesse à un élément** — le feu, la foudre, PRD §12. Elle sera **une clé de plus sur la pièce**, comme les couleurs de la décision **H** : l'utilisateur a tranché le 2026-12-08 qu'elle *« s'écrit sur la créature »*. Le chemin que cette story ouvre est donc le bon, et elle le suivra — mais elle n'est pas de cette story.
- **Copier une pièce ennemie** : la décision **E** ne recycle que tes créatures. Une carte qui copierait une pièce d'en face est une autre carte.
- **Copier autre chose qu'une créature** — un terrain, un objet de case : hors sujet.

---

## Deux questions tranchées le 2026-12-09, et une qui reste

### ✅ H — **la couleur d'une carte voyage jusqu'au moteur**, et pas seulement pour cette carte

*Tranché par l'utilisateur le 2026-12-09, qui m'a laissé le choix du moyen et posé la contrainte :*

> *« TU te démerdes mais il faut faire qque chose de généraliste à transmettre au moteur pour qu'il connaisse la couleur de la carte, c'st qque chose que tu aurais du prévoir de toute façon puisquon a des couleurs de carte dans notre jeu »*

**Il a raison, et c'est un manque du moteur, pas un besoin du Cycle.** Le jeu a des couleurs depuis l'ADR-17 ; une pièce posée n'en porte aucune. Toute règle qui voudra dire *« les créatures vertes »*, *« les pièces noires »*, *« une aura qui ne touche que les tiennes de telle couleur »* butera sur le même mur.

**Donc : la pièce porte les couleurs de sa carte, écrites en la posant.**

```ts
// packages/engine/src/board/board.ts
export type Unit = {
  // …
  /** Les couleurs que sa carte coûte (4.7) — recopiées en la posant, comme tout le reste. */
  readonly colors?: readonly Color[];
};
```

**Pourquoi là et pas ailleurs, en une phrase** : c'est déjà ce que le plateau fait de **tout** ce que le moteur a besoin de savoir d'une pièce — sa portée, son déplacement, son armure, ses dégâts sont recopiés de sa carte au moment où on la pose, et personne ne retourne lire la carte ensuite. Une couleur suit le même chemin, et le filtre se lit **là où les choix regardent déjà**.

**Et ce qu'on a écarté, avec sa raison** : donner à la pièce **l'identifiant de sa carte** serait plus général encore — on pourrait tout relire d'elle. Mais il faut alors porter **les cartes de la partie jusqu'aux choix**, et `Aiming` ne les a pas : il porte le plateau, le camp, les cases déjà choisies, la profondeur du camp. Les y mettre touche **tous** ses appelants, pour une généralité dont aucune carte écrite n'a besoin. ⚠️ **Et la faiblesse à un élément n'en aurait pas profité** : l'utilisateur a tranché le 2026-12-08 qu'elle **s'écrit sur la créature**, donc elle sera une clé de plus sur la pièce, exactement comme celle-ci.

**Ce que ça demande, en entier** — c'est le tableau de la section « Ce qu'on construit », et il ne bouge pas : une clé sur `Unit`, les couleurs recopiées par `summoned()` et par le déploiement, `/green` dans la notation, et `Target.color?` pour le filtre. ⚠️ **Le moteur ne connaît toujours aucune couleur** : il compare le mot que la carte imprime à celui que la pièce porte, comme il compare déjà `white` et `black`.

### ✅ I — **la liste `COPIES` de la story 4.6 est supprimée**

*Tranché par l'utilisateur le 2026-12-09, et il a eu raison de me reprocher la question :*

> *« je ne sais pas de quoi tu parles, fais au mieux si ce n'est plus nécessaire, ssupprime, pourquoi tu me poses al question? »*

**C'était une question de code, pas de jeu, et elle n'avait pas à lui être posée.** La relecture de la 4.6 avait posé la limite — *« cette liste ne reçoit jamais un second nom »* — et sa condition de sortie était écrite dans le code : le jour où le moteur sait ce qu'il copie, le lecteur le lit sur la donnée. Ce jour-là est celui-ci. Le Cycle n'imprimera plus d'unité, donc la ligne des chiffres ne s'écrirait plus pour lui de toute façon : **la liste devient vide, et une liste vide est du code mort.**

Elle part, avec son commentaire et le test qui la tenait. ⚠️ **Mais pas le test qui compte les cartes** — *« counts the cards that pose a creature, and which of them says its numbers »* : il devient *« les quatre posent une créature, les trois qui en impriment une ou en nomment une disent leurs chiffres »*, et le Cycle n'est plus dans la liste parce qu'il ne pose plus de créature au sens de ce test.

### ⏳ La question qui reste — **le prix**

**Mon argument du « c'est étroit » est tombé**, et c'est lui qui l'a renversé :

> *« Euj non on va évidemment avoir plus de créatures verrtes que ça  donc le prix par contre le combo entre animation et cycle est rigolo mais je ne sais pas s'il est trop cher ou pas? »*

Donc la carte n'est pas étroite : elle est **étroite aujourd'hui et large demain**, et c'est sur demain qu'il faut la payer.

**Et sa question sur le combo a une réponse mesurée, qui le rend moins fort qu'il n'en a l'air.**

| Ce qui le borne | Le chiffre |
|---|---|
| un camp joue **une seule activation par tour** | `activationsPerTurn: 1` |
| un Arbre porte **3 jetons d'armure**, et un coup qui en retire exactement trois le laisse **debout à zéro** | il faut **quatre** coups pour tuer un arbre |
| donc, à une activation par tour… | **quatre tours** pour tuer **un** arbre |

**Conclusion** : contre des coups ordinaires, la résurrection ne sert presque à rien — l'adversaire n'arrive déjà pas à tuer un arbre une fois dans un tour, encore moins deux. **Le Cycle paie contre ce qui tue d'un seul geste** : un sort qui tue, un piège du Chasseur, un poison, le coup d'un héros. C'est une carte de **réponse**, pas une carte de mur.

**Ce que je recommande : 4 cristaux verts.** Trois raisons, dans l'ordre :

1. **Rien ne borne le nombre de résurrections.** Une mort, une pousse ; trois morts, trois pousses. C'est la seule chose de cette carte qui **grandit avec chaque créature verte** qu'on écrira ensuite, et c'est ce qu'il faut payer.
2. **6 + 4 = 10, exactement le plafond.** La ligne *Animation puis Cycle* reste jouable — c'est ce qui la rend amusante — mais elle coûte **un tour entier au plafond de cristaux**, et elle vide le camp qui la joue. Un combo de deux cartes que l'adversaire ne peut pas défaire par l'usure mérite ce prix.
3. **La Futaie coûte 4**, et c'est l'autre carte de zone verte du Druide. Même forme, même prix : un joueur n'a pas à retenir deux échelles.

⚠️ **Et la ligne complète coûte plus que 10** : l'Animation a besoin de bois sur le plateau, et c'est la Futaie qui les plante. *Futaie 4 + Animation 6 + Cycle 4 = 14 verts*, sur **deux tours au moins**. C'est le vrai prix du combo, et il est cher.

**3 verts est défendable** si tu trouves la carte faible à l'essai : elle ne répond qu'aux morts instantanées, et elle ne dure qu'un tour.

---

## Les tests attendus

- **Une créature verte qui meurt dans la zone repousse, sur sa case.** ⚠️ **Avec son cas témoin** : la **même** position sans le Cycle joué, où elle reste morte.
- **Une créature qui n'est pas verte ne repousse pas** — un piquier blanc qui meurt sur la même case. C'est le cœur de la décision **C**, et sans ce test le filtre ne serait tenu par rien.
- **Une créature verte qui meurt HORS de la zone ne repousse pas** — la neuvième case contre la dixième, nommément. C'est la décision **D**, et c'est le genre de règle qu'un test large laisse passer.
- **Une créature d'en face ne repousse pas**, même verte — décision **E**.
- **Elle repousse dans le même coup, pas au tour suivant** — décision **F** : les deux événements sont dans la **même** réponse du moteur.
- **La case occupée** : si quelque chose se tient déjà là, rien ne pousse, et le moteur le **dit** — `noSquareToPick`.
- **Plusieurs morts, plusieurs pousses** : trois créatures vertes qui meurent dans la zone donnent trois arbres.
- **La copie est une pièce neuve** : identifiant différent, aucun modificateur, armure **imprimée** et non celle qui restait, et **inerte** le tour de son arrivée.
- **Une créature empoisonnée qui meurt ne revient pas empoisonnée.**
- **La zone s'éteint au début de ton tour suivant** — avec son cas témoin : une mort **juste avant** l'extinction fait pousser, une mort **juste après** ne fait rien.
- **Le validateur** : `like` et `card` ensemble refusés · `like` sur un choix qui n'est pas une unité refusé · `like` sur un numéro de choix qui n'existe pas refusé · `color` qui n'est pas une couleur des réglages refusé — **chacun avec son nom de problème**.
- **La notation** : `/green` écrit et relu, et une pièce sans couleur s'écrit sans le mot.
- **La carte lue dans les deux langues**, et **« créature verte » se comprend seul**.
- **Et la version 1 du Cycle reste jouable**, inchangée.

**Et pour le second chantier** :

- **Chaque créature porte ses deux chiffres**, et c'est confronté **au fichier** : un test lit les 19 cartes et exige `damage` et `armor` sur chacune. Sans lui, en oublier une passerait.
- **Les deux étiquettes s'affichent**, dans les deux langues — et c'est déjà le cas dès que la carte porte le chiffre. Les feuilles commitées le montrent, ligne par ligne.
- **`damage: 1` est accepté**, et **`damage: 0` toujours refusé** — avec son nom de problème.
- ⚠️ **Et ce que l'armure change, MESURÉ et écrit dans le compte rendu** : combien de coups il faut pour tuer un minion ordinaire avant et après, et **la partie du §11 du PRD rejouée** coup par coup. Si elle ne mate plus en neuf, on dit en combien et pourquoi.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %**, `npm run typecheck` et `typecheck:engine` à zéro, `npm run lint` à zéro, `npm run check-cards` sans problème, `npm run db:test` à **120**.
- **La suite passe aussi en ordre mélangé** — `npm test -- --sequence.shuffle.tests --sequence.shuffle.files`, depuis le 2026-12-09.
- **`Docs/moteur/reference.md` porte les mots neufs** — `like`, `color`, `colors`, `/green` — et **le compte de §8 est mesuré, pas recompté**.
- Le glossaire de [`language.md`](../../.claude/rules/language.md) porte **recycler une créature** et **la couleur d'une pièce**.
- `Docs/classes/druid.md` porte la carte neuve, et dit ce qui a changé.
- Le seed est refait — **61 versions** attendues *(42 + les 18 créatures + le Cycle)*, **à mesurer, pas à recopier** — et reproductible.
- Les deux feuilles `cards.en.txt` et `cards.fr.txt` sont refabriquées, et **le Cycle y dit la bonne règle, sans aucun chiffre qui ne soit à lui**.
- **Et la partie du §11 du PRD se rejoue encore** : elle est livrée avec le jeu, et un changement du moteur peut la faire dériver.
