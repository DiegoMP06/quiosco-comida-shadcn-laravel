<?php

use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('user roles helpers identify admin, employee and client correctly', function () {
    $admin = User::factory()->admin()->make();
    $employee = User::factory()->employee()->make();
    $client = User::factory()->client()->make();

    expect($admin->isAdmin())->toBeTrue()
        ->and($admin->isEmployee())->toBeFalse()
        ->and($admin->isClient())->toBeFalse();

    expect($employee->isEmployee())->toBeTrue()
        ->and($employee->isAdmin())->toBeFalse()
        ->and($employee->isClient())->toBeFalse();

    expect($client->isClient())->toBeTrue()
        ->and($client->isAdmin())->toBeFalse()
        ->and($client->isEmployee())->toBeFalse();
});

test('user isBlocked returns true only when blocked_at is set', function () {
    $activeUser = User::factory()->make(['blocked_at' => null]);
    $blockedUser = User::factory()->blocked()->make();

    expect($activeUser->isBlocked())->toBeFalse()
        ->and($blockedUser->isBlocked())->toBeTrue();
});

test('user isSuspended returns true when suspended_until is in the future', function () {
    $activeUser = User::factory()->make(['suspended_until' => null]);
    $suspendedUser = User::factory()->suspended('Violación de normas', now()->addDays(3))->make();
    $pastSuspendedUser = User::factory()->make([
        'suspended_until' => now()->subMinutes(10),
    ]);

    expect($activeUser->isSuspended())->toBeFalse()
        ->and($suspendedUser->isSuspended())->toBeTrue()
        ->and($pastSuspendedUser->isSuspended())->toBeFalse();
});

test('user isActive returns true only when not blocked and not suspended', function () {
    $activeUser = User::factory()->make();
    $blockedUser = User::factory()->blocked()->make();
    $suspendedUser = User::factory()->suspended()->make();
    $bothUser = User::factory()->blocked()->suspended()->make();

    expect($activeUser->isActive())->toBeTrue()
        ->and($blockedUser->isActive())->toBeFalse()
        ->and($suspendedUser->isActive())->toBeFalse()
        ->and($bothUser->isActive())->toBeFalse();
});

test('suspension expires automatically using travel', function () {
    $user = User::factory()->create([
        'suspended_until' => now()->addDays(2),
        'suspension_reason' => 'Suspensión temporal',
    ]);

    expect($user->isSuspended())->toBeTrue()
        ->and($user->isActive())->toBeFalse();

    // Viajamos en el tiempo 3 días al futuro
    test()->travel(3)->days();

    expect($user->isSuspended())->toBeFalse()
        ->and($user->isActive())->toBeTrue();
});

test('user has orders and addresses relationships', function () {
    $user = User::factory()->create();

    $address = UserAddress::factory()->create(['user_id' => $user->id]);
    $order = Order::factory()->create(['user_id' => $user->id]);

    expect($user->addresses)->toHaveCount(1)
        ->and($user->addresses->first()->id)->toBe($address->id)
        ->and($user->orders)->toHaveCount(1)
        ->and($user->orders->first()->id)->toBe($order->id);
});
