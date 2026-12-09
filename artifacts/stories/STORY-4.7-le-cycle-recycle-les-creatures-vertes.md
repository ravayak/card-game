# STORY 4.7 — Le Cycle recycle les créatures vertes

## Statut : ⏳ **À VALIDER** — écrite le 2026-12-09, rien n'est codé

> Elle naît d'un défaut du jeu, trouvé le 2026-12-09 : **la carte Cycle ne fait pas ce qu'elle dit**, et personne ne s'en était aperçu depuis la story 3.15.
>
> ⚠️ **Et l'utilisateur ne l'a pas réparée : il a refait la carte.** En la relisant, il a trouvé qu'elle était incompréhensible pour une raison plus profonde qu'un défaut de moteur — ses mots, le 2026-12-09 : *« Bref tout est faux et extremement mal concu. »* Cette story porte donc **la carte neuve**, pas la réparation de l'ancienne.
>
> *Une première version de cette story, écrite le même jour sous le titre « Invoquer une copie d'une créature », partait de l'ancienne carte et de la question « copier la ciblée ou la morte ? ». Elle est remplacée : la carte neuve ne cible plus de créature du tout.*
>
> **Aucune ligne de code n'est écrite.** Les trois questions de la fin attendent l'arbitrage de l'utilisateur.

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

## Ce que cette story ne fait pas

- **Les autres cartes qui invoquent** — l'Animation, la Nécrose, la Vieille souche — ne changent pas. Elles nomment une carte ou impriment leur unité, et la décision H de la story 4.6 continue de leur faire écrire leurs chiffres.
- **Écrire d'autres créatures vertes.** ⚠️ **Et il faut le dire franchement : l'Arbre est aujourd'hui la seule créature verte du jeu.** Les trois autres cartes vertes du Druide — l'Animation, la Futaie, le Bois dur — sont des sorts. **Le Cycle ne recyclera donc que des arbres**, jusqu'à ce que d'autres plantes existent. C'est voulu — c'est l'idée même du croisement Druide × vert —, mais ça veut dire que la carte est **étroite aujourd'hui et large demain**.
- **La faiblesse à un élément** — le feu, la foudre, PRD §12. ⚠️ **Elle voudra lire la même chose** : « cette créature est un bois ». Si la question 2 est tranchée en faveur de l'identifiant de la carte plutôt que des couleurs, elle en profitera ; sinon elle demandera sa propre clé. **À peser en répondant.**
- **Copier une pièce ennemie** : la décision **E** ne recycle que tes créatures. Une carte qui copierait une pièce d'en face est une autre carte.
- **Copier autre chose qu'une créature** — un terrain, un objet de case : hors sujet.

---

## Les trois questions à trancher avant de coder

| | La question | Ce que je recommande |
|---|---|---|
| **1** | **Le prix de la carte neuve.** Elle passe au vert *(décision G)*, et le chiffre reste à fixer. ⚠️ **Mesuré** : les cartes vertes du Druide sont l'Animation à **6**, la Futaie à **4**, l'Arbre à **3**, le Bois dur à **1**. Et une ligne à surveiller : *Animation 6 + Cycle 3 = 9 verts*, sous le plafond de 10 — des arbres presque intuables pendant un tour | **3 cristaux verts**, le même chiffre qu'aujourd'hui, pour deux raisons : la carte est **étroite** tant que l'Arbre est la seule créature verte, et la décision **F** l'a rendue plus forte en la faisant repousser tout de suite. Si la ligne *Animation + Cycle* te paraît trop sûre, **4** la casse : 6 + 4 = 10, soit tout un tour au plafond |
| **2** | **Comment le moteur sait qu'une pièce est verte** — ses **couleurs** écrites sur elle en la posant, ou **l'identifiant de sa carte** plus le catalogue à portée des choix | **les couleurs.** C'est déjà ce que le plateau fait de la portée, du déplacement, de l'armure et des dégâts : il les recopie de la carte une fois pour toutes. L'identifiant est plus général — la faiblesse au feu s'en servirait — mais il demande de porter **les cartes de la partie jusqu'aux choix**, ce qu'`Aiming` ne fait pas, et ça touche tous ses appelants |
| **3** | **L'exception `COPIES` de la story 4.6.** Le Cycle n'imprimera plus d'unité, donc la ligne des dégâts ne s'écrirait plus pour lui de toute façon. La liste devient-elle **vide** — et donc supprimée —, ou reste-t-elle avec sa limite écrite ? | **supprimée.** La relecture de la 4.6 avait posé la limite *« cette liste ne reçoit jamais un second nom »*, et sa condition de sortie était écrite : le jour où le moteur sait ce qu'il copie, le lecteur le lit sur la donnée. Ce jour-là est celui-ci, et une liste vide est du code mort |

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

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %**, `npm run typecheck` et `typecheck:engine` à zéro, `npm run lint` à zéro, `npm run check-cards` sans problème, `npm run db:test` à **120**.
- **La suite passe aussi en ordre mélangé** — `npm test -- --sequence.shuffle.tests --sequence.shuffle.files`, depuis le 2026-12-09.
- **`Docs/moteur/reference.md` porte les mots neufs** — `like`, `color`, `colors`, `/green` — et **le compte de §8 est mesuré, pas recompté**.
- Le glossaire de [`language.md`](../../.claude/rules/language.md) porte **recycler une créature** et **la couleur d'une pièce**.
- `Docs/classes/druid.md` porte la carte neuve, et dit ce qui a changé.
- Le seed est refait — **43 versions** — et reproductible.
- Les deux feuilles `cards.en.txt` et `cards.fr.txt` sont refabriquées, et **le Cycle y dit la bonne règle, sans aucun chiffre qui ne soit à lui**.
- **Et la partie du §11 du PRD se rejoue encore** : elle est livrée avec le jeu, et un changement du moteur peut la faire dériver.
