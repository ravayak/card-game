# STORY 3.8.3 · Le déroulé complet d'une partie, dans un fichier

## Statut : ✅ **DONE** — le 2026-10-06, review close

*Écrite, décidée et ouverte le 2026-10-05. Relue le 2026-10-06 : 1 majeur, 5 mineurs, tous traités — `REVIEW-STORY-3.8.3.md`.*

**Ce que la relecture a montré de faux dans cette story, et qui est corrigé ici :** elle listait « le coup zéro — porte le plateau de départ » parmi ses tests, et **ce test n'était pas écrit** : seul le titre du bloc l'était. Et son piège n° 1 — « un bloc porte le plateau du coup suivant » — était couvert pour les coups 1 à *n* mais pas pour le coup zéro.

> ⚠️ **Une faute de cette story, corrigée en la codant.** Son échantillon était écrit en **français** — `coup 0 — la position de départ`, `camp qui ouvre`, `issue :`. C'est faux : **ce qu'un script de développement affiche est en anglais** *(`.claude/rules/language.md`)*. Les séparateurs ci-dessous sont ceux du vrai fichier.

## En une phrase

Un verbe de plus à `npm run replay` qui écrit toute la partie dans **deux** fichiers : un **à lire**, un bloc par coup avec le plateau dessiné, et un **pour une machine**, les mêmes coups avec les événements en objets.

## Pourquoi

Aujourd'hui on voit la partie défiler **un appel à la fois**. Pour la relire en entier il faut taper `--from`, puis `next` autant de fois qu'il y a de coups, et lire le terminal au fur et à mesure. On ne peut pas :

- relire une partie de vingt coups d'une traite ;
- chercher un mot dedans *(« où le piège s'est-il déclenché ? »)* ;
- la garder à côté de soi en travaillant sur une autre ;
- l'envoyer à quelqu'un.

**Rien de neuf n'est à calculer.** `whatLineDid(saved, rules, at)` rend déjà ce que le moteur a répondu à la ligne *n*, et `drawMatch` rend le plateau. Tout ce qui manque est **la boucle et le fichier**.

## Ce qu'on construit

### Un sixième verbe, et deux fichiers

```bash
npm run replay -- full <identifiant de la partie>
→ matches/<identifiant>/full-replay.log    6 blocs, 148 lignes   (à lire)
→ matches/<identifiant>/full-replay.json   6 coups               (pour une machine)
```

**Un seul verbe écrit les deux.** C'est la même boucle sur les mêmes coups : deux verbes pourraient donner deux résultats différents sur la même partie, et il faudrait chercher lequel mentait.

Il **ne touche pas au curseur** : ce n'est pas un déplacement dans la partie, c'est une lecture. On peut le lancer pendant un rejeu sans perdre sa place.

### Ce que le fichier à lire contient

**Un en-tête**, puis **un bloc par coup**, le tout précédé du **coup zéro** — la position de départ, avant que personne n'ait joué.

Chaque bloc porte exactement ce que `npm run replay -- next` imprime aujourd'hui :

1. le numéro du coup, le camp, et l'action tapée ;
2. ce que le moteur a répondu, un événement par ligne ;
3. le plateau dessiné, avec sa légende — une ligne par pièce, qui nomme la carte dont elle vient ;
4. le tour, le camp au trait, ce que le moteur attend ;
5. les cristaux, la main et la pioche des deux camps ;
6. la position à recoller dans `start` pour repartir d'ici.

**Voilà le fichier qu'on obtiendrait sur la partie du mat**, coupé après le premier bloc et avant le dernier. **Ce n'est pas un exemple écrit de tête** : c'est la sortie réelle de `--from` puis de cinq `next`, enchaînés à la main le 2026-10-05, avec les séparateurs ajoutés par-dessus.

```
════════════════════════════════════════════════════════════════════════
  2026-10-05T10-43-24-239Z — 5 moves
  opening: lower
  deck lower: snare, bolt
  deck upper: none
  cards: 28
════════════════════════════════════════════════════════════════════════

──────────────────────────────────────── move 0 — the position it started from

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   r  .  p  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   T  .  .  .  .  .  .  a

  T  a1  thief@lower · hero
  a  h1  archer-2@upper · from archer · holds ray 7, facing n
  r  a3  archer@upper · from archer · holds ray 1, facing s
  p  c3  pikeman@upper · from pikeman · holds star 1
  m  e8  mage@upper · hero

turn 1 — lower to play, consecrating · awaiting a colour
lower  crystals none · hand snare, bolt · deck 0
upper  crystals none · hand none · deck 0
to start again from here: a1:thief@lower/move-1/hero:thief h1:archer-2@upper/ray:7:n a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 e8:mage@upper/move-1/hero:mage

──────────────────────────────────────── move 1/5 — lower consecrate:white

lower consecrates it white
lower has nothing left to draw

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   r  .  p  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   T  .  .  .  .  .  .  a

  T  a1  thief@lower · hero
  a  h1  archer-2@upper · from archer · holds ray 7, facing n
  r  a3  archer@upper · from archer · holds ray 1, facing s
  p  c3  pikeman@upper · from pikeman · holds star 1
  m  e8  mage@upper · hero

turn 1 — lower to play, free · one activation left
lower  crystals white · hand snare, bolt · deck 0
upper  crystals none · hand none · deck 0
to start again from here: a1:thief@lower/move-1/hero:thief h1:archer-2@upper/ray:7:n a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 e8:mage@upper/move-1/hero:mage

                            … les coups 2, 3 et 4, de même …

──────────────────────────────────────── move 5/5 — upper endTurn

upper ended their turn
lower is checkmated — in check, nowhere to go
over — upper wins by checkmate

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  .  .  .
 6   .  .  .  .  .  .  .  .
 5   .  .  .  .  .  .  .  .
 4   .  .  .  .  .  .  .  .
 3   r  .  p  .  .  .  .  .
 2   .  .  .  .  .  .  .  .
 1   T  .  .  .  .  .  .  a

  T  a1  thief@lower · hero
  a  h1  archer-2@upper · from archer · holds ray 7, facing w
  r  a3  archer@upper · from archer · holds ray 1, facing s
  p  c3  pikeman@upper · from pikeman · holds star 1
  m  e8  mage@upper · hero

the match is over

════════════════════════════════════════════════════════════════════════
  over — upper wins by checkmate, at move 5
════════════════════════════════════════════════════════════════════════
```

### Le plateau est redessiné même quand rien n'a bougé

Au coup 1, le camp bas consacre un cristal : **aucune pièce ne se déplace**, et le plateau du bloc 1 est identique à celui du bloc 0. On le redessine quand même.

**C'est voulu** : on demande « tout ce qui défile », et un bloc qui se lit tout seul vaut mieux qu'un bloc qui renvoie au précédent. Celui qui cherche un plateau à un coup donné le trouve là, sans remonter.

### Le fichier pour une machine — `full-replay.json`

Le même déroulé, mais **les événements en objets au lieu de phrases**. À quoi ça sert : l'écran de jeu de l'Epic 4 pourra **rejouer une partie dans l'interface** — animer chaque coup — sans relancer le moteur ; et on pourra chercher dedans par programme *(« dans quelles parties le piège s'est-il déclenché ? »)*.

**Rien n'est à inventer** : un événement du moteur **est déjà** un objet JSON, et l'état d'un camp aussi. Vérifié le 2026-10-05 en les imprimant :

```json
[ { "type": "consecrated", "side": "lower", "color": "white", "count": 1 },
  { "type": "deckEmpty",   "side": "lower" } ]
```

La forme du fichier :

```json
{
  "id": "2026-10-05T10-43-24-239Z",
  "opening": "lower",
  "position": "a1:thief@lower/move-1/hero:thief …",
  "decks": { "lower": ["snare", "bolt"], "upper": [] },
  "cards": [ { "id": "snare", "cost": { "white": 2 }, "spell": { "…": "…" } } ],
  "outcome": { "winner": "upper", "because": "checkmate", "atMove": 5 },
  "moves": [
    {
      "at": 0,
      "position": "a1:thief@lower/move-1/hero:thief …",
      "toPlay": "lower",
      "phase": "consecrating",
      "events": [],
      "sides": { "lower": { "crystals": { "available": [], "spent": [] }, "hand": ["snare", "bolt"], "…": "…" } }
    },
    {
      "at": 1,
      "by": "lower",
      "action": "consecrate:white",
      "events": [ { "type": "consecrated", "side": "lower", "color": "white", "count": 1 } ],
      "position": "a1:thief@lower/move-1/hero:thief …",
      "toPlay": "lower",
      "phase": "free",
      "sides": { "…": "…" }
    }
  ]
}
```

**Trois choix dedans, chacun avec sa raison.**

1. **L'état d'un camp y est posé en entier**, tel que le moteur le tient — y compris ce dont l'écran n'aura peut-être pas besoin *(les unités qui ont déjà bougé, la mise de côté, le tour où le héros a marché…)*. Choisir un sous-ensemble maintenant, c'est **deviner ce dont l'écran a besoin avant que l'écran existe**. Le fichier se refabrique d'une commande : on y revient le jour où on sait.

2. **Le fichier porte les définitions des cartes**, comme le journal. Donc l'écran le charge seul, sans aller chercher `simulation/cards.json` ni `packages/cards/`. C'est le même principe qui fait qu'une partie se rejoue des mois plus tard.

3. **Un coup porte la position d'après lui**, en une chaîne — la même écriture que `start` accepte. L'écran peut donc dessiner n'importe quel coup sans rejouer ceux d'avant.

⚠️ **Ce fichier est une lecture, jamais une vérité.** Le journal, `match.json`, reste la seule source : le déroulé s'en déduit. Si les deux se contredisent un jour, **c'est le déroulé qui a tort**, et on le refabrique.

## Les décisions — **prises le 2026-10-05**

| | Ce qui est décidé | Pourquoi, et l'autre choix écarté |
|---|---|---|
| **le verbe** | `npm run replay -- full <id>` | Les cinq autres verbes de `replay` sont des mots nus — `next`, `back`, `end`, `show` —, et `--from` est le seul à tirets. Autre choix : `write`, `log`, `unroll` |
| **où les fichiers vont** | `matches/<id>/full-replay.log` et `.json` | Le dossier **porte déjà l'identifiant**, c'est ce que tu as exigé le 2026-10-04 pour le curseur. Donc les noms ne le répètent pas. Écarté : `full-replay-<id>.log` à la racine — le dossier d'une partie ne porterait plus tous ses fichiers |
| **l'extension** | `.log` | *(ton choix, 2026-10-05)* |
| **l'identifiant est-il obligatoire ?** | **oui** | `full` sans identifiant pourrait prendre la partie en cours de rejeu, mais alors la commande fait deux choses selon l'état, et on ne sait pas quel fichier a été écrit sans le lire. Un identifiant explicite dit toujours ce qu'on obtient |

**Et la version pour une machine : oui** *(ton choix, 2026-10-05)*. Elle entre donc dans cette story au lieu d'en faire une autre, parce que c'est la même boucle sur les mêmes coups.

## Les pièges de cette story

1. **Une partie qui n'existe pas, ou dont le journal est abîmé.** `logIn` dit déjà les deux en une phrase : il n'y a rien à ajouter, mais il faut que `full` passe par lui et non par une lecture de son cru.

2. **Une partie de zéro coup.** Le fichier doit sortir quand même : l'en-tête, le coup zéro, et une ligne disant qu'aucun coup n'a été joué. Pas une erreur.

3. **Écrire par-dessus un fichier déjà là.** Relancer `full` sur la même partie doit **remplacer** le fichier, pas refuser ni accumuler : le journal est la vérité, le déroulé n'en est qu'une lecture. Un déroulé périmé serait pire qu'absent.

4. **Le point d'entrée ne doit porter aucune logique.** Tout le texte se fabrique dans `saved-match.ts`, mesuré ; `replay.ts` n'écrit que le fichier et imprime une ligne. C'est la règle de `.claude/rules/project-structure-module-organization.md`, et c'était le second bloquant de la relecture 3.8.1.

5. **Le curseur ne doit pas bouger.** Un test doit le prouver : lancer `full` au milieu d'un rejeu, et vérifier que `replay.json` est identique après.

6. **Les séparateurs ne doivent pas se confondre avec le plateau.** Le dessin du plateau emploie déjà des caractères alignés ; une règle de `─` sur toute la largeur se distingue, un trait de `-` moins bien.

## Les tests

### 1. Le texte fabriqué

| Le test | Ce qu'il vérifie |
|---|---|
| une partie de cinq coups | **six** blocs — le coup zéro et les cinq coups —, dans l'ordre, chacun avec son numéro et son action |
| chaque bloc | porte les événements de **sa** ligne, et le plateau **d'après** cette ligne |
| **le coup zéro porte le plateau de départ** | l'archer de `h1` regarde au **nord** *(et nulle part `facing w`)*, les deux camps n'ont **aucun cristal**, on attend une couleur, et la position à recoller est celle du départ. *(Ce test manquait : la story le listait sans qu'il existe — majeur de la relecture.)* |
| le coup zéro ne dit aucun événement | et la partie n'y est pas finie |
| l'en-tête | l'identifiant, le camp qui ouvre, les deux pioches **nommées** *(pas comptées)*, le nombre de cartes |
| une partie dérivée | l'en-tête dit d'où elle vient et à quel coup |
| une partie de zéro coup | l'en-tête, le coup zéro, et une ligne qui le dit — **pas d'erreur** |
| une partie terminée | la dernière ligne dit l'issue et le coup où elle est tombée |
| une partie en cours | la dernière ligne dit que la partie n'est pas finie et à qui est le trait |
| **les en-têtes des blocs** | les six, **écrits en clair** dans le test, dans l'ordre. *(La story demandait de comparer `full` à `replayAnswer(['next'])` : les deux appellent **les deux mêmes fonctions**, donc la comparaison serait du code comparé à lui-même. Corrigé en codant.)* |
| les deux fichiers portent les mêmes coups | le `.log` et le `.json` nomment les mêmes actions, dans le même ordre |

### 1 bis. Le fichier pour une machine

| Le test | Ce qu'il vérifie |
|---|---|
| **autant de coups que le journal**, plus le coup zéro | six entrées dans `moves` pour cinq lignes tapées |
| les événements | **les objets du moteur**, pas des phrases : `{ "type": "consecrated", "side": "lower", "color": "white", "count": 1 }` posé en clair dans le test, jamais comparé à ce que le moteur vient de rendre |
| la position d'un coup | **se redonne à `start`** et rend la même position — l'aller-retour prouve que la chaîne est jouable |
| l'issue | `winner`, `because` et le coup où elle tombe ; **absente** sur une partie en cours |
| une partie dérivée | `derivedFrom` est là, avec l'identifiant et le coup |
| les cartes | les définitions, pas les seuls identifiants |
| **le fichier est du JSON relisible** | `JSON.parse` le reprend, et il vaut ce qu'on a écrit |
| **les deux fichiers parlent des mêmes coups** | le `.log` et le `.json` portent le même nombre de coups, et les mêmes actions dans le même ordre |

### 2. La commande, pour de vrai

| Le test | Ce qu'il vérifie |
|---|---|
| `npm run replay -- full <id>` | code **0**, **les deux** fichiers existent dans `matches/<id>/`, et la ligne imprimée les nomme tous les deux avec le nombre de coups |
| le fichier | contient le mat de la partie du cas complet, et les cinq actions tapées |
| `full` sans identifiant · un identifiant inconnu | une phrase lisible, code **1**, et **aucun fichier écrit** |
| **un journal abîmé** — les deux formes : pas du JSON, et du JSON qui n'est pas une partie | la phrase du lecteur, code **1**, **jamais** `Cannot read properties`, et aucun fichier écrit *(ce test manquait — mineur 4 de la relecture)* |
| **le curseur ne bouge pas** | un rejeu ouvert au coup 2, `full` lancé, `replay.json` identique **octet pour octet** |
| relancer `full` | le fichier est **remplacé**, et il n'y en a toujours qu'un |

### 3. Les modifications à jouer

- les blocs sortent dans l'ordre inverse ;
- le coup zéro manque ;
- un bloc porte le plateau du coup suivant ;
- le fichier est écrit alors que la lecture a échoué ;
- `full` déplace le curseur ;
- le `.json` porte les phrases au lieu des objets ;
- le `.json` ne porte que les identifiants des cartes ;
- un seul des deux fichiers est écrit.

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- Les trois sortes de tests ci-dessus sont écrites.
- **Tu lances la commande toi-même** sur la partie du mat, tu ouvres le `.log`, et tu le lis d'un bout à l'autre.
- **Le `.json` se relit** : `JSON.parse` dessus, et le nombre de coups est celui du journal.
- `Docs/commandes.md` porte le verbe et ses refus — **dans la section vérifiée par le test**, pas dans une phrase à côté.
- `Docs/moteur/simulation.md` dit quand s'en servir, en trois lignes.
- `.claude/rules/build-test-dev-commands.md` compte le bon nombre de verbes.

## Ce qui n'est pas dedans

- **Écrire le déroulé au fil des coups**, à chaque `npm run match`. Le fichier se fabrique à la demande, depuis le journal : c'est ce qui garantit qu'il ne mente jamais.
- **Chercher dans le fichier.** C'est le travail de `grep`.
- **Un déroulé de plusieurs parties à la fois.**
