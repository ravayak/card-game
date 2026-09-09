# Organisation du dépôt

```
package.json              racine — déclare les espaces de travail npm
tsconfig.base.json        options TypeScript partagées

packages/
  engine/                 le moteur de règles — TypeScript pur, ZÉRO dépendance
  cards/                  les cartes — JSON

apps/
  web/                    l'application Next.js            (Epic 4)
  server/                 le serveur Colyseus              (phase 3)

supabase/
  migrations/             le schéma de la base             (Epic 5)

Docs/                     PRD, architecture, audits — en français
planning-artifacts/       les epics
implementation-artifacts/ les stories techniques
```

## Les frontières, à ne jamais franchir

- **`packages/engine` n'importe rien.** Ni React, ni Legend State, ni Supabase, ni Babylon, ni le DOM. Aucune dépendance npm non plus. Un test le vérifie et échoue sinon.
- **`packages/cards` ne contient que des données.** Pas de logique.
- **Le sens des dépendances est unique** : `apps/*` → `packages/*`. Jamais l'inverse.
- **Le composant Plateau ne connaît aucune règle** (ADR-06) : il reçoit ce qu'il doit afficher, il renvoie un clic.

## Où va quoi

| Ce que j'écris | Où |
|---|---|
| Une règle de jeu | `packages/engine` |
| Une carte | `packages/cards` |
| Un écran, un composant | `apps/web` |
| Une décision technique | `Docs/architecture.md` |
| Une règle de jeu **décidée** | `Docs/PRD.md` |
