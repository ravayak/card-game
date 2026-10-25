# Un réglage de Next qu'on a coupé, et qu'il faudra rallumer un jour

> Écrit le 2026-10-25, pendant la story 4.1.

## Ce qui s'est passé, pour se remettre dedans

En ouvrant la page du jeu avec les outils de développement du navigateur, ce message apparaissait **à chaque chargement** :

```
Route / is rendering with server caches disabled.
```

Il ne signalait aucune panne. Il venait d'un réglage appelé **`cacheComponents`**, livré par le modèle de départ de l'application, et dont on ne se sert pas. **On a retiré le réglage**, dans `apps/web/next.config.ts`. Le message a disparu avec lui.

Ce document existe pour qu'on sache, dans six mois, **ce qu'on a coupé et quand le remettre.**

## À quoi sert ce réglage — avec un exemple

Imaginons la future page qui liste **toutes les cartes du jeu**, avec en haut à droite *« bonjour Antonny »*.

Deux parties, deux natures :

- **la liste des cartes** est la même pour tous les visiteurs, et elle est longue à fabriquer ;
- **le nom en haut** change pour chacun, et il est instantané.

**Sans le réglage**, Next traite la page comme un bloc. Comme elle contient un morceau personnel, il doit tout refabriquer à chaque visite — la liste entière comprise, pour chaque visiteur.

**Avec le réglage**, Next fabrique la liste **une seule fois** et la ressert telle quelle à tout le monde ; il ne calcule que le nom, visiteur par visiteur. La page s'affiche tout de suite.

C'est tout ce que fait ce réglage : **permettre qu'une partie d'une page soit fabriquée une fois pour tous, et le reste à chaque fois.**

## Comment Next fait la différence — il ne devine pas

**C'est le développeur qui marque**, et Next vérifie qu'il ne s'est pas trompé.

**1. Une ligne en tête de la fonction.**

```tsx
async function ListeDesCartes() {
  'use cache'
  …
}
```

Tout ce qui n'est pas marqué est recalculé à chaque visite. Par défaut, rien n'est gardé.

**2. Next interdit au code marqué de lire quoi que ce soit de personnel** — les cookies, les en-têtes de la requête, les paramètres de l'URL. Si on essaie, il refuse, avec l'erreur `next-request-in-use-cache`.

C'est là qu'est la garantie : une fonction marquée **ne peut pas** dépendre du visiteur, donc resservir son résultat à tout le monde ne risque rien. Ce n'est pas une promesse du développeur, c'est une contrainte vérifiée.

**3. Ce qui varie passe par les arguments.** Next range le résultat sous une clé faite des arguments : `ListeDesCartes('druide')` et `ListeDesCartes('mage')` ont chacune leur entrée. Une donnée personnelle se lit **en dehors** de la fonction marquée, et se passe en argument.

## Pourquoi on l'a coupé

**Notre page n'a rien à resservir.** Le plateau est dessiné par le navigateur à partir du moteur : il n'y a rien de commun entre deux visiteurs, et rien de long à fabriquer. Le réglage ne faisait donc **rien du tout** — sauf produire le message ci-dessus.

Deux raisons de plus :

- il venait du modèle `create-next-app -e with-supabase`, ce n'était pas un choix qu'on avait fait ;
- **ENRProCalc ne l'active pas non plus**, et c'est notre dépôt de référence.

### Et le message, au fait, il disait quoi ?

Que **ce chargement-là n'était pas représentatif**, parce que les outils de développement du navigateur coupent le cache dès qu'on les ouvre. Un avertissement sur une mesure, à propos d'un réglage qui ne servait à rien ici.

## Quand faudra-t-il le rallumer

**Dès qu'une page aura du contenu identique pour tous les visiteurs.** Concrètement :

| La page | Ce qui serait fabriqué une seule fois |
|---|---|
| le **catalogue des cartes** | la liste des cartes |
| l'**historique public des parties** *(epic 5)* | les parties terminées, qui ne changent plus |
| les pages de **règles** et d'**aide** | tout |

Le plateau d'une partie en cours, lui, n'entrera jamais dans ce cas : il change à chaque coup, et il est propre à la partie.

## Comment le rallumer, le moment venu

Dans `apps/web/next.config.ts`, remettre les deux lignes :

```ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,   // sans elle, Next avertit qu'elle manque
  // …
};
```

Puis marquer, dans le code de la page, les morceaux à fabriquer une seule fois — avec la ligne `"use cache"` en tête de la fonction concernée.

⚠️ **La question se reposera toute seule.** Next annonce que ces deux réglages seront **actifs par défaut** à sa prochaine version majeure, et que les options disparaîtront. Mieux vaut avoir décidé avant d'y être forcé.

## Où lire la suite

- Le message d'avertissement : [nextjs.org/docs/messages/cache-bypass-in-dev](https://nextjs.org/docs/messages/cache-bypass-in-dev)
- La ligne `"use cache"` : dans la référence de Next, section *Directives*.
