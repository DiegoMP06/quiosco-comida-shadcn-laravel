<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'home_delivery' => ['nullable', 'boolean'],
            'customer_name' => ['nullable', 'string', 'max:255'],
            'user_address_id' => ['nullable', 'integer', 'exists:user_addresses,id'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Debes incluir al menos un producto en la orden.',
            'items.min' => 'Debes incluir al menos un producto en la orden.',
            'items.*.product_variant_id.required' => 'El identificador del producto es obligatorio.',
            'items.*.product_variant_id.exists' => 'Uno de los productos seleccionados no existe.',
            'items.*.quantity.required' => 'La cantidad es obligatoria.',
            'items.*.quantity.min' => 'La cantidad mínima por producto es 1.',
            'user_address_id.exists' => 'La dirección seleccionada no es válida.',
        ];
    }
}
