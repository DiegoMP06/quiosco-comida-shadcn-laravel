<?php

use App\Actions\Orders\GenerateOrderCodeAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('generates valid 6 character uppercase unique code without confusing characters', function () {
    $action = app(GenerateOrderCodeAction::class);

    $code = $action->handle();

    expect($code)->toBeString()
        ->and(strlen($code))->toBe(6)
        ->and($code)->toBe(strtoupper($code))
        ->and($code)->not->toMatch('/[0O1I]/')
        ->and($code)->toMatch('/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/');
});

test('generates distinct codes across calls', function () {
    $action = app(GenerateOrderCodeAction::class);

    $codes = collect(range(1, 10))->map(fn () => $action->handle());

    expect($codes->unique()->count())->toBe(10);
});
