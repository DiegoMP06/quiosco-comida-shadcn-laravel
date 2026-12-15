<?php

use App\Models\Client\UserAddress;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

test('client can view, update and delete their own address', function () {
    $client = User::factory()->client()->create();
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    expect(Gate::forUser($client)->allows('view', $address))->toBeTrue()
        ->and(Gate::forUser($client)->allows('update', $address))->toBeTrue()
        ->and(Gate::forUser($client)->allows('delete', $address))->toBeTrue()
        ->and(Gate::forUser($client)->allows('create', UserAddress::class))->toBeTrue();
});

test('client cannot view, update or delete an address belonging to another client (prevent IDOR)', function () {
    $clientA = User::factory()->client()->create();
    $clientB = User::factory()->client()->create();

    $addressB = UserAddress::factory()->create(['user_id' => $clientB->id]);

    expect(Gate::forUser($clientA)->allows('view', $addressB))->toBeFalse()
        ->and(Gate::forUser($clientA)->allows('update', $addressB))->toBeFalse()
        ->and(Gate::forUser($clientA)->allows('delete', $addressB))->toBeFalse();
});
