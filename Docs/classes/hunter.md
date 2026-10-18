# Le Chasseur — *il tue de loin ce qui s'approche* · **PROPOSITION**

> Une classe a **un trait** et **un pouvoir**, et ce sont deux choses différentes — voir [README.md](README.md#️-un-héros-a-deux-choses-et-il-ne-faut-jamais-les-confondre).

## Son trait — **il marche deux fois pour s'enfuir**

**Tout le monde ne marche qu'une fois par tour. Lui peut marcher deux fois** — et le second pas est gratuit, il ne coûte pas d'activation.

**Mais il ne peut s'en servir que pour s'éloigner.** La case où il arrive doit être plus loin de **chaque** unité ennemie que celle qu'il quitte — pas seulement du plus proche. Il ne peut donc jamais avancer deux fois : seulement reculer.

```
avant       d4  le Chasseur          a5  un ennemi    f3  un autre
son pas     d4 -> d5
son second  d5 -> d6     ✅  d6 est plus loin de a5 ET de f3
            d5 -> c5     ⛔  c5 se rapproche de a5
```

| | |
|---|---|
| **Ce qu'il coûte** | **rien** — c'est le seul pas gratuit du jeu |
| **Sa condition** | plus loin de **chaque** ennemi, pas seulement du plus proche |
| **Codé ?** | **oui**, story 3.17 — `walksAgainAway`. Le second pas ne dépense **aucune** activation, il est refusé s'il ne l'éloigne pas de **chaque** ennemi, et il n'y a jamais de troisième |

C'est la **seule exception** à « une unité ne se déplace qu'une fois par tour ». Quand on vient le chercher, il recule d'un pas de plus que tout le monde, gratuitement.

*(Rétabli le 2026-09-22, tel qu'il était avant le 19, pour voir ce qu'il donne en jouant. Reformulé le 2026-10-15 : il s'appelait « il décroche », et personne ne sait ce que ça veut dire.)*

## Son pouvoir — **il tire à l'arc**

Il frappe **à distance**, là où les autres héros frappent au contact. C'est son identité : la distance.

| | |
|---|---|
| **Ce qu'il coûte** | **une activation**, comme un pas |
| **Sa forme** | **un rayon droit de 4 cases**, dans la direction qu'il vise *(tranché le 2026-10-15)* |
| **Ce qu'il tient** | **ces 4 cases, et rien d'autre** — un héros tient exactement ce que son pouvoir atteint |
| **Codé ?** | **oui**, story 3.13 — un rayon de 4, **tourné vers l'ennemi** tant qu'il n'a pas tourné, et `face` le tourne pour une activation |

⚠️ **Orienter son arc coûte une activation**, comme pour un tireur ordinaire *(décidé le 2026-10-15)*. Viser ailleurs se paie.

---

## Ses cartes

Ses six sorts se rangent en **trois croisements**, et chacun a sa façon de ne pas se laisser atteindre *(attribués le 2026-10-01)*.

### Chasseur blanc — il tient l'ennemi à distance de son terrain

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Repousser** `push-back` | 2 blanc | Pousse une unité **ou un héros** d'une case, portée 4. Peut le pousser dans une case contrôlée |
| **Piège** `snare` | 2 blanc | Sur une case vide de son camp. Le premier **minion** ennemi qui y entre meurt. **Ne touche jamais un héros** |

### Chasseur bleu — il frappe de loin et ne se laisse pas rejoindre

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Retraite** `retreat` | 1 bleu | Ton héros se déplace de 2 cases, **en s'éloignant** de toute unité ennemie |
| **Second souffle** `second-wind` | 2 bleu | Un de tes tireurs **se tourne où tu veux et tire gratuitement** — une activation offerte |
| **Œil du chasseur** `hunters-eye` | 2 bleu | Jusqu'à la fin du tour, un de tes tireurs gagne **+2 de portée**. *Le bonus tombe **après** la lecture du mat (ACTÉ le 2026-09-26) : sans ça, la carte ne pourrait jamais servir à mater* |

### Chasseur vert — il voit plus loin que tout le monde

| Sort · `id` | Coût | Effet |
|---|---|---|
| **Tir de précision** `precision-shot` | 3 vert | Tue une unité à portée 6, **en ignorant les obstacles** |

> **Le vert, c'est la portée poussée au bout** *(ACTÉ le 2026-10-02)*. Les tireurs ordinaires voient à quatre cases ; celui-ci tue à six, à travers tout. C'est la carte des douze qui dit le mieux *« j'atteins plus loin que les autres »*, et c'est exactement la philosophie du vert — le nombre et la portée montent. Ça évite aussi d'entasser les deux sorts d'attaque dans la même couleur.

---

## Notes de conception

**Le Piège** *(blanc)* est la seule carte cachée du kit, et il ne tue que des minions — c'est ce qui le rend compatible avec l'anticipation. **Pour l'instant il est visible des deux camps** *(ACTÉ le 2026-09-26)*. Le cacher demandera au moteur de savoir répondre « voilà ce que ce camp voit », ce qu'il ne sait pas faire ; et le cacher ne changera aucune règle, le PRD l'ayant déjà désarmé.

- **Repousser** est la carte signature. C'est elle qui exécute l'arc stratégique du jeu : acculer le héros adverse au bord, où il n'a plus que 3 cases de fuite au lieu de 8. Elle peut le pousser **dans** les cases déjà fermées — il n'y va pas de son plein gré, ce n'est donc pas le suicide interdit par §4.1 ; il aura son tour entier pour s'en sortir. **Carte à surveiller en priorité.**
- **Second souffle** offre une activation, la ressource la plus rare. Bordé par le fait qu'il ne sert qu'à un tireur déjà posé : il accélère une menace existante, il n'en crée pas.
- ⚠️ **Le mot `snare` est pris deux fois, et ce ne sont pas la même chose.** Ici c'est le **nom de cette carte**. Dans le vocabulaire des effets, *« snare »* désigne **immobiliser** — ce que fait le pouvoir du [Druide](druid.md). Le code ne peut pas employer le même mot pour les deux, et c'est la carte qui l'a eu en premier.
