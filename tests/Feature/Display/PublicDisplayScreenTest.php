<?php

declare(strict_types=1);

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('public display screen is accessible without authentication', function () {
    $response = $this->get(route('display.screen'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('display/screen')
            ->has('orders')
        );
});

test('public display screen only includes active local orders', function () {
    // Orden local activa sin cuenta (debe incluirse con su código)
    $activeLocalOrder = Order::factory()->create([
        'user_id' => null,
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Preparing,
        'code' => 'LOCAL1',
    ]);

    // Orden de delivery activa (NO debe incluirse)
    $client = User::factory()->client()->create(['phone' => '5512345678']);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);
    Order::factory()->create([
        'user_id' => $client->id,
        'user_address_id' => $address->id,
        'home_delivery' => true,
        'status' => OrderStatusesEnum::Preparing,
    ]);

    // Orden local completada (NO debe incluirse)
    Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Complete,
    ]);

    // Orden local cancelada (NO debe incluirse)
    Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Canceled,
    ]);

    $response = $this->get(route('display.screen'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('display/screen')
            ->has('orders', 1)
            ->where('orders.0.id', $activeLocalOrder->id)
            ->where('orders.0.code', 'LOCAL1')
        );
});

test('public display screen strictly masks client email and omits sensitive data', function () {
    $client = User::factory()->client()->create([
        'name' => 'Eduardo Perez',
        'email' => 'eduardo.perez@example.com',
        'phone' => '5599887766',
    ]);

    $order = Order::factory()->create([
        'user_id' => $client->id,
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Ready,
        'total' => 15000,
    ]);

    $response = $this->get(route('display.screen'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('display/screen')
            ->has('orders', 1, fn (Assert $item) => $item
                ->where('id', $order->id)
                ->where('user.name', 'Eduardo Perez')
                ->where('user.email', 'e****@example.com')
                ->where('code', null)
                ->where('status', OrderStatusesEnum::Ready->value)
                ->etc()
            )
        );

    // Verificar en el contenido serializado que jamás aparezcan los datos sensibles
    $content = $response->getContent();
    expect($content)->not->toContain('eduardo.perez@example.com')
        ->and($content)->not->toContain('5599887766')
        ->and($content)->not->toContain('15000');
});

test('public display screen displays code and null email for guest orders', function () {
    $guestOrder = Order::factory()->create([
        'user_id' => null,
        'customer_name' => 'Invitado Especial',
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Pending,
        'code' => 'XYZ987',
    ]);

    $response = $this->get(route('display.screen'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('display/screen')
            ->has('orders', 1, fn (Assert $item) => $item
                ->where('id', $guestOrder->id)
                ->where('code', 'XYZ987')
                ->where('customer_name', 'Invitado Especial')
                ->where('user', null)
                ->etc()
            )
        );
});
