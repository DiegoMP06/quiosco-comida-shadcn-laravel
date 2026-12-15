<?php

declare(strict_types=1);

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('employee and admin can access delivery queue', function () {
    $employee = User::factory()->employee()->create();

    $this->actingAs($employee)->get(route('admin.delivery'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/delivery-queue')
            ->has('orders')
        );
});

test('client cannot access delivery queue', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('admin.delivery'))->assertForbidden();
});

test('delivery queue only shows active home delivery orders with address and phone', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create(['phone' => '5544332211']);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    // Active delivery order
    Order::factory()->create([
        'user_id' => $client->id,
        'user_address_id' => $address->id,
        'home_delivery' => true,
        'status' => OrderStatusesEnum::Pending,
    ]);

    // Local order (should not be in delivery queue)
    Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Pending,
    ]);

    // Completed delivery order (should not be active in delivery queue)
    Order::factory()->create([
        'user_id' => $client->id,
        'home_delivery' => true,
        'status' => OrderStatusesEnum::Complete,
    ]);

    $this->actingAs($employee)->get(route('admin.delivery'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/delivery-queue')
            ->has('orders', 1, fn (Assert $item) => $item
                ->where('home_delivery', true)
                ->where('customer_phone', '5544332211')
                ->etc()
            )
        );
});

test('delivery order follows valid transition flow up to complete', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->create([
        'home_delivery' => true,
        'status' => OrderStatusesEnum::Pending,
    ]);

    // Pending -> Preparing
    $this->actingAs($employee)->patchJson(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Preparing->value,
    ])->assertOk();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Preparing);

    // Preparing -> Sent
    $this->actingAs($employee)->patchJson(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Sent->value,
    ])->assertOk();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Sent);

    // Sent -> Complete
    $this->actingAs($employee)->patchJson(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Complete->value,
    ])->assertOk();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Complete);
});
