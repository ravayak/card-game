/**
 * **Ce qui passe le proxy sans compte** — story 4.1.1, élargi à l'index des
 * cartes à la 4.1.5.
 *
 * Une liste trop large ouvrirait des pages qui doivent rester derrière la
 * connexion ; trop étroite, et la simulation renvoie vers `/auth/login`. Les deux
 * sont vérifiés ici, chemin par chemin.
 */
import { describe, expect, it } from 'vitest';
import { CARDS, OPEN_TO_ALL, SIMULATION, SIMULATION_ROUTE, needsNoAccount } from '../no-account';

describe('the paths that need no account', () => {
  it('are the simulation, its route and the index of the cards, and nothing more', () => {
    expect(needsNoAccount(SIMULATION)).toBe(true);
    expect(needsNoAccount(SIMULATION_ROUTE)).toBe(true);
    // ⚠️ **Sans celui-ci, la page des cartes renvoie vers `/auth/login`** : le
    // proxy du modèle Supabase redirige tout ce qui n'est pas exempté (4.1.5).
    expect(needsNoAccount(CARDS)).toBe(true);
    expect(OPEN_TO_ALL).toHaveLength(3);
  });

  it('do not include the pages that stay behind the login', () => {
    for (const path of ['/', '/protected', '/auth/login', '/api/other']) {
      expect(needsNoAccount(path), path).toBe(false);
    }
  });

  /**
   * **Ce qui COMMENCE par ces mots ne passe pas** — relecture 4.1.1, constat 4.
   *
   * La première version écrivait `startsWith('/api/simulation')`, et ces quatre
   * chemins passaient sans session. Aucun n'existe aujourd'hui ; la première
   * route `/api/simulation-…` de l'Epic 5 serait passée en silence.
   */
  it('do not include a path that merely begins with the same words', () => {
    for (const path of [
      '/api/simulations',
      '/api/simulation-admin',
      '/api/simulation/x',
      '/simulations',
      '/simulation/x',
      '/cards/archer',
      '/cardsx',
    ]) {
      expect(needsNoAccount(path), path).toBe(false);
    }
  });
});
