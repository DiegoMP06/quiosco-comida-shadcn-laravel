<?php

declare(strict_types=1);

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
        'price' => 3500,
        'available' => true,
    ]);
});

test('employee and admin can view counter order page', function () {
    $employee = User::factory()->employee()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($employee)->get(route('admin.counter'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/counter-order')
            ->has('categories')
            ->has('products')
        );

    $this->actingAs($admin)->get(route('admin.counter'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/counter-order')
            ->has('categories')
            ->has('products')
        );
});

test('client cannot view counter order page', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('admin.counter'))->assertRedirect(route('dashboard'));
});

test('guest cannot view counter order page and is redirected to login', function () {
    $this->get(route('admin.counter'))->assertRedirect(route('login'));
});

test('employee can create anonymous counter order with generated code', function () {
    $employee = User::factory()->employee()->create();

    $payload = [
        'customer_name' => 'Cliente Mostrador',
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 2,
            ],
        ],
    ];

    $response = $this->actingAs($employee)->post(route('orders.counter.store'), $payload);

    $response->assertRedirect()
        ->assertSessionHas('message', 'Orden creada exitosamente.');

    $this->assertDatabaseHas('orders', [
        'customer_name' => 'Cliente Mostrador',
        'user_id' => null,
        'home_delivery' => false,
        'total' => 7000,
    ]);

    $order = Order::where('customer_name', 'Cliente Mostrador')->first();
    expect($order->code)->not->toBeNull()
        ->and(strlen($order->code))->toBe(6);
});

test('employee can create counter order for registered client by customer_id', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create(['email' => 'cliente.registrado@test.com']);

    $payload = [
        'customer_id' => $client->id,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->actingAs($employee)->post(route('orders.counter.store'), $payload);

    $response->assertRedirect()
        ->assertSessionHas('message', 'Orden creada exitosamente.');

    $this->assertDatabaseHas('orders', [
        'user_id' => $client->id,
        'home_delivery' => false,
        'total' => 3500,
    ]);
});

test('counter order requires valid customer_id if provided', function () {
    $employee = User::factory()->employee()->create();

    $payload = [
        'customer_id' => 999999,
        'items' => [
            [
                'product_variant_id' => $this->variant->id,
                'quantity' => 1,
            ],
        ],
    ];

    $response = $this->actingAs($employee)->post(route('orders.counter.store'), $payload);

    $response->assertSessionHasErrors(['customer_id']);
});
