import { describe, expect, it } from 'vitest';
import { begriffeAus, glossar, zerlege } from './begriffe.js';
import { planAus } from './bildungsplan.js';

const begriffe = (text) => zerlege(text).filter((teil) => teil.erklaerung).map((teil) => teil.text);

it('lässt Text ohne Fachbegriff in einem Stück', () => {
  expect(zerlege('bestimmen den Zeitaufwand.')).toEqual([{ text: 'bestimmen den Zeitaufwand.' }]);
});

it('setzt die Teile wieder zum ganzen Text zusammen', () => {
  const text = 'erstellen ein Moodboard und ein Storyboard.';
  const teile = zerlege(text);
  expect(teile.map((teil) => teil.text).join('')).toBe(text);
  expect(teile[1]).toEqual({
    text: 'Moodboard',
    erklaerung: expect.stringContaining('Collage aus Bildern'),
  });
});

it('erkennt gebeugte Formen', () => {
  expect(begriffe('Wirkung von Moodboards in Leitsystemen und Briefings')).toEqual([
    'Moodboards',
    'Leitsystemen',
    'Briefings',
  ]);
});

it('erkennt Begriffe aus zwei Wörtern, auch zusammengeschrieben', () => {
  expect(begriffe('Corporate Identity und Corporate Design, Animation und Motiondesign')).toEqual([
    'Corporate Identity',
    'Corporate Design',
    'Motiondesign',
  ]);
});

it('lässt Zusammensetzungen und längere Wörter unberührt', () => {
  expect(begriffe('Layoutkonzepte, Portfolioformen und Schullayout')).toEqual([]);
});

it('ordnet Debriefing und Selbstmarketing dem eigenen Begriff zu', () => {
  const teile = zerlege('Debriefing und Selbstmarketing').filter((teil) => teil.erklaerung);
  expect(teile[0].erklaerung).toContain('Nachbereitung');
  expect(teile[1].erklaerung).toContain('eigene Person');
});

const abschnitt = (id) => glossar.find((a) => a.id === id).eintraege.map((e) => e.begriff);

it('führt die Taxonomiestufen in ihrer Folge statt alphabetisch', () => {
  expect(abschnitt('taxonomiestufen')).toEqual([
    'K1 Wissen',
    'K2 Verstehen',
    'K3 Anwenden',
    'K4 Analyse',
    'K5 Synthese',
    'K6 Beurteilen',
  ]);
});

it('führt Fachbegriffe und Berufsbildung alphabetisch', () => {
  const fachbegriffe = abschnitt('fachbegriffe');
  const berufsbildung = abschnitt('berufsbildung');
  expect(fachbegriffe.slice(0, 3)).toEqual(['Akquisition', 'Animationskonzept', 'Briefing']);
  expect(fachbegriffe).toHaveLength(21);
  // Umlaute stehen beim Grundbuchstaben, nicht am Ende.
  expect(berufsbildung.indexOf('Überbetriebliche Kurse (üK)')).toBeLessThan(berufsbildung.indexOf('Verbundpartnerschaft'));
  expect(berufsbildung).toHaveLength(25);
});

describe('Begriffe von UX/UI-Designer FA', () => {
  const ux = begriffeAus(planAus('/ux-ui-designer'));
  const erkannt = (text) => ux.zerlege(text).filter((teil) => teil.erklaerung).map((teil) => teil.text);

  it('sucht Begriffe ohne die Abkürzung in Klammern', () => {
    expect(erkannt('die User Experience prüfen')).toEqual(['User Experience']);
    // «UX» allein wäre in jedem «UX/UI-Designer» ein Treffer.
    expect(erkannt('UX/UI-Designer sind fähig')).toEqual([]);
  });

  it('erkennt Mehrzahl und Begriffe aus zwei Wörtern', () => {
    expect(erkannt('Wireframes und User Journeys in einem Content Audit')).toEqual(['Wireframes', 'User Journeys', 'Content Audit']);
  });

  it('hat kein Glossar der Taxonomiestufen', () => {
    expect(ux.glossar.map((abschnitt) => abschnitt.id)).toEqual(['fachbegriffe', 'berufsbildung']);
  });
});
