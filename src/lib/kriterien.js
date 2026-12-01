import { beurteilungskriterien } from './bildungsplan.js';

// Die Schlüssel prüft auch der Server (config/bildungsplaene.php); ein Test vergleicht beide.

/**
 * Die Beurteilungskriterien eines Kurses im gewählten Bildungsplan. Die Bezeichnungen sind fest,
 * den Text dazu schreibt die Lehrperson für jeden Kurs selbst.
 * @type {{ id: string, name: string }[]}
 */
export const KRITERIEN = beurteilungskriterien;

/**
 * Alle Kriterien mit Text, fehlende leer; unbekannte Schlüssel fallen weg. Kurse und
 * Sicherungen von vor den Kriterien haben keine.
 * @param {Record<string, unknown> | null | undefined} kriterien
 * @returns {Record<string, string>}
 */
export function kriterienVon(kriterien) {
  return Object.fromEntries(
    KRITERIEN.map(({ id }) => [id, typeof kriterien?.[id] === 'string' ? kriterien[id] : '']),
  );
}
