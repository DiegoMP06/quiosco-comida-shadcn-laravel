<?php

declare(strict_types=1);

use App\Models\Client\UserAddress;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guest cannot access user addresses', function () {
    $response = $this->get(route('user-addresses.index'));

    $response->assertRedirect(route('login'));
});

test('client can view their addresses index', function () {
    $client = User::factory()->client()->create();
    UserAddress::factory()->count(2)->create(['user_id' => $client->id]);

    $response = $this->actingAs($client)->get(route('user-addresses.index'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/addresses/addresses')
            ->has('addresses', 2)
        );
});

test('client can create an address with valid coordinates', function () {
    $client = User::factory()->client()->create();

    $payload = [
        'name' => 'Oficina Central',
        'street' => 'Av. Insurgentes Sur',
        'number' => '1602',
        'colony' => 'Crédito Constructor',
        'city' => 'Benito Juárez',
        'zip' => '03940',
        'description' => 'Piso 5, recepción.',
        'lat' => 19.3638,
        'lng' => -99.1824,
    ];

    $response = $this->actingAs($client)->post(route('user-addresses.store'), $payload);

    $response->assertRedirect(route('user-addresses.index'));
    $this->assertDatabaseHas('user_addresses', [
        'user_id' => $client->id,
        'name' => 'Oficina Central',
        'street' => 'Av. Insurgentes Sur',
    ]);
});

test('address coordinates outside valid range are rejected', function () {
    $client = User::factory()->client()->create();

    $payload = [
        'name' => 'Invalida',
        'street' => 'Calle Falsa',
        'colony' => 'Centro',
        'city' => 'CDMX',
        'lat' => 105.0000, // Fuera del rango (-90 a 90)
        'lng' => -99.1332,
    ];

    $response = $this->actingAs($client)->post(route('user-addresses.store'), $payload);

    $response->assertSessionHasErrors(['lat']);
});

test('client can view edit form for own address', function () {
    $client = User::factory()->client()->create();
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    $response = $this->actingAs($client)->get(route('user-addresses.edit', $address));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/addresses/edit-address')
            ->where('address.id', $address->id)
        );
});

test('client cannot view or edit address of another user', function () {
    $clientA = User::factory()->client()->create();
    $clientB = User::factory()->client()->create();
    $addressB = UserAddress::factory()->create(['user_id' => $clientB->id]);

    $response = $this->actingAs($clientA)->get(route('user-addresses.edit', $addressB));
    $response->assertForbidden();

    $responseUpdate = $this->actingAs($clientA)->put(route('user-addresses.update', $addressB), [
        'name' => 'Hacked',
        'street' => 'Hacked Street',
        'colony' => 'Centro',
        'city' => 'CDMX',
        'lat' => 19.4326,
        'lng' => -99.1332,
    ]);
    $responseUpdate->assertForbidden();
});

test('client can update own address', function () {
    $client = User::factory()->client()->create();
    $address = UserAddress::factory()->create(['user_id' => $client->id, 'name' => 'Antiguo']);

    $response = $this->actingAs($client)->put(route('user-addresses.update', $address), [
        'name' => 'Nuevo Nombre',
        'street' => $address->street,
        'colony' => $address->colony,
        'city' => $address->city,
        'lat' => 19.4326,
        'lng' => -99.1332,
    ]);

    $response->assertRedirect(route('user-addresses.index'));
    $this->assertDatabaseHas('user_addresses', [
        'id' => $address->id,
        'name' => 'Nuevo Nombre',
    ]);
});

test('client can delete own address but cannot delete another users address', function () {
    $clientA = User::factory()->client()->create();
    $clientB = User::factory()->client()->create();
    $addressA = UserAddress::factory()->create(['user_id' => $clientA->id]);
    $addressB = UserAddress::factory()->create(['user_id' => $clientB->id]);

    // Client A attempts to delete Client B's address
    $forbiddenDelete = $this->actingAs($clientA)->delete(route('user-addresses.destroy', $addressB));
    $forbiddenDelete->assertForbidden();
    $this->assertDatabaseHas('user_addresses', ['id' => $addressB->id]);

    // Client A deletes own address
    $response = $this->actingAs($clientA)->delete(route('user-addresses.destroy', $addressA));
    $response->assertRedirect();
    $this->assertSoftDeleted('user_addresses', ['id' => $addressA->id]);
});
