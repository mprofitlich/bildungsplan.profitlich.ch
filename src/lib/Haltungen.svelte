<script>
  import { haltungen } from './bildungsplan.js';

  /**
   * Die Herausforderungen eines Kurses, nach Haltung gruppiert. Mit `gesperrt` nur zum Lesen,
   * mit `nurGewaehlte` erscheinen nur die gewählten, etwa im Curriculum.
   */
  let { kurs, gesperrt = false, nurGewaehlte = false } = $props();

  const gruppen = $derived(
    haltungen
      .map((haltung) => ({
        ...haltung,
        herausforderungen: nurGewaehlte
          ? haltung.herausforderungen.filter((eintrag) => kurs.herausforderungen.includes(eintrag.id))
          : haltung.herausforderungen,
      }))
      .filter((haltung) => haltung.herausforderungen.length > 0),
  );
</script>

<h2>Haltungen ({kurs.herausforderungen.length})</h2>
{#if nurGewaehlte && gruppen.length === 0}
  <p class="leise">Keine Herausforderungen gewählt.</p>
{:else}
  <p class="leise">
    Herausforderungen nach der Wegleitung, «exemplarisch, nicht abschliessend». Die Buchstaben nennen die
    Handlungskompetenzbereiche, in denen die Wegleitung sie vorsieht.
  </p>
  <div class="haltungen">
    {#each gruppen as haltung (haltung.id)}
      {#if nurGewaehlte}
        <div class="haltung">
          <h3>{haltung.name}</h3>
          <ul>
            {#each haltung.herausforderungen as eintrag (eintrag.id)}
              <li>{eintrag.text} <span class="bereiche">{eintrag.bereiche.join(' ')}</span></li>
            {/each}
          </ul>
        </div>
      {:else}
        <fieldset class="chips haltung">
          <legend>{haltung.name}</legend>
          {#each haltung.herausforderungen as eintrag (eintrag.id)}
            <label>
              <input type="checkbox" bind:group={kurs.herausforderungen} value={eintrag.id} disabled={gesperrt} />
              <span>{eintrag.text} <span class="bereiche">{eintrag.bereiche.join(' ')}</span></span>
            </label>
          {/each}
        </fieldset>
      {/if}
    {/each}
  </div>
{/if}

<style>
  /* Wie die Abschnitte im Inhalt des Kurses. */
  h2 {
    margin: var(--abstand-gross) 0 var(--abstand);
    font-size: 1.375rem;
  }

  h3,
  legend {
    margin: 0 0 var(--abstand-klein);
    font-size: 1rem;
    font-weight: 600;
  }

  p {
    max-width: 62.75rem;
    margin: var(--abstand) 0;
  }

  .leise {
    color: var(--text-leise);
  }

  .haltungen {
    display: grid;
    gap: var(--abstand);
    max-width: 62.75rem;
  }

  ul {
    margin: 0;
    padding-left: 1.25em;
  }

  /* Leiser als der Text, auch auf dem Grund einer gewählten Herausforderung. */
  .bereiche {
    margin-left: 0.35em;
    opacity: 0.7;
    font-variant: small-caps;
  }

  .chips .bereiche {
    display: inline;
    padding: 0;
    border: 0;
  }

  .chips input:disabled + span {
    cursor: default;
  }
</style>
