# STORY 3.8.4 · Chaque commande `match` nomme sa partie

## Statut : ✅ **DONE** — relecture close le 2026-10-24

*Écrite le 2026-10-21, réécrite le même jour après la décision de l'utilisateur.*

## En une phrase

`start` et `start-from` créent une partie et affichent son identifiant ; **toutes les autres commandes `match` prennent cet identifiant**, comme `replay` le fait déjà.

## La décision de l'utilisateur — 2026-10-21

Après avoir tapé `npm run match -- show board` et vu s'afficher une partie qu'il n'avait pas jouée :

> *« Un match devrait toujours être identifié par son id !!!! Ça n'a pas de sens !!!! Dès qu'on fait un "npm run match -- start "<position>" [camp qui commence]" ça devrait créer un match avec un id […] et du coup TOUTES les autres commandes devraient prendre un ID!!!! […] replay fonctionne déjà comme ça !! pourquoi pas match??? »*

**La règle qui en découle** : `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande.

## Pourquoi

### Aujourd'hui, `match` choisit la partie toute seule

Elle applique cette règle :

1. si on est en train de revoir une partie avec `npm run replay`, elle joue sur cette partie, au coup qu'on regarde ;
2. sinon, elle joue sur la dernière partie créée dans `matches/`.

Deux conséquences constatées le 2026-10-21 :

- **On voit une partie qu'on n'a pas jouée.** `npm run match -- show board` a affiché `2026-10-21T15-20-28-792Z`, une partie créée par l'agent en vérifiant la story 3.12.
- **On joue sur la mauvaise partie.** Après une reprise par `replay`, `start` crée une nouvelle partie mais ne ferme pas le rejeu : le coup suivant part dans l'ancienne partie, et le refus qu'il provoque est écrit dans l'ancien journal.

## Ce qu'on construit

### Les commandes, avant et après

| Aujourd'hui | Après |
|---|---|
| `npm run match -- start "<position>" [camp]` | inchangé — affiche `saved <identifiant>` |
| `npm run match -- start-from checkmate-in-the-corner` | inchangé — affiche `saved <identifiant>` |
| `npm run match -- lower deck snare,bolt` | `npm run match -- <identifiant> lower deck snare,bolt` |
| `npm run match -- show board` | `npm run match -- <identifiant> show board` |
| `npm run match -- show board lower` | `npm run match -- <identifiant> show board lower` |
| `npm run match -- show deck lower` | `npm run match -- <identifiant> show deck lower` |
| `npm run match -- lower where snare` | `npm run match -- <identifiant> lower where snare` |
| `npm run match -- lower consecrate:white` | `npm run match -- <identifiant> lower consecrate:white` |

L'identifiant vient **toujours en premier**, comme dans `replay -- full <identifiant>`.

### Reprendre une partie inachevée

Il n'y a plus rien à apprendre : on tape la commande suivante avec l'identifiant de la partie, et elle continue là où elle s'était arrêtée.

```bash
npm run match -- 2026-10-21T15-45-21-560Z lower endTurn
```

### `match` ne lit plus le rejeu

`match` ne regarde plus `replay.json`. Ce que montre `replay` ne change plus jamais l'endroit où `match` joue. Le défaut de `start` disparaît avec la règle qui le causait.

### Jouer une autre suite depuis le milieu d'une partie

Aujourd'hui, on crée une partie dérivée en jouant pendant qu'on revoit le milieu d'une partie. Sans lecture du rejeu, il faut dire **à quel coup** on repart. Proposé :

```bash
npm run match -- 2026-10-21T15-45-21-560Z at 3 lower move:c2:c3
```

La commande copie les coups 1 à 3 dans une nouvelle partie, joue le coup, et affiche l'identifiant de la nouvelle partie. L'ancienne ne change pas. ⚠️ **À trancher** (décision 1).

## Les décisions prises

L'utilisateur a validé la story telle qu'écrite, le 2026-10-21 : *« go pour la story »*. Les deux propositions sont donc retenues :

1. **Repartir du coup 3** s'écrit `<identifiant> at 3 …`.
2. **Une partie terminée** se montre avec `show board`, et tout coup y est refusé, comme avant.

## Les tests attendus

Chaque règle d'abord par un test, puis vérifiée à la main *(`.claude/rules/build-test-dev-commands.md`)*.

| La règle | Le test | La ligne qu'on casse pour le voir échouer |
|---|---|---|
| une commande sans identifiant est refusée | `npm run match -- show board` donne un message qui demande l'identifiant | accepter l'absence d'identifiant |
| un identifiant inconnu est refusé | le message nomme l'identifiant et renvoie à `matches/` | — |
| le coup va dans la partie nommée, même si une autre est plus récente | deux parties ; on joue sur la plus ancienne ; elle a un coup de plus, l'autre n'a pas bougé | revenir à « la plus récente » |
| un rejeu en cours ne change pas la partie où l'on joue | un `replay.json` sur la partie A ; on joue sur B ; B change, A non | relire `replay.json` |
| **l'ancien défaut** : reprise, puis `start`, puis un coup sur la nouvelle partie | la nouvelle partie a un coup, l'ancienne n'a pas changé | — |
| `at 3` crée une partie dérivée des trois premiers coups | la nouvelle partie a 4 lignes et `derivedFrom: { atMove: 3 }` ; l'ancienne est intacte | copier tous les coups au lieu de 3 |

Les messages d'erreur changent : ceux qui disaient `no match in progress` disparaissent, ceux qui demandent l'identifiant arrivent. Le tableau de `Docs/commandes/match.md` et `ROWS_WRITTEN_DOWN` de `scripts/documented-errors.test.ts` suivent, avec le compte mesuré par le test.

## La documentation à mettre à jour

- `Docs/commandes/match.md` : le tableau, chaque exemple, la partie « Sur quelle partie la commande joue » réduite à une phrase, le défaut connu retiré.
- `Docs/commandes/replay.md` : la partie « Revoir une partie, puis la continuer » et la partie dérivée.
- `Docs/moteur/simulation.md` : chaque commande `match`, recopiée du terminal.

## Hors de cette story

**Retirer `play` et `setup` de `npm run show-board`**, décidé par l'utilisateur le 2026-10-21. C'est une autre story.

## Pas de changement de version

Tout est dans `scripts/` et `Docs/` : rien que le joueur voie *(`.claude/rules/version-bump.md`)*.

## Critère de fin

- `npm run match -- show board` sans identifiant est refusé, avec un message clair.
- Le scénario de l'ancien défaut, rejoué à la main, met le coup dans la bonne partie.
- `npm test`, `npm run coverage` (100 %), `npm run typecheck` passent.
- Le compte rendu `HANDOVER-STORY-3.8.4.md` est écrit.
