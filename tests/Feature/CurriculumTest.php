<?php

namespace Tests\Feature;

use App\Models\Kurs;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class CurriculumTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function zeigt_nur_freigegebene_kurse_der_eigenen_domain(): void
    {
        $sichtbar = Kurs::factory()->create(['titel' => 'Sichtbar', 'kriterien' => ['vermittlung' => 'Probebewerbung']]);
        $sichtbar->forceFill(['im_curriculum' => true])->save();
        Kurs::factory()->create(['titel' => 'Privat']);
        $fremd = Kurs::factory()->for(User::factory()->domain('andere.ch'), 'besitzer')->create(['titel' => 'Fremd']);
        $fremd->forceFill(['im_curriculum' => true])->save();

        $this->actingAs(User::factory()->create())->getJson('/api/curriculum')
            ->assertJson(['domain' => 'sluz.ch'])
            ->assertJsonCount(1, 'kurse')
            ->assertJsonPath('kurse.0.titel', 'Sichtbar')
            ->assertJsonPath('kurse.0.kriterien.vermittlung', 'Probebewerbung')
            ->assertJsonPath('kurse.0.kriterien.entwicklung', '')
            ->assertJsonPath('kurse.0.besitzer', $sichtbar->besitzer->email);
    }

    #[Test]
    public function zeigt_nur_kurse_des_gewaehlten_bildungsplans(): void
    {
        $grafiker = Kurs::factory()->create(['titel' => 'Typografie']);
        $ux = Kurs::factory()->create(['titel' => 'Wireframes', 'bildungsplan' => 'ux-ui-designer', 'herausforderungen' => ['empathie-2']]);
        foreach ([$grafiker, $ux] as $kurs) {
            $kurs->forceFill(['im_curriculum' => true])->save();
        }
        $ich = User::factory()->create();

        $this->actingAs($ich)->getJson('/api/curriculum')
            ->assertJsonCount(1, 'kurse')->assertJsonPath('kurse.0.titel', 'Typografie');
        $this->actingAs($ich)->getJson('/api/curriculum?bildungsplan=ux-ui-designer')
            ->assertJsonCount(1, 'kurse')
            ->assertJsonPath('kurse.0.titel', 'Wireframes')
            ->assertJsonPath('kurse.0.herausforderungen', ['empathie-2'])
            ->assertJsonPath('kurse.0.kriterien', ['analyse' => '', 'konzept' => '', 'ausarbeitung' => '', 'praesentation' => '']);
    }
}
