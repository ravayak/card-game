/**
 * **Ce qui passe le proxy sans compte** — story 4.1.1.
 *
 * Une liste trop large ouvrirait des pages qui doivent rester derrière la
 * connexion ; trop étroite, et la simulation renvoie vers `/auth/login`. Les deux
 * sont vérifiés ici, chemin par chemin.
 */
import { describe, expect, it } from 'vitest';
import { SIMULATION, SIMULATION_ROUTE, isTheSimulation } from '../simulation-path';

describe('the paths that need no account', () => {
  it('are the simulation and its route, and nothing more', () => {
    expect(isTheSimulation(SIMULATION)).toBe(true);
    expect(isTheSimulation(SIMULATION_ROUTE)).toBe(true);
  });

  it('do not include the pages that stay behind the login', () => {
    for (const path of ['/', '/protected', '/auth/login', '/api/other']) {
      expect(isTheSimulation(path), path).toBe(false);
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
    for (const path of ['/api/simulations', '/api/simulation-admin', '/api/simulation/x', '/simulations', '/simulation/x']) {
      expect(isTheSimulation(path), path).toBe(false);
    }
  });
});
