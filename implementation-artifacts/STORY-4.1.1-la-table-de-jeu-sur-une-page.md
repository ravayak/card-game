# STORY 4.1.1 · La table de jeu sur une page

## Statut : ⏳ **À VALIDER** — écrite le 2026-10-25

*Demandée par l'utilisateur le 2026-10-25 : « une story qui permet de reproduire ce qu'on fait en ligne de commandes sur une page web dédiée qui conservera l'affichage de ce board minimaliste (en plus du vrai board qu'on affichera dans le jeu) afin de pouvoir rejouer rapidement en ligne de commandes mais adaptée à une interface web plus agréable ».*

## En une phrase

Une page qui fait **tout ce que `npm run match` et `npm run replay` font**, avec le même plateau en texte et les mêmes verbes — mais sans quitter le navigateur, et sans retaper l'identifiant à chaque coup.

## Pourquoi maintenant, et pas plus tard

**Parce qu'on a supprimé l'étape en grille CSS.** L'ADR-06 prévoyait un plateau DOM moche pour que le jeu soit jouable en quelques jours, donc **réglable**, avant d'apprendre Babylon. On l'a retiré le 2026-10-24, en notant ce que ça coûtait : *« le moment où deux personnes jouent une vraie partie arrive plus tard »*.

**Cette page est ce qui rachète ce coût.** Elle n'est pas un joli-à-avoir : c'est la seule façon de jouer et de régler le jeu pendant que la story 4.3 construit la scène 3D.

Et elle **survivra au vrai plateau** — c'est ce que l'utilisateur demande : *« en plus du vrai board qu'on affichera dans le jeu »*. Quand une partie tournera mal en 3D, on voudra la relire ici.

## Ce qui rend cette story courte — **mesuré, pas supposé**

**`scripts/saved-match.ts` n'importe aucun `node:fs`.** Tout ce qui touche au disque lui est **injecté** par un `Context` :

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

## Ce qu'on construit

### La page, telle qu'on la voit

Une route à elle, **`/table`**, séparée de la page de jeu.

```
┌─ les parties de matches/ ──────────────────┐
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
| **la liste des parties** | lue dans `matches/`, la plus récente en haut, avec son nombre de coups. **C'est le seul endroit où l'on désigne une partie** |
| **le plateau en texte** | celui du terminal, sans un caractère de différence — `drawMatch()` dans un `<pre>`. Il **reste en haut** et se redessine ; il ne défile jamais hors de l'écran |
| **l'état de la partie** | la ligne que le terminal imprime déjà : le tour, le camp à jouer, la phase, les cristaux |
| **le journal** | une entrée par ligne envoyée : ce qu'on a tapé, et ce que le moteur a répondu. Il défile, le plateau non |
| **la ligne de saisie** | on y tape **exactement ce qu'on tape au terminal, sans l'identifiant** : `lower consecrate:white`, `show board upper`, `at 3 upper endTurn` |

### Changer de partie, et en commencer une

**Changer** : on clique une autre ligne de la liste. Le plateau se redessine sur elle, le journal repart à vide, et les lignes suivantes partent dans celle-là.

**En commencer une** : deux boutons, qui sont les deux verbes de la CLI —

| Le bouton | La commande qu'il lance |
|---|---|
| **« partir d'une position »** | `start-from <nom>` — avec la liste de `simulation/positions/` dans son menu |
| **« vide »** | `start "<position>"` — on écrit la position dans un champ |

Dans les deux cas la partie est créée, **elle apparaît dans la liste, et elle devient l'ouverte**.

**Et taper l'identifiant à la main reste permis.** La ligne part telle quelle à `answer()` ; si elle commence déjà par un identifiant, c'est celui-là qui vaut — comme au terminal. La page ne préfixe que ce qui n'en a pas.

### Ce qui change par rapport au terminal, et rien d'autre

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

## ✅ Les parties vivent sur le disque — tranché le 2026-10-25

> *« pour l'instant on fait vivre les parties sur le disque car on fait du local, on verra plus tard si on a besoin de mettre en place quelque chose de plus évolué où on doit faire tourner des parties à partir de notre navigateur »*

**La page lit et écrit `matches/`, le même dossier que `npm run match`.** Donc :

- une partie commencée au terminal **s'ouvre dans le navigateur**, et l'inverse ;
- `npm run replay` revoit ce qu'on vient de jouer à la souris ;
- les positions de `simulation/positions/` sont dans le menu du bouton, sans copie.

C'est ce qui fait que la page **remplace** la ligne de commande au lieu d'en être une seconde.

**Ce que ça implique, et qu'il faut savoir avant de coder** : le navigateur ne lit pas le disque. Il faut donc **une route serveur** dans `apps/web` qui fournit le `Context` — `read`, `readPosition`, `now`, `seed` —, appelle `answer()` et écrit le journal. La page envoie la ligne tapée, la route rend le texte.

⚠️ **Et la page ne marche qu'en local.** Une fois déployée, le serveur n'a pas de `matches/`. **Ce n'est pas un défaut, c'est le choix** : c'est un outil de développement, rien n'est déployé, et la question du navigateur se reposera le jour où on en aura besoin. *(À ce moment-là, la forme injectable du `Context` fait que seul le fournisseur change — pas un verbe, pas une règle.)*

## Les pièges de cette story

- **Ne pas réécrire `answer()`.** Si la page porte une ligne de logique de jeu ou un verbe, elle est fausse. Elle fournit un `Context` et imprime.
- **`scripts/` n'est pas un espace de travail npm.** `apps/web` ne peut pas faire `import … from '@card/scripts'` : ça n'existe pas. **C'est le vrai travail de la story** — voir ci-dessous.
- **Le `Context` demande une horloge et une graine.** Côté serveur, elles viennent du même endroit que pour la CLI. Il ne faut pas les tirer dans le navigateur : la page est rendue deux fois *(cf. la graine fixe de la 4.1)*.
- **`matches/` est ignoré par git, et appartient à l'utilisateur** — règle de `build-test-dev-commands.md`. La page ne doit pas y laisser de partie d'essai, pas plus qu'un agent.
- **Ne pas toucher à la page de jeu.** `/` reste ce qu'elle est ; `/table` est à côté.

### Le vrai travail : rendre `saved-match.ts` importable par l'application

Aujourd'hui il vit dans `scripts/`, hors des espaces de travail. Trois façons, à trancher en codant :

| | |
|---|---|
| **déplacer** `saved-match.ts`, `actions.ts`, `board-views.ts` dans un paquet `packages/table` | le plus propre : un paquet, un `index.ts`, et les deux points d'entrée CLI l'importent comme l'application. ⚠️ Déplace des fichiers que trois stories mesurent à 100 % |
| **ajouter `scripts` aux espaces de travail** | le moins de mouvement, mais `scripts/` n'est pas un paquet et n'a pas de `package.json` |
| **un alias TypeScript** dans `apps/web/tsconfig.json` | marche pour les types, mais Next doit aussi le transpiler — même problème que `transpilePackages` |

**Je recommande le paquet.** C'est ce que la structure du dépôt décrit déjà : *« un dossier = un domaine, et il porte son `index.ts` »*.

## Les tests attendus

| La règle | Le test |
|---|---|
| la page répond **exactement comme la CLI** | la même suite de lignes, jouée par `answer()` dans les deux contextes, donne le **même texte** |
| l'identifiant est ajouté tout seul | taper `lower endTurn` sur la partie ouverte joue bien sur **elle**, et une autre partie ne bouge pas |
| une ligne refusée s'affiche sans rien casser | le refus est au journal, le plateau est inchangé |
| une partie commencée au terminal s'ouvre dans la page | *(si la réponse à la question est A)* — en sous-processus, comme `replay.test.ts` le fait déjà |
| la page ne porte aucune règle | aucun nom d'action, de phase ni de camp écrit en clair dans le composant — ils viennent du moteur |

## Critère de fin

- On joue une partie entière dans le navigateur, du premier `consecrate` au mat, **sans ouvrir un terminal**.
- La même partie s'ouvre ensuite avec `npm run replay` *(si A)*.
- `npm test`, `npm run coverage`, les trois `typecheck`, `lint` et `build` passent.
- `Docs/commandes/` dit que la page existe et ce qu'elle fait — c'est une façon de lancer les mêmes commandes.
- `HANDOVER-STORY-4.1.1.md` est écrit.

## Hors de cette story

- **Le vrai plateau** — stories 4.2 à 4.4. Cette page garde le texte, **pour toujours** : c'est son intérêt.
- **Cliquer sur une case.** On tape des lignes, comme au terminal. Le clic est le sujet de la 4.2.
- **Jouer à deux sur deux machines** — c'est le réseau, phase 3.
- **Le déploiement de la page.**

## Pas de changement de version

C'est un outil de développement : rien de ce que voit un joueur en partie ne change. *(Même raisonnement que les commandes `match` et `replay`, qui n'ont jamais bumpé.)*
