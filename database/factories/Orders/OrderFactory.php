<?php

namespace Database\Factories\Orders;

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    protected static string $codeChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public function definition(): array
    {
        return [
            'code' => null,
            'total' => fake()->numberBetween(5000, 50000), // En centavos
            'customer_name' => null,
            'home_delivery' => false,
            'delivery_time' => null,
            'status' => OrderStatusesEnum::Pending->value,
            'completed_at' => null,
            'user_id' => User::factory()->client(),
            'created_by' => null,
            'user_address_id' => null,
        ];
    }

    public function local(): static
    {
        return $this->state(fn (array $attributes) => [
            'home_delivery' => false,
            'delivery_time' => null,
            'user_address_id' => null,
        ]);
    }

    public function delivery(): static
    {
        return $this->state(function (array $attributes) {
            $userId = $attributes['user_id'] ?? User::factory()->client();

            return [
                'home_delivery' => true,
                'delivery_time' => 30,
                'user_address_id' => UserAddress::factory()->state(['user_id' => $userId]),
            ];
        });
    }

    public function forGuest(?string $name = null): static
    {
        return $this->state(fn (array $attributes) => [
            'user_id' => null,
            'customer_name' => $name ?? fake()->name(),
            'code' => $this->generateUniqueCode(),
            'home_delivery' => false,
            'user_address_id' => null,
        ]);
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Pending->value,
            'completed_at' => null,
        ]);
    }

    public function preparing(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Preparing->value,
            'completed_at' => null,
        ]);
    }

    public function ready(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Ready->value,
            'completed_at' => null,
        ]);
    }

    public function sent(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Sent->value,
            'home_delivery' => true,
            'completed_at' => null,
        ]);
    }

    public function complete(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Complete->value,
            'completed_at' => now(),
        ]);
    }

    public function canceled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => OrderStatusesEnum::Canceled->value,
            'completed_at' => null,
        ]);
    }

    protected function generateUniqueCode(): string
    {
        $code = '';
        $max = strlen(static::$codeChars) - 1;
        for ($i = 0; $i < 6; $i++) {
            $code .= static::$codeChars[random_int(0, $max)];
        }

        return $code;
    }
}
