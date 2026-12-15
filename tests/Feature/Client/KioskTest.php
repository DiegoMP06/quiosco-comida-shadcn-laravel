<?php

declare(strict_types=1);

use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guest can access kiosk page', function () {
    $response = $this->get(route('kiosk'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/kiosk')
            ->has('categories')
            ->has('products')
        );
});

test('client can access kiosk page', function () {
    $client = User::factory()->client()->create();

    $response = $this->actingAs($client)->get(route('kiosk'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/kiosk')
            ->has('categories')
            ->has('products')
        );
});

test('kiosk displays available products with categories and variants', function () {
    $category = ProductCategory::factory()->create(['name' => 'Tacos']);
    $product = Product::factory()->create([
        'product_category_id' => $category->id,
        'name' => 'Taco al Pastor',
        'available' => true,
    ]);
    ProductVariant::factory()->create([
        'product_id' => $product->id,
        'name' => 'Individual',
        'price' => 2500,
        'available' => true,
    ]);

    $response = $this->get(route('kiosk'));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/kiosk')
            ->has('products', 1, fn (Assert $item) => $item
                ->where('name', 'Taco al Pastor')
                ->has('variants', 1)
                ->etc()
            )
        );
});

test('kiosk filters products by category id', function () {
    $category1 = ProductCategory::factory()->create();
    $category2 = ProductCategory::factory()->create();

    $product1 = Product::factory()->create(['product_category_id' => $category1->id, 'available' => true]);
    ProductVariant::factory()->create(['product_id' => $product1->id, 'available' => true]);

    $product2 = Product::factory()->create(['product_category_id' => $category2->id, 'available' => true]);
    ProductVariant::factory()->create(['product_id' => $product2->id, 'available' => true]);

    $response = $this->get(route('kiosk', ['category' => $category1->id]));

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/kiosk')
            ->has('products', 1)
            ->where('selectedCategoryId', $category1->id)
        );
});
