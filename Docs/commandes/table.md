# La table de jeu dans le navigateur — `/table`

> Arrivée avec la [story 4.1.1](../../implementation-artifacts/STORY-4.1.1-la-table-de-jeu-sur-une-page.md), le 2026-10-25.

**Tout ce que [`npm run match`](./match.md) et [`npm run replay`](./replay.md) font, dans une page** — avec le même plateau en texte et les mêmes verbes, **sur les mêmes fichiers**.

```bash
npm run dev
```

puis **<http://localhost:3000/table>**.

## Ce qu'on y voit

```
┌─ les parties ──────────────────────────────┐
│ 2026-10-25T14-29-43-664Z          5 lines  │  ← ouverte
│ 2026-10-21T15-58-46-707Z          0 lines  │
│ [ + checkmate-in-the-corner ] [ + sample-game ]
│ [ une position … ]            [ + empty ]  │
└────────────────────────────────────────────┘

     a  b  c  d  e  f  g  h
 8   .  .  .  .  m  .  .  .
 …
 1   T  .  .  .  .  .  .  a

┌─ le journal ───────────────────────────────┐
│ > lower consecrate:white                   │
│   lower consecrates it white               │
│ > upper endTurn                            │
│   lower is checkmated — in check, …        │
└────────────────────────────────────────────┘

> upper endTurn▌
```

| | |
|---|---|
| **la liste des parties** | la plus récente en haut, avec le nombre de lignes jouées. **C'est le seul endroit où l'on désigne une partie** |
| **le plateau** | celui du terminal, sans un caractère de différence. Il **reste en haut** et se redessine ; il ne défile jamais |
| **le journal** | une entrée par ligne envoyée : ce qu'on a tapé, et ce que le moteur a répondu. Il défile, le plateau non |
| **la ligne de saisie** | on y tape **exactement ce qu'on tape au terminal, sans l'identifiant** |
| **les deux boutons** | `start-from <nom>` pour les positions commitées, `start "<position>"` pour une position écrite à la main |

## Ce qu'on y tape

Les **mêmes mots qu'au terminal**, moins l'identifiant de la partie :

| Au terminal | Dans la page |
|---|---|
| `npm run match -- start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` | `start "a1:thief@lower/hero:thief e8:mage@upper/hero:mage"` |
| `npm run match -- <partie> lower consecrate:white` | `lower consecrate:white` |
| `npm run match -- <partie> show board upper` | `show board upper` |
| `npm run match -- <partie> at 3 upper endTurn` | `at 3 upper endTurn` |
| `npm run replay -- --from <partie>` | `replay --from <partie>` |
| `npm run replay -- next` | `replay next` |

**Les guillemets tiennent, comme dans un shell.** Une position porte plusieurs pièces séparées par des espaces : sans guillemets, la seconde pièce arriverait là où `start` attend le camp qui ouvre, et la page répondrait *« not a side: e8:mage@upper/hero:mage »*. Les guillemets simples marchent aussi.

**Dans le champ `+ empty`, on n'en a pas besoin** : ce champ ne porte qu'une position, donc elle part entière. Collée avec les guillemets de l'exemple, elle marche quand même.

**L'identifiant est donné à chaque appel** — la règle de la story 3.8.4 tient mot pour mot : *« `match` ne devine jamais de quelle partie on parle. On le lui dit, à chaque commande. »* C'est la page qui le dit, pas les doigts de celui qui tape. Elle le peut parce qu'elle **reste ouverte**, là où chaque `npm run match` est un processus neuf qui meurt aussitôt et ne retient rien.

**Et sans partie ouverte, elle ne devine rien non plus** : elle répond *« choose a match first, or begin one »*, et n'envoie rien.

## Trois choses que le terminal ne fait pas

1. **L'identifiant se donne une fois**, en cliquant une partie dans la liste ou en en créant une.
2. **Le plateau ne défile pas.** Il reste en haut et se redessine ; dans un terminal, chaque coup repousse le précédent hors de l'écran.
3. **Les lignes déjà tapées se rappellent** — flèche haut et flèche bas, comme dans un shell.

Rien d'autre ne change. **Aucun verbe ne lui appartient** : la page envoie la ligne, le serveur appelle `answer()`, et c'est la même fonction que la ligne de commande appelle.

## Les mêmes fichiers que le terminal

Une partie commencée au terminal **s'ouvre dans la page**, et l'inverse :

```bash
npm run match -- start-from checkmate-in-the-corner   # au terminal
#   … on la joue dans la page, jusqu'au mat …
npm run replay -- full <partie>                       # et on la relit au terminal
```

Les deux lisent et écrivent **`packages/simulation/`**, et il n'en existe aucune copie.

## Ailleurs que dans le dépôt — `CARD_SIMULATION`

```bash
CARD_SIMULATION=$(mktemp -d) npm run dev
```

Les parties s'écrivent alors dans ce dossier. **Il peut être vide** : ce qu'il ne contient pas est lu dans le paquet — les vraies cartes, les vraies positions. C'est ce qu'un agent emploie pour ne rien laisser derrière lui, et c'est la même variable que la ligne de commande suit.

## Deux limites, dites franchement

- **Elle ne marche qu'en local.** Déployée, le serveur n'a pas de dossier de parties. C'est le choix de l'utilisateur, le 2026-10-25 : *« pour l'instant on fait vivre les parties sur le disque car on fait du local, on verra plus tard si on a besoin de mettre en place quelque chose de plus évolué »*.
- **Elle ne demande aucun compte.** Le modèle Supabase renvoie vers la connexion tout ce qui n'est ni `/`, ni `/login`, ni `/auth` ; `/table` et sa route en sont exemptées (`apps/web/lib/table-path.ts`). C'est un outil de développement sur les fichiers du disque : il n'a pas d'utilisateur.

## Et le vrai plateau ?

Il arrive aux stories 4.2 à 4.4, en Babylon.js. **Cette page garde le texte, pour toujours** : c'est son intérêt. Quand une partie tournera mal en 3D, on voudra la relire ici.
