<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Quarentena (docs/01-modelo-de-dados.md → "Quarentena"): concurso novo
 * achado pela rodada semanal fica fora da mesa até o dono aprovar ou
 * descartar. `quarantined_at` não nulo = em quarentena; `quarantine` guarda
 * o porquê da seleção (why_selected, fit, fit_reason, sources).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('contests', function (Blueprint $table) {
            $table->timestamp('quarantined_at')->nullable()->after('dismissed_reason');
            $table->json('quarantine')->nullable()->after('quarantined_at');
            $table->index('quarantined_at');
        });
    }

    public function down(): void
    {
        Schema::table('contests', function (Blueprint $table) {
            $table->dropIndex(['quarantined_at']);
            $table->dropColumn(['quarantined_at', 'quarantine']);
        });
    }
};
