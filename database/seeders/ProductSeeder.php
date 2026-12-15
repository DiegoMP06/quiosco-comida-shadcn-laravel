<?php

namespace Database\Seeders;

use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use App\Models\Products\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = ProductCategory::all()->keyBy('name');

        $productsData = [
            // ==========================================
            // Café
            // ==========================================
            [
                'category' => 'Café',
                'name' => 'Café Americano',
                'with_variants' => true,
                'image' => 'cafe_01.jpg',
                'variants' => [
                    ['name' => 'Chico (8 oz)', 'price' => 3500],
                    ['name' => 'Mediano (12 oz)', 'price' => 4500],
                    ['name' => 'Grande (16 oz)', 'price' => 5500],
                ],
            ],
            [
                'category' => 'Café',
                'name' => 'Caramel Macchiato',
                'with_variants' => true,
                'image' => 'cafe_02.jpg',
                'variants' => [
                    ['name' => 'Chico (8 oz)', 'price' => 5500],
                    ['name' => 'Mediano (12 oz)', 'price' => 6500],
                    ['name' => 'Grande (16 oz)', 'price' => 7500],
                ],
            ],
            [
                'category' => 'Café',
                'name' => 'Latte Helado',
                'with_variants' => true,
                'image' => 'cafe_03.jpg',
                'variants' => [
                    ['name' => 'Mediano (12 oz)', 'price' => 6000],
                    ['name' => 'Grande (16 oz)', 'price' => 7000],
                ],
            ],

            [
                'category' => 'Café',
                'name' => 'Latte Frio con Chocolate Grande',
                'with_variants' => false,
                'image' => 'cafe_04.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5490]],
            ],
            [
                'category' => 'Café',
                'name' => 'Malteada Fria con Chocolate Grande',
                'with_variants' => false,
                'image' => 'cafe_05.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5490]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Mocha Caliente Chico',
                'with_variants' => false,
                'image' => 'cafe_06.jpg',
                'variants' => [['name' => 'Chico', 'price' => 3990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Mocha Caliente Grande con Chocolate',
                'with_variants' => false,
                'image' => 'cafe_07.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Caliente Capuchino Grande',
                'with_variants' => false,
                'image' => 'cafe_08.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Mocha Caliente Mediano',
                'with_variants' => false,
                'image' => 'cafe_09.jpg',
                'variants' => [['name' => 'Mediano', 'price' => 4990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Mocha Frio con Caramelo Mediano',
                'with_variants' => false,
                'image' => 'cafe_10.jpg',
                'variants' => [['name' => 'Mediano', 'price' => 4990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Mocha Frio con Chocolate Mediano',
                'with_variants' => false,
                'image' => 'cafe_11.jpg',
                'variants' => [['name' => 'Mediano', 'price' => 4990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Espresso',
                'with_variants' => false,
                'image' => 'cafe_12.jpg',
                'variants' => [['name' => 'Regular', 'price' => 2990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Capuchino Grande con Caramelo',
                'with_variants' => false,
                'image' => 'cafe_13.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5990]],
            ],
            [
                'category' => 'Café',
                'name' => 'Café Caramelo Grande',
                'with_variants' => false,
                'image' => 'cafe_14.jpg',
                'variants' => [['name' => 'Grande', 'price' => 5990]],
            ],

            // ==========================================
            // Hamburguesas
            // ==========================================

            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa Clásica con Queso',
                'with_variants' => false,
                'image' => 'hamburguesas_01.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 8900]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa Doble Queso y Tocino',
                'with_variants' => false,
                'image' => 'hamburguesas_02.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 12900]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa BBQ Crunch',
                'with_variants' => false,
                'image' => 'hamburguesas_03.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 11900]],
            ],

            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa Queso y Pepinos',
                'with_variants' => false,
                'image' => 'hamburguesas_04.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 5990]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa Cuarto de Libra',
                'with_variants' => false,
                'image' => 'hamburguesas_05.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 5990]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Hamburguesa Doble Queso',
                'with_variants' => false,
                'image' => 'hamburguesas_06.jpg',
                'variants' => [['name' => 'Sencilla', 'price' => 6990]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Hot Dog Especial',
                'with_variants' => false,
                'image' => 'hamburguesas_07.jpg',
                'variants' => [['name' => 'Sencillo', 'price' => 4990]],
            ],
            [
                'category' => 'Hamburguesas',
                'name' => 'Paquete 2 Hot Dogs',
                'with_variants' => false,
                'image' => 'hamburguesas_08.jpg',
                'variants' => [['name' => 'Paquete', 'price' => 6990]],
            ],

            // ==========================================
            // Pizzas
            // ==========================================

            [
                'category' => 'Pizzas',
                'name' => 'Pizza Pepperoni',
                'with_variants' => true,
                'image' => 'pizzas_01.jpg',
                'variants' => [
                    ['name' => 'Personal (4 rebanadas)', 'price' => 9900],
                    ['name' => 'Mediana (8 rebanadas)', 'price' => 15900],
                    ['name' => 'Familiar (12 rebanadas)', 'price' => 21900],
                ],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Cuatro Quesos',
                'with_variants' => true,
                'image' => 'pizzas_02.jpg',
                'variants' => [
                    ['name' => 'Personal (4 rebanadas)', 'price' => 10900],
                    ['name' => 'Mediana (8 rebanadas)', 'price' => 16900],
                    ['name' => 'Familiar (12 rebanadas)', 'price' => 22900],
                ],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Suprema Especial',
                'with_variants' => true,
                'image' => 'pizzas_03.jpg',
                'variants' => [
                    ['name' => 'Personal (4 rebanadas)', 'price' => 11900],
                    ['name' => 'Mediana (8 rebanadas)', 'price' => 17900],
                    ['name' => 'Familiar (12 rebanadas)', 'price' => 23900],
                ],
            ],

            [
                'category' => 'Pizzas',
                'name' => 'Pizza Especial de la Casa',
                'with_variants' => false,
                'image' => 'pizzas_04.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Chorizo',
                'with_variants' => false,
                'image' => 'pizzas_05.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Hawaiana',
                'with_variants' => false,
                'image' => 'pizzas_06.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Tocino',
                'with_variants' => false,
                'image' => 'pizzas_07.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Vegetales y Queso',
                'with_variants' => false,
                'image' => 'pizzas_08.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Pepperoni y Queso',
                'with_variants' => false,
                'image' => 'pizzas_09.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Aceitunas y Queso',
                'with_variants' => false,
                'image' => 'pizzas_10.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],
            [
                'category' => 'Pizzas',
                'name' => 'Pizza Queso, Jamón y Champiñones',
                'with_variants' => false,
                'image' => 'pizzas_11.jpg',
                'variants' => [['name' => 'Regular', 'price' => 6990]],
            ],

            // ==========================================
            // Donas
            // ==========================================

            [
                'category' => 'Donas',
                'name' => 'Dona Glaseada Tradicional',
                'with_variants' => false,
                'image' => 'donas_01.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 2500]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona Rellena de Nutella',
                'with_variants' => false,
                'image' => 'donas_02.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 3500]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona con Chispas de Chocolate',
                'with_variants' => false,
                'image' => 'donas_03.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 3000]],
            ],

            [
                'category' => 'Donas',
                'name' => 'Dona con Galleta de Chocolate',
                'with_variants' => false,
                'image' => 'donas_04.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona glass con Chispas Sabor Fresa',
                'with_variants' => false,
                'image' => 'donas_05.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona glass con Chocolate',
                'with_variants' => false,
                'image' => 'donas_06.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona de Chocolate con MÁS Chocolate',
                'with_variants' => false,
                'image' => 'donas_07.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Paquete de 3 donas de Chocolate',
                'with_variants' => false,
                'image' => 'donas_08.jpg',
                'variants' => [['name' => 'Paquete de 3', 'price' => 3990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Paquete de 3 donas con Vainilla y Chocolate',
                'with_variants' => false,
                'image' => 'donas_09.jpg',
                'variants' => [['name' => 'Paquete de 3', 'price' => 3990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Paquete de 6 Donas',
                'with_variants' => false,
                'image' => 'donas_10.jpg',
                'variants' => [['name' => 'Paquete de 6', 'price' => 6990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Paquete de 3 Variadas',
                'with_variants' => false,
                'image' => 'donas_11.jpg',
                'variants' => [['name' => 'Paquete de 3', 'price' => 3990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona Natural con Chocolate',
                'with_variants' => false,
                'image' => 'donas_12.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Paquete de 3 Donas de Chocolate con Chispas',
                'with_variants' => false,
                'image' => 'donas_13.jpg',
                'variants' => [['name' => 'Paquete de 3', 'price' => 3990]],
            ],
            [
                'category' => 'Donas',
                'name' => 'Dona Chocolate y Coco',
                'with_variants' => false,
                'image' => 'donas_14.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 1990]],
            ],

            // ==========================================
            // Pasteles
            // ==========================================

            [
                'category' => 'Pasteles',
                'name' => 'Pastel Red Velvet',
                'with_variants' => false,
                'image' => 'pastel_01.jpg',
                'variants' => [['name' => 'Rebanada', 'price' => 6500]],
            ],
            [
                'category' => 'Pasteles',
                'name' => 'Cheesecake de Frutos Rojos',
                'with_variants' => false,
                'image' => 'pastel_02.jpg',
                'variants' => [['name' => 'Rebanada', 'price' => 7000]],
            ],
            [
                'category' => 'Pasteles',
                'name' => 'Pastel de Chocolate Fudge',
                'with_variants' => true,
                'image' => 'pastel_03.jpg',
                'variants' => [
                    ['name' => 'Rebanada', 'price' => 6500],
                    ['name' => 'Pastel Completo', 'price' => 38000],
                ],
            ],

            [
                'category' => 'Pasteles',
                'name' => 'Pay de Queso',
                'with_variants' => false,
                'image' => 'pastel_04.jpg',
                'variants' => [['name' => 'Rebanada', 'price' => 1990]],
            ],
            [
                'category' => 'Pasteles',
                'name' => 'Pastel de Chocolate',
                'with_variants' => false,
                'image' => 'pastel_05.jpg',
                'variants' => [['name' => 'Rebanada', 'price' => 2990]],
            ],
            [
                'category' => 'Pasteles',
                'name' => 'Rebanada Pastel de Chocolate',
                'with_variants' => false,
                'image' => 'pastel_06.jpg',
                'variants' => [['name' => 'Rebanada', 'price' => 2990]],
            ],

            // ==========================================
            // Galletas
            // ==========================================

            [
                'category' => 'Galletas',
                'name' => 'Galleta con Chispas de Chocolate',
                'with_variants' => false,
                'image' => 'galletas_01.jpg',
                'variants' => [['name' => 'Pieza regular', 'price' => 2500]],
            ],
            [
                'category' => 'Galletas',
                'name' => 'Paquete de Galletas Surtidas',
                'with_variants' => true,
                'image' => 'galletas_02.jpg',
                'variants' => [
                    ['name' => 'Caja de 6 piezas', 'price' => 12000],
                    ['name' => 'Caja de 12 piezas', 'price' => 22000],
                ],
            ],

            [
                'category' => 'Galletas',
                'name' => 'Paquete de Muffins de Vainilla',
                'with_variants' => false,
                'image' => 'galletas_03.jpg',
                'variants' => [['name' => 'Paquete', 'price' => 3990]],
            ],
            [
                'category' => 'Galletas',
                'name' => 'Paquete de 4 Galletas de Avena',
                'with_variants' => false,
                'image' => 'galletas_04.jpg',
                'variants' => [['name' => 'Paquete de 4', 'price' => 2490]],
            ],
            [
                'category' => 'Galletas',
                'name' => 'Galletas de Mantequilla Variadas',
                'with_variants' => false,
                'image' => 'galletas_05.jpg',
                'variants' => [['name' => 'Paquete', 'price' => 3990]],
            ],
            [
                'category' => 'Galletas',
                'name' => 'Galletas de sabores frutales',
                'with_variants' => false,
                'image' => 'galletas_06.jpg',
                'variants' => [['name' => 'Paquete', 'price' => 3990]],
            ],
        ];

        foreach ($productsData as $data) {
            $category = $categories->get($data['category']);
            if (! $category) {
                continue;
            }

            $product = Product::firstOrCreate(
                [
                    'name' => $data['name'],
                    'product_category_id' => $category->id,
                ],
                [
                    'available' => true,
                    'with_variants' => $data['with_variants'],
                ],
            );

            $sourcePath = public_path("img/{$data['image']}");

            if (
                File::exists($sourcePath) &&
                ! $product->hasMedia('main_image')
            ) {
                $product
                    ->addMedia($sourcePath)
                    ->preservingOriginal()
                    ->toMediaCollection('main_image');
            }

            foreach ($data['variants'] as $v) {
                ProductVariant::firstOrCreate(
                    [
                        'name' => $v['name'],
                        'product_id' => $product->id,
                    ],
                    [
                        'available' => true,
                        'price' => $v['price'],
                    ],
                );
            }
        }
    }
}
