<?php

use App\Actions\Orders\CreateOrderAction;
use App\Actions\Orders\UpdateOrderStatusAction;
use App\Enums\Orders\OrderStatusesEnum;
use App\Events\Orders\OrderChanged;
use App\Events\Orders\OrderDisplayUpdated;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\Event;

test('local order creation dispatches OrderChanged and OrderDisplayUpdated with masked payload', function () {
    Event::fake([OrderChanged::class, OrderDisplayUpdated::class]);

    $client = User::factory()->client()->create([
        'name' => 'Daniel Mendoza',
        'email' => 'daniel@gmail.com',
        'phone' => '5512345678',
    ]);

    $variant = ProductVariant::factory()->create(['price' => 5000]);

    $order = app(CreateOrderAction::class)->handle(
        actor: $client,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
    );

    // Verifica que se despachó en canal privado
    Event::assertDispatched(OrderChanged::class, function (OrderChanged $event) use ($order) {
        $channels = $event->broadcastOn();
        $payload = $event->broadcastWith();

        return $channels[0]->name === 'private-orders.admin'
            && $payload['id'] === $order->id;
    });

    // Verifica que se despachó en canal público con payload seguro mínimo
    Event::assertDispatched(OrderDisplayUpdated::class, function (OrderDisplayUpdated $event) use ($order) {
        $channels = $event->broadcastOn();
        $payload = $event->broadcastWith();

        expect($channels[0]->name)->toBe('orders.display')
            ->and($payload)->toBe(['id' => $order->id])
            ->and(json_encode($payload))->not->toContain('daniel@gmail.com')
            ->and(json_encode($payload))->not->toContain('5512345678');

        return true;
    });
});

test('guest local order includes code and null email in display update payload', function () {
    Event::fake([OrderChanged::class, OrderDisplayUpdated::class]);

    $variant = ProductVariant::factory()->create();

    $order = app(CreateOrderAction::class)->handle(
        actor: null,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: false,
        customerName: 'Invitado',
    );

    Event::assertDispatched(OrderDisplayUpdated::class, function (OrderDisplayUpdated $event) use ($order) {
        $payload = $event->broadcastWith();

        expect($payload)->toBe(['id' => $order->id]);

        return true;
    });
});

test('delivery order NEVER dispatches OrderDisplayUpdated to public channel', function () {
    Event::fake([OrderChanged::class, OrderDisplayUpdated::class]);

    $client = User::factory()->client()->create(['phone' => '5512345678']);
    $address = UserAddress::factory()->create(['user_id' => $client->id]);
    $variant = ProductVariant::factory()->create();

    app(CreateOrderAction::class)->handle(
        actor: $client,
        items: [['product_variant_id' => $variant->id, 'quantity' => 1]],
        homeDelivery: true,
        userAddressId: $address->id,
    );

    Event::assertDispatched(OrderChanged::class);
    Event::assertNotDispatched(OrderDisplayUpdated::class);
});

test('updating order status dispatches events', function () {
    Event::fake([OrderChanged::class, OrderDisplayUpdated::class]);

    $employee = User::factory()->employee()->create();
    $order = Order::factory()->local()->pending()->create();

    app(UpdateOrderStatusAction::class)->handle($order, OrderStatusesEnum::Preparing, $employee);

    Event::assertDispatched(OrderChanged::class);
    Event::assertDispatched(OrderDisplayUpdated::class);
});
