import { planAus } from './bildungsplan.js';

/**
 * @typedef {object} Textteil
 * @property {string} text
 * @property {string} [erklaerung] Definition, wenn der Teil ein Fachbegriff ist.
 */

/**
 * @typedef {object} Glossareintrag
 * @property {string} begriff
 * @property {string} definition
 * @property {string} [quelle] Stelle in der Quelle, bei Bildungsplänen, die sie nennen.
 */

/**
 * @typedef {object} Glossarabschnitt
 * @property {string} id Sprungziel, etwa aus dem Filter «Taxonomiestufe».
 * @property {string} titel
 * @property {string} [zusatz] Steht nach dem Titel in der Überschrift, nicht in der Seitenleiste.
 * @property {Glossareintrag[]} eintraege
 */

/** Schlüssel, unter dem Schreibweisen wie «Motion Design» und «Motiondesign» zusammenfallen. */
function schluessel(begriff) {
  return begriff.toLowerCase().replace(/[ -]/g, '');
}

/** Der Begriff ohne Abkürzung in Klammern: «User Experience (UX)» wird als «User Experience» gesucht. */
function kern(begriff) {
  return begriff.replace(/\s*\(.*\)$/, '');
}

// Der Bildungsplan führt die Begriffe nicht durchwegs geordnet.
const alphabetisch = (liste) => [...liste].sort((a, b) => a.begriff.localeCompare(b.begriff, 'de'));

/**
 * Glossar und Erkennung der Fachbegriffe für einen Bildungsplan.
 * @param {object} daten Inhalt von `daten/<id>.json`.
 */
export function begriffeAus(daten) {
  const fachbegriffe = daten.fachbegriffe ?? [];
  const stufen = daten.taxonomiestufen ?? [];

  /**
   * Fachbegriffe und Glossar der Berufsbildung alphabetisch, die Taxonomiestufen von K1 bis K6.
   * Abschnitte ohne Einträge fallen weg.
   * @type {Glossarabschnitt[]}
   */
  const glossar = [
    { id: 'fachbegriffe', titel: 'Fachbegriffe', eintraege: alphabetisch(fachbegriffe) },
    {
      id: 'taxonomiestufen',
      titel: 'Taxonomiestufen',
      zusatz: 'für Leistungsziele (nach Bloom)',
      eintraege: stufen.map((eintrag) => ({
        begriff: `${eintrag.kuerzel} ${eintrag.begriff}`,
        definition: eintrag.beschreibung,
      })),
    },
    { id: 'berufsbildung', titel: 'Berufsbildung', eintraege: alphabetisch(daten.berufsbildungsglossar ?? []) },
  ].filter((abschnitt) => abschnitt.eintraege.length > 0);

  const erklaerungen = new Map(fachbegriffe.map((eintrag) => [schluessel(kern(eintrag.begriff)), eintrag.definition]));

  // Längere Begriffe zuerst, damit «Corporate Design» nicht an einem kürzeren Begriff hängen bleibt.
  const varianten = fachbegriffe
    .map((eintrag) => kern(eintrag.begriff))
    .sort((a, b) => b.length - a.length)
    .map((begriff) => begriff.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]?'))
    .join('|');

  // Der Begriff muss als ganzes Wort stehen, darf aber eine Beugungsendung tragen:
  // «Briefings» und «Leitsystemen» zählen, «Layoutkonzept» und «Debriefing» (für «Briefing») nicht.
  const muster = varianten ? new RegExp(`(?<!\\p{L})(${varianten})(?:es|en|s|n|e)?(?!\\p{L})`, 'giu') : null;

  /**
   * Zerlegt einen Text in Abschnitte und versieht die Fachbegriffe mit ihrer Erklärung.
   * @param {string} text
   * @returns {Textteil[]}
   */
  function zerlege(text) {
    if (!muster) return [{ text }];
    const teile = [];
    let ende = 0;
    for (const treffer of text.matchAll(muster)) {
      if (treffer.index > ende) teile.push({ text: text.slice(ende, treffer.index) });
      teile.push({ text: treffer[0], erklaerung: erklaerungen.get(schluessel(treffer[1])) });
      ende = treffer.index + treffer[0].length;
    }
    if (ende < text.length) teile.push({ text: text.slice(ende) });
    return teile;
  }

  return { glossar, zerlege };
}

// Ohne Browser, etwa in den Tests, gilt die Vorgabe.
export const { glossar, zerlege } = begriffeAus(planAus(globalThis.location?.pathname ?? '/'));
