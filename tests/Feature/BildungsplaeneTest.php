<?php

namespace Tests\Feature;

use App\Models\Kurs;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

/** Der Server kennt die Bildungspläne aus config/bildungsplaene.php, das Frontend aus daten/<id>.json. */
class BildungsplaeneTest extends TestCase
{
    #[Test]
    public function die_liste_des_servers_stimmt_mit_den_daten_ueberein(): void
    {
        $dateien = glob(base_path('daten/*.json'));
        $ausDaten = [];
        foreach ($dateien as $datei) {
            $daten = json_decode(file_get_contents($datei), true, flags: JSON_THROW_ON_ERROR);
            $this->assertSame(basename($datei, '.json'), $daten['id'], "Id in {$datei} passt nicht zum Dateinamen.");
            $ausDaten[$daten['id']] = array_column($daten['beurteilungskriterien'], 'id');
        }

        $this->assertEqualsCanonicalizing(array_keys($ausDaten), Kurs::bildungsplaene());
        foreach ($ausDaten as $id => $schluessel) {
            $this->assertSame($schluessel, Kurs::kriterienSchluessel($id), "Beurteilungskriterien von {$id}");
        }
        $this->assertContains(Kurs::vorgabe(), Kurs::bildungsplaene());
    }
}
