# `npm run test:watch`

Lance les mêmes tests que [`npm test`](test.md), mais **reste ouverte** : à chaque fichier enregistré, elle relance les tests qui le concernent. On s'en sert pendant qu'on écrit du code.

```bash
npm run test:watch
```

## Sommaire

- [Les touches](#les-touches)

## Les touches

Une fois lancée, elle attend une touche :

| Touche | Ce qu'elle fait |
|---|---|
| `a` | relance tous les tests |
| `f` | relance seulement ceux qui ont échoué |
| `q` | quitte |
