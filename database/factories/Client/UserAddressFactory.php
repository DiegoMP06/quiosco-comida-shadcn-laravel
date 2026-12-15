<?php

namespace Database\Factories\Client;

use App\Models\Client\UserAddress;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserAddress>
 */
class UserAddressFactory extends Factory
{
    protected $model = UserAddress::class;

    public function definition(): array
    {
        return [
            'name' => fake()->randomElement(['Casa', 'Trabajo', 'Departamento', 'Oficina']),
            'number' => (string) fake()->buildingNumber(),
            'street' => fake()->streetName(),
            'colony' => 'Centro',
            'city' => fake()->city(),
            'zip' => fake()->postcode(),
            'lat' => fake()->latitude(19.3, 19.5),
            'lng' => fake()->longitude(-99.2, -99.0),
            'description' => fake()->sentence(),
            'user_id' => User::factory(),
        ];
    }
}
