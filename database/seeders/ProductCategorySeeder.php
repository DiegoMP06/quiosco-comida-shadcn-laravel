<?php

namespace Database\Seeders;

use App\Models\Products\ProductCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class ProductCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ["name" => "Café", "icon" => "icono_cafe.svg"],
            ["name" => "Hamburguesas", "icon" => "icono_hamburguesa.svg"],
            ["name" => "Pizzas", "icon" => "icono_pizza.svg"],
            ["name" => "Donas", "icon" => "icono_dona.svg"],
            ["name" => "Pasteles", "icon" => "icono_pastel.svg"],
            ["name" => "Galletas", "icon" => "icono_galletas.svg"],
        ];

        foreach ($categories as $category) {
            $sourcePath = public_path("img/{$category["icon"]}");
            $storagePath = "products/categories/{$category["icon"]}";

            if (File::exists($sourcePath)) {
                Storage::disk("public")->put(
                    $storagePath,
                    File::get($sourcePath),
                );
            }

            ProductCategory::updateOrCreate(
                ["name" => $category["name"]],
                [
                    "icon" => File::exists($sourcePath)
                        ? $storagePath
                        : $category["icon"],
                ],
            );
        }
    }
}
