<?php

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Orders\Order;
use App\Models\Products\ProductVariant;
use App\Models\User;

test('guest can create order via POST /orders', function () {
    $variant = ProductVariant::factory()->create(['price' => 3500]);

    $response = $this->postJson(route('orders.store'), [
        'customer_name' => 'Invitado Web',
        'home_delivery' => false,
        'items' => [
            ['product_variant_id' => $variant->id, 'quantity' => 2],
        ],
    ]);

    $response->assertCreated()
        ->assertJsonStructure([
            'message',
            'order' => ['id', 'code', 'status', 'total', 'home_delivery'],
        ]);

    $this->assertDatabaseHas('orders', [
        'customer_name' => 'Invitado Web',
        'total' => 7000,
    ]);
});

test('employee can create counter order via POST /admin/orders/counter while client is forbidden', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $variant = ProductVariant::factory()->create(['price' => 2500]);

    // Cliente intenta crear orden de mostrador -> 403
    $this->actingAs($client)
        ->postJson(route('orders.counter.store'), [
            'customer_name' => 'Prueba',
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 1]],
        ])
        ->assertForbidden();

    // Empleado crea orden de mostrador -> 201
    $response = $this->actingAs($employee)
        ->postJson(route('orders.counter.store'), [
            'customer_name' => 'Cliente Mostrador',
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 1]],
        ]);

    $response->assertCreated()
        ->assertJson([
            'message' => 'Orden de mostrador creada con éxito.',
        ]);
});

test('employee can update order status via PATCH /admin/orders/{order}/status', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $order = Order::factory()->local()->pending()->create();

    // Cliente intenta cambiar estado -> 403
    $this->actingAs($client)
        ->patchJson(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
        ])
        ->assertForbidden();

    // Empleado cambia estado -> 200
    $response = $this->actingAs($employee)
        ->patchJson(route('orders.status.update', $order), [
            'status' => OrderStatusesEnum::Preparing->value,
        ]);

    $response->assertOk()
        ->assertJson([
            'message' => 'Estado de la orden actualizado con éxito.',
            'order' => [
                'status' => OrderStatusesEnum::Preparing->value,
            ],
        ]);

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
        ->getJson(route('orders.customer.search', ['email' => 'carlos@ejemplo.com']));

    $response->assertOk()
        ->assertJson([
            'found' => true,
            'client' => [
                'id' => $client->id,
                'name' => 'Carlos Cliente',
                'email' => 'carlos@ejemplo.com',
                'phone' => '5511223344',
            ],
        ]);
});

test('guest order creation is rate limited to 10 requests per minute', function () {
    $variant = ProductVariant::factory()->create(['price' => 1000]);

    // Send 10 successful requests
    for ($i = 0; $i < 10; $i++) {
        $response = $this->postJson(route('orders.store'), [
            'customer_name' => "Invitado {$i}",
            'home_delivery' => false,
            'items' => [
                ['product_variant_id' => $variant->id, 'quantity' => 1],
            ],
        ]);
        $response->assertCreated();
    }

    // The 11th request should be throttled (429)
    $throttledResponse = $this->postJson(route('orders.store'), [
        'customer_name' => 'Invitado 11',
        'home_delivery' => false,
        'items' => [
            ['product_variant_id' => $variant->id, 'quantity' => 1],
        ],
    ]);

    $throttledResponse->assertStatus(429);
});
