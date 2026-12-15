<?php

use App\Models\Orders\Order;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

test('admin and employee can view any order', function () {
    $admin = User::factory()->admin()->create();
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();

    $order = Order::factory()->create(['user_id' => $client->id]);

    expect(Gate::forUser($admin)->allows('view', $order))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('view', $order))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('viewAny', Order::class))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('viewAny', Order::class))->toBeTrue();
});

test('client can view their own order but cannot view orders belonging to other clients', function () {
    $clientA = User::factory()->client()->create();
    $clientB = User::factory()->client()->create();

    $orderA = Order::factory()->create(['user_id' => $clientA->id]);
    $orderB = Order::factory()->create(['user_id' => $clientB->id]);

    expect(Gate::forUser($clientA)->allows('view', $orderA))->toBeTrue()
        ->and(Gate::forUser($clientA)->allows('view', $orderB))->toBeFalse();
});

test('admin and employee can update order status but client cannot', function () {
    $admin = User::factory()->admin()->create();
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();

    $order = Order::factory()->create(['user_id' => $client->id]);

    expect(Gate::forUser($admin)->allows('update', $order))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('update', $order))->toBeTrue()
        ->and(Gate::forUser($client)->allows('update', $order))->toBeFalse();
});

test('only admin can delete orders', function () {
    $admin = User::factory()->admin()->create();
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();

    $order = Order::factory()->create(['user_id' => $client->id]);

    expect(Gate::forUser($admin)->allows('delete', $order))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('delete', $order))->toBeFalse()
        ->and(Gate::forUser($client)->allows('delete', $order))->toBeFalse();
});
