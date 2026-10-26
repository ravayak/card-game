/**
 * **Ce qui passe le proxy sans compte** — story 4.1.1.
 *
 * Une liste trop large ouvrirait des pages qui doivent rester derrière la
 * connexion ; trop étroite, et la table renvoie vers `/auth/login`. Les deux
 * sont vérifiés ici, chemin par chemin.
 */
import { describe, expect, it } from 'vitest';
import { TABLE, TABLE_ROUTE, isTheTable } from '../table-path';

describe('the paths that need no account', () => {
  it('are the table and its route, and nothing more', () => {
    expect(isTheTable(TABLE)).toBe(true);
    expect(isTheTable(TABLE_ROUTE)).toBe(true);
  });

  it('do not include the pages that stay behind the login', () => {
    for (const path of ['/', '/protected', '/auth/login', '/api/other']) {
      expect(isTheTable(path), path).toBe(false);
    }
  });

  /**
   * **Ce qui COMMENCE par ces mots ne passe pas** — relecture 4.1.1, constat 4.
   *
   * La première version écrivait `startsWith('/api/table')`, et ces quatre
   * chemins passaient sans session. Aucun n'existe aujourd'hui ; la première
   * route `/api/table-…` de l'Epic 5 serait passée en silence.
   */
  it('do not include a path that merely begins with the same words', () => {
    for (const path of ['/api/tablecloth', '/api/table-admin', '/api/table/x', '/tablecloth', '/table/x']) {
      expect(isTheTable(path), path).toBe(false);
    }
  });
});
