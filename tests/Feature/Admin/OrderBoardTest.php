<?php

declare(strict_types=1);

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Orders\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('employee and admin can access order board', function () {
    $employee = User::factory()->employee()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($employee)->get(route('admin.board'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-board')
            ->has('orders')
        );

    $this->actingAs($admin)->get(route('admin.board'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/order-board')
            ->has('orders')
        );
});

test('client cannot access order board', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('admin.board'))->assertRedirect(route('dashboard'));
});

test('employee can advance local order from pending to preparing', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Pending,
    ]);

    $response = $this->actingAs($employee)->patch(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Preparing->value,
    ]);

    $response->assertRedirect();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Preparing);
});

test('employee can advance local order from preparing to ready', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Preparing,
    ]);

    $response = $this->actingAs($employee)->patch(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Ready->value,
    ]);

    $response->assertRedirect();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Ready);
});

test('employee can cancel pending or preparing order', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Pending,
    ]);

    $response = $this->actingAs($employee)->patch(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Canceled->value,
    ]);

    $response->assertRedirect();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Canceled);
});

test('invalid state transition is rejected with 422', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->create([
        'home_delivery' => false,
        'status' => OrderStatusesEnum::Pending,
    ]);

    // Pending no puede pasar directo a Complete
    $response = $this->actingAs($employee)->patchJson(route('orders.status.update', $order), [
        'status' => OrderStatusesEnum::Complete->value,
    ]);

    $response->assertUnprocessable();
    expect($order->fresh()->status)->toBe(OrderStatusesEnum::Pending);
});
