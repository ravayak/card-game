import { describe, expect, it } from 'vitest';

import { fill } from './message';

/**
 * ⚠️ **La langue d'essai à trois formes est ici, et nulle part ailleurs.**
 *
 * Le russe distingue `one`, `few` et `many` — « 1 жетон », « 2 жетона »,
 * « 5 жетонов ». C'est ce qui prouve que le pluriel n'est pas un `n > 1 ? …`
 * déguisé. Elle **n'entre pas dans `LANGUAGES`** *(story 4.1.6, tranché le
 * 2026-11-03)* : la liste du jeu n'y porte que des langues complètes, et
 * personne n'a à traduire 39 cartes en russe pour éprouver un pluriel.
 */
const THREE_FORMS = new Intl.PluralRules('ru-RU');
const FRENCH = new Intl.PluralRules('fr-FR');

describe('a template with no hole', () => {
  it('is handed back as it stands', () => {
    expect(fill('rien à remplir')).toBe('rien à remplir');
  });
});

describe('a named hole', () => {
  it('takes the value, and keeps what is written around it', () => {
    expect(fill('la cible {n} gagne un jeton', { n: 2 })).toBe('la cible 2 gagne un jeton');
  });

  it('is printed as it stands when nothing was given for it', () => {
    // Un trou sans valeur est une faute d'écriture : elle doit se **voir**,
    // pas se taire. Et elle ne doit pas abattre la carte.
    expect(fill('la cible {n}', {})).toBe('la cible {n}');
  });

  it('fills the same hole twice', () => {
    expect(fill('{a} puis {a}', { a: 'x' })).toBe('x puis x');
  });
});

describe('a plural', () => {
  it('reads the language’s own categories, three of them in Russian', () => {
    const template = '{count, plural, one {# жетон} few {# жетона} many {# жетонов} other {# жетона}}';

    expect(fill(template, { count: 1 }, THREE_FORMS)).toBe('1 жетон');
    expect(fill(template, { count: 2 }, THREE_FORMS)).toBe('2 жетона');
    expect(fill(template, { count: 5 }, THREE_FORMS)).toBe('5 жетонов');
  });

  it('is not a « n > 1 » in disguise — the same template says something else in French', () => {
    const template = '{count, plural, one {# jeton} few {# JAMAIS} many {# JAMAIS} other {# jetons}}';

    expect(fill(template, { count: 2 }, FRENCH)).toBe('2 jetons');
    expect(fill(template, { count: 2 }, THREE_FORMS)).toBe('2 JAMAIS');
  });

  it('prefers an exact count over the category', () => {
    const template = '{count, plural, =0 {personne} one {une pièce} other {# pièces}}';

    expect(fill(template, { count: 0 }, FRENCH)).toBe('personne');
    expect(fill(template, { count: 1 }, FRENCH)).toBe('une pièce');
  });

  it('falls back to other when the category has no branch', () => {
    expect(fill('{count, plural, other {# pièces}}', { count: 1 }, FRENCH)).toBe('1 pièces');
  });

  it('says nothing at all when even other is missing', () => {
    expect(fill('{count, plural, one {une}}', { count: 7 }, FRENCH)).toBe('');
  });

  it('counts the English way when no language was handed in', () => {
    const template = '{count, plural, one {un jeton} other {# jetons}}';

    expect(fill(template, { count: 1 })).toBe('un jeton');
    expect(fill(template, { count: 3 })).toBe('3 jetons');
  });
});

describe('a select', () => {
  const template = '{gender, select, f {choisie} other {choisi}}';

  it('takes the branch the value names', () => {
    expect(fill(template, { gender: 'f' })).toBe('choisie');
  });

  it('takes other when no branch matches', () => {
    expect(fill(template, { gender: 'm' })).toBe('choisi');
  });

  it('says nothing when there is no other to fall back on', () => {
    expect(fill('{gender, select, f {choisie}}', { gender: 'm' })).toBe('');
  });
});

describe('a template inside a template', () => {
  it('fills the branch that was chosen, holes and all', () => {
    const template = '{count, plural, one {la cible {n}} other {les {count} cibles}}';

    expect(fill(template, { count: 1, n: 3 }, FRENCH)).toBe('la cible 3');
    expect(fill(template, { count: 2, n: 3 }, FRENCH)).toBe('les 2 cibles');
  });
});

describe('a template written wrong', () => {
  it('prints an unclosed brace as it stands, rather than taking the card down', () => {
    expect(fill('la cible {n')).toBe('la cible {n');
  });

  it('prints a kind it does not know as it stands', () => {
    expect(fill('{when, date, short {x}}', { when: 1 })).toBe('{when, date, short {x}}');
  });

  it('ignores a branch whose brace never closes', () => {
    expect(fill('{count, plural, one {une', { count: 1 }, FRENCH)).toBe('{count, plural, one {une');
  });

  it('ignores an option list that holds no branch at all', () => {
    expect(fill('{count, plural, rien}', { count: 1 }, FRENCH)).toBe('');
  });

  it('skips a branch with no key before it', () => {
    expect(fill('{count, plural, {sans clé} other {bon}}', { count: 1 }, FRENCH)).toBe('bon');
  });
});
