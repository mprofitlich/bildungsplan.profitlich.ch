# Datenbasis

Jeder Bildungsplan hat eine eigene Datei unter `daten/` ([ADR 0004](adr/0004-mehrere-bildungsplaene.md)). Alle Ansichten lesen aus diesen Dateien; der Wortlaut eines Leistungsziels oder Leistungskriteriums stammt immer von hier.

| Datei | Bildungsplan |
| --- | --- |
| `daten/grafiker.json` | Grafikerin/Grafiker EFZ |
| `daten/ux-ui-designer.json` | UX/UI-Designer FA, siehe [unten](#uxui-designer-fa) |

## Grafikerin/Grafiker EFZ

### Quellen

| Datei | Rolle |
| --- | --- |
| `quellen/grafiker-in-efz_bildungsplan.pdf` | Stammquelle: offizieller Bildungsplan des SBFI vom 1. Januar 2023 (Berufsnummer 90306). Liefert Nummern, Wortlaut, Lernort, K-Stufen, Fachbegriffe und Glossar. |
| `quellen/BiPla_Lernziele_230204.pdf` | Broschüre von Tobias Klauser und Felix Pfäffli zum [«Graphic Design Workflow»](https://graphicdesignworkflow.ch/). Liefert die Arbeitsphase je Handlungskompetenz und ihre Abweichungen vom Wortlaut. |

Die Datenbasis folgt dem offiziellen Bildungsplan. Wo die Broschüre abweicht, steht ihr Wert zusätzlich im Feld `broschuere`. Was an beiden Quellen korrigiert ist und worin sie sich unterscheiden, steht in [abweichungen.md](abweichungen.md). Im Tool heissen die beiden Fassungen «SGD/SGV» und «Graphic Design Workflow». Die gewählte Fassung gilt für die Ansichten «Kompetenzen», «Übersicht», «Meine Kurse» und den Kurs.

### Umfang

| | Anzahl |
| --- | --- |
| Handlungskompetenzbereiche (a–g) | 7 |
| Handlungskompetenzen | 33 |
| Leistungsziele | 357 |
| davon Betrieb | 153 |
| davon Berufsfachschule | 204 |
| Nummern an beiden Lernorten | 125 |
| Nummern an nur einem Lernort | 107 |
| Fachbegriffe (Anhang 2) | 21 |
| Einträge im Glossar der Berufsbildung | 25 |

Verteilung der Taxonomiestufen:

| | K1 | K2 | K3 | K4 | K5 | K6 |
| --- | --- | --- | --- | --- | --- | --- |
| Betrieb | 0 | 1 | 39 | 40 | 53 | 20 |
| Berufsfachschule | 9 | 59 | 53 | 46 | 29 | 8 |
| Total | 9 | 60 | 92 | 86 | 82 | 28 |

### Aufbau

```txt
id, name                grafiker, Grafikerin/Grafiker EFZ
suchbeispiel            Beispiel im leeren Suchfeld
beurteilungskriterien[] id, name (Konvention des Tools, nicht aus dem Bildungsplan)
quelle                  Titel, Stand, Berufsnummer, Dateinamen
lernorte[]              id (betrieb | schule), name
taxonomiestufen[]       stufe (1–6), kuerzel, begriff, beschreibung
arbeitsphasen[]         id, name, farbe (die fünf Phasen des «Graphic Design Workflow»)
bereiche[]              id (a–g), titel
  handlungskompetenzen[]  id (a1 …), titel, beschreibung, arbeitsphasen[], seite, broschuere?
    leistungsziele[]        id, nummer, lernort, text, stufe, seite, broschuere?
fachbegriffe[]          begriff, definition
berufsbildungsglossar[] begriff, definition
```

- `nummer` ist die Nummer aus dem Bildungsplan, etwa `b1.1`. Sie ist nicht eindeutig: Dieselbe Nummer steht oft an beiden Lernorten und bezeichnet dann die aufeinander abgestimmten Ziele.
- `id` ist eindeutig und setzt sich aus Nummer und Lernort zusammen, etwa `b1.1-betrieb` und `b1.1-schule`.
- `text` setzt den Satzanfang «Grafikerinnen und Grafiker …» fort und endet mit einem Punkt. Die K-Stufe steht nicht im Text, sondern in `stufe`.
- `seite` verweist auf die Seite im offiziellen Bildungsplan.
- `broschuere` enthält nur die Felder, in denen die Broschüre abweicht, etwa `{ "nummer": "c3.2" }`. Ohne Abweichung fehlt das Feld. `stufe` kann dort `null` sein: Die Broschüre führt g1.1 Betrieb ohne K-Stufe.
- `arbeitsphasen` einer Handlungskompetenz enthält die Ids ihrer Phasen. 31 Handlungskompetenzen gehören zu einer Phase; a4 gehört zu Vorbereitung, Entwicklung und Ausführung, g1 zu Vorbereitung, Entwicklung, Ausführung und Produktion.

### Arbeitsphasen

Die Broschüre kennzeichnet jede Seite mit einer Farbmarke am Seitenrand und nennt die Phase in derselben Farbe im Seitenkopf. Seiten mit der Bezeichnung «Mehrere Arbeitsphasen» tragen mehrere Marken. Die Farbwerte sind die RGB-Werte aus dem PDF.

| Phase | Farbe | Handlungskompetenzen |
| --- | --- | --- |
| Vorbereitung | `#ef3fa9` | a1, a2, a3, a4, b1, g1 |
| Entwicklung | `#009fe3` | a4, b2–b5, c1–c3, d1–d3, e1–e9, g1 |
| Ausführung | `#00ae41` | a4, f1–f4, g1 |
| Produktion | `#783cbd` | f5, g1 |
| Abschluss | `#fe5000` | a5, g2, g3 |

## UX/UI-Designer FA

### Quellen

| Datei | Rolle |
| --- | --- |
| `quellen/ux-ui-designer_wegleitung.pdf` | Stammquelle: Wegleitung zur Prüfungsordnung, undatiert, abgerufen am 30. November 2026. Liefert Bereiche, Handlungskompetenzen, Leistungskriterien, Haltungen und Herausforderungen (Anhang, S. 7–20). |
| `quellen/ux-ui-designer_pruefungsordnung.pdf` | Prüfungsordnung vom 16. Mai 2022. Liefert Begriffe für das Glossar. |
| `quellen/ux-ui-designer_merkblatt_projektarbeit.pdf` | Merkblatt «Projektarbeit, Präsentation und Fachgespräch», undatiert. Liefert die Beurteilungskriterien und Begriffe für das Glossar. |

Fachbegriffe und Glossar enthalten nur, was diese drei Dokumente selbst erklären; jeder Eintrag nennt seine Stelle. Korrekturen und Konventionen: [abweichungen.md](abweichungen.md#3-uxui-designer-fa).

### Umfang

| | Anzahl |
| --- | --- |
| Handlungskompetenzbereiche (a–d) | 4 |
| Handlungskompetenzen | 20 |
| Leistungskriterien | 95 |
| Haltungen | 8 |
| Herausforderungen | 20 |
| Fachbegriffe | 8 |
| Einträge im Glossar der Berufsbildung | 17 |

Lernorte, Taxonomiestufen, Arbeitsphasen und eine zweite Fassung kennt die Wegleitung nicht; die Datei hat diese Felder nicht.

### Aufbau

```txt
id, name                  ux-ui-designer, UX/UI-Designer FA
suchbeispiel              Beispiel im leeren Suchfeld
quelle                    Titel, Stand, Abrufdatum, Datei, weitere[] (Prüfungsordnung, Merkblatt)
satzanfang                «UX/UI-Designer sind fähig,»
beurteilungskriterien[]   id, name
bereiche[]                id (a–d), titel, beschreibung, kontext, seite
  handlungskompetenzen[]    id (a1 …), titel, ergaenzung[], seite
    leistungskriterien[]      id, nummer, text, seite
haltungen[]               id, name
  herausforderungen[]       id, text, bereiche[]
fachbegriffe[]            begriff, definition, quelle
berufsbildungsglossar[]   begriff, definition, quelle
```

- `id` und `nummer` eines Leistungskriteriums sind gleich, etwa `a4.3`; vergeben vom Tool, siehe [abweichungen.md](abweichungen.md#konventionen-des-tools).
- `text` setzt den `satzanfang` fort und endet ohne Punkt, wie in der Wegleitung. Der Satzanfang steht im klebenden Kopf jeder Handlungskompetenz über ihren Leistungskriterien.
- `beschreibung` und `kontext` gehören zum Bereich, nicht zur Handlungskompetenz. Absätze sind durch eine Leerzeile getrennt.
- `ergaenzung` enthält die Stichworte der Spalte «Ergänzung zu Handlungskompetenzen», etwa «Statistik» bei a2; meist leer.
- `bereiche` einer Herausforderung nennt die Bereiche, die die Wegleitung auf S. 20 ankreuzt. Gewählt wird sie im Kurs unabhängig davon.
