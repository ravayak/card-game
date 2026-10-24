# `npm run typecheck`

Vérifie les types de **tout le dépôt** — le moteur, les scripts, les fichiers de configuration — sans rien produire.

```bash
npm run typecheck
```

Si elle n'affiche rien, tout va bien.

## Sommaire

- [Pourquoi elle ne suffit pas pour le moteur](#pourquoi-elle-ne-suffit-pas-pour-le-moteur)

## Pourquoi elle ne suffit pas pour le moteur

Elle connaît les types de Node, parce que les scripts en ont besoin. C'est pour ça qu'elle ne suffit pas pour le moteur : un `console.log` glissé dans `packages/engine` passe sans erreur. Seule [`npm run typecheck:engine`](typecheck-engine.md) le refuse.
