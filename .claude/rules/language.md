# Langue : code en anglais, documentation en français

## La règle

**Tout ce qui est exécuté ou stocké est en anglais. Tout ce qui est lu par un humain pour discuter du projet est en français.**

| En **anglais** | En **français** |
|---|---|
| Noms de variables, fonctions, classes, types | `Docs/` — PRD, architecture, audits |
| Noms de fichiers et de dossiers | `planning-artifacts/` — les epics |
| **Clés et valeurs du JSON des cartes** | `implementation-artifacts/` — les stories |
| Identifiants de cartes (`id`) | Les échanges avec l'utilisateur |
| Commentaires dans le code | Le texte affiché au joueur *(via i18n)* |
| Messages de commit, noms de branches | |
| Tables et colonnes SQL, codes d'erreur | |

## Exemples

```ts
// ❌
const grille = { c3: { bloqueDeplacement: "ennemis", bloqueRayons: false } };
function controleDe(unite, plateau) { … }

// ✅
const board = { c3: { blocksMovement: "enemies", blocksSight: false } };
function controlOf(unit: Unit, board: Board): SquareSet { … }
```

```json
// ❌                              // ✅
{ "nom": "Archer",                 { "id": "archer",
  "portee": 4,                       "range": 4,
  "forme": "rayon",                  "shape": "ray",
  "cout": { "points": 19 } }         "cost": { "points": 19, "mana": 3 } }
```

**Le nom affiché ne vit pas dans la carte.** La carte porte un `id` stable en anglais ; le nom français (« Archer », « Herse ») vit dans un fichier de traduction. C'est ce qui permettra de traduire le jeu sans toucher aux données.

## Glossaire — à respecter à la lettre

Un concept, un mot. Ne jamais introduire un synonyme.

### Le plateau
| Français | Anglais |
|---|---|
| plateau | `board` |
| case | `square` *(jamais `cell`, `tile` ni `case`)* |
| occupée | `occupied` |
| terrain | `terrain` |
| camp (moitié du plateau) | `side` |
| zone d'invocation | `spawnZone` |
| voisines | `neighbors` |
| entre deux cases | `between` |
| rayon | `ray` |
| ligne de vue | `sight` |
| bloquer les rayons | `blocksSight` |
| bloquer le déplacement | `blocksMovement` |

### Le contrôle et la victoire
| Français | Anglais |
|---|---|
| contrôle / contrôler | `control` |
| case contrôlée | `controlled` |
| portée | `range` |
| forme de portée | `shape` |
| orientation | `facing` |
| échec | `check` |
| mat | `checkmate` |
| acculé | `cornered` |
| case de fuite | `escape` |
| résolution (d'un échec) | `resolution` |
| menace | `threat` |

### Les pièces
| Français | Anglais |
|---|---|
| héros | `hero` |
| unité | `unit` |
| minion | `minion` |
| classe | `class` *(attention au mot réservé : préférer `heroClass`)* |
| armure | `armor` |
| garde | `guard` |
| tireur | `shooter` |
| mêlée | `melee` |

### Les économies
| Français | Anglais |
|---|---|
| mana | `mana` |
| activation | `activation` |
| point de déploiement | `deploymentPoint` |
| déploiement | `deployment` |
| liste d'armée | `army` |
| main | `hand` |
| pioche / piocher | `deck` / `draw` |
| plafond d'unités | `unitCap` |
| coût de déplacement | `moveCost` |

### Les cartes
| Français | Anglais |
|---|---|
| carte | `card` |
| set commun | `commonSet` |
| sort | `spell` |
| cible / sélecteur | `target` |
| effet | `effect` |
| invoquer | `summon` |
| jouer une carte | `play` |

### Le tour
| Français | Anglais |
|---|---|
| tour | `turn` |
| joueur | `player` |
| action | `action` |
| événement | `event` |
| état | `state` |
| partie | `match` *(`game` est trop vague)* |

## Pourquoi

- Le code se lit avec des bibliothèques anglaises : mélanger `controleDe(unite, plateau)` et `SquareSet.union()` produit une base illisible.
- Les données des cartes seront manipulées par des agents et, un jour peut-être, par d'autres personnes.
- Un glossaire figé évite qu'un même concept prenne quatre noms — le pire ennemi d'un moteur où « case contrôlée » est la notion centrale.

## À faire avant de committer

- [ ] Aucun identifiant en français dans le code ou les JSON.
- [ ] Les termes du domaine suivent le glossaire ci-dessus, sans synonyme.
- [ ] Un nouveau terme du domaine ? L'ajouter au glossaire dans le même commit.
