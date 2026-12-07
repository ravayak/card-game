# STORY 4.1.1 · La simulation sur une page

## Statut : ✅ **DONE** — le 2026-10-25, relecture close *(validée par l'utilisateur le 2026-10-25 : « on passe à la story 4.1.1 go », écrite et réécrite le même jour)*

*Demandée par l'utilisateur le 2026-10-25 : « une story qui permet de reproduire ce qu'on fait en ligne de commandes sur une page web dédiée qui conservera l'affichage de ce board minimaliste (en plus du vrai board qu'on affichera dans le jeu) afin de pouvoir rejouer rapidement en ligne de commandes mais adaptée à une interface web plus agréable ».*

## En une phrase

Une page qui fait **tout ce que `npm run match` et `npm run replay` font**, avec le même plateau en texte et les mêmes verbes — en lisant **exactement les mêmes fichiers**, et sans retaper l'identifiant à chaque coup.

## Deux moitiés, dans cet ordre

| | |
|---|---|
| **1. Un seul dossier** | tout ce que la simulation est — son code, ses cartes, ses positions, ses parties — déménage dans `packages/simulation/`. La ligne de commande continue de marcher, à l'identique |
| **2. La page** | `/simulation` fournit un autre contexte au même code et imprime sa réponse |

**La première moitié est la story.** La seconde tient en une route et un composant, parce que le code qu'elle appelle existe déjà.

## Pourquoi maintenant, et pas plus tard

**Parce qu'on a supprimé l'étape en grille CSS.** L'ADR-06 prévoyait un plateau DOM moche pour que le jeu soit jouable en quelques jours, donc **réglable**, avant d'apprendre Babylon. On l'a retiré le 2026-10-24, en notant ce que ça coûtait : *« le moment où deux personnes jouent une vraie partie arrive plus tard »*.

**Cette page est ce qui rachète ce coût.** Elle n'est pas un joli-à-avoir : c'est la seule façon de jouer et de régler le jeu pendant que la story 4.4 construit la scène 3D.

Et elle **survivra au vrai plateau** — c'est ce que l'utilisateur demande : *« en plus du vrai board qu'on affichera dans le jeu »*. Quand une partie tournera mal en 3D, on voudra la relire ici.

---

# Première moitié · Un seul dossier

## ✅ La décision — tranchée le 2026-10-25

> *« Pour la CLI je veux qu'on vire ce qu'on a fait et qu'on conserve qu'un dossier original dans packages/simulation comme ça le web est branché là-dessus et la CLI peut se jouer également sur la même source. Pas de sources discordantes et pas de risques de deltas entre 2 dossiers qui font la même chose. »*

**Un seul endroit. Le web et la ligne de commande y lisent et y écrivent tous les deux.**

```
packages/simulation/          @card/simulation
  package.json
  cards.json                  COMMITÉ — les cartes en jeu
  positions/                  COMMITÉ — les situations de départ
  matches/                    IGNORÉ par git — les parties en cours
  src/
    index.ts                  ce que le paquet expose
    saved-match.ts            la partie gardée, son rejeu, son dessin
    board-views.ts            ce que `show-board` dessine
    actions.ts                comment une action s'écrit sur une ligne
    *.test.ts                 à côté de ce qu'ils testent
```

**Ce qui disparaît de la racine** : `simulation/` et `matches/`. Il n'en reste **aucune copie**.

**Ce qui ne bouge pas** : `scripts/match.ts`, `scripts/replay.ts`, `scripts/show-board.ts`. Ils restent ce qu'ils sont — lire `process.argv`, imprimer, rendre un code de sortie — et importent `@card/simulation` au lieu du fichier d'à côté. Les commandes `npm run match`, `npm run replay`, `npm run show-board` ne changent pas d'un caractère pour celui qui les tape.

## Le cœur du déménagement : les chemins cessent d'être relatifs

C'est **le seul vrai changement de comportement**, et c'est lui qui rend la page possible.

Aujourd'hui, `saved-match.ts` écrit :

```ts
export const POSITIONS = 'simulation/positions';
export const MATCHES = 'matches';
```

Des chemins **relatifs au dossier où la commande est lancée**. Deux conséquences, et les deux sont des défauts :

- **rien n'empêche deux dossiers** `matches/` de coexister et de diverger — exactement ce que la décision interdit ;
- **le web ne peut pas s'en servir.** Le serveur Next tourne dans `apps/web`, pas à la racine : il chercherait `apps/web/matches/`.

Désormais les chemins sont **ancrés sur le paquet lui-même** :

```ts
/** Where the simulation lives: this package, unless told otherwise. */
export const simulationHome = (): string =>
  process.env[HOME_VARIABLE] ?? join(import.meta.dirname, '..');
```

D'où qu'on appelle — la racine, `apps/web`, un dossier temporaire —, c'est **le même dossier**.

### `CARD_SIMULATION` : jouer ailleurs, quand il le faut

Une variable d'environnement remplace le dossier. Elle existe pour **deux** usages, et pas un de plus :

| Qui s'en sert | Pourquoi |
|---|---|
| **les tests** | ils jouent de vraies parties en sous-processus. Sans elle, ils écriraient dans le vrai `packages/simulation/matches/` |
| **un agent** | la règle de `build-test-dev-commands.md` lui interdit de laisser une partie dans le dossier de l'utilisateur |

**Et ce qu'elle ne contient pas est lu dans le paquet.** Un dossier temporaire vide donne donc les vraies cartes et les vraies positions, et ne détourne que les parties écrites — c'est ce que veut un agent. Un test qui pose son propre `cards.json` dedans le voit passer devant — c'est ce qu'exigeait la relecture de la 3.8.2, *« la liste de ces tests, pas celle du dépôt »*.

⚠️ **Ce que ça remplace** : le lien symbolique que la règle des agents décrit aujourd'hui (`ln -sfn <dépôt>/simulation simulation`). Il marchait parce que les chemins étaient relatifs ; il ne marchera plus. **La règle est à réécrire dans le même commit**, avec la variable à la place.

## Ce que le déménagement touche, fichier par fichier

| | |
|---|---|
| `scripts/saved-match.ts` · `board-views.ts` · `actions.ts` | déplacés dans `packages/simulation/src/`, avec leurs tests |
| `scripts/match.ts` · `replay.ts` · `show-board.ts` | une ligne d'import chacun |
| `scripts/documented-errors.test.ts` | il tient **une liste écrite de fichiers** qui refusent quelque chose — trois des quatre changent de chemin |
| `scripts/card-report.test.ts` · `engine-reference.test.ts` | ne bougent pas : ils parlent des cartes et de la documentation du moteur |
| `.gitignore` | `matches/` devient `packages/simulation/matches/` |
| `vitest.config.ts` | **rien à faire sur la mesure** : `packages/**/*.ts` couvre déjà le nouveau paquet, et les trois points d'entrée exclus gardent leur chemin |
| `apps/web/next.config.ts` | `@card/simulation` rejoint `transpilePackages` |
| `.claude/rules/project-structure-module-organization.md` | l'arbre du dépôt, et la règle des agents |
| `Docs/commandes/*.md` · `Docs/moteur/simulation.md` | chaque chemin cité |

**Les tests qui lancent une commande en sous-processus restent dans `scripts/`** — ils prouvent le point d'entrée, pas ce que le paquet calcule. Ceux qui appellent une fonction suivent leur fichier.

## Les pièges de cette moitié

- **Les messages d'erreur ne doivent pas se mettre à cracher des chemins absolus.** `there is no match called X: look in matches/` est lisible ; `look in /home/…/packages/simulation/matches/` ne l'est pas. Le chemin qu'on **ouvre** et le nom qu'on **imprime** deviennent deux choses.
- **`packages/simulation` lit le disque et l'environnement.** C'est permis — ce n'est pas le moteur. Mais **`packages/engine` reste sans aucune dépendance**, et le test qui le vérifie ne doit pas être affaibli.
- **Le `Context` injecté ne disparaît pas.** Le paquet dit **où** sont les fichiers ; ce sont le point d'entrée et la route web qui les **lisent**. C'est ce qui garde `answer()` pur, donc testable, donc utilisable par la page sans une ligne de plus.
- **Déplacer trois fichiers mesurés à 100 % se vérifie après, pas avant.** `npm run coverage` doit rendre le même chiffre, et `coverage-summary.json` doit montrer les fichiers **à leur nouveau chemin** — c'est la seule façon de voir qu'aucun n'est sorti de la mesure en silence.

---

# Seconde moitié · La page

## Ce qui la rend courte — **mesuré, pas supposé**

**`saved-match.ts` n'importe aucun `node:fs`.** Tout ce qui touche au disque lui est **injecté** par un `Context` :

```ts
export type Context = {
  readonly rules: Rules;
  readonly kits: readonly Card[];
  readonly inPlay: unknown;
  readonly readPosition: (name: string) => string;   // ← injecté
  readonly read: (id: string) => string;             // ← injecté
  readonly now: string;                              // ← injecté (l'horloge)
  readonly seed: number;                             // ← injecté (le hasard)
};
```

Et toute la ligne de commande tient dans **une fonction pure** :

```ts
export function answer(args: readonly string[], context: Context): Answer
//   Answer = { match?: SavedMatch; text: string }
```

`scripts/match.ts`, le point d'entrée, ne fait rien d'autre que lire `process.argv`, fournir le `Context` depuis le disque, et imprimer. **Trente lignes.**

⚠️ **Donc la page n'écrit aucune règle, aucun verbe, aucun affichage.** Elle fournit un autre `Context` et imprime `answer().text` dans un `<pre>`. **Si elle réimplémente quoi que ce soit, la story est ratée.**

## La page, telle qu'on la voit

Une route à elle, **`/simulation`**, séparée de la page de jeu.

```
┌─ les parties ──────────────────────────────┐
│ ▸ 2026-10-25T14-02-11-903Z   12 coups   ●  │  ← ouverte
│ ▸ 2026-10-24T09-31-07-412Z    4 coups      │
│ ▸ 2026-10-21T15-58-46-707Z   31 coups      │
│                                            │
│ [ + partir d'une position ▾ ]  [ + vide ]  │
└────────────────────────────────────────────┘

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 7   .  .  .  .  .  p  .  .
 …
 1   .  .  .  .  W  .  .  .

  W  e1  warrior@lower · hero
  m  e8  mage@upper · hero

tour 3 — lower à jouer, free · 2 cristaux

┌─ le journal ───────────────────────────────┐
│ > lower consecrate:white                   │
│   consecrated · drew                       │
│ > lower move:e1:e2                         │
│   moved · activationsSpent                 │
│ > upper endTurn                            │
│   refused: it is not upper to play         │
└────────────────────────────────────────────┘

> lower endTurn▌
```

**Cinq morceaux, et ce que chacun fait :**

| | |
|---|---|
| **la liste des parties** | lue dans `packages/simulation/matches/`, la plus récente en haut, avec son nombre de coups. **C'est le seul endroit où l'on désigne une partie** |
| **le plateau en texte** | celui du terminal, sans un caractère de différence — `drawMatch()` dans un `<pre>`. Il **reste en haut** et se redessine ; il ne défile jamais hors de l'écran |
| **l'état de la partie** | la ligne que le terminal imprime déjà : le tour, le camp à jouer, la phase, les cristaux |
| **le journal** | une entrée par ligne envoyée : ce qu'on a tapé, et ce que le moteur a répondu. Il défile, le plateau non |
| **la ligne de saisie** | on y tape **exactement ce qu'on tape au terminal, sans l'identifiant** : `lower consecrate:white`, `show board upper`, `at 3 upper endTurn` |

## Changer de partie, et en commencer une

**Changer** : on clique une autre ligne de la liste. Le plateau se redessine sur elle, le journal repart à vide, et les lignes suivantes partent dans celle-là.

**En commencer une** : deux boutons, qui sont les deux verbes de la ligne de commande —

| Le bouton | La commande qu'il lance |
|---|---|
| **« partir d'une position »** | `start-from <nom>` — avec la liste de `packages/simulation/positions/` dans son menu |
| **« vide »** | `start "<position>"` — on écrit la position dans un champ |

Dans les deux cas la partie est créée, **elle apparaît dans la liste, et elle devient l'ouverte**.

**Et taper l'identifiant à la main reste permis.** La ligne part telle quelle à `answer()` ; si elle commence déjà par un identifiant, c'est celui-là qui vaut — comme au terminal. La page ne préfixe que ce qui n'en a pas.

## Ce qui change par rapport au terminal, et rien d'autre

L'utilisateur demande *« adaptée à une interface web plus agréable »*. Trois choses, et elles ne touchent pas aux verbes :

1. **L'identifiant se donne une fois, pas à chaque ligne.**

   ⚠️ **Et la règle de la 3.8.4 tient mot pour mot** — *« `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande. »* Il est bien donné **à chaque appel** ; c'est la page qui le dit, pas les doigts de l'utilisateur.

   **Pourquoi c'est possible ici et pas au terminal** : chaque `npm run match …` est un **processus neuf qui meurt aussitôt**, donc il ne peut rien retenir. Une page, elle, reste ouverte. On choisit la partie une fois — en la créant, ou en cliquant dedans dans la liste — la page garde cet identifiant dans son état, et le met devant la ligne avant d'appeler `answer()` :

   ```
   ce qu'on tape        →  ce que la page envoie à answer()
   lower endTurn        →  ['2026-10-25T14-02-11-903Z', 'lower', 'endTurn']
   show board upper     →  ['2026-10-25T14-02-11-903Z', 'show', 'board', 'upper']
   ```

   **Et sans partie ouverte, la page ne devine rien non plus** : elle n'a rien à mettre devant, et elle demande d'en choisir une. Exactement le refus que la ligne de commande donne.
2. **Le plateau ne défile pas.** Il reste en haut, le journal défile en dessous. Dans un terminal, chaque coup repousse le plateau précédent hors de l'écran.
3. **Les coups précédents se rappellent** — flèche haut, comme dans un shell.

## Le navigateur ne lit pas le disque — donc une route serveur

La page tourne dans le navigateur ; les fichiers sont sur la machine. Il faut donc **une route serveur** dans `apps/web` qui fasse, pour la page, ce que `scripts/match.ts` fait pour le terminal : construire le `Context` depuis le disque, appeler `answer()`, écrire le journal, et rendre le texte.

La page envoie la ligne tapée, la route rend ce que le moteur a répondu. **C'est tout ce qu'il y a entre les deux.**

Ce qui en découle, et qui est voulu :

- une partie commencée au terminal **s'ouvre dans le navigateur**, et l'inverse ;
- `npm run replay` revoit ce qu'on vient de jouer à la souris ;
- les positions sont dans le menu du bouton, sans copie.

⚠️ **Et la page ne marche qu'en local.** Une fois déployée, le serveur n'a pas de dossier de parties. **Ce n'est pas un défaut, c'est le choix de l'utilisateur** : *« pour l'instant on fait vivre les parties sur le disque car on fait du local, on verra plus tard si on a besoin de mettre en place quelque chose de plus évolué »* (2026-10-25). *(Le jour venu, la forme injectable du `Context` fait que seul le fournisseur change — pas un verbe, pas une règle.)*

## Les pièges de cette moitié

- **Ne pas réécrire `answer()`.** Si la page porte une ligne de logique de jeu ou un verbe, elle est fausse.
- **Le `Context` demande une horloge et une graine.** Elles viennent du serveur. Il ne faut pas les tirer dans le navigateur : la page est rendue deux fois *(cf. la graine fixe de la 4.1)*.
- **Ne pas toucher à la page de jeu.** `/` reste ce qu'elle est ; `/simulation` est à côté.
- **La page ne doit pas laisser de partie d'essai** dans le dossier de l'utilisateur, pas plus qu'un agent.

---

## Les tests attendus

| La règle | Le test |
|---|---|
| **les chemins sont les mêmes d'où qu'on appelle** | la commande lancée depuis **deux dossiers différents** joue sur la **même** partie. C'est la règle neuve de cette story : sans ce test, rien ne tient |
| **`CARD_SIMULATION` détourne les parties** | la commande lancée avec la variable n'écrit **rien** dans le dossier du paquet |
| **ce que la variable ne contient pas vient du paquet** | un dossier temporaire **vide** joue quand même avec les vraies cartes et les vraies positions |
| **un `cards.json` posé dans la variable passe devant** | la liste du test est jouée, pas celle du dépôt |
| **le déménagement n'a rien sorti de la mesure** | ~~`coverage-summary.json` nomme les trois fichiers à leur nouveau chemin~~ → **remplacé à l'implémentation** : `scripts/measured.test.ts` lit `vitest.config.ts` en texte et exige que les trois fichiers y soient pris. `coverage-summary.json` n'existe qu'après `npm run coverage`, donc un test qui en dépend passerait trivialement le reste du temps. La vérification par le résumé a été faite **à la main**, deux fois *(voir le compte rendu, écart 6 bis)* |
| la page répond **exactement comme la ligne de commande** | la même suite de lignes, jouée par `answer()` dans les deux contextes, donne le **même texte** |
| l'identifiant est ajouté tout seul | taper `lower endTurn` sur la partie ouverte joue bien sur **elle**, et une autre partie ne bouge pas |
| une ligne refusée s'affiche sans rien casser | le refus est au journal, le plateau est inchangé |
| une partie commencée au terminal s'ouvre dans la page | en sous-processus, comme `replay.test.ts` le fait déjà |
| la page ne porte aucune règle | aucun nom d'action, de phase ni de camp écrit en clair dans le composant — ils viennent du moteur |

⚠️ **Les quatre premiers d'abord, avant d'écrire la page.** Ce sont les règles neuves, et la règle du dépôt est explicite : *« le test d'abord, la vérification à la main ensuite »*. Pour chacun, **casser la ligne qui le tient** et relever combien de tests rougissent, nommément.

## Critère de fin

- `npm run match`, `npm run replay` et `npm run show-board` font **exactement** ce qu'ils faisaient, lancés depuis la racine.
- **Il n'existe plus qu'un seul dossier de simulation**, et un `find` le prouve : plus de `simulation/` ni de `matches/` à la racine.
- On joue une partie entière dans le navigateur, du premier `consecrate` au mat, **sans ouvrir un terminal** — et `npm run replay` la revoit ensuite.
- `npm test`, `npm run coverage`, les trois `typecheck`, `lint` et `build` passent. La couverture est toujours à 100 %.
- `.claude/rules/build-test-dev-commands.md` dit aux agents d'employer `CARD_SIMULATION`, et le lien symbolique a disparu de la règle.
- `Docs/commandes/` dit que la page existe, et chaque chemin cité dans `Docs/` est le bon.
- `HANDOVER-STORY-4.1.1.md` est écrit.

## Hors de cette story

- **Le vrai plateau** — stories 4.3 à 4.5. Cette page garde le texte, **pour toujours** : c'est son intérêt.
- **Cliquer sur une case.** On tape des lignes, comme au terminal. Le clic est le sujet de la 4.3.
- **Jouer à deux sur deux machines** — c'est le réseau, phase 3.
- **Le déploiement de la page.**

## Pas de changement de version

C'est un outil de développement : rien de ce que voit un joueur en partie ne change. *(Même raisonnement que les commandes `match` et `replay`, qui n'ont jamais bumpé.)*
