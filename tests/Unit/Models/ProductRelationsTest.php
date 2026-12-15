<?php

use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Orders\OrderProduct;
use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('product category has many products', function () {
    $category = ProductCategory::factory()->create();
    $product = Product::factory()->create(['product_category_id' => $category->id]);

    expect($category->products)->toHaveCount(1)
        ->and($category->products->first()->id)->toBe($product->id)
        ->and($product->category->id)->toBe($category->id);
});

test('product has many variants and variant belongs to product', function () {
    $product = Product::factory()->create(['with_variants' => true]);
    $variant = ProductVariant::factory()->create(['product_id' => $product->id]);

    expect($product->variants)->toHaveCount(1)
        ->and($product->variants->first()->id)->toBe($variant->id)
        ->and($variant->product->id)->toBe($product->id);
});

test('user address casts coordinates to float and belongs to user', function () {
    $user = User::factory()->create();
    $address = UserAddress::factory()->create([
        'user_id' => $user->id,
        'lat' => '19.4326',
        'lng' => '-99.1332',
    ]);

    expect($address->lat)->toBeFloat()
        ->and($address->lat)->toEqualWithDelta(19.4326, 0.0001)
        ->and($address->lng)->toBeFloat()
        ->and($address->lng)->toEqualWithDelta(-99.1332, 0.0001)
        ->and($address->user->id)->toBe($user->id);
});

test('order product belongs to order and variant', function () {
    $order = Order::factory()->create();
    $variant = ProductVariant::factory()->create();

    $item = OrderProduct::factory()->create([
        'order_id' => $order->id,
        'product_variant_id' => $variant->id,
        'quantity' => 3,
        'unit_price' => 2500,
    ]);

    expect($item->order->id)->toBe($order->id)
        ->and($item->variant->id)->toBe($variant->id)
        ->and($item->quantity)->toBe(3)
        ->and($item->unit_price)->toBe(2500);
});
