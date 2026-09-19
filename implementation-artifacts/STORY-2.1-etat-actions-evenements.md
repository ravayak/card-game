# STORY 2.1 — L'état de partie, les actions, le journal d'événements

> Dérivée de [EPIC-02 — Les règles de partie](../planning-artifacts/EPIC-02-regles-de-partie.md).
> Décisions applicables : [architecture](../Docs/architecture.md) **ADR-02** *(le moteur est pur et immuable, `(état, action) → { événements, nouvel état }`)*, ADR-04 *(aucun chiffre en dur)* · [`Docs/PRD.md`](../Docs/PRD.md) §4.3, **§4.6 *(ce qui termine une partie)***, §8.3.
> **Rien n'est codé avant validation de cette story.**

## Statut : ✅ **DONE** — le 2026-09-17, sa relecture étant close

## Ce qu'elle fait, en une phrase

Elle pose **la forme** de tout ce que l'Epic 2 va construire : ce qu'est une partie à un instant donné, comment on lui demande quelque chose, et ce qu'elle raconte en retour.

Elle ne contient **presque aucune règle de jeu** : pas de cristaux, pas de pioche, pas de déplacement — ceux-là sont les stories 2.2 à 2.7. Elle écrit le **chemin par lequel ils passeront tous** : une seule fonction, par où toute action entre et d'où tout événement sort.

## Le contrat, et il tient en une ligne

```ts
play(match: Match, action: Action): { match: Match; events: Event[] };
```

C'est l'ADR-02, mot pour mot : *« `packages/engine` expose une fonction `(état, action) → { événements, nouvel état }`. L'état est immuable : une action ne modifie rien, elle produit un nouvel état. »*

**Trois choses en découlent, et ce sont elles qu'il faut faire tenir :**

1. **La partie qu'on donne n'est jamais modifiée.** On en reçoit une autre.
2. **Rien ne se passe sans laisser de trace.** Ce que l'action a changé est dans les événements.
3. **Une action refusée ne change rien du tout** — ni la partie, ni le journal.

## Un exemple, pour fixer les idées

```ts
const before = /* une partie, le camp du bas au trait */;
const { match: after, events } = play(before, { type: 'endTurn', by: LOWER });

// before n'a pas bougé — c'est la même valeur qu'avant l'appel
// after.toPlay vaut UPPER
// events vaut [{ type: 'turnEnded', side: LOWER }, { type: 'turnBegan', side: UPPER }]
```

Et une action refusée :

```ts
const { match: unchanged, events } = play(before, { type: 'endTurn', by: UPPER });

// ce n'est pas à UPPER de jouer
// unchanged EST before, à l'identique
// events vaut [{ type: 'refused', action: …, because: 'notYourTurn' }]
// — un nom, pas une phrase : la phrase est l'affaire de l'affichage, et un jour de la langue du joueur
```

> **Pourquoi un refus est un événement et non une erreur levée.** Une erreur arrête le programme ; un refus est une **réponse**. L'interface a besoin de l'afficher, le journal a besoin de le garder, et un moteur qui lève une erreur sur un clic mal placé est un moteur qu'on doit envelopper partout. Les erreurs restent pour ce qui ne devrait **jamais** arriver — une action mal formée, une case hors plateau.

## Ce qu'on construit

Un dossier neuf, `packages/engine/src/match/`, avec son `index.ts` :

| Fichier | Ce qu'il porte |
|---|---|
| `match.ts` | Le type `Match` : le plateau, à qui le trait, le numéro du tour, et ce que chaque camp possède |
| `action.ts` | Le type `Action` — la liste des choses qu'on peut demander |
| `event.ts` | Le type `Event` — la liste des choses qui peuvent arriver |
| `play.ts` | La fonction, et **elle seule** décide |
| `text.ts` | De quoi lire une partie et un journal à l'œil, comme `board/text.ts` |

**Ce que `Match` contient à cette story, et pas plus :**

```
board          le plateau de l'Epic 1
toPlay         le camp au trait
turn           le numéro du tour, à partir de 1
over           qui a gagné, ou personne
```

Les cristaux, la main, la pioche, les activations : **story 2.2**. On les ajoute quand la story qui les emploie arrive, pas avant.

**Deux actions à cette story**, et ce sont les deux seules qui n'ont besoin d'aucune règle d'économie :

| Action | Ce qu'elle fait | Qui peut la jouer |
|---|---|---|
| `endTurn` | passe le trait à l'autre camp | **seulement le camp au trait** |
| `resign` | termine la partie, l'autre camp gagne *(`Docs/PRD.md` §4.6)* | **n'importe quel camp, à tout moment** |

> **Pourquoi deux, et pourquoi celles-là.** Avec une seule action, rien ne peut prouver que `play` fait **deux choses différentes selon ce qu'on lui demande** — il n'y a rien à comparer. Le seul risque qu'un test rattraperait serait qu'il ignore complètement le type, ce que le refus d'une action inconnue suffit à montrer.
>
> Ces deux-là se distinguent sur exactement le point qui compte : **`endTurn` exige d'être à son tour, `resign` non**. Une répartition ratée — les deux actions traitées pareil — se voit donc immédiatement, dans un sens comme dans l'autre.
>
> Et `resign` n'est pas une règle inventée pour les besoins du test : elle est au PRD §4.6. C'est aussi la seule façon d'atteindre `over` par la porte d'entrée, au lieu de poser le champ à la main dans un test — ce qui aurait caché tout ce que la story 2.7 devra vérifier.

## Les décisions

| Décision | Pourquoi |
|---|---|
| **Un dossier `match/`, pas de code neuf dans `board/`** | Un dossier = un domaine *(règle de structure)*. `board/` est de la géométrie et n'a aucune raison de connaître un tour |
| **`play` est la seule porte** | Une action ne s'applique jamais directement. Tout passe par là, donc tout est journalisé, et le jour où il faudra rejouer une partie il n'y a qu'un endroit à lire |
| **Un refus est un événement**, pas une erreur | Voir l'encadré. Une erreur reste pour l'impossible, pas pour l'interdit |
| **Les événements décrivent ce qui s'est passé, jamais ce qu'il faut afficher** | `turnEnded`, pas `showEndTurnAnimation`. C'est l'ADR-14 : la couche audio et l'interface écoutent ce flux, elles n'en dictent pas le contenu |
| **`Match` ne porte que ce dont cette story a besoin** | Un état qui prévoit tout est un état que personne ne peut lire. Chaque story ajoute son champ |
| **Aucun chiffre en dur** | ADR-04. Le numéro du premier tour est une constante nommée ; la limite de tours n'existe pas encore *(story 2.7)* |
| **Le journal n'est pas gardé dans `Match`** | `play` **rend** les événements de cette action-là. Qui veut l'historique complet les accumule lui-même. Sinon l'état grossit sans fin et deux parties identiques cessent d'être égales |

## Le piège de cette story

**« Immuable » est facile à croire et difficile à prouver.**

Un test qui vérifie `after.toPlay === UPPER` passe aussi bien si `play` a **modifié `before` sur place** et l'a renvoyé. Le plateau de l'Epic 1 est immuable, donc l'illusion sera parfaite tant que `Match` ne portera que lui — et elle se cassera silencieusement à la story 2.2, quand un camp aura des cristaux à dépenser.

Ce qu'il faut donc écrire, dès maintenant :

- **la partie d'avant est comparée à elle-même**, champ par champ, après l'appel ;
- **`after` n'est pas `before`** — deux valeurs distinctes, même quand rien ne change… sauf sur un refus, où c'est exactement l'inverse qui est exigé ;
- **une suite d'actions rejouée depuis la même partie de départ donne le même résultat**, deux fois de suite.

## Les tests

| Test | Ce qu'il vérifie |
|---|---|
| **la partie de départ ne bouge pas** | après `play`, `before` est identique à ce qu'il était — comparé sur une copie prise avant l'appel |
| **le trait change de camp** | bas → haut → bas |
| **le numéro de tour** | il monte **quand le camp du bas reprend la main**, pas à chaque changement de trait |
| **les événements sortent dans l'ordre** | `turnEnded` avant `turnBegan`, et rien d'autre |
| **un refus ne change rien** | l'action du mauvais camp : la partie rendue **est** celle reçue, et l'événement dit pourquoi |
| **un refus ne journalise que le refus** | pas de `turnEnded` en plus |
| **rejouer donne le même résultat** | la même suite d'actions depuis la même partie, deux fois : mêmes états, mêmes événements |
| **une action inconnue est refusée**, pas ignorée | un `type` que le moteur ne connaît pas — ce test prouve que `play` lit bien le type |
| **`resign` ne demande pas d'être à son tour** | le camp qui n'a pas le trait abandonne, et ça marche |
| **`endTurn` l'exige, lui** | traiter les deux actions pareil fait tomber l'un ou l'autre de ces deux tests |
| **abandonner termine la partie** | `over` dit que l'autre camp gagne, et l'événement le dit aussi |
| **une partie terminée n'accepte plus rien** | après un abandon — atteint par la porte d'entrée, pas en posant le champ à la main |
| **la liste des actions connues vaut exactement `['endTurn', 'resign']`** | le garde-fou : la story 2.2 en ajoutera, et devra revenir écrire de quoi les distinguer |
| **l'affichage texte** | une partie et un journal se lisent à l'œil, et l'exemple documenté marche |
| **le garde-fou du paquet** | `match/` n'importe rien de plus que `board/` — le test de dépendances le couvre déjà, on vérifie qu'il le voit |

## Comment on sait que c'est fini

- `npm test` passe · `npm run coverage` reste à **100 %** · les deux `typecheck` sont verts.
- **Faire modifier `before` par `play` fait tomber la suite.** C'est le critère qui prouve que le piège est traité.
- **Rendre une nouvelle partie sur un refus fait tomber la suite**, et **rendre la même sur un succès** aussi.
- **Oublier un événement, ou les mettre dans l'autre ordre, fait tomber la suite.**
- `Docs/commandes.md` documente le nouvel affichage, et son message d'**erreur** — un mot que la commande ne connaît pas, code 1 — est dans le tableau, donc `scripts/documented-errors.test.ts` le lance. *(Un **refus**, c'est autre chose : la réponse du moteur à une action qu'il n'accepte pas, code 0, et il s'affiche comme un événement.)*

## Ce qui n'est pas dedans

- **Le tour et ce qu'il donne** — cristaux, consécration, pioche, activations : story **2.2**.
- **Le déplacement et l'attaque** : story **2.3**. La seule action ici est `endTurn`.
- **Le déploiement et la main de départ** : story **2.4**.
- **Le mat et la sanction** : story **2.6**. `over` existe comme champ, rien ne le pose encore.
- **L'historique complet d'une partie.** `play` rend les événements de son action ; personne ne les garde encore.

## Ce qui a été tranché — 2026-09-12

1. **Le nom est `play`.** C'est le mot que tout l'Epic 2 emploiera.
2. **Deux actions : `endTurn` et `resign`** — voir l'encadré plus haut. J'avais proposé une seule action ; l'utilisateur a tranché que **l'abandon doit exister**, et il est maintenant au PRD §4.6. Il se trouve que c'est aussi la meilleure seconde action possible pour cette story, parce qu'elle se distingue de la première sur le point qui compte.
3. **Un tour numéroté couvre les deux camps.** Ce n'était écrit nulle part comme une règle, mais le PRD §11 le suppose partout : *« **Tour 4** — A avance son Archer… **B a son tour entier pour répondre** »*. Le numéro monte donc quand le camp du bas reprend la main.

## Ce qu'il reste à valider

Rien de bloquant. La story est complète et attend le feu vert pour être codée.
