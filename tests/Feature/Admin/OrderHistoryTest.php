<?php

declare(strict_types=1);

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Orders\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('employee and admin can access order history', function () {
    $employee = User::factory()->employee()->create();

    $this->actingAs($employee)->get(route('admin.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-history')
            ->has('orders.data')
            ->has('filters')
        );
});

test('client cannot access order history', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('admin.history'))->assertRedirect(route('dashboard'));
});

test('order history can filter by status, delivery type and date', function () {
    $employee = User::factory()->employee()->create();

    $completedOrder = Order::factory()->create([
        'status' => OrderStatusesEnum::Complete,
        'home_delivery' => true,
        'created_at' => now()->subDay(),
    ]);

    $pendingLocalOrder = Order::factory()->create([
        'status' => OrderStatusesEnum::Pending,
        'home_delivery' => false,
        'created_at' => now(),
    ]);

    // Filter by status = complete
    $this->actingAs($employee)->get(route('admin.history', ['status' => 'complete']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-history')
            ->has('orders.data', 1)
            ->where('orders.data.0.id', $completedOrder->id)
        );

    // Filter by is_delivery = false (local)
    $this->actingAs($employee)->get(route('admin.history', ['is_delivery' => 'false']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-history')
            ->has('orders.data', 1)
            ->where('orders.data.0.id', $pendingLocalOrder->id)
        );

    // Filter by date
    $dateString = now()->subDay()->toDateString();
    $this->actingAs($employee)->get(route('admin.history', ['date' => $dateString]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-history')
            ->has('orders.data', 1)
            ->where('orders.data.0.id', $completedOrder->id)
        );
});
