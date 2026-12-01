<script>
  import { fassung } from './fassung.svelte.js';
  import { arbeitsphasen, bereiche, satzanfang, wortlaut } from './bildungsplan.js';
  import Text from './Text.svelte';
  import Ziel from './Ziel.svelte';

  /**
   * `anker` gibt jedem Abschnitt eine Id, zu der die Übersicht springen kann;
   * `bereichskopf` zeigt vor der ersten Handlungskompetenz eines Bereichs dessen Beschreibung,
   * sofern der Bildungsplan sie beim Bereich führt (UX/UI);
   * `suche` hebt die Suchwörter in Titeln, Beschreibungen, Nummern und Zielen hervor.
   */
  let { gruppen: offiziell, hinweise = {}, anker = false, bereichskopf = false, suche = '' } = $props();

  const gruppen = $derived(
    offiziell.map((gruppe, index) => {
      const bereich = bereiche.find((eintrag) => eintrag.id === gruppe.kompetenz.bereich);
      const erste = index === 0 || offiziell[index - 1].kompetenz.bereich !== gruppe.kompetenz.bereich;
      return {
        ...gruppe,
        kompetenz: wortlaut(gruppe.kompetenz, fassung.id),
        bereich: bereichskopf && erste && bereich?.beschreibung ? bereich : null,
      };
    }),
  );

  /** Liefert die Phasen einer Handlungskompetenz in der Reihenfolge des Workflows. */
  function phasen(kompetenz) {
    return arbeitsphasen.filter((phase) => kompetenz.arbeitsphasen.includes(phase.id));
  }
</script>

{#each gruppen as gruppe (gruppe.kompetenz.id)}
  {#if gruppe.bereich}
    <div class="bereich">
      <h2><span class="kennung">{gruppe.bereich.id.toUpperCase()}</span> {gruppe.bereich.titel}</h2>
      <details>
        <summary>Beschreibung und Kontext</summary>
        <p><Text text={gruppe.bereich.beschreibung} {suche} /></p>
        <h4>Kontext</h4>
        {#each gruppe.bereich.kontext.split('\n\n') as absatz}
          <p><Text text={absatz} {suche} /></p>
        {/each}
      </details>
    </div>
  {/if}
  <section id={anker ? `hk-${gruppe.kompetenz.id}` : undefined}>
    <header>
      {#if phasen(gruppe.kompetenz).length > 0}
        <ul class="phasen" aria-label="Arbeitsphasen">
          {#each phasen(gruppe.kompetenz) as phase (phase.id)}
            <li style:--phase={phase.farbe}>{phase.name}</li>
          {/each}
        </ul>
      {/if}
      <h3><span class="kennung"
          >{gruppe.kompetenz.id[0]}<span class="ziffer">{gruppe.kompetenz.id.slice(1)}</span></span
        > <Text text={gruppe.kompetenz.titel} {suche} /></h3>
      {#if satzanfang}
        <p class="satzanfang">{satzanfang} …</p>
      {/if}
    </header>
    {#if gruppe.kompetenz.beschreibung}
      <p class="beschreibung"><Text text={gruppe.kompetenz.beschreibung} {suche} /></p>
    {/if}
    {#if gruppe.kompetenz.ergaenzung?.length}
      <p class="ergaenzung"><span class="leise">Ergänzung:</span> {gruppe.kompetenz.ergaenzung.join(', ')}</p>
    {/if}
    <ul>
      {#each gruppe.ziele as ziel (ziel.id)}
        <Ziel {ziel} hinweis={hinweise[ziel.id]} {suche} />
      {/each}
    </ul>
  </section>
{/each}

<style>
  section {
    margin-top: var(--abstand-gross);
  }

  header {
    position: sticky;
    /* Unter dem Menü und einer klebenden Suche, sofern die Ansicht ihre Höhe mitgibt. */
    top: calc(var(--menue, 0px) + var(--oben, 0px));
    z-index: 1;
    margin-bottom: var(--abstand-klein);
    padding: var(--abstand-klein) 0;
    background: var(--grund);
    border-bottom: 1px solid var(--linie);
  }

  h3 {
    margin: 0;
    font-size: 1.25rem;
    line-height: 1.25;
  }

  /*
   * Die Phase steht klein in ihrer Farbe über dem Titel, wie im Graphic Design
   * Workflow. Die Farbe ist leicht zur Schriftfarbe gemischt, damit sie auf
   * hellem wie dunklem Grund lesbar bleibt.
   */
  .phasen {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--abstand);
    margin-bottom: var(--abstand-klein);
    font-size: var(--schrift-klein);
    font-weight: 600;
  }

  .phasen li {
    color: color-mix(in oklch, var(--phase) 80%, var(--text));
  }

  /* Die Ziele setzen diesen Satz fort; er klebt mit dem Kopf, damit er beim Scrollen über ihnen bleibt. */
  .satzanfang {
    margin: var(--abstand-klein) 0 0;
    color: var(--text-leise);
  }

  .beschreibung,
  .ergaenzung {
    max-width: 62.75rem;
    margin: 0 0 var(--abstand);
  }

  .leise {
    color: var(--text-leise);
  }

  .bereich {
    max-width: 62.75rem;
    margin-top: var(--abstand-gross);
  }

  .bereich h2 {
    margin: 0 0 var(--abstand-klein);
    font-size: 1.5rem;
  }

  .bereich summary {
    color: var(--text-leise);
    cursor: pointer;
  }

  .bereich h4 {
    margin: var(--abstand) 0 0;
  }

  .bereich p {
    margin: var(--abstand-klein) 0 0;
  }

  .kennung {
    color: var(--text-leise);
  }

  .ziffer {
    margin-left: 0.1em;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* Folgen die Ziele direkt auf den Kopf, trennt seine Linie schon; sonst stünden zwei übereinander. */
  header + ul > :global(li:first-child) {
    border-top: 0;
  }
</style>
