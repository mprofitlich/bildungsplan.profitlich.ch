import { describe, expect, it } from 'vitest';
import { ziel } from './bildungsplan.js';
import { kurseJeHerausforderung, summeJeKompetenz } from './curriculum.js';

describe('kurseJeHerausforderung', () => {
  it('zählt Kurse je Herausforderung und führt nicht gewählte mit null', () => {
    const alle = [{ id: 'team-1' }, { id: 'team-2' }];
    const kurse = [{ herausforderungen: ['team-1'] }, { herausforderungen: ['team-1'] }, {}];
    expect(kurseJeHerausforderung(kurse, alle)).toEqual({ 'team-1': 2, 'team-2': 0 });
  });
});

describe('summeJeKompetenz', () => {
  it('zählt ein Ziel in mehreren Kursen mehrfach', () => {
    const kompetenz = ziel('a1.1-schule').kompetenz;
    const summe = summeJeKompetenz([{ ziele: ['a1.1-schule'] }, { ziele: ['a1.1-schule', 'a1.1-betrieb'] }]);
    expect(summe[kompetenz]).toBe(3);
  });

  it('trennt nach Handlungskompetenz und übergeht unbekannte Ids', () => {
    const summe = summeJeKompetenz([{ ziele: ['a1.1-schule', 'g3.3-schule', 'gibt-es-nicht'] }]);
    expect(Object.values(summe)).toEqual([1, 1]);
  });
});
