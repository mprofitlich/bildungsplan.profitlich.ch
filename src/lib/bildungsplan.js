import grafiker from '../../daten/grafiker.json';
import uxUiDesigner from '../../daten/ux-ui-designer.json';

/**
 * Alle Bildungspläne in der Reihenfolge des Menüs (ADR 0004). Der erste ist die Vorgabe und
 * liegt unter `/`, jeder weitere unter seiner Id. Der Server kennt dieselben Ids aus
 * `config/bildungsplaene.php`.
 */
export const PLAENE = [grafiker, uxUiDesigner];

/**
 * Bildungsplan zu einem Pfad: der, dessen Id der erste Abschnitt ist, sonst die Vorgabe.
 * @param {string} pfad etwa `location.pathname`
 * @returns {object} Die Daten aus `daten/<id>.json`.
 */
export function planAus(pfad) {
  const teil = pfad.split('/').filter(Boolean)[0];
  return PLAENE.slice(1).find((plan) => plan.id === teil) ?? PLAENE[0];
}

/**
 * @typedef {object} Ziel
 * Ein Leistungsziel (Grafiker) oder Leistungskriterium (UX/UI); im Code heissen beide Ziel.
 * @property {string} id Eindeutig, etwa `b1.1-schule` oder `a4.3`.
 * @property {string} nummer Nummer aus dem Bildungsplan, etwa `b1.1`.
 * @property {'betrieb' | 'schule'} [lernort] Fehlt bei Bildungsplänen ohne Lernorte.
 * @property {string} text
 * @property {number} [stufe] Taxonomiestufe 1–6; fehlt bei Bildungsplänen ohne Taxonomiestufen.
 * @property {number} seite Seite in der Quelle.
 * @property {string} kompetenz Id der Handlungskompetenz, etwa `b1`.
 * @property {string} bereich Id des Handlungskompetenzbereichs, etwa `b`.
 */

/**
 * @typedef {object} Filter
 * @property {string} [suche] Freitext; alle Wörter müssen vorkommen.
 * @property {string} [lernort] `betrieb`, `schule` oder leer für beide.
 * @property {number[]} [stufen] Leer bedeutet alle Taxonomiestufen.
 * @property {string[]} [bereiche] Leer bedeutet alle Bereiche.
 * @property {string[]} [phasen] Ids von Arbeitsphasen; leer bedeutet alle. Eine
 *   Handlungskompetenz mit mehreren Phasen zählt zu jeder davon.
 * @property {'bildungsplan' | 'broschuere'} [fassung] Wortlaut, in dem Suche und
 *   Taxonomiestufe geprüft werden; Vorgabe ist der Bildungsplan.
 */

/**
 * @typedef {object} Herausforderung
 * @property {string} id etwa `empathie-2`
 * @property {string} text
 * @property {string[]} bereiche Bereiche, die die Quelle ankreuzt.
 * @property {string} haltung Id der Haltung.
 */

/**
 * Die beiden Fassungen des Grafiker-Bildungsplans: der offizielle Bildungsplan von SGD und SGV
 * und die Broschüre zum «Graphic Design Workflow».
 */
const ALLE_FASSUNGEN = [
  { id: 'broschuere', name: 'Graphic Design Workflow' },
  { id: 'bildungsplan', name: 'SGD/SGV' },
];

/**
 * Liefert ein Leistungsziel oder eine Handlungskompetenz im Wortlaut einer
 * Fassung. Die Broschüre überschreibt nur die Felder, in denen sie abweicht.
 * @template {{ broschuere?: object }} T
 * @param {T} objekt
 * @param {'bildungsplan' | 'broschuere'} fassung
 * @returns {T}
 */
export function wortlaut(objekt, fassung) {
  return fassung === 'broschuere' && objekt.broschuere ? { ...objekt, ...objekt.broschuere } : objekt;
}

/**
 * Vereinheitlicht Text für den Vergleich: Kleinschreibung, Umlaute ohne Punkte.
 * @param {string} text
 * @returns {string}
 */
export function normalisiere(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss');
}

/**
 * Baut aus den Daten eines Bildungsplans alles, was die Ansichten davon brauchen. Was ein
 * Bildungsplan nicht kennt – Lernorte, Taxonomiestufen, Arbeitsphasen, Fassungen, Haltungen –,
 * ist eine leere Liste.
 * @param {object} daten Inhalt von `daten/<id>.json`.
 */
export function erstelle(daten) {
  const bereiche = daten.bereiche.map((bereich) => ({
    ...bereich,
    handlungskompetenzen: bereich.handlungskompetenzen.map((kompetenz) => ({
      ...kompetenz,
      arbeitsphasen: kompetenz.arbeitsphasen ?? [],
      leistungsziele: kompetenz.leistungsziele ?? kompetenz.leistungskriterien,
    })),
  }));
  // Die Wegleitung UX/UI spricht von Leistungskriterien; die Datei folgt ihr im Namen des Felds.
  const kriterienStattZiele = Boolean(daten.bereiche[0].handlungskompetenzen[0].leistungskriterien);

  const kompetenzen = bereiche.flatMap((bereich) =>
    bereich.handlungskompetenzen.map((kompetenz) => ({ ...kompetenz, bereich: bereich.id })),
  );

  /** @type {Ziel[]} */
  const ziele = kompetenzen.flatMap((kompetenz) =>
    kompetenz.leistungsziele.map((ziel) => ({ ...ziel, kompetenz: kompetenz.id, bereich: kompetenz.bereich })),
  );

  const zielNachId = new Map(ziele.map((ziel) => [ziel.id, ziel]));
  const kompetenzNachId = new Map(kompetenzen.map((kompetenz) => [kompetenz.id, kompetenz]));
  const position = new Map(ziele.map((ziel, index) => [ziel.id, index]));

  const fassungen = ziele.some((ziel) => ziel.broschuere) ? ALLE_FASSUNGEN : [];
  const lernorte = daten.lernorte ?? [];

  /** Suchtext je Fassung, nach Id des Leistungsziels. */
  const suchtext = Object.fromEntries(
    ALLE_FASSUNGEN.map(({ id: fassung }) => [
      fassung,
      new Map(
        ziele.map((ziel) => {
          const z = wortlaut(ziel, fassung);
          const k = wortlaut(kompetenzNachId.get(ziel.kompetenz), fassung);
          return [ziel.id, normalisiere(`${z.nummer} ${z.text} ${k.titel} ${k.beschreibung ?? ''}`)];
        }),
      ),
    ]),
  );

  const haltungen = daten.haltungen ?? [];
  /** @type {Herausforderung[]} */
  const herausforderungen = haltungen.flatMap((haltung) =>
    haltung.herausforderungen.map((eintrag) => ({ ...eintrag, haltung: haltung.id })),
  );
  const herausforderungNachId = new Map(herausforderungen.map((eintrag) => [eintrag.id, eintrag]));

  return {
    /** Id und Name des Bildungsplans, etwa `ux-ui-designer` und «UX/UI-Designer FA». */
    plan: { id: daten.id, name: daten.name },

    /** Titel, Stand und Datei der Quelle; bei undatierter Quelle `stand: null` und `abgerufen`. */
    quelle: daten.quelle,

    /** Wie die Quelle die unterste Ebene nennt; `kurz` für knappe Beschriftungen. */
    begriff: kriterienStattZiele
      ? { einzahl: 'Leistungskriterium', mehrzahl: 'Leistungskriterien', dativ: 'Leistungskriterien', kurz: 'Kriterien' }
      : { einzahl: 'Leistungsziel', mehrzahl: 'Leistungsziele', dativ: 'Leistungszielen', kurz: 'Ziele' },

    /** Beispiel im leeren Suchfeld, etwa «Moodboard oder b1.1». */
    suchbeispiel: daten.suchbeispiel,

    /**
     * Anfang des Satzes, den jedes Ziel fortsetzt, etwa «UX/UI-Designer sind fähig,»; leer, wenn
     * die Ziele für sich stehen.
     */
    satzanfang: daten.satzanfang ?? '',

    // Die Ostereier spielen mit Begriffen aus dem Grafikatelier; bei UX/UI gibt es keine.
    ostereier: daten.id === 'grafiker',

    /** Die Handlungskompetenzbereiche in der Reihenfolge der Quelle. */
    bereiche,

    /** Die Taxonomiestufen K1 bis K6 mit Begriff und Beschreibung. */
    taxonomiestufen: daten.taxonomiestufen ?? [],

    /** Die Arbeitsphasen des «Graphic Design Workflow» mit ihrer Farbe. */
    arbeitsphasen: daten.arbeitsphasen ?? [],

    /** Die Lernorte. */
    lernorte,

    /** Fassungen zur Wahl; leer, wenn es nur den Wortlaut der Quelle gibt. */
    fassungen,

    /** Die Beurteilungskriterien eines Kurses mit ihrer Bezeichnung. */
    beurteilungskriterien: daten.beurteilungskriterien,

    /** Fachbegriffe und Glossar der Berufsbildung, je mit `begriff` und `definition`, bei UX/UI auch `quelle`. */
    fachbegriffe: daten.fachbegriffe ?? [],
    berufsbildungsglossar: daten.berufsbildungsglossar ?? [],

    /** Die Haltungen, je mit ihren Herausforderungen. */
    haltungen,

    /** Alle Herausforderungen, je mit der Id ihrer Haltung. */
    herausforderungen,

    /** Alle Handlungskompetenzen, je mit der Id ihres Bereichs. */
    kompetenzen,

    /** Alle Leistungsziele in der Reihenfolge der Quelle. */
    ziele,

    /**
     * Sucht ein Leistungsziel anhand seiner Id.
     * @param {string} id
     * @returns {Ziel | undefined}
     */
    ziel(id) {
      return zielNachId.get(id);
    },

    /**
     * Sucht eine Handlungskompetenz anhand ihrer Id.
     * @param {string} id
     * @returns {object | undefined}
     */
    kompetenz(id) {
      return kompetenzNachId.get(id);
    },

    /**
     * Sucht eine Herausforderung anhand ihrer Id.
     * @param {string} id
     * @returns {Herausforderung | undefined}
     */
    herausforderung(id) {
      return herausforderungNachId.get(id);
    },

    /**
     * Liefert die Bezeichnung eines Lernorts.
     * @param {string} id `betrieb` oder `schule`.
     * @returns {string}
     */
    lernortName(id) {
      return lernorte.find((lernort) => lernort.id === id)?.name ?? id;
    },

    /**
     * Liefert das Leistungsziel mit derselben Nummer am anderen Lernort.
     * @param {Ziel} ziel
     * @returns {Ziel | undefined} `undefined`, wenn die Nummer nur an einem Lernort vorkommt.
     */
    gegenstueck(ziel) {
      if (!ziel.lernort) return undefined;
      const anderer = ziel.lernort === 'betrieb' ? 'schule' : 'betrieb';
      return zielNachId.get(`${ziel.nummer}-${anderer}`);
    },

    /**
     * Schränkt eine Liste von Leistungszielen ein. Die Kriterien werden verknüpft.
     * @param {Ziel[]} liste
     * @param {Filter} filter
     * @returns {Ziel[]}
     */
    filtere(liste, { suche = '', lernort = '', stufen = [], bereiche = [], phasen = [], fassung = 'bildungsplan' } = {}) {
      const woerter = normalisiere(suche).split(/\s+/).filter(Boolean);
      return liste.filter(
        (ziel) =>
          (lernort === '' || ziel.lernort === lernort) &&
          (stufen.length === 0 || stufen.includes(wortlaut(ziel, fassung).stufe)) &&
          (bereiche.length === 0 || bereiche.includes(ziel.bereich)) &&
          (phasen.length === 0 ||
            kompetenzNachId.get(ziel.kompetenz).arbeitsphasen.some((phase) => phasen.includes(phase))) &&
          woerter.every((wort) => suchtext[fassung].get(ziel.id).includes(wort)),
      );
    },

    /**
     * Prüft, ob ein Suchwort im Leistungsziel selbst steht, also in Nummer oder
     * Text und nicht nur in Titel oder Beschreibung seiner Handlungskompetenz.
     * @param {Ziel} ziel
     * @param {string} suche
     * @param {'bildungsplan' | 'broschuere'} [fassung]
     * @returns {boolean}
     */
    imZiel(ziel, suche, fassung = 'bildungsplan') {
      const z = wortlaut(ziel, fassung);
      const text = normalisiere(`${z.nummer} ${z.text}`);
      return normalisiere(suche)
        .split(/\s+/)
        .filter(Boolean)
        .some((wort) => text.includes(wort));
    },

    /**
     * Bringt Leistungsziele in die Reihenfolge der Quelle und fasst sie
     * nach Handlungskompetenz zusammen.
     * @param {Ziel[]} liste
     * @returns {{ kompetenz: object, ziele: Ziel[] }[]}
     */
    gruppiere(liste) {
      const gruppen = new Map();
      const sortiert = [...liste].sort((a, b) => position.get(a.id) - position.get(b.id));
      for (const ziel of sortiert) {
        if (!gruppen.has(ziel.kompetenz)) {
          gruppen.set(ziel.kompetenz, { kompetenz: kompetenzNachId.get(ziel.kompetenz), ziele: [] });
        }
        gruppen.get(ziel.kompetenz).ziele.push(ziel);
      }
      return [...gruppen.values()];
    },

    /**
     * Findet Fachbegriffe, die zur Suche passen.
     * @param {string} suche
     * @returns {{ begriff: string, definition: string }[]}
     */
    findeFachbegriffe(suche) {
      const gesucht = normalisiere(suche.trim());
      // Kürzere Eingaben träfen fast jeden Begriff.
      if (gesucht.length < 3) return [];
      return (daten.fachbegriffe ?? []).filter((eintrag) => normalisiere(eintrag.begriff).includes(gesucht));
    },
  };
}

// Ohne Browser, etwa in den Tests, gilt die Vorgabe.
const aktuell = erstelle(planAus(globalThis.location?.pathname ?? '/'));

export const {
  plan,
  quelle,
  begriff,
  suchbeispiel,
  satzanfang,
  ostereier,
  bereiche,
  taxonomiestufen,
  arbeitsphasen,
  lernorte,
  fassungen,
  beurteilungskriterien,
  fachbegriffe,
  berufsbildungsglossar,
  haltungen,
  herausforderungen,
  kompetenzen,
  ziele,
  ziel,
  kompetenz,
  herausforderung,
  lernortName,
  gegenstueck,
  filtere,
  imZiel,
  gruppiere,
  findeFachbegriffe,
} = aktuell;
