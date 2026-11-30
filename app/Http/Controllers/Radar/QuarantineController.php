<?php

namespace App\Http\Controllers\Radar;

use App\Models\Contest;
use App\Support\Radar\ContestPresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Quarentena (docs/01-modelo-de-dados.md → "Quarentena"): concursos novos
 * achados pela rodada semanal esperam a decisão do dono aqui, fora da mesa.
 *
 * - `GET /quarantine` lista, mais antigos primeiro, com quantos dias está parado.
 * - `POST /contests/{contest}/quarantine/approve` solta na mesa (caixa de itens).
 * - Descartar reusa `POST /contests/{contest}/dismiss`: `Contest::booted()`
 *   limpa `quarantined_at` ao descartar, e o concurso vai pro arquivo.
 */
class QuarantineController
{
    /** A partir de quantos dias parado o item pede decisão. */
    public const int STALE_DAYS = 28;

    public function index(): Response
    {
        $now = Carbon::now();

        $contests = Contest::query()
            ->quarantined()
            ->with(['events', 'results'])
            ->get();

        return Inertia::render('radar/quarantine', [
            'contests' => $contests->map(function (Contest $c) use ($now) {
                $days = (int) $c->quarantined_at->startOfDay()->diffInDays($now->copy()->startOfDay());

                return [
                    ...ContestPresenter::present($c),
                    'quarantine_days' => $days,
                    'quarantine_stale' => $days >= self::STALE_DAYS,
                    'locations' => $c->locations ?? [],
                    'salary_note' => $c->salary_note,
                    'summary' => $c->dossier['summary'] ?? [],
                    'gaps' => $c->dossier['gaps'] ?? [],
                ];
            })->all(),
            'staleDays' => self::STALE_DAYS,
        ]);
    }

    public function approve(Contest $contest): JsonResponse
    {
        if (! $contest->isQuarantined()) {
            return response()->json(['message' => 'Esse concurso não está em quarentena.'], 422);
        }

        $contest->quarantined_at = null;
        $contest->save();

        return response()->json(['contest' => ContestPresenter::present($contest->refresh()->load(['events', 'results']))]);
    }
}
