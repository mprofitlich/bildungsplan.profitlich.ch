import { ziel } from './bildungsplan.js';

/**
 * Zählt die Leistungsziele aller Kurse je Handlungskompetenz. Ein Ziel, das in drei Kursen
 * vorkommt, zählt dreimal (ADR 0002); unbekannte Ids zählen nicht.
 * @param {{ ziele: string[] }[]} kurse
 * @returns {Record<string, number>} Anzahl je Id der Handlungskompetenz.
 */
export function summeJeKompetenz(kurse) {
  /** @type {Record<string, number>} */
  const summe = {};
  for (const id of kurse.flatMap((kurs) => kurs.ziele)) {
    const gefunden = ziel(id);
    if (gefunden) summe[gefunden.kompetenz] = (summe[gefunden.kompetenz] ?? 0) + 1;
  }
  return summe;
}

/**
 * Zählt, in wie vielen Kursen jede Herausforderung gewählt ist; nicht gewählte zählen null,
 * damit Lücken im Curriculum sichtbar werden.
 * @param {{ herausforderungen?: string[] }[]} kurse
 * @param {{ id: string }[]} alle Alle Herausforderungen des Bildungsplans.
 * @returns {Record<string, number>} Anzahl Kurse je Id der Herausforderung.
 */
export function kurseJeHerausforderung(kurse, alle) {
  return Object.fromEntries(
    alle.map(({ id }) => [id, kurse.filter((kurs) => kurs.herausforderungen?.includes(id)).length]),
  );
}
