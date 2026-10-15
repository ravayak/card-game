# Artefacts de planification

Un fichier **epic** par grand sujet. Chaque epic dit *ce qu'on construit, pourquoi, ce qui est dedans, ce qui n'y est pas, et comment on sait que c'est fini*. Elle liste ses **stories** par leur titre.

À partir d'une epic, on écrit ensuite les **stories techniques détaillées** dans [`../implementation-artifacts/`](../implementation-artifacts/) — un fichier par story, numéroté d'après son epic. Rien n'est codé avant que ces stories soient discutées et validées.

**Chaque story porte un statut**, juste sous son titre :

| Statut | Ce qu'il veut dire |
|---|---|
| ⏳ **À VALIDER** | Écrite, en attente d'arbitrage. Rien n'est codé |
| 🔨 **EN COURS** | Validée, en cours d'implémentation |
| ✅ **DONE** | Terminée **et acceptée par l'utilisateur**, avec la date |

**Relire une story implémentée :** `/review-story 1.2` lance un agent de relecture indépendant. Il vérifie chaque critère de fin en lançant réellement les commandes, traque les écarts non déclarés et les tests qui ne prouvent rien, puis écrit `implementation-artifacts/REVIEW-STORY-1.2.md`. **Il ne corrige rien et ne commite jamais** — il constate.

**Une story ne passe DONE que lorsqu'on l'a décidé ensemble** — jamais parce que le code compile ou que les tests passent.

```
planning-artifacts/        EPIC-01-noyau-geometrique.md      le quoi et le pourquoi
implementation-artifacts/  STORY-1.1-...  STORY-1.2-...      le comment, en détail
```

| Epic | Sujet | État |
|---|---|---|
| [EPIC-01](EPIC-01-noyau-geometrique.md) | Le noyau géométrique | ✅ **terminée le 2026-09-12** — dix stories, 485 tests, couverture 100 % |
| [EPIC-02](EPIC-02-regles-de-partie.md) | Les règles de partie | **la suivante** |
| [EPIC-03](EPIC-03-cartes.md) | Les cartes | en attente |
| [EPIC-04](EPIC-04-application-et-plateau.md) | L'application et le plateau | en attente |

Après le MVP : les comptes et la sauvegarde (Supabase), puis le réseau (Colyseus).

Autres documents ici : [étude lichess](etude-lichess.md).

Références : [PRD](../Docs/PRD.md) · [architecture](../Docs/architecture.md) · [cartes communes](../Docs/cartes-communes.md) · [classes](../Docs/classes/README.md)
