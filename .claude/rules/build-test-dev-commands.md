# Commandes de build, de test et de développement

> **Le projet démarre.** Ce fichier ne décrit que ce qui existe réellement. Toute commande listée ici doit fonctionner ; si elle n'existe pas encore, elle est marquée *(à venir)*.

## Ce qui existe

| Commande | Ce qu'elle fait |
|---|---|
| `npm test` | Lance vitest sur tous les paquets, depuis la racine |
| `npx tsc --noEmit` | Vérifie les types sans rien produire |

## À venir

| Commande | Quand |
|---|---|
| `npm run dev` | Epic 4 — le serveur de développement Next.js |
| `npm run build` | Epic 4 — la compilation de l'application |
| `npm run lint` | Epic 4 — eslint arrive avec l'application |
| `supabase db reset`, `make gen-types` | Epic 5 — quand la base existera |

## Règles

- **Après toute modification du moteur** (`packages/engine`), lancer `npm test`. Les tests sont la seule protection de cette logique, et **aucune intégration continue ne les exécute** — ils doivent passer en local avant tout commit.
- **Après toute modification de types**, lancer `npx tsc --noEmit`. Zéro erreur est obligatoire.
- Ne jamais laisser une suite de tests rouge derrière soi.
