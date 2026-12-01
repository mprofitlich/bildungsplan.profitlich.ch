<?php

namespace App\Http\Controllers;

use App\Models\Kurs;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Alle Kurse der eigenen Domain mit «Im Curriculum zeigen» im Bildungsplan aus `?bildungsplan=`, nur zum Lesen. */
class CurriculumController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $domain = $request->user()->domain;
        $bildungsplan = $request->validate(['bildungsplan' => ['sometimes', Rule::in(Kurs::bildungsplaene())]])['bildungsplan']
            ?? Kurs::vorgabe();

        $kurse = Kurs::where('im_curriculum', true)
            ->where('bildungsplan', $bildungsplan)
            ->whereHas('besitzer', fn ($q) => $q->where('domain', $domain))
            ->with('besitzer')
            ->orderBy('titel')
            ->get()
            ->map(fn (Kurs $kurs) => [
                'id' => $kurs->id,
                'titel' => $kurs->titel,
                'beschrieb' => $kurs->beschrieb,
                'kriterien' => Kurs::kriterienVon($kurs->kriterien, $kurs->bildungsplan),
                'ziele' => $kurs->ziele,
                'herausforderungen' => $kurs->herausforderungen ?? [],
                'besitzer' => $kurs->besitzer->email,
            ]);

        return response()->json(['domain' => $domain, 'kurse' => $kurse]);
    }
}
