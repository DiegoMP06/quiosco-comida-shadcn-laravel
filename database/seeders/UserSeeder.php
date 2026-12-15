<?php

namespace Database\Seeders;

use App\Enums\Auth\RolesEnum;
use App\Models\Client\UserAddress;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password');

        User::updateOrCreate(
            ['email' => 'admin@quiosco.test'],
            [
                'name' => 'Administrador',
                'password' => $password,
                'role' => RolesEnum::Admin->value,
                'phone' => '5512345678',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'employee@quiosco.test'],
            [
                'name' => 'Empleado Mostrador',
                'password' => $password,
                'role' => RolesEnum::Employee->value,
                'phone' => '5587654321',
                'email_verified_at' => now(),
            ]
        );

        $client = User::updateOrCreate(
            ['email' => 'client@quiosco.test'],
            [
                'name' => 'Cliente Ejemplo',
                'password' => $password,
                'role' => RolesEnum::Client->value,
                'phone' => '5598761234',
                'email_verified_at' => now(),
            ]
        );

        // Crear una dirección predeterminada para el cliente de prueba
        UserAddress::firstOrCreate(
            [
                'user_id' => $client->id,
                'name' => 'Casa',
            ],
            [
                'street' => 'Av. Insurgentes Sur',
                'number' => '1234',
                'colony' => 'Del Valle',
                'city' => 'Ciudad de México',
                'zip' => '03100',
                'lat' => 19.3752,
                'lng' => -99.1782,
                'description' => 'Edificio azul, depto 402',
            ]
        );
    }
}
