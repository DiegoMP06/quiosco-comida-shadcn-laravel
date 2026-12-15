<?php

namespace Database\Factories\Products;

use App\Models\Products\ProductCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductCategory>
 */
class ProductCategoryFactory extends Factory
{
    protected $model = ProductCategory::class;

    public function definition(): array
    {
        return [
            'name' => fake()->unique()->randomElement([
                'Café',
                'Hamburguesas',
                'Pizzas',
                'Donas',
                'Pasteles',
                'Galletas',
                'Bebidas Frías',
                'Snacks',
            ]),
            'icon' => 'icono_cafe.svg',
        ];
    }
}
