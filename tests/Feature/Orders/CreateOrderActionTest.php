<?php

use App\Actions\Orders\CreateOrderAction;
use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Products\Product;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Illuminate\Validation\ValidationException;

test('guest can create local order with name and receives unique code', function () {
    $variant = ProductVariant::factory()->create(['price' => 4500, 'available' => true]);
    $action = app(CreateOrderAction::class);

    $order = $action->handle(
        actor: null,
        items: [
            ['product_variant_id' => $variant->id, 'quantity' => 2],
        ],
        homeDelivery: false,
        customerName: 'Juan Invitado',
    );

    expect($order->user_id)->toBeNull()
        ->and($order->customer_name)->toBe('Juan Invitado')
        ->and($order->code)->not->toBeNull()
        ->and(strlen($order->code))->toBe(6)
        ->and($order->home_delivery)->toBeFalse()
        ->and($order->total)->toBe(9000)
        ->and($order->status)->toBe(OrderStatusesEnum::Pending)
        ->and($order->items)->toHaveCount(1)
        ->and($order->items->first()->pivot->unit_price)->toBe(4500);
});

test('guest cannot create delivery order', function () {
    $variant = ProductVariant::factory()->create();
    $action = app(CreateOrderAction::class);

    expect(fn () => $action->handle(
        actor: null,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: true,
        customerName: 'Invitado',
    ))->toThrow(ValidationException::class);
});

test('client can create local and delivery orders', function () {
    $client = User::factory()->client()->create(['phone' => '5512345678']);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);
    $variant = ProductVariant::factory()->create(['price' => 3000]);
    $action = app(CreateOrderAction::class);

    // Orden local
    $localOrder = $action->handle(
        actor: $client,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
    );
    expect($localOrder->user_id)->toBe($client->id)
        ->and($localOrder->code)->toBeNull()
        ->and($localOrder->home_delivery)->toBeFalse()
        ->and($localOrder->total)->toBe(3000);

    // Orden delivery
    $deliveryOrder = $action->handle(
        actor: $client,
        items: [['product_variant_id' => $variant->id, 'quantity' => 2]],
        homeDelivery: true,
        userAddressId: $address->id,
    );
    expect($deliveryOrder->user_id)->toBe($client->id)
        ->and($deliveryOrder->home_delivery)->toBeTrue()
        ->and($deliveryOrder->user_address_id)->toBe($address->id)
        ->and($deliveryOrder->total)->toBe(6000);
});

test('client without phone cannot create delivery order', function () {
    $client = User::factory()->client()->create(['phone' => null]);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);
    $variant = ProductVariant::factory()->create();
    $action = app(CreateOrderAction::class);

    expect(fn () => $action->handle(
        actor: $client,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: true,
        userAddressId: $address->id,
    ))->toThrow(ValidationException::class);
});

test('client cannot use an address belonging to another user', function () {
    $clientA = User::factory()->client()->create(['phone' => '5512345678']);
    $clientB = User::factory()->client()->create(['phone' => '5587654321']);
    $addressB = UserAddress::factory()->create(['user_id' => $clientB->id]);
    $variant = ProductVariant::factory()->create();
    $action = app(CreateOrderAction::class);

    expect(fn () => $action->handle(
        actor: $clientA,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: true,
        userAddressId: $addressB->id,
    ))->toThrow(ValidationException::class);
});

test('counter order can be created by employee with customer account or without account', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $variant = ProductVariant::factory()->create(['price' => 5000]);
    $action = app(CreateOrderAction::class);

    // Mostrador con cuenta de cliente existente
    $orderWithAccount = $action->handle(
        actor: $employee,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
        customerId: $client->id,
    );
    expect($orderWithAccount->user_id)->toBe($client->id)
        ->and($orderWithAccount->created_by)->toBe($employee->id)
        ->and($orderWithAccount->code)->toBeNull();

    // Mostrador sin cuenta (por nombre de cliente)
    $orderWithoutAccount = $action->handle(
        actor: $employee,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
        customerName: 'Cliente Ocasional',
    );
    expect($orderWithoutAccount->user_id)->toBeNull()
        ->and($orderWithoutAccount->created_by)->toBe($employee->id)
        ->and($orderWithoutAccount->customer_name)->toBe('Cliente Ocasional')
        ->and($orderWithoutAccount->code)->not->toBeNull();
});

test('counter orders cannot be delivery', function () {
    $employee = User::factory()->employee()->create();
    $variant = ProductVariant::factory()->create();
    $action = app(CreateOrderAction::class);

    expect(fn () => $action->handle(
        actor: $employee,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: true,
        customerName: 'Cliente',
    ))->toThrow(ValidationException::class);
});

test('order freezes unit prices and rejects unavailable products', function () {
    $product = Product::factory()->create(['available' => true]);
    $variant = ProductVariant::factory()->create([
        'product_id' => $product->id,
        'available' => true,
        'price' => 5000,
    ]);

    $action = app(CreateOrderAction::class);

    $order = $action->handle(
        actor: null,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
        customerName: 'Cliente',
    );

    // Modificamos el precio del producto en la base de datos
    $variant->update(['price' => 9999]);

    // La orden mantiene el precio congelado
    expect($order->fresh()->items->first()->pivot->unit_price)->toBe(5000);

    // Marcamos la variante como no disponible
    $variant->update(['available' => false]);

    // Ahora crear una orden con esta variante debe fallar
    expect(fn () => $action->handle(
        actor: null,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
        customerName: 'Cliente 2',
    ))->toThrow(ValidationException::class);
});
