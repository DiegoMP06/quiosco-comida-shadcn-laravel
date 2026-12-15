<?php

namespace App\Http\Requests\Products\Variants;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class StoreProductVariantRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'image' => [
                File::types(['png', 'jpg', 'jpeg', 'avif', 'webp'])->max('2mb'),
            ],
            'product_category_id' => [
                'required',
                'numeric',
                'integer',
                'exists:product_categories,id',
            ],
            'with_variants' => ['required', 'boolean'],
            'variants' => ['required', 'array', 'min:1'],
            'variants.*.name' => ['required', 'string', 'min:2', 'max:100'],
            'variants.*.price' => ['required', 'numeric', 'integer', 'min:0'],
        ];
    }
}
