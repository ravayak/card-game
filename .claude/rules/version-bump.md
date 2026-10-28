# Incrémentation automatique de la version (SemVer + Conventional Commits)

La version du projet est stockée dans le champ **`"version"`** du `package.json` **à la racine du dépôt**, au format **SemVer** `A.B.C`.

### Comment la version arrive à l'écran — **fait le 2026-10-25, story 4.1**

`apps/web/next.config.ts` **lit le `package.json` de la racine** au moment du build et pose sa valeur dans `NEXT_PUBLIC_GAME_VERSION` :

```ts
const version = (JSON.parse(readFileSync(join(import.meta.dirname, '../../package.json'), 'utf8')) as { version: string })
  .version;

const nextConfig: NextConfig = { /* … */ env: { NEXT_PUBLIC_GAME_VERSION: version } };
```

La page la lit, et **personne ne la retape nulle part** : bumper le champ du `package.json` suffit, et le site l'affiche au déploiement suivant.

⚠️ **Pourquoi lire le fichier et non `process.env.npm_package_version`.** Cette variable n'existe que si c'est npm qui a lancé la commande — elle est vide sur un build déclenché autrement — et elle porterait la version d'`apps/web`, qui n'est pas celle dont on parle au joueur.

**Un test l'épingle** *(`apps/web/lib/__tests__/game.test.ts`)* : il lit le `package.json` de la racine, et vérifie que `next.config.ts` **pointe sur ce fichier** et **ne contient pas le numéro** en clair. Le jour où quelqu'un recopie la version à la main, il rougit.

`package.json` est commité, donc le bump traverse git → Vercel → prod automatiquement à chaque déploiement.

Le bump est appliqué **en fonction du type du commit** (Conventional Commits), pas du simple fait qu'un commit a été créé.

## Règles d'incrémentation

| Composant | Nom SemVer | Déclencheur (type du commit) |
|-----------|------------|-------------------------------|
| **A** — MAJOR | Breaking change | `feat!:` / `fix!:` / tout commit avec un footer `BREAKING CHANGE:` |
| **B** — MINOR | Nouvelle fonctionnalité | `feat:` (sans breaking) |
| **C** — PATCH | Correction de bug ou perf | `fix:` ou `perf:` |
| **—** | Pas de bump | `chore:` / `docs:` / `refactor:` / `style:` / `test:` / `build:` / `ci:` / `cleanup:` |

**Règle de reset** : un bump à un niveau supérieur remet à **0** les niveaux inférieurs.
- MAJOR bump → `A.B.C` devient `(A+1).0.0`
- MINOR bump → `A.B.C` devient `A.(B+1).0`
- PATCH bump → `A.B.C` devient `A.B.(C+1)`

## Workflow

Le bump fait partie du **même commit** que le feat/fix qui le déclenche. Donc il s'applique **avant de finaliser le commit**, jamais après.

Quand on prépare un commit :

1. Déterminer le **type** Conventional Commits du commit en cours de préparation (`feat:`, `fix:`, `feat!:`, etc.).
2. Si le type ne déclenche aucun bump (cf. tableau) → **rien à faire**, passer au commit normalement.
3. Sinon : lire la valeur actuelle du champ `"version"` dans `package.json`.
4. Appliquer le bump + le reset des niveaux inférieurs.
5. Réécrire le champ `"version"` dans `package.json`.
6. **Stager `package.json` avec les autres fichiers** du feat/fix → `git add package.json …` puis `git commit`.

Résultat : un seul commit propre, l'historique reste compact, et le bump est traçable dans `git log -p package.json`.

## Cas des merges

Le merge d'une branche dans `main` **ne déclenche aucun bump supplémentaire** : les commits de la branche ont déjà chacun bumpé la version à leur création. Un `git merge --no-ff` crée bien un commit de merge, mais celui-ci n'est pas un commit de feature/fix et ne porte pas de type Conventional Commits → pas de bump.

## Cas particuliers

- **Commits qui ne touchent pas ce que voit le joueur** : **ne pas bumper**. La version reflète le comportement **visible** du jeu. Un commit entièrement sous `supabase/`, `scripts/` ou `packages/simulation/`, ou entièrement dans `Docs/`, `planning-artifacts/`, `implementation-artifacts/`, ne bumpe pas — **même si c'est un `feat:`**. Une commande de développement neuve est une fonctionnalité pour celui qui écrit le jeu, pas pour celui qui le joue. *(`scripts/` et `simulation/` ajoutés le 2026-10-04, à la relecture de la story 3.8.1, où les deux lectures de cette règle donnaient deux réponses opposées ; `simulation/` est devenu `packages/simulation/` à la story 4.1.1.)*

  ⚠️ **Et la simulation dans le navigateur n'y change rien** *(4.1.1)* : `apps/web/app/simulation/`, `apps/web/app/api/simulation/`, `apps/web/components/simulation/` et les fichiers qui ne servent qu'à eux sont **l'outil de développement**, pas le jeu. Ils ne bumpent pas, même s'ils vivent dans `apps/web/`. Ce qui bumpe dans cette application, c'est ce que voit **le joueur** — la page `/`, le plateau, la main. Un commit dans `packages/engine` qui change une règle de jeu **bumpe** — c'est visible en partie.
- **Rebase / amend** : ne pas re-incrémenter. Le bump initial est déjà appliqué — un rebase ne crée pas de nouveau niveau de version, il réécrit l'historique. Si un amend ajoute des changements front à un commit back-only initialement non bumpé, alors bumper et re-stager `package.json` avant le `--amend`.
- **Commit de revert** : regarder le type du revert lui-même. Un `revert: fix(...)` reste une correction (PATCH). Un `revert: feat(...)` est un retrait de feature = généralement MINOR (car modification du comportement observable).
- **Commits multiples** dans une session : appliquer le bump avant chaque commit, l'un après l'autre.
- **Type non reconnu** : si le message ne suit pas Conventional Commits, **ne pas bumper** et signaler dans la réponse utilisateur que le type n'a pas été détecté.
- **Version initiale manquante** : si `package.json` n'a pas de champ `version` ou que sa valeur n'est pas au format `A.B.C`, demander confirmation avant d'écrire une valeur initiale (`0.1.0` par défaut pour un projet pre-release, sinon `1.0.0`).

## Détection des breaking changes

Un commit est considéré **MAJOR** si :
- Son type finit par `!` → ex. `feat!: redesign API routing`
- Son body contient un footer `BREAKING CHANGE:` (deux-points obligatoires) → ex.
  ```
  feat(api): change auth flow

  BREAKING CHANGE: the /login endpoint now requires a csrf token
  ```

## Exemples

| État avant | Commit préparé | État après |
|-----------|----------------|-----------|
| `1.0.0` | `fix(catalogue): handle null price` | `1.0.1` |
| `1.0.1` | `fix(aids): prevent double deduction` | `1.0.2` |
| `1.0.2` | `feat(simulation): add credit toggle` | `1.1.0` |
| `1.1.0` | `docs(simulation): update guide` | `1.1.0` (pas de bump) |
| `1.1.0` | `chore(deps): bump next to 16.2` | `1.1.0` (pas de bump) |
| `1.1.0` | `feat!: migrate user table schema` | `2.0.0` |
| `2.0.0` | `perf(pdf): speed up export by 40%` | `2.0.1` |
| `2.0.1` | merge de `feature/ui-polish` dans `main` | `2.0.1` (merge non-typé, pas de bump) |
| `0.3.5` | `refactor(api): split routes into modules` | `0.3.5` (refactor = pas de bump) |
| `1.4.2` | `fix(engine): mauvais calcul des cases de fuite` | `1.4.3` |

## Pourquoi cette approche

Le versioning suit la convention standard **SemVer** + **Conventional Commits** pour que la version communique quelque chose de précis à l'utilisateur :
- Passer de `1.2.7` à `1.2.8` → l'utilisateur sait que seuls des bugs ont été corrigés.
- Passer à `1.3.0` → des fonctionnalités ont été ajoutées.
- Passer à `2.0.0` → quelque chose a changé de façon non rétrocompatible ; relire le changelog.

Bumper arbitrairement à chaque commit diluerait ce signal (un `1.2.50` n'informerait plus sur la nature des changements).

Stocker la version dans `package.json` (commité) plutôt que dans un fichier d'environnement (ignoré par git) garantit qu'elle traverse git → Vercel → production sans intervention manuelle.
