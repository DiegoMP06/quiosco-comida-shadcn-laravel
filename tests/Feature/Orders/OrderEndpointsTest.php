<?php

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Orders\Order;
use App\Models\Products\ProductVariant;
use App\Models\User;

test('guest can create order via POST /orders', function () {
    $variant = ProductVariant::factory()->create(['price' => 3500]);

    $response = $this->post(route('orders.store'), [
        'customer_name' => 'Invitado Web',
        'home_delivery' => false,
        'items' => [
            ['product_variant_id' => $variant->id, 'quantity' => 2],
        ],
    ]);

    $order = Order::query()->where('customer_name', 'Invitado Web')->firstOrFail();

    $response->assertRedirect(route('orders.confirmation', $order))
        ->assertSessionHas('last_guest_order_id', $order->id);

    $this->assertDatabaseHas('orders', [
        'customer_name' => 'Invitado Web',
        'total' => 7000,
    ]);
});

test('employee can create counter order via POST /admin/orders/counter while client is redirected', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $variant = ProductVariant::factory()->create(['price' => 2500]);

    // Cliente intenta crear orden de mostrador -> redirigido a su dashboard
    $this->actingAs($client)
        ->post(route('orders.counter.store'), [
            'customer_name' => 'Prueba',
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 1]],
        ])
        ->assertRedirect(route('dashboard'));

    // Empleado crea orden de mostrador -> redirección con éxito
    $response = $this->actingAs($employee)
        ->post(route('orders.counter.store'), [
            'customer_name' => 'Cliente Mostrador',
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 1]],
        ]);

    $response->assertRedirect()
        ->assertSessionHas('message', 'Orden creada exitosamente.');
});

test('employee can update order status via PATCH /admin/orders/{order}/status', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $order = Order::factory()->local()->pending()->create();

    // Cliente intenta cambiar estado -> redirigido a su dashboard
    $this->actingAs($client)
        ->patch(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
        ])
        ->assertRedirect(route('dashboard'));

    // Empleado cambia estado -> redirección con éxito
    $response = $this->actingAs($employee)
        ->patch(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
        ]);

    $response->assertRedirect()
        ->assertSessionHas('success', 'Estado de la orden actualizado con éxito.');

    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Preparing);
});

test('employee can search active client by email for counter checkout', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create([
        'name' => 'Carlos Cliente',
        'email' => 'carlos@ejemplo.com',
        'phone' => '5511223344',
    ]);

    $response = $this->actingAs($employee)
        ->getJson(route('orders.customer.search', ['search' => 'carlos@ejemplo.com']));

    $response->assertOk()
        ->assertJson([
            'found' => true,
            'customer' => [
                'id' => $client->id,
                'name' => 'Carlos Cliente',
                'email' => 'c****@ejemplo.com',
                'phone' => '5511223344',
            ],
        ]);
});

test('guest order creation is rate limited to 10 requests per minute', function () {
    $variant = ProductVariant::factory()->create(['price' => 1000]);

    // Send 10 successful requests
    for ($i = 0; $i < 10; $i++) {
        $response = $this->post(route('orders.store'), [
            'customer_name' => "Invitado {$i}",
            'home_delivery' => false,
            'items' => [
                ['product_variant_id' => $variant->id, 'quantity' => 1],
            ],
        ]);
        $response->assertRedirect();
    }

    // The 11th request should be throttled (429)
    $throttledResponse = $this->post(route('orders.store'), [
        'customer_name' => 'Invitado 11',
        'home_delivery' => false,
        'items' => [
            ['product_variant_id' => $variant->id, 'quantity' => 1],
        ],
    ]);

    $throttledResponse->assertStatus(429);
});

test('employee can set custom delivery_time when moving delivery order to preparing', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->delivery()->pending()->create(['delivery_time' => null]);

    $this->actingAs($employee)
        ->patch(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
            'delivery_time' => 45,
        ])
        ->assertRedirect();

    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Preparing)
        ->and($order->fresh()->delivery_time)->toBe(45);
});

test('invalid delivery_time is rejected when updating order status', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->delivery()->pending()->create();

    $this->actingAs($employee)
        ->patch(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
            'delivery_time' => 0,
        ])
        ->assertSessionHasErrors(['delivery_time']);
});
