<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('kurse', function (Blueprint $table) {
            $table->string('bildungsplan', 32)->default('grafiker')->index()->after('nummer')
                ->comment('Id des Bildungsplans aus config/bildungsplaene.php (ADR 0004).');
            $table->json('herausforderungen')->nullable()->after('ziele')
                ->comment('Ids der gewählten Herausforderungen, etwa empathie-2; nur bei Bildungsplänen mit Haltungen.');
        });
    }

    public function down(): void
    {
        Schema::table('kurse', function (Blueprint $table) {
            $table->dropIndex(['bildungsplan']);
            $table->dropColumn(['bildungsplan', 'herausforderungen']);
        });
    }
};
