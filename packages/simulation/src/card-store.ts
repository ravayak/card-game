/**
 * **D'où viennent les cartes** — la couche que la story 4.1.4 appelle le « DAL ».
 *
 * Une seule interface, et elle ne sait pas d'où les données sortent : un dossier
 * hier, une table Supabase **depuis la story 4.4**. Ce qui a changé alors est
 * une implémentation de `CardStore`, et **rien d'autre dans le dépôt** — aucun
 * appelant ne construit un chemin de fichier.
 *
 * ## La règle, et tout en découle
 *
 * > **On ne modifie jamais une carte. On en écrit une nouvelle version.**
 *
 * Une partie écrit les cartes dont elle se sert **avec leur numéro**. On corrige
 * l'Archer demain, ça fait un `archer/2.json` ; la partie d'hier pointe toujours
 * sur `{ id: 'archer', v: 1 }` et rejoue exactement pareil.
 *
 * ## Synchrone, et tout chargé au départ
 *
 * Tranché par l'utilisateur le 2026-10-27 : *« le store reste synchrone et
 * charge tout le catalogue au démarrage. Une carte change quand on déploie, pas
 * pendant une partie »*. C'est ce qui garde `answer()` synchrone — sinon la
 * ligne de commande, la route web et tous leurs tests devenaient asynchrones.
 *
 * ⚠️ **Ce que ça engage** : **un store déjà ouvert** ne voit pas une carte
 * neuve : ce qu'il a lu à l'ouverture ne change plus. Ce n'est pas un défaut
 * tant qu'une carte entre
 * par un déploiement, ce qui est la règle ; le jour où un programme garderait
 * un store entre deux requêtes — le serveur Colyseus de l'Epic 5 —, une
 * méthode `refresh()` s'ajoute sans toucher à la forme des trois autres.
 *
 * ⚠️ **Et ce n'est PAS « un serveur déjà en marche »**, ce que ce commentaire
 * écrivait jusqu'au 2026-12-07 — story 4.4, relecture passe 8, constat 37. Les
 * deux pages sont `force-dynamic` et **rouvrent un store à chaque requête**,
 * donc un serveur en marche voit une carte neuve tout de suite. Mesuré des
 * deux côtés, et la phrase juste est tenue par un test :
 * `card-store-db.test.ts`, « is a snapshot ».
 *
 * ⚠️ **Et ce fichier ne peut pas vivre dans le moteur.** `packages/engine`
 * n'importe rien — ni `node:fs`, ni Supabase —, et un test l'épingle. Le moteur
 * continue de recevoir des cartes toutes faites ; il en reçoit seulement moins,
 * et c'est le store qui a décidé lesquelles.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Brings, type BringsFilter, type Card, type CardId, fits } from '@card/engine';
import { cardRoots } from './home';

/**
 * **Une carte à une version** : ce qu'une partie gardée écrit, et la seule clé
 * qui identifie une carte — dans le nom d'un fichier comme dans une table.
 *
 * ⚠️ **Le numéro ne vit pas sur `Card`.** Le moteur reçoit un `Card` et n'a
 * aucune raison de savoir d'où il sort ; y ajouter `v` ferait entrer une notion
 * de rangement dans le domaine. La version est un mot de `packages/simulation`.
 */
export type CardRef = { readonly id: CardId; readonly v: number };

export type CardStore = {
  /**
   * **La version courante de chaque carte nommée, et de tout ce qu'elles
   * amènent** — ce qu'une partie NEUVE fige quand on lui donne ses pioches.
   */
  latest(ids: readonly CardId[]): readonly CardRef[];
  /** **Ces cartes, à ces versions exactement** — ce qu'un REJEU demande. */
  read(refs: readonly CardRef[]): readonly Card[];
  /** **Tout le catalogue**, à sa version courante — ce dont `check-cards` a besoin. */
  everything(): readonly Card[];
};

/** Toutes les versions de toutes les cartes, telles qu'elles ont été chargées. */
export type Catalogue = ReadonlyMap<CardId, ReadonlyMap<number, Card>>;

/** Le plus grand numéro d'une carte, qui est sa version courante — lu, jamais rangé. */
const newest = (versions: ReadonlyMap<number, Card>): number => Math.max(...versions.keys());

/**
 * **Un catalogue à partir d'une liste de cartes**, chacune en version 1.
 *
 * Ce que lit celui qui a déjà les cartes en main et veut un store : un test,
 * et demain la lecture d'une table où les corps sont déjà chargés.
 */
export function catalogueOf(cards: readonly Card[]): Catalogue {
  const catalogue = new Map<CardId, Map<number, Card>>();
  for (const card of cards) catalogue.set(card.id, new Map([[1, card]]));
  return catalogue;
}

/**
 * **Le store, sur un catalogue déjà chargé.** Sans disque : c'est ce qui rend
 * les trois méthodes mesurables sans écrire un fichier, et ce que
 * `cardsInDatabase()` réutilise tel quel **depuis la 4.4** : les deux
 * supports répondent donc par le même code, et un test peut les confronter.
 */
export function cardStore(catalogue: Catalogue): CardStore {
  const everything = (): readonly Card[] =>
    [...catalogue.entries()].map(([, versions]) => versions.get(newest(versions)) as Card);

  const latestOf = (id: CardId): CardRef => {
    const versions = catalogue.get(id);
    // ⚠️ **Il ne dit plus OÙ chercher** *(4.4, relecture passe 1, constat 8)*.
    // Il envoyait fouiller `packages/cards/` ; depuis que le catalogue vient
    // de la base, c'est le mauvais endroit — et envoyer quelqu'un fouiller un
    // dossier pour une carte qui vit ailleurs lui fait douter d'un
    // identifiant qui est juste. C'est le défaut nommé à la 4.3 pour `keptIn`,
    // à la lettre. Le store ne sait pas d'où il vient, et c'est le point.
    if (versions === undefined) throw new Error(`no card is called ${id}`);
    return { id, v: newest(versions) };
  };

  return {
    everything,
    latest(ids) {
      // ⚠️ **La cascade s'arrête par construction** : une carte déjà vue n'est
      // pas rouverte. Une boucle — A amène B, B amène A — ne fait donc pas
      // tourner cette boucle sans fin ; `check-cards` la refuse en plus, pour
      // que l'auteur l'apprenne avant qu'elle soit écrite dans une partie.
      const taken = new Map<CardId, CardRef>();
      const left = [...ids];
      while (left.length > 0) {
        const id = left.shift() as CardId;
        if (taken.has(id)) continue;
        const ref = latestOf(id);
        taken.set(id, ref);
        const card = (catalogue.get(id) as ReadonlyMap<number, Card>).get(ref.v) as Card;
        left.push(...broughtBy(card.brings, everything()));
      }
      return [...taken.values()];
    },
    read(refs) {
      return refs.map(({ id, v }) => {
        const card = catalogue.get(id)?.get(v);
        // La seule façon de casser un rejeu, et elle se dit en clair plutôt que
        // de planter : une version n'est jamais effacée, donc si elle manque,
        // quelqu'un l'a fait.
        if (card === undefined) throw new Error(`${id} v${v} is gone: a version is never deleted`);
        return card;
      });
    },
  };
}

/**
 * **Ce qu'une carte amène** : les noms qu'elle donne, ou les cartes que sa forme
 * attrape.
 *
 * ⚠️ **Le filtre est résolu ICI, une seule fois**, au moment où la pioche est
 * donnée — jamais pendant la partie. Le résoudre au tirage rendrait les rejeux
 * faux dès la première carte ajoutée au catalogue : la partie d'hier tirerait
 * dans celui d'aujourd'hui, en silence.
 */
function broughtBy(brings: Brings | undefined, catalogue: readonly Card[]): readonly CardId[] {
  if (brings === undefined) return [];
  if (Array.isArray(brings)) return brings as readonly CardId[];
  const filter = brings as BringsFilter;
  return catalogue.filter((card) => fits(card, filter)).map((card) => card.id);
}

/**
 * **Le catalogue, lu sur le disque** : `packages/cards/<carte>/<version>.json`.
 *
 * Le numéro de version **est le nom du fichier**, et rien d'autre : l'écrire
 * aussi dans le JSON ferait deux endroits qui peuvent se contredire.
 *
 * Les dossiers sont regardés dans l'ordre que `cardRoots()` donne, et **le
 * premier qui porte une version la garde** — ce qui laisse un bac à sable
 * ajouter un `archer/2.json` au `1.json` du dépôt.
 */
export function cardsOnDisk(): CardStore {
  const catalogue = new Map<CardId, Map<number, Card>>();
  for (const root of cardRoots()) {
    for (const id of foldersIn(root)) {
      const versions = catalogue.get(id) ?? new Map<number, Card>();
      catalogue.set(id, versions);
      for (const v of versionsIn(join(root, id), id)) {
        if (!versions.has(v)) versions.set(v, JSON.parse(readFileSync(join(root, id, `${v}.json`), 'utf8')) as Card);
      }
      if (versions.size === 0) throw new Error(`${id} has no version: a card is a folder of numbered files`);
    }
  }
  return cardStore(catalogue);
}

/**
 * **TOUTES les versions de toutes les cartes du disque** — story 4.4.
 *
 * ⚠️ **Et c'est ce qui la sépare d'`everything()`**, qui ne rend que la
 * version **courante** de chaque carte. Le seed doit poser les deux : une
 * partie rejouée demande `{ id: 'archer', v: 1 }` longtemps après qu'un
 * `archer/2.json` a été écrit, et une table qui n'aurait que la v2 ferait
 * casser ce rejeu — *« a version is never deleted »*.
 *
 * Un seul appelant : `npm run write-card-seed`. Elle vit ici parce que lire
 * `packages/cards/` est le métier de ce fichier, et de lui seul.
 */
export function everyVersionOnDisk(): readonly { readonly id: CardId; readonly v: number; readonly card: Card }[] {
  const found: { id: CardId; v: number; card: Card }[] = [];
  const seen = new Set<string>();
  for (const root of cardRoots()) {
    for (const id of foldersIn(root)) {
      for (const v of versionsIn(join(root, id), id)) {
        // Le premier dossier qui porte une version la garde, comme
        // `cardsOnDisk()` — un bac à sable passe devant le dépôt.
        if (seen.has(`${id}/${v}`)) continue;
        seen.add(`${id}/${v}`);
        found.push({ id, v, card: JSON.parse(readFileSync(join(root, id, `${v}.json`), 'utf8')) as Card });
      }
    }
  }
  return found.sort((one, two) => one.id.localeCompare(two.id) || one.v - two.v);
}

/** Les dossiers d'un dossier — rien du tout si le dossier n'est pas là. */
function foldersIn(root: string): readonly string[] {
  try {
    return readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

/** Les numéros de version d'une carte — et un fichier qui n'en est pas un se dit. */
function versionsIn(folder: string, id: CardId): readonly number[] {
  return readdirSync(folder)
    .filter((name) => name.endsWith(JSON_FILE))
    .map((name) => {
      const v = name.slice(0, -JSON_FILE.length);
      if (!/^[1-9][0-9]*$/.test(v)) throw new Error(`${id}/${name} is not a version: a version is a whole number`);
      return Number(v);
    });
}

const JSON_FILE = '.json';
