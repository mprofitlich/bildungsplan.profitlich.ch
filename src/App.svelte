<script>
  import { tick } from 'svelte';
  import Banane from './lib/ostereier/Banane.svelte';
  import Curriculum from './lib/Curriculum.svelte';
  import Erklaerung from './lib/Erklaerung.svelte';
  import Glossar from './lib/Glossar.svelte';
  import Hilfe from './lib/Hilfe.svelte';
  import Kompetenzen from './lib/Kompetenzen.svelte';
  import Kurs from './lib/Kurs.svelte';
  import MeineKurse from './lib/MeineKurse.svelte';
  import Neuigkeiten from './lib/Neuigkeiten.svelte';
  import Pfeil from './lib/Pfeil.svelte';
  import Styleguide from './lib/ostereier/Styleguide.svelte';
  import Uebersicht from './lib/Uebersicht.svelte';
  import { abgleich } from './lib/abgleich.svelte.js';
  import { ansichtAus, folgen, kursZu, pfad, startseite } from './lib/adresse.js';
  import { PLAENE, begriff, ostereier, plan, quelle } from './lib/bildungsplan.js';
  import { hinweise, styleguide } from './lib/hinweise.svelte.js';
  import { abmelden, konto } from './lib/konto.svelte.js';
  import { aktiverKurs, zustand } from './lib/kurse.svelte.js';

  const datum = (iso) => new Intl.DateTimeFormat('de-CH', { dateStyle: 'long' }).format(new Date(iso));
  // Undatierte Quellen nennen das Datum, an dem sie abgerufen wurden.
  const stand = quelle.stand ? `vom ${datum(quelle.stand)}` : `undatiert, abgerufen am ${datum(quelle.abgerufen)}`;

  // Der Server kennt die Namen der Bildungspläne nicht; den Titel des Tabs setzt deshalb erst die Anwendung.
  document.title = `Bildungsplan ${plan.name}`;

  /** @type {HTMLDetailsElement} */
  let planwahl = $state();

  /** Schliesst die Wahl des Bildungsplans bei einem Klick daneben. */
  function planwahlSchliessen(event) {
    if (planwahl?.open && !planwahl.contains(event.target)) planwahl.open = false;
  }

  /**
   * Ansicht zur Adresse im Browser; macht einen Kurs in der Adresse zum aktiven.
   * Was sich nicht zeigen lässt, ersetzt die Adresse, ohne einen Eintrag im Verlauf zu hinterlassen.
   */
  function ausAdresse() {
    let { ansicht: ziel, kennung } = ansichtAus(location.pathname);
    const gefunden = kennung && kursZu(zustand.kurse, kennung);
    if (gefunden) {
      zustand.aktiv = gefunden.id;
    } else if (kennung) {
      abgleich.meldung = konto.ich
        ? 'Diesen Kurs gibt es nicht, oder er ist nicht für dich freigegeben.'
        : 'Dieser Kurs liegt nicht in diesem Browser. Eingeloggt sind freigegebene Kurse überall erreichbar.';
      ziel = 'meine-kurse';
    }
    if (ziel === 'curriculum' && !konto.ich) ziel = 'meine-kurse';
    // Das Ei bleibt nach dem Neuladen versteckt, auch für den, der die Adresse kennt.
    if (ziel === 'styleguide' && (!styleguide.frei || !ostereier)) ziel = 'kompetenzen';
    history.replaceState(null, '', pfad(ziel, aktiverKurs()) + location.search + location.hash);
    return ziel;
  }

  /** @type {'kompetenzen' | 'uebersicht' | 'glossar' | 'meine-kurse' | 'curriculum' | 'kurs' | 'hilfe' | 'styleguide'} */
  let ansicht = $state(ausAdresse());
  const kurs = $derived(aktiverKurs());

  $effect(() => {
    const ziel = pfad(ansicht, kurs);
    if (ziel === location.pathname) return;
    // Wechseln nur Kurs, Titel oder Nummer, ersetzt das den Eintrag im Verlauf statt einen anzuhängen.
    if (ansichtAus(location.pathname).ansicht !== ansicht) {
      history.pushState(null, '', ziel);
      return;
    }
    try {
      history.replaceState(null, '', ziel);
    } catch {
      // Safari lässt nur rund hundert Aufrufe in zehn Sekunden zu; beim Tippen im Titel holt der nächste nach.
    }
  });

  /** @type {HTMLElement} */
  let kopf = $state();
  /** @type {HTMLAnchorElement} */
  let hilfeReiter = $state();
  /** @type {HTMLAnchorElement} */
  let styleguideReiter = $state();

  // Klebende Elemente der Ansichten und Sprungziele halten diesen Abstand zum Menü.
  let menueHoehe = $state(0);
  $effect(() => {
    document.documentElement.style.setProperty('--menue', `${menueHoehe}px`);
  });

  // Wer die Hilfe oder den Styleguide einmal geöffnet hat, braucht den Pfeil dorthin nicht mehr.
  $effect(() => {
    if (ansicht === 'hilfe') hinweise.pfeil = false;
    if (ansicht === 'styleguide') styleguide.pfeil = false;
  });

  /** Öffnet die Ansicht «Kompetenzen» bei einer Handlungskompetenz. */
  async function zeigeKompetenz(kompetenzId) {
    // Die Ansicht startet ohne Filter, die Handlungskompetenz ist also immer sichtbar.
    ansicht = 'kompetenzen';
    await tick();
    document.getElementById(`hk-${kompetenzId}`)?.scrollIntoView();
  }

  // Suche, mit der «Kompetenzen» öffnet; über das Menü immer leer.
  let anfangssuche = $state('');

  function zeigeKompetenzen() {
    anfangssuche = '';
    ansicht = 'kompetenzen';
  }

  /** Öffnet «Kompetenzen» oben auf der Seite, mit einem Begriff in der Suche. */
  async function sucheBegriff(begriff) {
    anfangssuche = begriff;
    ansicht = 'kompetenzen';
    await tick();
    window.scrollTo(0, 0);
  }

  /** Öffnet das Glossar bei einem Abschnitt, etwa `taxonomiestufen`. */
  async function zeigeGlossar(abschnitt) {
    ansicht = 'glossar';
    await tick();
    document.getElementById(`glossar-${abschnitt}`)?.scrollIntoView();
  }

  // So lange ohne Eingabe, bis die Banane erscheint.
  const RUHEZEIT = 5 * 60 * 1000;
  let ruhend = $state(false);
  let uhr;

  /** Startet die Ruhezeit neu; liegt die Banane schon da, bleibt sie, bis jemand klickt. */
  function aufwecken() {
    if (ruhend) return;
    clearTimeout(uhr);
    uhr = setTimeout(() => (ruhend = true), RUHEZEIT);
  }

  function bananeWeg() {
    ruhend = false;
    aufwecken();
  }

  $effect(() => {
    aufwecken();
    return () => clearTimeout(uhr);
  });
</script>

<svelte:window
  onpopstate={() => (ansicht = ausAdresse())}
  onclick={planwahlSchliessen}
  onpointermove={aufwecken}
  onpointerdown={aufwecken}
  onkeydown={aufwecken}
  onwheel={aufwecken}
  onscroll={aufwecken}
/>

<header>
  <div class="innen">
    <div>
      <div class="titel">
        <h1>Bildungsplan {plan.name}</h1>
        <!-- Ein Wechsel lädt die Seite neu (ADR 0004); die Links sind deshalb gewöhnliche Links. -->
        <details class="planwahl" bind:this={planwahl}>
          <summary aria-label="Bildungsplan wechseln" title="Bildungsplan wechseln">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M1.5 4l4.5 4.5L10.5 4" fill="none" stroke="currentColor" stroke-width="2" />
            </svg>
          </summary>
          <ul>
            {#each PLAENE as eintrag (eintrag.id)}
              <li>
                <a href={startseite(eintrag.id)} aria-current={eintrag.id === plan.id ? 'page' : undefined}
                  >{eintrag.name}</a
                >
              </li>
            {/each}
          </ul>
        </details>
      </div>
      <p class="quelle">{quelle.titel}, {stand}</p>
    </div>
    <p class="konto">
      {#if konto.ich}
        {konto.ich.email}
        <button onclick={abmelden}>Abmelden</button>
      {:else}
        <button onclick={() => (ansicht = 'meine-kurse')}>Einloggen</button>
      {/if}
    </p>
  </div>
</header>

<!-- Ausserhalb des Kopfs, damit das Menü über die ganze Seite kleben kann und nicht nur innerhalb des Kopfs. -->
<div class="menue" bind:clientHeight={menueHoehe}>
  <div class="innen" bind:this={kopf}>
    <nav aria-label="Ansichten">
      <a
        href={pfad('kompetenzen')}
        aria-current={ansicht === 'kompetenzen' ? 'page' : undefined}
        onclick={(event) => folgen(event, zeigeKompetenzen)}
      >
        Kompetenzen
      </a>
      <a
        href={pfad('uebersicht')}
        aria-current={ansicht === 'uebersicht' ? 'page' : undefined}
        onclick={(event) => folgen(event, () => (ansicht = 'uebersicht'))}
      >
        Übersicht
      </a>
      <a
        href={pfad('glossar')}
        aria-current={ansicht === 'glossar' ? 'page' : undefined}
        onclick={(event) => folgen(event, () => (ansicht = 'glossar'))}
      >
        Glossar
      </a>
      <a
        href={pfad('meine-kurse')}
        aria-current={ansicht === 'meine-kurse' ? 'page' : undefined}
        onclick={(event) => folgen(event, () => (ansicht = 'meine-kurse'))}
      >
        Meine Kurse
      </a>
      {#if konto.ich}
        <a
          href={pfad('curriculum')}
          aria-current={ansicht === 'curriculum' ? 'page' : undefined}
          onclick={(event) => folgen(event, () => (ansicht = 'curriculum'))}
        >
          Curriculum
        </a>
      {/if}
      <a
        bind:this={hilfeReiter}
        href={pfad('hilfe')}
        aria-current={ansicht === 'hilfe' ? 'page' : undefined}
        onclick={(event) => folgen(event, () => (ansicht = 'hilfe'))}
      >
        Hilfe
      </a>
      {#if styleguide.frei}
        <a
          bind:this={styleguideReiter}
          href={pfad('styleguide')}
          aria-current={ansicht === 'styleguide' ? 'page' : undefined}
          onclick={(event) => folgen(event, () => (ansicht = 'styleguide'))}
        >
          Styleguide
        </a>
      {/if}
      <a
        class="aktiver-kurs"
        href={pfad('kurs', kurs)}
        aria-current={ansicht === 'kurs' ? 'page' : undefined}
        onclick={(event) => folgen(event, () => (ansicht = 'kurs'))}
      >
        Kurs: {kurs.titel || 'ohne Titel'}
        <span class="zahl" title="{kurs.ziele.length} {kurs.ziele.length === 1 ? begriff.einzahl : begriff.mehrzahl}"
          >{kurs.ziele.length}</span
        >
      </a>
    </nav>
    <!-- Die Reiter stehen nebeneinander; zwei Pfeile zugleich lägen übereinander, deshalb nacheinander. -->
    {#if hinweise.pfeil && hilfeReiter}
      <Pfeil
        ziel={hilfeReiter}
        rahmen={kopf}
        text="Neu hier? Unter «Hilfe» steht kurz, was die Anwendung kann."
        onweg={() => (hinweise.pfeil = false)}
      />
    {:else if styleguide.pfeil && styleguideReiter}
      <Pfeil
        ziel={styleguideReiter}
        rahmen={kopf}
        text="Gefunden! Der neue Reiter «Styleguide» zeigt, nach welchen Regeln diese Seite gestaltet ist."
        onweg={() => (styleguide.pfeil = false)}
      />
    {/if}
  </div>
</div>

{#if abgleich.meldung}
  <div class="meldung" role="status">
    <p>{abgleich.meldung}</p>
    <button onclick={() => (abgleich.meldung = '')}>Schliessen</button>
  </div>
{/if}

<main>
  {#if ansicht === 'kompetenzen'}
    <Kompetenzen onglossar={zeigeGlossar} {anfangssuche} />
  {:else if ansicht === 'uebersicht'}
    <Uebersicht onwahl={zeigeKompetenz} />
  {:else if ansicht === 'glossar'}
    <Glossar onsuche={sucheBegriff} />
  {:else if ansicht === 'meine-kurse'}
    <MeineKurse onoeffne={() => (ansicht = 'kurs')} />
  {:else if ansicht === 'curriculum' && konto.ich}
    <Curriculum />
  {:else if ansicht === 'hilfe'}
    <Hilfe />
  {:else if ansicht === 'styleguide'}
    <Styleguide />
  {:else}
    <Kurs ongeloescht={() => (ansicht = 'meine-kurse')} />
  {/if}
</main>

<Erklaerung />
<Neuigkeiten onhilfe={() => (ansicht = 'hilfe')} />

{#if ruhend && ostereier}
  <Banane onweg={bananeWeg} />
{/if}

<style>
  /* Kopf und Menü laufen über die ganze Breite, ihr Inhalt so breit wie die Seite. */
  header,
  .menue {
    background: var(--grundton);
    color: var(--grundton-text);
  }

  /* Beim Scrollen bleibt nur das Menü stehen, der Titel geht mit. */
  .menue {
    position: sticky;
    top: 0;
    z-index: 4;
  }

  .innen,
  main {
    max-width: 90rem;
    margin: 0 auto;
    padding: var(--abstand-gross) var(--abstand);
  }

  header .innen {
    display: flex;
    gap: var(--abstand);
    align-items: start;
    justify-content: space-between;
    padding-bottom: var(--abstand);
  }

  .konto {
    display: flex;
    flex: none;
    gap: var(--abstand);
    align-items: center;
    margin: 0;
    font-size: var(--schrift-klein);
  }

  .konto button {
    padding: 0.15em var(--abstand-klein);
    background: none;
    border-color: var(--grundton-text);
    color: var(--grundton-text);
    font-size: inherit;
  }

  .konto button:hover {
    background: color-mix(in srgb, var(--grundton-text) 18%, transparent);
  }

  @media (max-width: 40rem) {
    header .innen {
      flex-direction: column;
    }
  }

  /* Klebt unter dem Menü, damit eine abgelehnte Änderung nicht unbemerkt bleibt. */
  .meldung {
    position: sticky;
    top: var(--menue);
    z-index: 3;
    display: flex;
    gap: var(--abstand);
    align-items: center;
    justify-content: space-between;
    max-width: 90rem;
    margin: var(--abstand) auto 0;
    padding: var(--abstand-klein) var(--abstand);
    background: var(--treffer);
    color: var(--text);
  }

  .meldung p {
    margin: 0;
  }

  .menue .innen {
    position: relative;
    padding-top: 0;
    padding-bottom: 0;
  }

  h1 {
    margin: 0;
    font-size: 1.25rem;
  }

  .titel {
    display: flex;
    gap: var(--abstand-klein);
    align-items: center;
  }

  /* Die Liste liegt über Menü und Inhalt, wie ein Auswahlmenü. */
  .planwahl {
    position: relative;
  }

  .planwahl summary {
    display: grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    list-style: none;
    cursor: pointer;
    border: 1px solid transparent;
  }

  .planwahl summary::-webkit-details-marker {
    display: none;
  }

  .planwahl summary:hover,
  .planwahl[open] summary {
    border-color: var(--grundton-text);
  }

  .planwahl[open] svg {
    transform: rotate(180deg);
  }

  .planwahl ul {
    position: absolute;
    top: calc(100% + var(--abstand-klein));
    left: 0;
    z-index: 5;
    min-width: max-content;
    margin: 0;
    padding: var(--abstand-klein) 0;
    list-style: none;
    background: var(--grund);
    border: 1px solid var(--linie);
    box-shadow: 0 0.25rem 1rem color-mix(in srgb, var(--text) 15%, transparent);
  }

  .planwahl a {
    display: block;
    padding: var(--abstand-klein) var(--abstand);
    color: var(--text);
    text-decoration: none;
  }

  .planwahl a:hover {
    background: var(--flaeche);
  }

  .planwahl a[aria-current='page'] {
    font-weight: 600;
  }

  .planwahl :focus-visible {
    outline-color: var(--grundton-text);
  }

  .quelle {
    max-width: 62.75rem;
    margin: var(--abstand-klein) 0 0;
    color: var(--grundton-text);
    font-size: var(--schrift-klein);
    /* Gleich lange Zeilen, statt dass «(EFZ), vom …» allein in der zweiten steht. */
    text-wrap: balance;
  }

  .menue :focus-visible {
    outline-color: var(--grundton-text);
  }

  /*
   * Reiter über die ganze Breite; der aktive Kurs steht rechts abgesetzt.
   * Auf schmalen Bildschirmen scrollt die Zeile, statt umzubrechen. Die Linie
   * ist deshalb ein Schatten: Ein Rahmen mit negativem Rand würde vom
   * Scrollbereich abgeschnitten.
   */
  nav {
    display: flex;
    gap: var(--abstand-gross);
    overflow-x: auto;
    scrollbar-width: none;
  }

  nav a {
    display: flex;
    flex: none;
    gap: var(--abstand-klein);
    align-items: center;
    padding: var(--abstand) 0;
    white-space: nowrap;
    border-bottom: 3px solid transparent;
    color: var(--grundton-text);
    font-weight: 500;
    text-decoration: none;
  }

  /* Weiss ist auf dem Violett schon an der Kontrastgrenze; der Hover zeigt sich deshalb am Unterstrich. */
  nav a:hover {
    border-bottom-color: color-mix(in srgb, var(--grundton-text) 50%, transparent);
  }

  nav a[aria-current='page'] {
    border-bottom-color: var(--grundton-text);
    color: var(--grundton-text);
    font-weight: 600;
  }

  .aktiver-kurs {
    margin-left: auto;
  }

  .zahl {
    padding: 0 0.45em;
    background: color-mix(in srgb, var(--grundton-text) 18%, transparent);
    color: var(--grundton-text);
    font-size: var(--schrift-klein);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  [aria-current='page'] .zahl {
    background: var(--grundton-text);
    color: var(--grundton);
  }
</style>
