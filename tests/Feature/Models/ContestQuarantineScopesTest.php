<?php

use App\Models\Contest;

it('keeps quarantined contests out of both the desk and the archive', function () {
    $desk = Contest::factory()->create();
    $archived = Contest::factory()->dismissed()->create();
    $quarantined = Contest::factory()->quarantined()->create();
    $expiredQuarantined = Contest::factory()->closedAt(now()->subDays(5))->quarantined()->create();

    $visible = Contest::query()->visible()->pluck('id')->all();
    $archive = Contest::query()->archived()->pluck('id')->all();
    $quarantine = Contest::query()->quarantined()->pluck('id')->all();

    expect($visible)->toBe([$desk->id])
        ->and($archive)->toBe([$archived->id])
        ->and($quarantine)->toEqualCanonicalizing([$quarantined->id, $expiredQuarantined->id]);

    // As três listas cobrem tudo, sem sobreposição.
    expect(collect([...$visible, ...$archive, ...$quarantine])->sort()->values()->all())
        ->toBe(Contest::query()->pluck('id')->sort()->values()->all());
});

it('releases the pin when a contest enters quarantine', function () {
    $contest = Contest::factory()->pinned(4)->create();

    $contest->quarantined_at = now();
    $contest->save();

    expect($contest->refresh()->pinned_slot)->toBeNull();
});
