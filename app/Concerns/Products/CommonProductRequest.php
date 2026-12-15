<?php

namespace App\Concerns\Products;

use App\Models\Products\Product;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

trait CommonProductRequest
{
    private function common(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'image' => [
                File::types(['png', 'jpg', 'jpeg', 'webp'])->max('2mb'),
            ],
            'product_category_id' => [
                'required',
                'integer',
                Rule::exists('product_categories', 'id'),
            ],
            'with_variants' => ['required', 'boolean'],
            'variants' => ['required', 'array', 'min:1'],
            'variants.*.name' => ['required', 'string', 'max:100'],
            'variants.*.price' => ['required', 'integer', 'min:0'],
        ];
    }

    public function store(): array
    {
        $rules = $this->common();

        return [...$rules, 'image' => ['required', ...$rules['image']]];
    }

    public function update(): array
    {
        $rules = $this->common();
        $routeProduct = $this->route('product');
        $productId =
            $routeProduct instanceof Product
                ? $routeProduct->id
                : $routeProduct;

        return [
            ...$rules,
            'image' => ['nullable', ...$rules['image']],
            'variants.*.id' => [
                'nullable',
                'integer',
                Rule::exists('product_variants', 'id')
                    ->where('product_id', $productId)
                    ->withoutTrashed(),
            ],
            'variants.*.available' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nombre del producto',
            'image' => 'imagen',
            'product_category_id' => 'categoría',
            'with_variants' => 'con variantes',
            'variants' => 'variantes',
            'variants.*.id' => 'identificador de la variante',
            'variants.*.name' => 'nombre de la variante',
            'variants.*.price' => 'precio',
            'variants.*.available' => 'disponibilidad',
        ];
    }
}
