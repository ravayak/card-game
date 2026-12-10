# STORY 4.7 — Le Cycle recycle les créatures à mana vert, et toutes les créatures disent leurs chiffres

## Statut : ✅ **DONE** — le 2026-12-10, close par l'agent de relecture à la **passe 8** (0 bloquant · 0 majeur · 0 mineur). Validée le 2026-12-09 : *« tres bien tout ça doit être validé bien entendu par des tests tu peux démarrer »*, **codée le même jour** ; le compte rendu est [`HANDOVER-STORY-4.7.md`](./HANDOVER-STORY-4.7.md), le rapport de relecture [`REVIEW-STORY-4.7.md`](./REVIEW-STORY-4.7.md).

> Elle naît d'un défaut du jeu, trouvé le 2026-12-09 : **la carte Cycle ne fait pas ce qu'elle dit**, et personne ne s'en était aperçu depuis la story 3.15.
>
> ⚠️ **Et l'utilisateur ne l'a pas réparée : il a refait la carte.** En la relisant, il a trouvé qu'elle était incompréhensible pour une raison plus profonde qu'un défaut de moteur — ses mots, le 2026-12-09 : *« Bref tout est faux et extremement mal concu. »* Cette story porte donc **la carte neuve**, pas la réparation de l'ancienne.
>
> *Une première version de cette story, écrite le même jour sous le titre « Invoquer une copie d'une créature », partait de l'ancienne carte et de la question « copier la ciblée ou la morte ? ». Elle est remplacée : la carte neuve ne cible plus de créature du tout.*
>
> **Aucune ligne de code n'est écrite.** Les trois questions de la fin ont été tranchées le 2026-12-09 : **la story est prête à être validée.**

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

> **Cycle** — un **sort**. Tu cibles une case. Jusqu'au début de ton tour suivant, chacune de tes **créatures à mana vert** qui meurt dans cette zone **repousse aussitôt sur sa case**.

### Ce que l'utilisateur a tranché, et quand

| | La décision | Quand, et comment |
|---|---|---|
| **A** | **C'est un sort.** Plus d'unité imprimée, donc plus de « Créature », plus de portée et plus de déplacement sur la carte | **2026-12-09**, ses mots : *« c'est un sort pourquoi on a créature estampillé sur cette carte ? »*, puis en confirmant ma reformulation : *« Exactement t'as tout compris »* |
| **B** | **Ça recycle — c'est une résurrection**, pas la copie d'une créature choisie à l'avance | **2026-12-09** : *« le but de cette carte est de recycler les créatures qui meurent (donc comme une résurection) »* |
| **C** | **Seules les créatures à mana vert**, parce que ce sont celles que le Druide vert engendre — les plantes et les arbres —, et que c'est ça, un cycle | **2026-12-09** : *« on ne cible que les créatures avec du mana vert … ce qui correspond bien à l'idée de cycle »* |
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
| `summoned()` — `match/spell.ts` | les couleurs de `card.cost` recopiées, comme `damage` l'est depuis la 4.6. ⚠️ **`card` est la carte RÉSOLUE**, donc une carte qui en nomme une autre pose les couleurs de la nommée |
| le déploiement — `match/setup.ts` | pareil, pour les pièces posées à l'installation |
| la notation — `board/notation.ts` | `/color-green`, écrit et relu, pour qu'une position puisse dire *« un arbre à mana vert se tient là »*. ⚠️ **`color-green` et non `green`** : le glossaire exige la forme `mot-valeur`, comme `armor-3` et `cost-2` — un mot nu ferait de toute faute de frappe un nom de couleur. Cette story a écrit `/green` quatre fois, et **le code a eu raison contre elle** *(relecture du 2026-12-10, majeur 3)* |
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
  "cost": { "green": 4 },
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

✅ **Écrite, et recopiée de la feuille commitée** — jamais de tête :

```
Cycle (cycle) — Sort — 4 cristaux verts
  Choisissez une case, à 4 cases ou moins de votre héros.
  Jusqu’au début de votre tour suivant, chacune de vos créatures à mana vert qui meurt sur cette case ou sur une case voisine repousse aussitôt sur sa case.
```

⚠️ **« à mana vert » et non « verte »** — tranché par l'utilisateur le 2026-12-09, en relisant la phrase : *« chacune de vos créatures vertes => chacune de vos créatures à mana vert »*.

**Et c'est plus juste, pas seulement plus joli** : ce n'est pas la créature qui est verte, c'est **son prix**. Le moteur lit exactement ça — les couleurs que sa carte coûte —, et dire *« verte »* ferait chercher au joueur une couleur sur la créature, où il n'y en a pas. L'anglais dit *« green-mana creatures »*.

---

## ⚠️ Ce que la story disait et qui s'est révélé faux — **un écart, déclaré**

**La story faisait écrire les couleurs au déploiement**, dans son tableau : *« le déploiement — `match/setup.ts` — pareil, pour les pièces posées à l'installation »*. **C'est impossible, et c'est la couverture qui l'a dit** : la ligne était inatteignable.

**La raison, mesurée** : la mise en place **refuse toute carte qui demande une couleur** — *« only generic cards are bought before turn one »*, PRD §9. Donc **toute pièce posée au tour zéro est grise**, c'est-à-dire sans couleur.

La ligne est supprimée, un commentaire dit pourquoi à sa place, et **un test tient la raison** — *« puts down no colour at all — a deployed piece is always grey »*, qui joue aussi le refus. Sans lui, quelqu'un la récrirait.

⚠️ **Et un fait que la story ne disait pas** : `generic` **n'est pas une couleur**. Le gris est l'absence de couleur *(le glossaire : « gris / incolore »)*, donc la créature d'une carte **commune** n'en porte aucune, exactement comme le héros — et `same` comme `other` ne la désignent jamais.

---

## ⚠️ Et un second chantier dans la même story — **toutes les créatures affichent leurs chiffres**

*Demandé par l'utilisateur le 2026-12-09, en trois messages. Les deux premiers :*

> *« rajoute dans la story qu'il y a plein de cartes qui n'affichent pas encore leurs dégats parmi les créatures (archer arquebusier etc etc etc) il faut toute les faire »*

> *« ni leur armure d'ailleurs par défaut si ce n'est pas indiqué met 1 pour le moment »*

*puis, en me corrigeant, parce que j'avais lu « 1 » comme valant pour les deux :*

> *« Par défaut non 0 point d'armure mais forcément 1 poitn de dégat »*

**Donc les deux défauts du jeu, et ils ne changent pas** : **aucune armure**, et **un dégât**. Ce sont ceux que le moteur applique déjà.

**Mesuré le 2026-12-09.** Dix-neuf cartes du dépôt impriment une créature :

| | Combien | Lesquelles |
|---|---|---|
| **sans `damage`** | **18 sur 19** | toutes sauf l'Arbre |
| **sans `armor`** | **17 sur 19** | toutes sauf l'Arbre et le **Pavois** *(armure 3)* |

### ✅ Ce qu'on fait — **les deux étiquettes s'écrivent toujours**, défauts compris

**Aucune carte n'est touchée. Aucune nouvelle version. Le seed ne bouge pas.** Ce qui change est **le lecteur** : les deux étiquettes s'écrivent pour **toute** créature, et quand la carte est muette, elles disent **ce que le moteur applique**.

```
Archer (archer) — Créature — 3 cristaux gris
  Portée rayon 4 · Déplacement 1 · Dégâts 1 · Armure 0
```

**Pourquoi c'est mieux que d'écrire les chiffres sur 18 cartes** :

| | |
|---|---|
| **ça ne peut pas se désynchroniser** | l'étiquette est lue sur le défaut du moteur, pas recopiée dans 18 fichiers. Le jour où le défaut change, les 19 cartes suivent |
| **ça ne change pas une règle du jeu** | écrire `armor: 1` partout aurait doublé le nombre de coups qu'il faut pour tuer n'importe quelle pièce, desserré les positions de mat, et mis en cause **la partie du §11 du PRD**. En lisant le défaut, **rien du jeu ne bouge** |
| **ça ne touche ni les cartes, ni la base** | 18 versions neuves voulaient 18 fichiers, un seed refait et une migration relue, pour un résultat identique à l'écran |

⚠️ **Et ça renverse une décision que j'avais prise seul à la story 4.6** : l'étiquette des dégâts ne s'écrivait **que** si la carte portait le chiffre, avec cette raison dans le code — *« une étiquette « Dégâts 1 » répèterait la règle »*. **L'utilisateur tranche l'inverse** : elle ne la répète pas, elle l'**apprend** au joueur, qui n'a aucun moyen de la connaître autrement. La ligne et son commentaire tombent.

⚠️ **« Armure 0 » s'écrit, et ce n'est pas un détail** : c'est ce qui dit au joueur que cette créature **meurt du premier coup**. Une carte muette le laissait deviner.

### Ce que ce chantier demande

| Où | Quoi |
|---|---|
| `packages/card-text/src/text.ts` | les deux étiquettes **toujours** écrites, `unit.damage ?? 1` et `unit.armor ?? 0` — et les deux conditions supprimées |
| les deux feuilles `cards.en.txt` et `cards.fr.txt` | refabriquées — **18 créatures** y gagnent leurs deux étiquettes |
| les deux écrans | rien : ils lisent `CardText.stats` tel quel |
| `packages/cards/` · le seed · la base | **rien** |

**Et la règle « au moins 2 » sur les dégâts reste.** C'est moi qui l'avais posée à la 4.6, et ce chantier **ne la met plus en cause** : puisque l'étiquette lit le défaut, aucune carte n'a besoin d'écrire `damage: 1`, et une carte qui l'écrirait répéterait vraiment la règle. ⚠️ **Mais le doute que j'avais déclaré reste ouvert** — *« une carte pourrait vouloir écrire 1 exprès »* —, et il se tranchera le jour où une carte le demandera, pas avant.

### Les tests attendus pour ce chantier

- **Les 18 créatures portent les deux étiquettes**, confronté **au fichier** : un test lit le dépôt et exige les deux sur chacune. Sans lui, un `??` retiré passerait. ⚠️ **Dix-huit, et non dix-neuf** : le Cycle était la dix-neuvième, et cette story lui retire son unité imprimée. **C'est le test qui tient ce compte.**
- **Les deux défauts sont lus sur une carte muette** — « Dégâts 1 · Armure 0 » pour l'Archer —, et **avec leur cas témoin** : l'Arbre dit « Dégâts 3 · Armure 3 », le Pavois « Armure 3 ».
- **Les deux chiffres sont ceux que le moteur applique**, et c'est épinglé sur un littéral : un test casse si le défaut du moteur et celui de l'étiquette divergent.
- **Dans les deux langues.**

⚠️ **Ce chantier est indépendant du Cycle**, mais il est devenu **petit** : deux `??` et deux feuilles refabriquées. Il tient dans cette story.

---

## Ce que cette story ne fait pas

- **Les autres cartes qui invoquent** — l'Animation, la Nécrose, la Vieille souche — ne changent pas. Elles nomment une carte ou impriment leur unité, et la décision H de la story 4.6 continue de leur faire écrire leurs chiffres.
- **Écrire d'autres créatures vertes.** ⚠️ **L'Arbre est aujourd'hui la seule créature verte du jeu** : les trois autres cartes vertes du Druide — l'Animation, la Futaie, le Bois dur — sont des sorts. Le Cycle ne recyclera donc que des arbres jusqu'à ce que d'autres plantes existent. **Et il y en aura** — l'utilisateur, le 2026-12-09 : *« on va évidemment avoir plus de créatures verrtes que ça »*. Donc la carte est **étroite aujourd'hui et large demain**, et c'est sur demain qu'on la paie.
- **La faiblesse à un élément** — le feu, la foudre, PRD §12. Elle sera **une clé de plus sur la pièce**, comme les couleurs de la décision **H** : l'utilisateur a tranché le 2026-12-08 qu'elle *« s'écrit sur la créature »*. Le chemin que cette story ouvre est donc le bon, et elle le suivra — mais elle n'est pas de cette story.
- **Copier une pièce ennemie** : la décision **E** ne recycle que tes créatures. Une carte qui copierait une pièce d'en face est une autre carte.
- **Copier autre chose qu'une créature** — un terrain, un objet de case : hors sujet.

---

## Les trois questions, tranchées le 2026-12-09

### ✅ H — **la couleur d'une carte voyage jusqu'au moteur**, et pas seulement pour cette carte

*Tranché par l'utilisateur le 2026-12-09, qui m'a laissé le choix du moyen et posé la contrainte :*

> *« TU te démerdes mais il faut faire qque chose de généraliste à transmettre au moteur pour qu'il connaisse la couleur de la carte, c'st qque chose que tu aurais du prévoir de toute façon puisquon a des couleurs de carte dans notre jeu »*

**Il a raison, et c'est un manque du moteur, pas un besoin du Cycle.** Le jeu a des couleurs depuis l'ADR-17 ; une pièce posée n'en porte aucune. Toute règle qui voudra dire *« les créatures à mana vert »*, *« les pièces noires »*, *« une aura qui ne touche que les tiennes de telle couleur »* butera sur le même mur.

**Donc : la pièce porte les couleurs de sa carte, écrites en la posant.**

```ts
// packages/engine/src/board/board.ts
export type Unit = {
  // …
  /** Les couleurs que sa carte coûte (4.7) — recopiées en la posant, comme tout le reste. */
  readonly colors?: readonly Color[];
};
```

> ### ⚠️ Ce sont les couleurs de la carte qui a IMPRIMÉ la pièce, pas de la carte qu'on joue
>
> *Précisé le 2026-12-09, sur sa question : « Donc on va transmettre la couleur des cartes qu'on joue? »*
>
> **Et la nuance vient de la story 4.6.** L'**Animation** coûte 6 verts et pose des **Arbres**, qui sont une carte à eux depuis cette story, à 3 verts. L'arbre posé porte les couleurs de **l'Arbre**.
>
> **Ce que ça donne, et c'est le bon comportement** : un sort **blanc** qui ferait pousser des arbres poserait quand même des arbres **verts**, et le Cycle les recyclerait. **La couleur dit ce qu'est la créature, pas comment elle est arrivée.**
>
> ⚠️ **Et c'est gratuit** : `summoned()` reçoit déjà la carte **résolue** — celle que `putDown()` a trouvée quand l'effet en nomme une. Il n'y a rien à transporter.
>
> ⚠️ **Le héros n'en porte aucune** : il ne vient d'aucune carte. Aucun filtre de couleur ne l'attrape, et c'est voulu.

**Pourquoi là et pas ailleurs, en une phrase** : c'est déjà ce que le plateau fait de **tout** ce que le moteur a besoin de savoir d'une pièce — sa portée, son déplacement, son armure, ses dégâts sont recopiés de sa carte au moment où on la pose, et personne ne retourne lire la carte ensuite. Une couleur suit le même chemin, et le filtre se lit **là où les choix regardent déjà**.

**Et ce qu'on a écarté, avec sa raison** : donner à la pièce **l'identifiant de sa carte** serait plus général encore — on pourrait tout relire d'elle. Mais il faut alors porter **les cartes de la partie jusqu'aux choix**, et `Aiming` ne les a pas : il porte le plateau, le camp, les cases déjà choisies, la profondeur du camp. Les y mettre touche **tous** ses appelants, pour une généralité dont aucune carte écrite n'a besoin. ⚠️ **Et la faiblesse à un élément n'en aurait pas profité** : l'utilisateur a tranché le 2026-12-08 qu'elle **s'écrit sur la créature**, donc elle sera une clé de plus sur la pièce, exactement comme celle-ci.

**Ce que ça demande, en entier** — c'est le tableau de la section « Ce qu'on construit », et il ne bouge pas : une clé sur `Unit`, les couleurs recopiées par `summoned()`, `/color-green` dans la notation, et `Target.color?` pour le filtre. ⚠️ **Le moteur ne connaît toujours aucune couleur** : il compare le mot que la carte imprime à celui que la pièce porte, comme il compare déjà `white` et `black`.

#### Les quatre formes du filtre — **tranchées le 2026-12-09**

*Sur sa question : « Et si on joue une créature qui a un pouvoir à elle uniquement sur la même couleur ? », puis sa réponse aux deux cas que j'avais laissés ouverts :*

> *« Si la carte peut couteur plusieurs couleurs, on suppose qu'elle pourra affecter toutes les couleurs dont elle est composée. Et il fuat prévoir le cas ou une créature affecte une créature d'une autre couleur et ou un sort peut affecter n'importe quelle couleur »*

**Donc `Target.color?` accepte quatre choses, et les quatre sont demandées :**

| Ce qu'on écrit | Ce que ça veut dire | L'exemple |
|---|---|---|
| **un mot de couleur** — `"green"` | cette couleur-là, nommée | le **Cycle** : il ne recycle que du vert |
| **`same`** | **ma couleur** — la pièce visée partage **au moins une** couleur avec celle qui agit | une créature dont le pouvoir ne touche que les siennes de sa couleur, **sans jamais répéter laquelle** |
| **`other`** | **une autre couleur** — elle n'en partage **aucune** avec moi | une créature qui ne frappe que ce qui ne lui ressemble pas |
| **la clé absente** | **n'importe quelle couleur** | un sort qui ne regarde pas la couleur, ce qui est le cas de toutes les cartes écrites à ce jour |

**Ce que `same` rapporte, et c'est sa seule raison d'être** : la carte **ne répète pas sa propre couleur**. Un Banneret vert qui écrirait `color: "green"` continuerait de ne toucher que du vert le jour où on le repasse au blanc — **en silence**. Avec `same`, il suit sa carte.

**Et une carte à deux couleurs touche les deux**, ce qui est sa décision : *« elle pourra affecter toutes les couleurs dont elle est composée »*. C'est pour ça que `same` se lit *« partage au moins une couleur »* et non *« porte exactement les mêmes »* — sans quoi une carte bicolore ne toucherait presque rien.

⚠️ **Et un piège à écrire dans le moteur, pas à découvrir** : **le héros ne porte aucune couleur**, puisqu'il ne vient d'aucune carte. Une pièce sans couleur n'est donc **ni `same` ni `other`** : la question ne s'applique pas à elle, et elle n'est visée par aucune des deux. Sans cette règle, `other` — *« elle ne partage aucune couleur avec moi »* — serait **vrai du héros**, et un pouvoir de créature se mettrait à viser le héros adverse sans que personne l'ait voulu.

⚠️ **Ce que cette story écrit, et ce qu'elle laisse** : le Cycle n'a besoin que du **mot de couleur**. `same` et `other` sont **conçus ici et écrits quand une carte les demande** — c'est la règle que l'utilisateur a posée le 2026-10-04 pour les couleurs elles-mêmes, *une couleur dont aucune carte ne se sert ne fait rien*, et elle vaut ici : une branche que rien ne joue n'est éprouvée par rien, même à 100 % de couverture. **Mais la clé est dessinée pour les trois dès maintenant**, pour qu'ajouter `same` soit un mot de plus dans une liste et pas une refonte.

### ✅ I — **la liste `COPIES` de la story 4.6 est supprimée**

*Tranché par l'utilisateur le 2026-12-09, et il a eu raison de me reprocher la question :*

> *« je ne sais pas de quoi tu parles, fais au mieux si ce n'est plus nécessaire, ssupprime, pourquoi tu me poses al question? »*

**C'était une question de code, pas de jeu, et elle n'avait pas à lui être posée.** La relecture de la 4.6 avait posé la limite — *« cette liste ne reçoit jamais un second nom »* — et sa condition de sortie était écrite dans le code : le jour où le moteur sait ce qu'il copie, le lecteur le lit sur la donnée. Ce jour-là est celui-ci. Le Cycle n'imprimera plus d'unité, donc la ligne des chiffres ne s'écrirait plus pour lui de toute façon : **la liste devient vide, et une liste vide est du code mort.**

Elle part, avec son commentaire et le test qui la tenait. ⚠️ **Mais pas le test qui compte les cartes** — *« counts the cards that pose a creature, and which of them says its numbers »* : il devient *« les quatre posent une créature, les trois qui en impriment une ou en nomment une disent leurs chiffres »*, et le Cycle n'est plus dans la liste parce qu'il ne pose plus de créature au sens de ce test.

### ✅ La question du prix — **TRANCHÉE : 4 cristaux verts**

**Mon argument du « c'est étroit » est tombé**, et c'est lui qui l'a renversé :

> *« Euj non on va évidemment avoir plus de créatures verrtes que ça  donc le prix par contre le combo entre animation et cycle est rigolo mais je ne sais pas s'il est trop cher ou pas? »*

Donc la carte n'est pas étroite : elle est **étroite aujourd'hui et large demain**, et c'est sur demain qu'il faut la payer.

**Et sur le combo, j'ai d'abord donné une réponse fausse, qu'il a corrigée.**

J'avais écrit qu'il faut *« quatre coups, donc quatre tours »* pour tuer un arbre — 3 jetons d'armure, plus un coup —, et j'en concluais que la résurrection ne servait presque à rien contre des coups ordinaires. **Sa réponse** :

> *« T'en sais rien du tout, l'adversaire peut avoir des créatures qui infligfent plus d'un point de dégat »*

**Il a raison, et c'est ma propre story 4.6 qui le dit** : les dégâts sont une clé de la carte depuis cette story, et l'Arbre en porte 3. Mon calcul supposait que **tout coup retire un jeton**, ce qui était vrai la semaine dernière et ne l'est plus. Une créature à 3 dégâts tue un arbre en **deux** coups : le premier lui retire ses trois jetons et le laisse debout à zéro, le second le tue.

**Donc la résurrection paie, et pour de bon.** À deux coups par arbre, un adversaire peut en retirer un par tour sur deux ; avec le Cycle, il doit le faire **deux fois dans le même tour**, et il n'a qu'**une activation**. Elle ne paie pas seulement contre ce qui tue d'un seul geste : elle paie contre **tout ce qui frappe fort**.

⚠️ **Et c'est exactement la faute que le dépôt nomme** : une mesure prise sur une hypothèse qu'on n'a pas vérifiée. Je n'avais pas mesuré les dégâts des cartes d'en face, je les avais **supposés à 1**.

**Ce que je recommande : 4 cristaux verts** — et ma correction ci-dessus **renforce** cette recommandation au lieu de l'affaiblir. Trois raisons, dans l'ordre :

1. **Rien ne borne le nombre de résurrections.** Une mort, une pousse ; trois morts, trois pousses. C'est la seule chose de cette carte qui **grandit avec chaque créature verte** qu'on écrira ensuite, et c'est ce qu'il faut payer.
2. **6 + 4 = 10, exactement le plafond.** La ligne *Animation puis Cycle* reste jouable — c'est ce qui la rend amusante — mais elle coûte **un tour entier au plafond de cristaux**, et elle vide le camp qui la joue. Un combo de deux cartes que l'adversaire ne peut pas défaire par l'usure mérite ce prix.
3. **La Futaie coûte 4**, et c'est l'autre carte de zone verte du Druide. Même forme, même prix : un joueur n'a pas à retenir deux échelles.

⚠️ **Et la ligne complète coûte plus que 10** : l'Animation a besoin de bois sur le plateau, et c'est la Futaie qui les plante. *Futaie 4 + Animation 6 + Cycle 4 = 14 verts*, sur **deux tours au moins**. C'est le vrai prix du combo, et il est cher.

**✅ Tranché par l'utilisateur le 2026-12-09 : 4 cristaux verts.** Ses mots, et la limite qu'il pose à cette discussion :

> *« ok pour 4, on va pas trop s'attader sur le prix des cartes maintenant hein, on n'a pas testé le jeu... »*

⚠️ **Donc aucun prix de ce dépôt n'est acquis**, celui-ci compris : ils se reliront quand le jeu aura été joué. Une story qui remesure un prix à la loupe avant ça dépense du temps sur une inconnue.

---

## Les tests attendus

- **Une créature verte qui meurt dans la zone repousse, sur sa case.** ⚠️ **Avec son cas témoin** : la **même** position sans le Cycle joué, où elle reste morte.
- **Une créature qui n'est pas verte ne repousse pas** — un piquier blanc qui meurt sur la même case. C'est le cœur de la décision **C**, et sans ce test le filtre ne serait tenu par rien.
- **Une créature verte qui meurt HORS de la zone ne repousse pas** — la neuvième case contre la dixième, nommément. C'est la décision **D**, et c'est le genre de règle qu'un test large laisse passer.
- **Une créature d'en face ne repousse pas**, même verte — décision **E**.
- **Elle repousse dans le même coup, pas au tour suivant** — décision **F** : les deux événements sont dans la **même** réponse du moteur.
- **La case occupée** : si quelque chose se tient déjà là, rien ne pousse, et le moteur le **dit** — `noSquareToPick`.
- **Plusieurs morts, plusieurs pousses** : trois créatures à mana vert qui meurent dans la zone donnent trois arbres.
- **La copie est une pièce neuve** : identifiant différent, aucun modificateur, armure **imprimée** et non celle qui restait, et **inerte** le tour de son arrivée.
- **Une créature empoisonnée qui meurt ne revient pas empoisonnée.**
- **La zone s'éteint au début de ton tour suivant** — avec son cas témoin : une mort **juste avant** l'extinction fait pousser, une mort **juste après** ne fait rien.
- **Le validateur** : `like` et `card` ensemble refusés · `like` sur un choix qui n'est pas une unité refusé · `like` sur un numéro de choix qui n'existe pas refusé · `color` qui n'est pas une couleur des réglages refusé — **chacun avec son nom de problème**.
- **La notation** : `/color-green` écrit et relu, et une pièce sans couleur s'écrit sans le mot.
- **La carte lue dans les deux langues**, et **« créature verte » se comprend seul**.
- **Et la version 1 du Cycle reste jouable**, inchangée.

**Et pour le second chantier** :

Ceux du second chantier sont écrits dans sa propre section, plus haut.

⚠️ **Et ce chantier ne change aucune règle du jeu**, donc la partie du §11 du PRD n'est pas en cause : elle le serait si on écrivait `armor: 1` sur les cartes, ce que l'utilisateur a justement écarté.

---

## Critère de fin

- `npm test` vert, `npm run coverage` à **100 %**, `npm run typecheck` et `typecheck:engine` à zéro, `npm run lint` à zéro, `npm run check-cards` sans problème, `npm run db:test` à **120**.
- **La suite passe aussi en ordre mélangé** — `npm test -- --sequence.shuffle.tests --sequence.shuffle.files`, depuis le 2026-12-09. ⚠️ **Et un test antérieur à cette story le mettait en défaut** : `scripts/match-command.test.ts` renommait une partie avec un nom **écrit en dur** dans la vraie base, et `rename-game` refuse un nom déjà pris *(4.3.4)*. **Corrigé dans ce lot** — un nom tiré au hasard par test —, sur la décision de l'utilisateur du 2026-12-10 : *« bah non tu corrige immédiatement un test qui plante »*. Le détail et la preuve sont dans [`HANDOVER-STORY-4.7.md`](./HANDOVER-STORY-4.7.md), constat 20.
- **`Docs/moteur/reference.md` porte les mots neufs** — `like`, `color`, `colors`, `/color-green` — et **le compte de §8 est mesuré, pas recompté**.
- Le glossaire de [`language.md`](../../.claude/rules/language.md) porte **recycler une créature** et **la couleur d'une pièce**.
- `Docs/classes/druid.md` porte la carte neuve, et dit ce qui a changé.
- Le seed est refait — **43 versions** attendues *(42 + le Cycle v2)*, **à mesurer, pas à recopier** — et reproductible. ⚠️ **Le second chantier n'y ajoute rien** : aucune carte n'est touchée.
- Les deux feuilles `cards.en.txt` et `cards.fr.txt` sont refabriquées, et **le Cycle y dit la bonne règle, sans aucun chiffre qui ne soit à lui**.
- **Et la partie du §11 du PRD se rejoue encore** : elle est livrée avec le jeu, et un changement du moteur peut la faire dériver.
