# Artefacts de planification

Un fichier **epic** par grand sujet. Chaque epic dit *ce qu'on construit, pourquoi, ce qui est dedans, ce qui n'y est pas, et comment on sait que c'est fini*. Elle liste ses **stories** par leur titre.

À partir d'une epic, on écrit ensuite les **stories techniques détaillées** dans [`../implementation-artifacts/`](../implementation-artifacts/) — un fichier par story, numéroté d'après son epic. Rien n'est codé avant que ces stories soient discutées et validées.

```
planning-artifacts/        EPIC-01-noyau-geometrique.md      le quoi et le pourquoi
implementation-artifacts/  STORY-1.1-...  STORY-1.2-...      le comment, en détail
```

| Epic | Sujet | État |
|---|---|---|
| [EPIC-01](EPIC-01-noyau-geometrique.md) | Le noyau géométrique | stories à écrire |
| [EPIC-02](EPIC-02-regles-de-partie.md) | Les règles de partie | en attente |
| [EPIC-03](EPIC-03-cartes.md) | Les cartes | en attente |
| [EPIC-04](EPIC-04-application-et-plateau.md) | L'application et le plateau | en attente |

Après le MVP : les comptes et la sauvegarde (Supabase), puis le réseau (Colyseus).

Autres documents ici : [étude lichess](etude-lichess.md).

Références : [PRD](../Docs/PRD.md) · [architecture](../Docs/architecture.md) · [set commun](../Docs/set-commun.md) · [classes](../Docs/classes.md)
