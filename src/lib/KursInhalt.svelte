<script>
  import { begriff, gruppiere, taxonomiestufen, ziel } from './bildungsplan.js';
  import ImBildungsplan from './ImBildungsplan.svelte';
  import KProfil from './KProfil.svelte';
  import Zielgruppen from './Zielgruppen.svelte';

  /** Was ein Kurs abdeckt: Taxonomiestufen, Handlungskompetenzen und Ziele. */
  let { kurs } = $props();

  const gewaehlt = $derived(kurs.ziele.map(ziel).filter(Boolean));
  const gruppen = $derived(gruppiere(gewaehlt));
  const anzahl = $derived(
    Object.fromEntries(gruppen.map((gruppe) => [gruppe.kompetenz.id, gruppe.ziele.length])),
  );
</script>

{#if gewaehlt.length === 0}
  <h2>{begriff.mehrzahl} (0)</h2>
  <p class="leise">Noch keine {begriff.mehrzahl} gewählt. Unter «Kompetenzen» lassen sie sich hinzufügen.</p>
{:else}
  {#if taxonomiestufen.length > 0}
    <h2>Taxonomiestufen</h2>
    <KProfil ziele={gewaehlt} />
  {/if}

  <ImBildungsplan {anzahl} />

  <h2>{begriff.mehrzahl} ({gewaehlt.length})</h2>
  <Zielgruppen {gruppen} />
{/if}

<style>
  h2 {
    margin: var(--abstand-gross) 0 var(--abstand);
    font-size: 1.375rem;
  }

  p {
    margin: var(--abstand) 0;
  }

  .leise {
    color: var(--text-leise);
  }
</style>
