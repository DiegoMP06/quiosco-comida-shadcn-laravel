<?php

namespace Database\Seeders;

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use App\Models\Orders\OrderProduct;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $client = User::where('email', 'client@quiosco.test')->first();
        $employee = User::where('email', 'employee@quiosco.test')->first();
        $clientAddress = UserAddress::where('user_id', $client?->id)->first();
        $variants = ProductVariant::all();

        if ($variants->isEmpty()) {
            return;
        }

        $ordersPlan = [
            // 1. Local - Con cuenta - Pending
            [
                'code' => null,
                'customer_name' => null,
                'user_id' => $client?->id,
                'created_by' => null,
                'home_delivery' => false,
                'delivery_time' => null,
                'user_address_id' => null,
                'status' => OrderStatusesEnum::Pending,
                'completed_at' => null,
                'items_count' => 2,
            ],
            // 2. Local - Invitado (sin cuenta) - Preparing
            [
                'code' => 'K7M2QX',
                'customer_name' => 'Carlos Mendoza',
                'user_id' => null,
                'created_by' => null,
                'home_delivery' => false,
                'delivery_time' => null,
                'user_address_id' => null,
                'status' => OrderStatusesEnum::Preparing,
                'completed_at' => null,
                'items_count' => 3,
            ],
            // 3. Local - Mostrador (creado por empleado) - Ready
            [
                'code' => 'H4P8WY',
                'customer_name' => 'Ana Sofía Ruiz',
                'user_id' => null,
                'created_by' => $employee?->id,
                'home_delivery' => false,
                'delivery_time' => null,
                'user_address_id' => null,
                'status' => OrderStatusesEnum::Ready,
                'completed_at' => null,
                'items_count' => 1,
            ],
            // 4. Delivery - Con cuenta - Sent
            [
                'code' => null,
                'customer_name' => null,
                'user_id' => $client?->id,
                'created_by' => null,
                'home_delivery' => true,
                'delivery_time' => 35,
                'user_address_id' => $clientAddress?->id,
                'status' => OrderStatusesEnum::Sent,
                'completed_at' => null,
                'items_count' => 2,
            ],
            // 5. Local - Con cuenta - Complete
            [
                'code' => null,
                'customer_name' => null,
                'user_id' => $client?->id,
                'created_by' => null,
                'home_delivery' => false,
                'delivery_time' => null,
                'user_address_id' => null,
                'status' => OrderStatusesEnum::Complete,
                'completed_at' => now()->subHours(2),
                'items_count' => 2,
            ],
            // 6. Delivery - Con cuenta - Complete
            [
                'code' => null,
                'customer_name' => null,
                'user_id' => $client?->id,
                'created_by' => null,
                'home_delivery' => true,
                'delivery_time' => 30,
                'user_address_id' => $clientAddress?->id,
                'status' => OrderStatusesEnum::Complete,
                'completed_at' => now()->subDay(),
                'items_count' => 3,
            ],
            // 7. Local - Invitado - Canceled
            [
                'code' => 'T9B3NZ',
                'customer_name' => 'Roberto Gómez',
                'user_id' => null,
                'created_by' => null,
                'home_delivery' => false,
                'delivery_time' => null,
                'user_address_id' => null,
                'status' => OrderStatusesEnum::Canceled,
                'completed_at' => null,
                'items_count' => 1,
            ],
        ];

        foreach ($ordersPlan as $index => $plan) {
            $selectedVariants = $variants->random(min($plan['items_count'], $variants->count()));
            $totalCents = 0;
            $itemsData = [];

            foreach ($selectedVariants as $variant) {
                $qty = random_int(1, 2);
                $unitPrice = $variant->price;
                $totalCents += ($unitPrice * $qty);

                $itemsData[] = [
                    'product_variant_id' => $variant->id,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                ];
            }

            $order = Order::create([
                'code' => $plan['code'],
                'total' => $totalCents,
                'customer_name' => $plan['customer_name'],
                'home_delivery' => $plan['home_delivery'],
                'delivery_time' => $plan['delivery_time'],
                'status' => $plan['status']->value,
                'completed_at' => $plan['completed_at'],
                'user_id' => $plan['user_id'],
                'created_by' => $plan['created_by'],
                'user_address_id' => $plan['user_address_id'],
            ]);

            foreach ($itemsData as $item) {
                OrderProduct::create([
                    'order_id' => $order->id,
                    'product_variant_id' => $item['product_variant_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                ]);
            }
        }
    }
}
