import { fassungen } from './bildungsplan.js';

const SCHLUESSEL = 'bildungsplan.fassung';

function laden() {
  try {
    const gespeichert = localStorage.getItem(SCHLUESSEL);
    if (fassungen.some((fassung) => fassung.id === gespeichert)) return gespeichert;
  } catch {
    // Ohne Speicher gilt die Vorgabe.
  }
  return 'broschuere';
}

/**
 * Die Fassung, in deren Wortlaut alle Ansichten die Leistungsziele zeigen.
 * @type {{ id: 'bildungsplan' | 'broschuere' }}
 */
export const fassung = $state({ id: laden() });

$effect.root(() => {
  $effect(() => {
    // Ein Bildungsplan ohne Fassungen überschreibt nicht die Wahl, die im anderen getroffen wurde.
    if (fassungen.length === 0) return;
    try {
      localStorage.setItem(SCHLUESSEL, fassung.id);
    } catch {
      // Die Wahl gilt dann nur bis zum Neuladen.
    }
  });
});
