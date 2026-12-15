<?php

declare(strict_types=1);

use App\Enums\Orders\OrderStatusesEnum;

test('order statuses enum has expected cases', function () {
    expect(OrderStatusesEnum::Pending->value)->toBe('pending')
        ->and(OrderStatusesEnum::Preparing->value)->toBe('preparing')
        ->and(OrderStatusesEnum::Ready->value)->toBe('ready')
        ->and(OrderStatusesEnum::Sent->value)->toBe('sent')
        ->and(OrderStatusesEnum::Complete->value)->toBe('complete')
        ->and(OrderStatusesEnum::Canceled->value)->toBe('canceled');
});

test('order statuses enum returns correct spanish labels', function () {
    expect(OrderStatusesEnum::Pending->label())->toBe('Pendiente')
        ->and(OrderStatusesEnum::Preparing->label())->toBe('En preparación')
        ->and(OrderStatusesEnum::Ready->label())->toBe('Listo')
        ->and(OrderStatusesEnum::Sent->label())->toBe('Enviado')
        ->and(OrderStatusesEnum::Complete->label())->toBe('Completado')
        ->and(OrderStatusesEnum::Canceled->label())->toBe('Cancelado');
});

test('local order allowed transitions follow expected flow', function () {
    expect(OrderStatusesEnum::Pending->allowedTransitions(homeDelivery: false))
        ->toBe([OrderStatusesEnum::Preparing, OrderStatusesEnum::Canceled])
        ->and(OrderStatusesEnum::Preparing->allowedTransitions(homeDelivery: false))
        ->toBe([OrderStatusesEnum::Ready, OrderStatusesEnum::Canceled])
        ->and(OrderStatusesEnum::Ready->allowedTransitions(homeDelivery: false))
        ->toBe([OrderStatusesEnum::Complete])
        ->and(OrderStatusesEnum::Complete->allowedTransitions(homeDelivery: false))
        ->toBe([])
        ->and(OrderStatusesEnum::Canceled->allowedTransitions(homeDelivery: false))
        ->toBe([]);
});

test('delivery order allowed transitions follow expected flow', function () {
    expect(OrderStatusesEnum::Pending->allowedTransitions(homeDelivery: true))
        ->toBe([OrderStatusesEnum::Preparing, OrderStatusesEnum::Canceled])
        ->and(OrderStatusesEnum::Preparing->allowedTransitions(homeDelivery: true))
        ->toBe([OrderStatusesEnum::Sent, OrderStatusesEnum::Canceled])
        ->and(OrderStatusesEnum::Sent->allowedTransitions(homeDelivery: true))
        ->toBe([OrderStatusesEnum::Complete])
        ->and(OrderStatusesEnum::Complete->allowedTransitions(homeDelivery: true))
        ->toBe([])
        ->and(OrderStatusesEnum::Canceled->allowedTransitions(homeDelivery: true))
        ->toBe([]);
});

test('order statuses enum matches typescript definitions and labels in order-status.ts', function () {
    $tsFile = dirname(__DIR__, 3).'/resources/js/enums/order-status.ts';
    expect(file_exists($tsFile))->toBeTrue();

    $content = file_get_contents($tsFile);

    foreach (OrderStatusesEnum::cases() as $case) {
        $pattern = "/{$case->name}:\s*['\"]".preg_quote($case->value, '/')."['\"]/";
        expect(preg_match($pattern, $content))->toBe(1, "TS OrderStatus constant missing for {$case->value}");

        $labelPattern = "/\[OrderStatus\.{$case->name}\]:\s*['\"]".preg_quote($case->label(), '/')."['\"]/";
        expect(preg_match($labelPattern, $content))->toBe(1, "TS OrderStatus label missing or mismatched for {$case->value}");
    }
});
