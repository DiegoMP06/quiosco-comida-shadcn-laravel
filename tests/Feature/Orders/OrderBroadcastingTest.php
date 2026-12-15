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
            && $payload['order_id'] === $order->id
            && $payload['status'] === OrderStatusesEnum::Pending->value
            && $payload['home_delivery'] === false;
    });

    // Verifica que se despachó en canal público con payload seguro
    Event::assertDispatched(OrderDisplayUpdated::class, function (OrderDisplayUpdated $event) use ($order) {
        $channels = $event->broadcastOn();
        $payload = $event->broadcastWith();

        expect($channels[0]->name)->toBe('orders.display')
            ->and($payload['id'])->toBe($order->id)
            ->and($payload['status'])->toBe(OrderStatusesEnum::Pending->value)
            ->and($payload['display_name'])->toBe('Daniel Mendoza')
            ->and($payload['masked_email'])->toBe('d****@gmail.com')
            ->and($payload['code'])->toBeNull()
            // Verificaciones estrictas de privacidad
            ->and($payload)->not->toHaveKey('email')
            ->and($payload)->not->toHaveKey('phone')
            ->and($payload)->not->toHaveKey('address')
            ->and($payload)->not->toHaveKey('total')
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

        expect($payload['display_name'])->toBeNull()
            ->and($payload['masked_email'])->toBeNull()
            ->and($payload['code'])->toBe($order->code);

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
