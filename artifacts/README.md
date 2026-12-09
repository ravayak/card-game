# Les artifacts — le récit daté du projet

Trois dossiers, et une frontière à ne pas perdre de vue : **`Docs/` dit ce qui est vrai aujourd'hui, `artifacts/` dit ce qui a été écrit ce jour-là.** Une story close ne se récrit pas quand le jeu change ; elle reste le témoignage de sa journée.

*(Les deux dossiers `planning-artifacts/` et `implementation-artifacts/` ont été réunis ici le 2026-12-07, à la demande de l'utilisateur.)*

| Dossier | Ce qu'il porte |
|---|---|
| [`epics/`](./epics/) | un fichier **epic** par grand sujet : ce qu'on construit, pourquoi, ce qui est dedans, ce qui n'y est pas, et comment on sait que c'est fini. Chacune liste ses **stories** par leur titre |
| [`etudes/`](./etudes/) | ce qu'on a **lu avant de trancher** — `etude-*` pour une question tranchée, `piste-*` pour une idée en attente |
| [`stories/`](./stories/) | les **stories techniques**, un fichier par story, numéroté d'après son epic — et, pour chacune, son compte rendu et sa relecture |

## Les trois fichiers d'une story

| Fichier | Qui l'écrit | Quand |
|---|---|---|
| `STORY-<n>-<titre>.md` | avant de coder | le plan, discuté puis validé |
| `HANDOVER-STORY-<n>.md` | le développeur, à la fin | ce qu'il affirme avoir fait, et ce qu'il a mesuré |
| `REVIEW-STORY-<n>.md` | l'agent de relecture | ce qui a été constaté |

**Les trois portent un statut**, juste sous leur titre :

| Statut | Ce qu'il veut dire |
|---|---|
| ⏳ **À VALIDER** | Écrite, en attente d'arbitrage. Rien n'est codé |
| 🔨 **EN COURS** | Validée, en cours d'implémentation |
| ✅ **DONE** | Terminée **et acceptée**, avec la date |

**Relire une story implémentée :** `/review-story 1.2` lance un agent de relecture indépendant. Il vérifie chaque critère de fin en lançant réellement les commandes, traque les écarts non déclarés et les tests qui ne prouvent rien, puis écrit `artifacts/stories/REVIEW-STORY-1.2.md`. **Il ne corrige rien et ne commite jamais** — il constate.

**Une story ne passe DONE ni parce que le code compile, ni parce que les tests passent** : c'est l'agent de relecture qui clôt, ou l'utilisateur. Le cycle complet est dans [`.claude/rules/story-workflow.md`](../.claude/rules/story-workflow.md).

## Les epics

| Epic | Sujet | État |
|---|---|---|
| [EPIC-01](./epics/EPIC-01-noyau-geometrique.md) | Le noyau géométrique | ✅ **terminée le 2026-09-12** — dix stories |
| [EPIC-02](./epics/EPIC-02-regles-de-partie.md) | Les règles de partie | ✅ **terminée le 2026-09-22** — huit stories |
| [EPIC-03](./epics/EPIC-03-cartes.md) | Les cartes | ✅ **terminée le 2026-10-24** |
| [EPIC-04](./epics/EPIC-04-application-et-plateau.md) | L'application et le plateau | **sa dernière story, la 4.4, est close le 2026-12-07** — l'epic se ferme après elle. Redécoupée le 2026-12-01 : l'écran de jeu est passé à l'Epic 5 |
| [EPIC-05](./epics/EPIC-05-ecran-de-jeu.md) | L'écran de jeu, à deux et par le réseau | ouverte le 2026-12-01 — **la suivante** |
| [EPIC-06](./epics/EPIC-06-messagerie-et-adversaires.md) | Messagerie, notifications, recherche d'adversaire | ouverte le 2026-12-07 — rien n'est codé |
| [EPIC-07](./epics/EPIC-07-comptes.md) | Les comptes | ouverte le 2026-12-07 — ⚠️ **ses stories 7.1 à 7.3 passent avant la story 5.4, la 7.4 avec la 5.22** |

**Epic 8 — la collection** *(decks sauvegardés, historique, langue du joueur)* n'est pas encore ouverte.

Références : [PRD](../Docs/PRD.md) · [architecture, les ADR](../Docs/architecture.md) · [cartes communes](../Docs/cartes-communes.md) · [classes](../Docs/classes/README.md) · [les commandes](../Docs/commandes/README.md)
