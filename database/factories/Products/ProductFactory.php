<?php

namespace Database\Factories\Products;

use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'available' => true,
            'with_variants' => false,
            'product_category_id' => ProductCategory::factory(),
        ];
    }

    public function withVariants(): static
    {
        return $this->state(fn (array $attributes) => [
            'with_variants' => true,
        ]);
    }

    public function unavailable(): static
    {
        return $this->state(fn (array $attributes) => [
            'available' => false,
        ]);
    }
}
