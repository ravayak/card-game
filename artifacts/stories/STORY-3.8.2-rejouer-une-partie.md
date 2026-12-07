# STORY 3.8.2 · Rejouer une partie, coup par coup, dans les deux sens — et poser une situation écrite d'avance

## Statut : ✅ **DONE** — le 2026-10-04, review close

*Écrite, discutée et **ouverte le 2026-10-04**. Relue le même jour : 3 bloquants, 9 majeurs, 21 mineurs, tous traités — `REVIEW-STORY-3.8.2.md`.*

**Ce que la relecture a montré de faux dans cette story, et qui est corrigé ici :**

- §1 promettait *« le journal est identique **octet pour octet** »* : le test ne touchait aucun fichier. Il en existe un maintenant qui lance vingt fois la vraie commande et compare les octets.
- §2 exigeait un test sur *« quelle partie reçoit la ligne »* : il n'existait pas. La décision est descendue dans le fichier mesuré, et elle est testée.
- Le piège *« un curseur orphelin »*, nommé plus bas, n'était pas traité : il tuait toute la commande.
- *« Rien n'est jamais perdu »* était plus fort que la preuve : deux dérivations dans la même milliseconde s'écrasaient.

## En une phrase

Une commande qui **rejoue une partie enregistrée**, un coup à la fois, en avant et en arrière, en montrant ce que le moteur a répondu à chacun — et, depuis le 2026-10-04, un verbe de plus qui **pose une situation de départ écrite d'avance** au lieu de la retaper.

## Pourquoi

La story 3.8.1 a mis en place le journal : `matches/<id>.json` porte **toutes les lignes tapées dans l'ordre**. Mais rien ne le relit — `show` montre où la partie en est, **pas comment elle y est arrivée**.

Donc le journal existe et ne sert à rien. C'est le constat de la 3.8.1, écrit dans sa section « ce qu'elle ne sait pas faire ».

## Ce qu'on construit

### `npm run replay`, et son curseur

```bash
npm run replay -- --from 2026-10-04T11-01-51-585Z   choisir la partie, et se mettre au début
npm run replay -- next                              un coup en avant
npm run replay -- back                              un coup en arrière
npm run replay -- end                               d'un coup à la fin
npm run replay -- show board                        le plateau, là où on en est
npm run replay -- show deck lower                   la pioche et la main d'un camp
```

**Le journal ne bouge jamais.** Ce qui bouge est un **curseur** : le numéro de la ligne où l'on en est. `next` l'avance d'un, `back` le recule d'un, et la commande **rejoue la partie depuis le début jusqu'au curseur** — ce qu'elle fait déjà à chaque appel.

Donc « revenir en arrière » ne demande rien de neuf au moteur : c'est **rejouer une ligne de moins**.

```
journal :  [consecrate:white] [endTurn] [consecrate:white] [face:h1:w] [endTurn]
curseur :                         ▲
                            on en est là : trois lignes jouées
```

**`next` imprime ce que le moteur a répondu à cette ligne-là**, puis le plateau :

```
> 4/5   upper face:h1:w
upper turns rook to face w
upper spends 1 activation — 0 left

     a  b  c  d  e  f  g  h
 …
```

`back` imprime la ligne qu'on vient de défaire et le plateau d'avant.

### Où tout cela vit — **un dossier par partie** *(revu le 2026-10-04)*

```
matches/
  2026-10-04T12-23-47-218Z/
    match.json      le journal
    replay.json     le curseur de CETTE partie — { "at": 3 }
```

Le chemin dit de quelle partie il s'agit, donc aucun des deux fichiers ne répète l'identifiant. La première version mettait un `matches/.replay` seul à côté des journaux : **il ne disait pas quelle partie il suivait.**

**Le journal reste intouché** : c'est la vérité de la partie, le curseur n'est qu'un regard posé dessus.

**Un rejeu à la fois** : écrire un curseur retire les autres. Sans ça, après une dérivation, le dossier le plus récent gagnait toujours et `--from` sur l'original ne reprenait jamais la main — **trouvé par le test du cas complet**.

**Une dérivation est une autre partie**, donc son propre dossier, avec dans son journal `derivedFrom: { id, atMove }`. La filiation est une **donnée**, pas un chemin imbriqué : une dérivation de dérivation reste à plat.

### `show` dit désormais QUOI — `board` ou `deck`

**`show` tout seul ne dit pas ce qu'on veut voir** *(relevé le 2026-10-04)*. Il en faut deux, et ils sont les mêmes dans les deux commandes :

```bash
npm run replay -- show board        npm run match -- show board
npm run replay -- show deck lower   npm run match -- show deck lower
```

**`show` tout seul est refusé**, en nommant ce qu'il connaît : `show knows board and deck`.

⚠️ **Ça change une commande livrée.** `npm run match -- show` existe depuis la 3.8.1 : il faut donc toucher son code, ses tests, `Docs/commandes.md` et `Docs/moteur/simulation.md`. C'est assumé — un verbe ambigu livré est un verbe à corriger tout de suite, pas à garder par égard pour ce qui est déjà écrit.

**Et `show deck` montre les cartes, pas leur nombre.** Aujourd'hui l'affichage dit `deck 3`, ce qui n'est pas une réponse quand on veut savoir ce qu'il y a dedans :

```
lower
  hand    snare, bolt, archer, pikeman
  deck    escort, herald          (dans l'ordre de pioche)
```

C'est le même verbe dans les deux commandes, parce que c'est la même question.

### Une situation de départ écrite d'avance — `start-from` *(ajouté le 2026-10-04, en cours de story)*

**Le problème, dit par toi :** la ligne du mat fait quarante caractères, il faut encore donner les deux pioches derrière, et on la retape à chaque fois.

```bash
# avant — trois lignes, chaque fois
npm run match -- start "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage"
npm run match -- lower deck snare,bolt
npm run match -- upper deck

# après — une
npm run match -- start-from checkmate-in-the-corner
```

Le fichier, `simulation/positions/checkmate-in-the-corner.json` :

```json
{
  "position": "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage",
  "opening": "lower",
  "decks": { "lower": ["snare", "bolt"], "upper": [] }
}
```

**Quatre décisions, chacune avec sa raison.**

1. **`simulation/positions/`, et c'est commité.** `matches/` est ignoré par git parce qu'une partie se jette ; une situation de départ, non — tu l'as dit mot pour mot : *« perdre les matchs on s'en fou, mais pas les payloads »*. Le dossier rejoint `simulation/cards.json`, qui est déjà la donnée commitée de la table de jeu.

2. **Un seul fichier pour les deux camps.** La position est une chaîne où les deux camps sont mêlés — `a1:…@lower` puis `a3:…@upper` — et une demi-position n'est pas une position. Donc un fichier = une situation complète : le plateau, qui ouvre, et la pioche de chacun.

3. **Pas de clé `hand`, et il n'en faut pas.** La main, ce sont les `handSize` premières cartes de la pioche *(`matchOf`, déjà là depuis la 3.8.1)*. Deux clés pour un seul fait pourraient se contredire — une carte en main absente de la pioche. Pour commencer avec une carte en main, on l'écrit **en tête** de la liste.

4. **Le nom dit ce qu'il y a dedans.** `checkmate-in-the-corner.json`, pas `checkmate-example-payload-1.json` : « payload » ne dit pas ce qu'il porte, « example » ne dit rien, et `-1` est un compteur. Un test refuse un nom qui porte un chiffre.

**Comment c'est branché.** Le point d'entrée ne choisit rien : il passe un **lecteur** `readPosition(nom)` dans le `Context`, exactement comme `npm run replay` reçoit `read(id)`. C'est la ligne qu'on répond qui désigne le fichier, donc `match.ts` n'a pas à le savoir — et un test peut lui donner un faux fichier sans écrire sur le disque.

**Une clé inconnue arrête tout en la nommant.** `deck` écrit pour `decks` démarrerait sinon la partie avec deux pioches vides, sans un mot — le genre de silence qui coûte une heure.

## Ce que tu as tranché — le 2026-10-04

**Jouer un coup au milieu d'un rejeu : la partie DÉRIVE, elle ne s'écrase pas.**

On est au coup 3 sur 5 et on tape `npm run match -- lower endTurn`. Le journal d'origine **reste intact** ; la commande écrit un **nouveau fichier** avec les coups 1 à 3 plus le coup neuf, et imprime son nom.

```
2026-10-04T11-01-51-585Z.json   [1][2][3][4][5]        intact
2026-10-04T14-22-07-110Z.json   [1][2][3][endTurn]     la dérivation
```

**Rien n'est jamais perdu**, et on peut comparer deux façons de jouer la même position. Le coût est un fichier de plus par dérivation.

La dérivation prend aussi **son propre curseur**, à la fin : on vient de jouer, on est au bout.

**Et un sixième verbe, `end`** *(décidé le 2026-10-04)* : il met le curseur à la fin d'un coup. Sans lui, revenir au bout d'une partie de dix coups demande dix `next`.

```bash
npm run replay -- end
```

## Les pièges de cette story

**Deux commandes, un seul calcul.** `match` et `replay` lisent le même journal et impriment le même plateau. Tout ce qui réfléchit est déjà dans `scripts/saved-match.ts`, mesuré à 100 % : `replay` n'ajoute qu'un curseur et deux verbes. **Un second fichier qui recalcule la même chose serait la faute à ne pas faire.**

**Le point d'entrée ne porte rien.** C'est le second bloquant de la relecture de la 3.8.1 : `scripts/replay.ts` lit les arguments, lit et écrit deux fichiers, imprime, rend un code de sortie. Rien d'autre.

**Un curseur qui dépasse.** `next` à la fin et `back` au début doivent dire une phrase, pas planter — et ne rien changer.

**Un curseur orphelin.** Le fichier `.cursor` d'une partie qu'on a supprimée, ou dont le journal a raccourci. Le curseur se borne à la longueur du journal, et on ne s'en aperçoit pas.

## Les tests — **exigés, et de trois sortes**

C'est une exigence posée le 2026-10-04 : ces commandes ne seront pas livrées sans une couverture complète, verbe par verbe, **plus un cas entier que tu puisses rejouer toi-même à la main**.

### 1. Chaque verbe de `replay`, un par un

| Le verbe | Ce que le test vérifie |
|---|---|
| `--from <id>` | la partie est chargée, le curseur est à **0**, et le plateau imprimé est celui du départ |
| `--from` sans identifiant · un identifiant qui n'existe pas · un fichier abîmé | une phrase lisible, code 1, et le curseur ne bouge pas |
| `next` | **ce que le moteur a répondu à cette ligne-là**, puis le plateau d'après, et le curseur avance d'un |
| `next` à la fin | une phrase, code 0, **rien ne change** |
| `back` | la ligne défaite est nommée, le plateau est **exactement** celui d'avant, le curseur recule d'un |
| `back` au début | une phrase, code 0, **rien ne change** |
| `end` | le curseur va à la fin en un appel, et le plateau est celui du dernier coup |
| `show board` | le plateau **au curseur**, et le curseur ne bouge pas |
| `show deck lower` · `show deck upper` | la main dans l'ordre d'arrivée, la pioche dans l'ordre de pioche, et un camp sans carte le dit |
| **`show` tout seul** | refusé : `show knows board and deck` |
| `show deck` sans camp · un camp qui n'en est pas · un verbe inconnu | une phrase lisible, code 1 |
| un verbe avant tout `--from` | `no replay in progress` |
| **le journal n'est jamais touché** | après vingt `next` et `back`, le fichier de la partie est identique **octet pour octet** |

### 2. Chaque verbe de `match`, y compris les anciens

La 3.8.1 en a laissé trois qui ne passaient pas par le point d'entrée *(son mineur 18)*. Tous y passent désormais, et chacun a son test :

`start` *(avec et sans camp qui ouvre)* · `<camp> deck` · `<camp> <action>` · `<camp>` plusieurs actions d'un trait · **`show board`** · **`show deck <camp>`** · **`show` tout seul, refusé** · `<camp> where <carte>` · et chacun de leurs refus.

**Et un test de plus, celui qui dit sur quelle partie la ligne tombe** *(ajouté le 2026-10-04)* : s'il y a un rejeu en cours, elle tombe sur la partie rejouée ; sinon sur la plus récemment commencée. C'est ce qui fait marcher le cas complet, et ça n'était écrit nulle part.

### 2 bis. `start-from`, et le fichier qu'il lit *(ajouté le 2026-10-04)*

| Le test | Ce qu'il vérifie |
|---|---|
| une situation complète | le plateau, le camp qui ouvre **et** les deux pioches sont posés, et la sortie **nomme le fichier** d'où ça vient |
| **la même partie qu'à la main** | `start-from` et les trois lignes tapées donnent un journal **égal**, et le même plateau imprimé |
| position seule | `opening` absent → le bas ; `decks` absent → deux pioches vides |
| **la main vient de la pioche** | six cartes écrites → `hand` les quatre premières, `deck 2` — il n'y a pas de clé `hand` |
| sans nom · un nom sans fichier | deux phrases lisibles, et la seconde dit où chercher : `look in simulation/positions/` |
| pas du JSON · une liste · `null` · une chaîne | une phrase par cas, **nommant le fichier** |
| **une clé qui ne veut rien dire** | `deck` écrit pour `decks` est **refusé en le nommant**, et deux clés inconnues sont nommées toutes les deux |
| pas de position · vide · pas une chaîne | une phrase |
| `opening` qui n'est pas un camp · `decks` qui n'est pas une liste par camp · un camp qui n'en est pas · une pioche qui ne tient pas des noms | une phrase par cas |
| une carte hors de la simulation | `not in this simulation: dragon` — le même refus que `deck` |
| **chaque fichier commité est joué pour de vrai** | tous les `simulation/positions/*.json` sont ouverts ; le dossier ne doit pas être vide ; et **le nom ne doit porter aucun chiffre** |
| le fichier du mat | c'est bien la position du cas complet, avec `hand snare, bolt · deck 0` |
| **la vraie commande, en sous-processus** | `npm run match -- start-from checkmate-in-the-corner` sort en 0, nomme son fichier, et le mat se joue derrière |
| **la vraie commande, nom inconnu** | code de sortie **1**, et la phrase sur `stderr` |

> **Celui sur lequel insister** : « chaque fichier commité est joué pour de vrai ». Une situation de départ que personne ne peut ouvrir est pire que pas de situation — on s'en aperçoit des mois plus tard, et c'est celui qui lui faisait confiance qui le découvre.

### 3. Un cas complet, et **tu peux le rejouer à la main**

Un seul test, qui joue une partie entière, la rejoue, en dévie, et vérifie les deux journaux. **Les lignes du test sont écrites ici**, pour que tu les tapes toi-même et que tu voies la même chose.

```bash
# la partie — le mat du coin, cinq coups
npm run match -- start "a1:thief@lower/move-1/hero:thief a3:archer@upper/ray:1:s c3:pikeman@upper/star:1 h1:archer-2@upper/ray:7:n e8:mage@upper/move-1/hero:mage"
npm run match -- lower consecrate:white
npm run match -- lower endTurn
npm run match -- upper consecrate:white
npm run match -- upper face:h1:w
npm run match -- upper endTurn          → over — upper wins by checkmate

# on la rejoue
npm run replay -- --from <l'identifiant que start a imprimé>
npm run replay -- next                  → coup 1/5
npm run replay -- next                  → coup 2/5
npm run replay -- next                  → coup 3/5
npm run replay -- back                  → retour au coup 2/5
npm run replay -- show deck upper       → la main et la pioche du camp haut, à cet instant
npm run replay -- end                   → le mat, de nouveau

# on revient au coup 3 et on dévie
npm run replay -- --from <le même identifiant>
npm run replay -- next
npm run replay -- next
npm run replay -- next
npm run match  -- upper consecrate:black
```

Et ce que le test vérifie du dernier appel :

| | |
|---|---|
| **le journal d'origine est intact** | ses cinq lignes, dans l'ordre, octet pour octet |
| **un second fichier est créé**, et son nom est imprimé | — |
| **il porte les trois premières lignes de l'original**, puis la ligne neuve | quatre lignes en tout |
| **son curseur est à la fin** | on vient de jouer |
| **les deux parties se rejouent séparément** | l'originale finit sur le mat, la dérivée non |
| **la dérivée porte les mêmes cartes** | elle est jouable des mois plus tard, comme l'autre |
| **on continue à jouer après un rejeu, deux coups d'affilée** | aucune dérivation, et le curseur suit chaque coup — *(ajouté après la relecture : c'est le seul enchaînement que les 26 tests ne traversaient pas, et il scindait la partie en silence)* |
| **un dossier sans journal ne gêne personne** | `matches/ghost/replay.json` sans `match.json` : `start`, `show board` et `replay next` répondent tous normalement |
| **un journal de forme fausse est dit, pas craché** | `{}` → `is not a match: it has no position`, code 1, et **jamais** `Cannot read properties` |
| **la dérivée écrit d'où elle vient, et à quel coup** | `derivedFrom: { id, atMove: 3 }` — l'identifiant de l'original, et le numéro du coup où le curseur était |
| **l'original n'écrit rien de tel** | son `derivedFrom` est absent : il ne dérive de personne |
| **un seul curseur à la fois** | après la dérivation, `--from` sur l'original **reprend la main** — écrire un curseur retire les autres |

**Et le numéro suit le curseur** *(ajouté le 2026-10-04)*. Les deux lignes ci-dessus attendent `atMove: 3`, et **une constante `3` écrite en dur dans le code les aurait satisfaites toutes les deux**. Un test de plus dérive donc la **même** partie depuis les coups **1, 3 et 4** et attend chaque fois ce numéro-là — et, à chaque fois, que le journal neuf porte exactement ce nombre de lignes de l'original, plus la ligne tapée. La mutation `atMove: 3` a survécu avant lui, elle meurt avec.

> **Pourquoi ce cas-là.** Il traverse tout : une partie jouée, un mat, un rejeu dans les deux sens, un `show deck` au milieu, un `end`, et une dérivation. Si un seul morceau casse, ce test le dit — et tu peux le refaire à la main pour voir **où**.

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Les trois sortes de tests ci-dessus sont écrites**, et le cas complet passe.
- **Le cas complet se refait à la main**, ligne par ligne, et donne la même chose que le test.
- **`Docs/moteur/simulation.md` l'explique**, et sa section « ce qu'elle ne sait pas faire » perd sa première ligne.
- **`show board` a remplacé `show` partout** : les deux commandes, leurs tests, et les deux documents.
- `Docs/commandes.md` porte la commande et ses refus.
- **`simulation/positions/` existe, est commité, et porte au moins la situation du mat** — et un test ouvre chacun de ses fichiers pour de vrai.
- **`start-from` est dans les deux documents** : la référence des options et le guide pour jouer.

## Ce qui n'est pas dedans

- **Choisir la partie autrement que par son identifiant.** Pas de liste, pas de menu.
- **Lister les situations écrites d'avance.** Il faut regarder dans `simulation/positions/`.
- **Rejouer deux parties à la fois.**
- **Une interface.** C'est du terminal.
