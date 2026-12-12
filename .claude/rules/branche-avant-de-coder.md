# Une branche avant d'écrire, la suite avant d'envoyer

> Posée le 2026-12-10, story 4.8. Jusque-là ces deux règles existaient dans les têtes et nulle part ailleurs : **le dépôt n'avait aucun hook et aucune intégration continue**, et `main` recevait tous les commits.
>
> Le modèle est `Ecalis/app/.githooks/`, comme pour le reste — **un dossier d'un autre dépôt, qui ne se lie pas d'ici**. Pourquoi on l'imite est écrit dans [`supabase-legend-state-ecalis.md`](./supabase-legend-state-ecalis.md).

## Les deux règles

| | |
|---|---|
| **Une branche avant la première ligne** | on ne commite pas sur `main`. On part d'une branche, on y travaille, et on fusionne quand c'est fini |
| **La suite avant un envoi** | `npm run verify` — les quatre vérifications — passe avant que quoi que ce soit parte sur le dépôt distant |

## Ce qui les tient — et ce qui ne les tient pas

**Deux hooks git**, dans [`.githooks/`](../../.githooks) :

| Le fichier | Ce qu'il fait |
|---|---|
| `pre-commit` | **refuse un commit sur `main`**, et dit quoi taper pour emporter le travail sur une branche |
| `pre-push` | **lance les quatre vérifications**, et refuse l'envoi si l'une rougit |

⚠️ **Le refus est pris au COMMIT, pas à l'envoi**, et c'est voulu : à l'envoi, les commits sont déjà sur `main` et il faut les déplacer. Pris au commit, la réparation est une commande — `git switch -c ma-modif`.

### ⛔ Un hook ne s'installe pas en clonant

`core.hooksPath` est un **réglage local**, pas un fichier. Cloner le dépôt ne le pose pas, et un hook non installé **ne dit rien** : c'est exactement le cas où l'on se croit protégé.

```bash
npm run install-hooks
```

**Une fois par machine.** Et un test le vérifie — `scripts/hooks.test.ts`, *« core.hooksPath points at .githooks »* : sur une machine neuve il échoue, et son message dit quoi taper.

### ⚠️ Ce que les hooks NE protègent pas

- **`git push --no-verify` est à un mot**, et le hook le dit lui-même dans son message. C'est délibéré : cacher la porte de git ferait chercher un contournement pire. Mais ça veut dire que **le garde-fou est une aide, pas une barrière**.
- **Un hook ne protège que cette machine.** Une seconde machine, ou quelqu'un d'autre qui pousse, et il n'existe plus.
- **Il n'y a aucune intégration continue** — écartée le 2026-12-10, parce que rien ne se déploie encore : un rouge ne bloquerait rien, il serait seulement vu. **C'est le seul garde-fou qui ne se contourne pas, et il s'ouvrira à l'Epic 5**, avec le serveur et le déploiement.

## `main` se met à jour en local

**Le hook d'envoi ne refuse pas `main`** *(tranché par l'utilisateur le 2026-12-10 : « le hook ne refuse pas main maintenant étant donné qu'on n'a pas mis en place de CI »)*. On fusionne sa branche soi-même et on pousse `main`.

**La raison, et elle compte** : chez Ecalis personne ne pousse `main` parce que **la fusion déploie**, et que la demande de fusion est le seul moment où l'on sait que la suite a tourné. Ici, une demande de fusion sans intégration continue **ne vérifie rien** — elle n'ajouterait que des clics, le seul contrôle étant le hook, déjà passé à l'envoi de la branche.

**Le refus de `main` s'ajoutera avec l'intégration continue, dans le même geste.**

## Les quatre vérifications

```bash
npm run verify
```

`npm test` · `npm run typecheck` · `npm run typecheck:engine` · `npm run lint` — **les quatre que [`build-test-dev-commands.md`](./build-test-dev-commands.md) exige déjà avant un commit**. Le hook ne fait que les imposer.

⚠️ **Pourquoi les trois autres et pas seulement les tests** : ce qui a cassé la production d'Ecalis trois fois en septembre 2026 était **une erreur de types**, pas un test rouge.

## Quand la base n'est pas démarrée

La suite parle à la vraie base locale depuis la story 4.3 : sans elle, **38 tests rouges** qui ne sont pas des défauts.

**Le hook refuse, et il le dit** *(tranché le 2026-12-10 : « Oui il refuse et on démarre la base »)* — il nomme la cause et la commande, au lieu de laisser lire 38 échecs qui ne parlent pas du code :

| Ce qui manque | Ce qu'il imprime |
|---|---|
| `.env.local` | `npm run db:start && supabase status -o env` |
| les deux variables dans ce fichier | `supabase status -o env` |
| la base, éteinte | `npm run db:start` |

⚠️ **Deux choses ont été écartées, et pour la même raison** : qu'il démarre la base tout seul *(une surprise dans un hook est le meilleur moyen de se faire taper `--no-verify`)*, et qu'il ne lance que les tests qui n'en ont pas besoin *(une fausse assurance)*.

## Pourquoi

[`build-test-dev-commands.md`](./build-test-dev-commands.md) écrivait, et écrit toujours : *« ils doivent passer en local avant tout commit »*. **C'était une consigne, et une consigne s'oublie.**

Le commentaire en tête de **l'intégration continue** d'Ecalis — `.github/workflows/tests.yml`, et non ses hooks, qui ne lancent rien — dit ce que ça coûte *(attribution corrigée le 2026-12-11, relecture passe 4)* :

> *« Jusqu'au 18/10/2026, les 2528 assertions de base et les 2391 tests unitaires ne tournaient que quand quelqu'un tapait `make run-test`. … La production a cassé trois fois entre le 27/09 et le 05/10 sur des erreurs de types qui passaient en local. »*
