<?php

/*
 * Die Bildungspläne, zu denen ein Kurs gehören kann (ADR 0004), je mit den Schlüsseln seiner
 * Beurteilungskriterien. Die Bezeichnungen und alles Weitere stehen in daten/<id>.json; der Server
 * braucht nur, was er prüft. tests/Feature/BildungsplaeneTest.php vergleicht beides.
 */
return [
    // Kurse ohne Angabe, etwa aus einem Browser mit älterem Stand, gehören hierhin.
    'vorgabe' => 'grafiker',

    'plaene' => [
        'grafiker' => ['entwicklung', 'gestaltungskonzept', 'umsetzung', 'vermittlung'],
        'ux-ui-designer' => ['analyse', 'konzept', 'ausarbeitung', 'praesentation'],
    ],
];
