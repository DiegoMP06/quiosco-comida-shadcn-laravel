<?php

namespace Database\Factories\Products;

use App\Models\Products\Product;
use App\Models\Products\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductVariant>
 */
class ProductVariantFactory extends Factory
{
    protected $model = ProductVariant::class;

    public function definition(): array
    {
        return [
            'name' => fake()->randomElement(['Normal', 'Chico', 'Mediano', 'Grande', 'Familiar']),
            'available' => true,
            'price' => fake()->numberBetween(2500, 15000), // En centavos ($25.00 a $150.00 MXN)
            'product_id' => Product::factory(),
        ];
    }

    public function unavailable(): static
    {
        return $this->state(fn (array $attributes) => [
            'available' => false,
        ]);
    }
}
