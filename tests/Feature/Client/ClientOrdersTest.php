<?php

declare(strict_types=1);

use App\Models\Orders\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guest cannot access client orders list', function () {
    $response = $this->get(route('client.orders'));

    $response->assertRedirect(route('login'));
});

test('client can view their orders history paginated', function () {
    $client = User::factory()->client()->create();
    Order::factory()->count(3)->create(['user_id' => $client->id]);

    // Another client's order
    $otherClient = User::factory()->client()->create();
    Order::factory()->create(['user_id' => $otherClient->id]);

    $response = $this->actingAs($client)->get(route('client.orders'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/orders')
            ->has('orders.data', 3)
        );
});

test('client can view own order confirmation', function () {
    $client = User::factory()->client()->create();
    $order = Order::factory()->create(['user_id' => $client->id]);

    $response = $this->actingAs($client)->get(route('orders.confirmation', $order));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/order-confirmation')
            ->where('order.id', $order->id)
        );
});

test('client cannot view another clients order confirmation', function () {
    $clientA = User::factory()->client()->create();
    $clientB = User::factory()->client()->create();
    $orderB = Order::factory()->create(['user_id' => $clientB->id]);

    $response = $this->actingAs($clientA)->get(route('orders.confirmation', $orderB));

    $response->assertForbidden();
});

test('guest can view order confirmation if session has matching last_guest_order_id', function () {
    $order = Order::factory()->create(['user_id' => null, 'customer_name' => 'Invitado']);

    $response = $this->withSession(['last_guest_order_id' => $order->id])
        ->get(route('orders.confirmation', $order));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/order-confirmation')
            ->where('order.id', $order->id)
        );
});

test('guest without matching session cannot view guest order confirmation', function () {
    $order = Order::factory()->create(['user_id' => null, 'customer_name' => 'Invitado']);

    $response = $this->get(route('orders.confirmation', $order));

    $response->assertForbidden();
});
