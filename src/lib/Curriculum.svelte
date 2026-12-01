<script>
  import { begriff, haltungen, herausforderungen, plan } from './bildungsplan.js';
  import { kurseJeHerausforderung, summeJeKompetenz } from './curriculum.js';
  import Haltungen from './Haltungen.svelte';
  import { KRITERIEN } from './kriterien.js';
  import KursInhalt from './KursInhalt.svelte';
  import ImBildungsplan from './ImBildungsplan.svelte';
  import { anfrage, fehlermeldung } from './server.js';

  /**
   * @typedef {object} CurriculumKurs
   * @property {string} id
   * @property {string} titel
   * @property {string} beschrieb
   * @property {Record<string, string>} kriterien
   * @property {string[]} ziele
   * @property {string[]} herausforderungen
   * @property {string} besitzer
   */

  /** @type {{ domain: string, kurse: CurriculumKurs[] } | null} */
  let curriculum = $state(null);
  let fehler = $state('');
  /** @type {CurriculumKurs | null} */
  let offen = $state(null);

  const summe = $derived(curriculum ? summeJeKompetenz(curriculum.kurse) : {});

  // Bei jedem Öffnen neu, damit eben freigegebene Kurse dabei sind.
  $effect(() => {
    anfrage('GET', `/curriculum?bildungsplan=${encodeURIComponent(plan.id)}`).then((antwort) => {
      if (antwort.status === 200) curriculum = antwort.daten;
      else fehler = fehlermeldung(antwort);
    });
  });

  function oeffnen(kurs) {
    offen = kurs;
    window.scrollTo(0, 0);
  }
</script>

{#if fehler}
  <p class="fehler" role="alert">Das Curriculum konnte nicht geladen werden: {fehler}</p>
{:else if !curriculum}
  <p class="leise">Curriculum wird geladen …</p>
{:else if offen}
  <p><button class="schlicht" onclick={() => (offen = null)}>Zurück zum Curriculum</button></p>
  <h2 class="titel">{offen.titel || 'Kurs ohne Titel'}</h2>
  <p class="leise">Kurs von {offen.besitzer}, nur zum Ansehen.</p>
  {#if offen.beschrieb}
    <p class="beschrieb">{offen.beschrieb}</p>
  {/if}
  {@const kriterien = KRITERIEN.filter(({ id }) => offen.kriterien[id]?.trim())}
  {#if kriterien.length > 0}
    <h2>Beurteilungskriterien</h2>
    <dl class="kriterien">
      {#each kriterien as kriterium (kriterium.id)}
        <dt>{kriterium.name}</dt>
        <dd>{offen.kriterien[kriterium.id]}</dd>
      {/each}
    </dl>
  {/if}
  {#if haltungen.length > 0}
    <Haltungen kurs={offen} nurGewaehlte />
  {/if}
  <KursInhalt kurs={offen} />
{:else}
  <h2 class="titel">Curriculum {curriculum.domain}</h2>
  <p class="leise">
    Alle Kurse von {curriculum.domain} mit «Im Curriculum zeigen». Die Zahlen summieren die {begriff.mehrzahl}
    aller Kurse; ein {begriff.einzahl} in drei Kursen zählt dreimal.
  </p>

  <ImBildungsplan anzahl={summe} bezug="in allen Kursen des Curriculums" />

  {#if haltungen.length > 0}
    {@const anzahl = kurseJeHerausforderung(curriculum.kurse, herausforderungen)}
    <h2>Haltungen</h2>
    <p class="leise">In wie vielen Kursen jede Herausforderung gewählt ist; leere fehlen im Curriculum.</p>
    <div class="haltungen">
      {#each haltungen as haltung (haltung.id)}
        <div>
          <h3>{haltung.name}</h3>
          <ul>
            {#each haltung.herausforderungen as eintrag (eintrag.id)}
              <li class:leer={anzahl[eintrag.id] === 0}>
                <span class="zahl">{anzahl[eintrag.id]}</span>
                {eintrag.text}
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </div>
  {/if}

  <h2>Kurse ({curriculum.kurse.length})</h2>
  {#if curriculum.kurse.length === 0}
    <p class="leise">Noch kein Kurs ist im Curriculum. Unter «Kurs» lässt sich ein eigener dafür freigeben.</p>
  {:else}
    <ul class="liste">
      {#each curriculum.kurse as kurs (kurs.id)}
        <li>
          <button class="kurs" onclick={() => oeffnen(kurs)}>{kurs.titel || 'Kurs ohne Titel'}</button>
          <span class="leise">{kurs.besitzer}</span>
          <span class="anzahl">
            {kurs.ziele.length} {kurs.ziele.length === 1 ? begriff.einzahl : begriff.mehrzahl}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
{/if}

<style>
  h2 {
    margin: var(--abstand-gross) 0 var(--abstand);
    font-size: 1.375rem;
  }

  /* Die Ansicht beginnt am Innenabstand der Seite wie alle anderen. */
  .titel {
    margin-top: 0;
  }

  .haltungen {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
    gap: var(--abstand) var(--abstand-gross);
  }

  .haltungen h3 {
    margin: 0 0 var(--abstand-klein);
    font-size: 1rem;
  }

  .haltungen ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .haltungen li {
    display: flex;
    gap: var(--abstand-klein);
    align-items: baseline;
  }

  .haltungen .zahl {
    min-width: 1.5em;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  /* Herausforderungen ohne Kurs fallen auf; sie sind die Lücken des Curriculums. */
  .haltungen .leer {
    color: var(--gefahr);
  }

  p {
    max-width: 62.75rem;
    margin: var(--abstand) 0;
  }

  .beschrieb {
    white-space: pre-line;
  }

  /* Bezeichnung links, Text rechts, wie im Formular des Kurses; schmal untereinander. */
  .kriterien {
    display: grid;
    grid-template-columns: max-content minmax(0, 62.75rem);
    gap: var(--abstand-klein) var(--abstand-gross);
    margin: var(--abstand) 0;
  }

  dt {
    font-weight: 600;
  }

  dd {
    margin: 0;
    white-space: pre-line;
  }

  @media (max-width: 40rem) {
    .kriterien {
      grid-template-columns: minmax(0, 1fr);
    }

    dd {
      margin-bottom: var(--abstand-klein);
    }
  }

  .liste {
    margin: 0;
    padding: 0;
    border-bottom: 1px solid var(--linie);
    list-style: none;
  }

  li {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 16rem) 9rem;
    gap: var(--abstand);
    align-items: baseline;
    padding: var(--abstand);
    border-top: 1px solid var(--linie);
    transition: background-color 0.15s;
  }

  li:hover {
    background: var(--hover);
  }

  /* Der Titel bleibt der einzige Knopf; seine Klickfläche deckt die ganze Zeile. */
  .kurs {
    padding: 0;
    background: none;
    border: 0;
    color: var(--text);
    font-size: 1.125rem;
    font-weight: 600;
    text-align: left;
  }

  .kurs::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  .anzahl {
    font-size: var(--schrift-klein);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  @media (max-width: 48rem) {
    li {
      grid-template-columns: 1fr auto;
    }

    .kurs {
      grid-column: 1 / -1;
    }
  }

  .leise {
    color: var(--text-leise);
  }

  .fehler {
    color: var(--gefahr);
  }
</style>
