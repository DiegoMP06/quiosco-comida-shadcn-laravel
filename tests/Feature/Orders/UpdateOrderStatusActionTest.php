<?php

use App\Actions\Orders\UpdateOrderStatusAction;
use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Orders\Order;
use App\Models\User;
use Illuminate\Validation\ValidationException;

test('local order follows valid transition flow and sets completed_at upon completion', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->local()->pending()->create();
    $action = app(UpdateOrderStatusAction::class);

    // pending -> preparing
    $order = $action->handle($order, OrderStatusesEnum::Preparing, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Preparing);

    // preparing -> ready
    $order = $action->handle($order, OrderStatusesEnum::Ready, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Ready);

    // ready -> complete
    $order = $action->handle($order, OrderStatusesEnum::Complete, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Complete)
        ->and($order->completed_at)->not->toBeNull();
});

test('delivery order follows valid transition flow through sent', function () {
    $employee = User::factory()->employee()->create();
    $order = Order::factory()->delivery()->pending()->create();
    $action = app(UpdateOrderStatusAction::class);

    // pending -> preparing
    $order = $action->handle($order, OrderStatusesEnum::Preparing, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Preparing);

    // preparing -> sent
    $order = $action->handle($order, OrderStatusesEnum::Sent, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Sent);

    // sent -> complete
    $order = $action->handle($order, OrderStatusesEnum::Complete, $employee);
    expect($order->status)->toBe(OrderStatusesEnum::Complete);
});

test('cancellation is permitted only from pending or preparing', function () {
    $employee = User::factory()->employee()->create();
    $action = app(UpdateOrderStatusAction::class);

    // Cancelar desde pending -> válido
    $pendingOrder = Order::factory()->local()->pending()->create();
    $canceled1 = $action->handle($pendingOrder, OrderStatusesEnum::Canceled, $employee);
    expect($canceled1->status)->toBe(OrderStatusesEnum::Canceled);

    // Cancelar desde preparing -> válido
    $preparingOrder = Order::factory()->local()->preparing()->create();
    $canceled2 = $action->handle($preparingOrder, OrderStatusesEnum::Canceled, $employee);
    expect($canceled2->status)->toBe(OrderStatusesEnum::Canceled);

    // Cancelar desde ready -> inválido
    $readyOrder = Order::factory()->local()->ready()->create();
    expect(fn () => $action->handle($readyOrder, OrderStatusesEnum::Canceled, $employee))
        ->toThrow(ValidationException::class);

    // Cancelar desde sent -> inválido
    $sentOrder = Order::factory()->delivery()->sent()->create();
    expect(fn () => $action->handle($sentOrder, OrderStatusesEnum::Canceled, $employee))
        ->toThrow(ValidationException::class);
});

test('invalid transitions between local and delivery are rejected', function () {
    $employee = User::factory()->employee()->create();
    $action = app(UpdateOrderStatusAction::class);

    // Local no puede pasar a sent
    $localOrder = Order::factory()->local()->preparing()->create();
    expect(fn () => $action->handle($localOrder, OrderStatusesEnum::Sent, $employee))
        ->toThrow(ValidationException::class);

    // Delivery no puede pasar a ready
    $deliveryOrder = Order::factory()->delivery()->preparing()->create();
    expect(fn () => $action->handle($deliveryOrder, OrderStatusesEnum::Ready, $employee))
        ->toThrow(ValidationException::class);
});

test('clients cannot update order status', function () {
    $client = User::factory()->client()->create();
    $order = Order::factory()->local()->pending()->create();
    $action = app(UpdateOrderStatusAction::class);

    expect(fn () => $action->handle($order, OrderStatusesEnum::Preparing, $client))
        ->toThrow(ValidationException::class);
});

test('delivery order accepts custom delivery_time when transitioning to preparing and defaults to 35 if null', function () {
    $employee = User::factory()->employee()->create();
    $action = app(UpdateOrderStatusAction::class);

    $orderWithCustomTime = Order::factory()->delivery()->pending()->create(['delivery_time' => null]);
    $updatedCustom = $action->handle($orderWithCustomTime, OrderStatusesEnum::Preparing, $employee, 50);
    expect($updatedCustom->delivery_time)->toBe(50);

    $orderWithoutTime = Order::factory()->delivery()->pending()->create(['delivery_time' => null]);
    $updatedDefault = $action->handle($orderWithoutTime, OrderStatusesEnum::Preparing, $employee);
    expect($updatedDefault->delivery_time)->toBe(35);
});
