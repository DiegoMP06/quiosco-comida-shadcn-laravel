<?php

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Orders\OrderProduct;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('order casts attributes properly', function () {
    $order = Order::factory()->create([
        'total' => '9900',
        'home_delivery' => 1,
        'status' => 'preparing',
        'completed_at' => now(),
    ]);

    expect($order->total)->toBeInt()
        ->and($order->total)->toBe(9900)
        ->and($order->home_delivery)->toBeBool()
        ->and($order->home_delivery)->toBeTrue()
        ->and($order->status)->toBeInstanceOf(OrderStatusesEnum::class)
        ->and($order->status)->toBe(OrderStatusesEnum::Preparing)
        ->and($order->completed_at)->toBeInstanceOf(CarbonInterface::class);
});

test('order relationships work correctly', function () {
    $client = User::factory()->client()->create();
    $employee = User::factory()->employee()->create();
    $address = UserAddress::factory()->create(['user_id' => $client->id]);

    $order = Order::factory()->create([
        'user_id' => $client->id,
        'created_by' => $employee->id,
        'user_address_id' => $address->id,
    ]);

    $variant = ProductVariant::factory()->create();

    $item = OrderProduct::factory()->create([
        'order_id' => $order->id,
        'product_variant_id' => $variant->id,
        'quantity' => 2,
        'unit_price' => 3500,
    ]);

    expect($order->user->id)->toBe($client->id)
        ->and($order->createdBy->id)->toBe($employee->id)
        ->and($order->address->id)->toBe($address->id)
        ->and($order->items)->toHaveCount(1)
        ->and($order->items->first()->id)->toBe($item->id)
        ->and($order->products)->toHaveCount(1)
        ->and($order->products->first()->id)->toBe($variant->id)
        ->and((int) $order->products->first()->pivot->quantity)->toBe(2)
        ->and((int) $order->products->first()->pivot->unit_price)->toBe(3500);
});

test('order scopes filter local, delivery and active orders correctly', function () {
    $localOrder = Order::factory()->local()->pending()->create();
    $deliveryOrder = Order::factory()->delivery()->preparing()->create();
    $completedOrder = Order::factory()->local()->complete()->create();
    $canceledOrder = Order::factory()->local()->canceled()->create();

    $localResults = Order::local()->pluck('id');
    expect($localResults)->toContain($localOrder->id)
        ->and($localResults)->toContain($completedOrder->id)
        ->and($localResults)->toContain($canceledOrder->id)
        ->and($localResults)->not->toContain($deliveryOrder->id);

    $deliveryResults = Order::delivery()->pluck('id');
    expect($deliveryResults)->toContain($deliveryOrder->id)
        ->and($deliveryResults)->not->toContain($localOrder->id);

    $activeResults = Order::active()->pluck('id');
    expect($activeResults)->toContain($localOrder->id)
        ->and($activeResults)->toContain($deliveryOrder->id)
        ->and($activeResults)->not->toContain($completedOrder->id)
        ->and($activeResults)->not->toContain($canceledOrder->id);
});

test('order forGuest factory generates unique 6 characters code without confusing letters', function () {
    $guestOrder = Order::factory()->forGuest('Juan Pérez')->create();

    expect($guestOrder->user_id)->toBeNull()
        ->and($guestOrder->customer_name)->toBe('Juan Pérez')
        ->and($guestOrder->code)->not->toBeNull()
        ->and(strlen($guestOrder->code))->toBe(6)
        ->and($guestOrder->code)->not->toMatch('/[0O1I]/');
});
