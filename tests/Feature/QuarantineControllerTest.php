<?php

use App\Enums\EnrollmentStatus;
use App\Models\Contest;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    config(['radar.llm.api_key' => null]);
});

it('redirects guests to login', function () {
    $this->get('/quarantine')->assertRedirect(route('login'));
    $contest = Contest::factory()->quarantined()->create();
    $this->post("/contests/{$contest->id}/quarantine/approve")->assertRedirect(route('login'));
});

it('lists only quarantined contests, oldest first, flagging the stale ones', function () {
    $this->actingAs(User::factory()->create());

    Contest::factory()->create(); // na mesa
    Contest::factory()->dismissed()->create(); // no arquivo
    $recent = Contest::factory()->quarantined(now()->subDays(3))->create();
    $stale = Contest::factory()->quarantined(now()->subDays(30))->create();

    $this->get('/quarantine')->assertInertia(fn (Assert $page) => $page
        ->component('radar/quarantine')
        ->has('contests', 2)
        ->where('contests.0.id', $stale->id)
        ->where('contests.0.quarantine_stale', true)
        ->where('contests.0.quarantine.fit', 'alto')
        ->where('contests.1.id', $recent->id)
        ->where('contests.1.quarantine_days', 3)
        ->where('contests.1.quarantine_stale', false)
        ->where('quarantineCount', 2)
    );
});

it('approves a quarantined contest and puts it on the desk', function () {
    $this->actingAs(User::factory()->create());

    $contest = Contest::factory()->quarantined()->create();

    expect(Contest::query()->visible()->pluck('id')->all())->not->toContain($contest->id);

    $this->postJson("/contests/{$contest->id}/quarantine/approve")
        ->assertOk()
        ->assertJsonPath('contest.quarantined_at', null);

    $contest->refresh();
    expect($contest->isQuarantined())->toBeFalse()
        ->and($contest->enrollment_status)->toBe(EnrollmentStatus::NotEnrolled)
        ->and($contest->quarantine['fit'])->toBe('alto') // histórico do porquê fica
        ->and(Contest::query()->visible()->pluck('id')->all())->toContain($contest->id);
});

it('refuses to approve a contest that is not in quarantine', function () {
    $this->actingAs(User::factory()->create());

    $contest = Contest::factory()->create();

    $this->postJson("/contests/{$contest->id}/quarantine/approve")->assertStatus(422);
});

it('discards a quarantined contest through the dismiss endpoint, sending it to the archive', function () {
    $this->actingAs(User::factory()->create());

    $contest = Contest::factory()->quarantined()->create();

    $this->postJson("/contests/{$contest->id}/dismiss", ['reason' => 'lotação no RJ'])
        ->assertOk()
        ->assertJsonPath('contest.quarantined_at', null)
        ->assertJsonPath('contest.dismissed_reason', 'lotação no RJ');

    expect(Contest::query()->quarantined()->count())->toBe(0)
        ->and(Contest::query()->archived()->pluck('id')->all())->toBe([$contest->id]);
});

it('does not let a quarantined contest into the attache case', function () {
    $this->actingAs(User::factory()->create());

    $contest = Contest::factory()->quarantined()->create();

    $this->postJson("/contests/{$contest->id}/pin")->assertStatus(422);
    expect($contest->refresh()->pinned_slot)->toBeNull();

    $this->patchJson('/pins', ['order' => [$contest->id]]);
    expect($contest->refresh()->pinned_slot)->toBeNull();
});
