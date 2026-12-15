<?php

declare(strict_types=1);

use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $category = ProductCategory::factory()->create();
    $this->product = Product::factory()->create([
        'product_category_id' => $category->id,
        'available' => true,
    ]);
    $this->variant = ProductVariant::factory()->create([
        'product_id' => $this->product->id,
        'name' => 'Grande',
        'price' => 5000,
        'available' => true,
    ]);
});

test('guest can access checkout page', function () {
    $response = $this->get(route('checkout'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/checkout')
            ->where('addresses', [])
            ->where('hasPhone', false)
        );
});

test('client can access checkout page and sees addresses and phone status', function () {
    $client = User::factory()->client()->create(['phone' => '5512345678']);
    UserAddress::factory()->create(['user_id' => $client->id, 'name' => 'Casa']);

    $response = $this->actingAs($client)->get(route('checkout'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/checkout')
            ->where('hasPhone', true)
            ->has('addresses', 1)
        );
});

test('guest can submit local takeaway order and gets redirected with session', function () {
    $payload = [
        'customer_name' => 'Carlos Invitado',
        'home_delivery' => false,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 2,
            ],
        ],
    ];

    $response = $this->post(route('orders.store'), $payload);

    $this->assertDatabaseHas('orders', [
        'customer_name' => 'Carlos Invitado',
        'user_id' => null,
        'home_delivery' => false,
        'total' => 10000,
    ]);

    $order = Order::where('customer_name', 'Carlos Invitado')->first();

    $response->assertRedirect(route('orders.confirmation', $order));
    $response->assertSessionHas('last_guest_order_id', $order->id);
});

test('guest cannot submit home delivery order', function () {
    $payload = [
        'customer_name' => 'Carlos Invitado',
        'home_delivery' => true,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->post(route('orders.store'), $payload);

    $response->assertSessionHasErrors(['home_delivery']);
});

test('guest order requires customer name', function () {
    $payload = [
        'customer_name' => '',
        'home_delivery' => false,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->post(route('orders.store'), $payload);

    $response->assertSessionHasErrors(['customer_name']);
});

test('client with phone and address can submit delivery order', function () {
    $client = User::factory()->client()->create(['phone' => '5598765432']);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    $payload = [
        'home_delivery' => true,
        'user_address_id' => $address->id,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->actingAs($client)->post(route('orders.store'), $payload);

    $this->assertDatabaseHas('orders', [
        'user_id' => $client->id,
        'user_address_id' => $address->id,
        'home_delivery' => true,
        'total' => 5000,
    ]);

    $order = Order::where('user_id', $client->id)->first();
    $response->assertRedirect(route('orders.confirmation', $order));
});

test('client without phone is rejected for home delivery', function () {
    $client = User::factory()->client()->create(['phone' => null]);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    $payload = [
        'home_delivery' => true,
        'user_address_id' => $address->id,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->actingAs($client)->post(route('orders.store'), $payload);

    $response->assertSessionHasErrors(['phone']);
});

test('client cannot use an address belonging to another client', function () {
    $clientA = User::factory()->client()->create(['phone' => '5511111111']);
    $clientB = User::factory()->client()->create(['phone' => '5522222222']);
    $addressB = UserAddress::factory()->create(['user_id' => $clientB->id]);

    $payload = [
        'home_delivery' => true,
        'user_address_id' => $addressB->id,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->actingAs($clientA)->post(route('orders.store'), $payload);

    $response->assertSessionHasErrors(['user_address_id']);
});
