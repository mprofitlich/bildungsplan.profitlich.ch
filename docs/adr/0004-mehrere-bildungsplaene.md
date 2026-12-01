# 0004 — Mehrere Bildungspläne

**Status:** angenommen, 2026-12-01

## Kontext

Das Tool kannte bisher nur den Bildungsplan Grafikerin/Grafiker EFZ; Datenbasis, Ansichten, Filter und Beurteilungskriterien waren auf ihn zugeschnitten. Neu kommt die Berufsprüfung UX/UI-Designer mit eidg. Fachausweis dazu, weitere können folgen.

Die beiden sind verschieden gebaut. Der Grafiker-Bildungsplan hat Leistungsziele mit Nummer, Lernort und Taxonomiestufe, dazu die Arbeitsphasen und die zweite Fassung des «Graphic Design Workflow». Die Wegleitung UX/UI hat vier Bereiche mit 20 Handlungskompetenzen und 95 Leistungskriterien – ohne Nummer, Lernort und Taxonomiestufe –, dafür eine eigene Ebene quer dazu: acht Haltungen mit 20 Herausforderungen, je einem oder mehreren Bereichen zugeordnet.

## Entscheidung

- **Ein Tool, mehrere Bildungspläne.** Gewählt wird im Kopf neben dem Titel. Jeder Bildungsplan hat eine eigene Datei unter `daten/`. Was ein Bildungsplan nicht kennt – Lernort, Taxonomiestufen, Arbeitsphasen, Fassungen, Fachbegriffe –, fehlt in seiner Datei, und die Ansichten blenden es aus.
- **Ein Kurs gehört zu genau einem Bildungsplan**, festgehalten in einer eigenen Spalte `bildungsplan`. Bestehende Kurse und Sicherungen ohne Angabe gehören zu Grafiker EFZ.
- **Ids ohne Präfix.** Die Leistungskriterien UX/UI tragen eine vom Tool vergebene Nummer nach ihrer Reihenfolge in der Wegleitung (`a1.1`, `a1.2` …) und diese als Id. Mit den Grafiker-Ids (`a1.1-schule`) kollidiert das nicht.
- **Herausforderungen in einem eigenen Feld** `herausforderungen` am Kurs, nicht in `ziele`.
- **Beurteilungskriterien je Bildungsplan** in dessen Datei. Für UX/UI folgen sie der Gliederung der Projektarbeit im Merkblatt: Analyse, Konzept und Lösungsansatz, Ausarbeitung, Präsentation und Fachgespräch.
- **Meine Kurse und Curriculum zeigen nur Kurse des gewählten Bildungsplans**; jeder Bildungsplan merkt sich seinen aktiven Kurs.
- **Adressen:** Grafiker EFZ bleibt unter `/`, UX/UI liegt unter `/ux-ui-designer/…`. Beim ersten Besuch erscheint Grafiker EFZ.

## Begründung

- **Ein zweites Tool je Bildungsplan** verworfen: Login, Freigaben, Sperre und Curriculum gäbe es doppelt zu pflegen, und Schulen mit beiden Ausbildungen bräuchten zwei Konten.
- **Ein gemeinsames Datenformat für alle Bildungspläne** verworfen: Es müsste für UX/UI Lernorte und Taxonomiestufen erfinden oder für Grafiker weglassen. Fehlende Teile in der Datei bilden ab, was die Quelle tatsächlich enthält.
- **Bildungsplan nur aus einem Präfix der Ids ablesen** (`uxui:a1.1`) verworfen: Ein leerer Kurs hätte keinen Bildungsplan, und Listen liessen sich nicht in der Datenbank filtern. Die Spalte kostet eine Migration, die ohnehin fällig ist.
- **Herausforderungen in `ziele`** verworfen, obwohl es ohne Migration ginge: Sie gehören zu keiner Handlungskompetenz, und die Zählung «Im Bildungsplan» würde sie falsch einordnen.
- **Alle Kurse in Meine Kurse, mit Kennzeichnung** verworfen: «Hinzufügen» setzt voraus, dass Kurs und Liste zum selben Bildungsplan gehören. Dagegen sprach, dass wer an beiden Ausbildungen unterrichtet, seine Kurse nie gesamthaft sieht.
- **Beurteilungskriterien des Grafikers übernehmen** verworfen: «Gestaltungskonzept» passt kaum zu UX-Arbeit, und die Vermittlung wiegt an der Prüfung die Hälfte. **Bereiche A–D** verworfen: Sie wiederholen «Im Bildungsplan» und lassen die Vermittlung weg. Die Gliederung des Merkblatts ist belegt statt erfunden.

## Konsequenzen

- Migration für die Spalten `bildungsplan` und `herausforderungen`; API, Abgleich und Sicherung tragen beide Felder.
- Die Liste der Beurteilungskriterien wandert aus `src/lib/kriterien.js` und `Kurs::KRITERIEN` in die Daten; der Server prüft die Schlüssel je Bildungsplan.
- Die Nummern der Leistungskriterien UX/UI stehen nicht in der Quelle. Wer in der Wegleitung nachschlägt, findet sie nur über die Reihenfolge; die Konvention steht in [abweichungen.md](../abweichungen.md).
- Jede Ansicht muss mit fehlenden Teilen umgehen können. Ein dritter Bildungsplan mit einer neuen Ebene bringt wieder Arbeit an den Ansichten.
