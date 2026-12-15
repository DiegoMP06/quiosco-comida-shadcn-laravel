<?php

namespace App\Concerns\Products\Categories;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

trait CommonProductCategoryRequest
{
    private function common(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'icon' => [
                File::types(['svg', 'png', 'jpg', 'jpeg', 'avif', 'webp'])->max(
                    '2mb',
                ),
            ],
        ];
    }

    public function store(): array
    {
        return [
            ...$this->common(),
            'name' => [
                ...$this->common()['name'],
                Rule::unique('product_categories', 'name'),
            ],
            'icon' => [...$this->common()['icon'], 'required'],
        ];
    }

    public function update(): array
    {
        $category = $this->route('product_category');

        return [
            ...$this->common(),
            'name' => [
                ...$this->common()['name'],
                Rule::unique('product_categories', 'name')->ignore($category),
            ],
            'icon' => [...$this->common()['icon'], 'nullable'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nombre de la categoría',
            'icon' => 'ícono',
        ];
    }

    public function messages(): array
    {
        return [
            'name.unique' => 'Ya existe una categoría registrada con este nombre.',
            'icon.max' => 'El ícono no debe pesar más de 2 MB.',
        ];
    }
}
