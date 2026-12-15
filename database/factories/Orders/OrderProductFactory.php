<?php

namespace Database\Factories\Orders;

use App\Models\Orders\Order;
use App\Models\Orders\OrderProduct;
use App\Models\Products\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderProduct>
 */
class OrderProductFactory extends Factory
{
    protected $model = OrderProduct::class;

    public function definition(): array
    {
        return [
            'quantity' => fake()->numberBetween(1, 5),
            'unit_price' => fake()->numberBetween(2500, 15000), // En centavos
            'product_variant_id' => ProductVariant::factory(),
            'order_id' => Order::factory(),
        ];
    }
}
