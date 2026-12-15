<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use Illuminate\Foundation\Http\FormRequest;

class StoreCounterOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() || $this->user()?->isEmployee();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            "items" => ["required", "array", "min:1"],
            "items.*.product_variant_id" => [
                "required",
                "integer",
                "exists:product_variants,id",
            ],
            "items.*.quantity" => ["required", "integer", "min:1", "max:100"],
            "customer_name" => ["nullable", "string", "max:255"],
            "customer_id" => ["nullable", "integer", "exists:users,id"],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            "items.required" =>
                "Debes incluir al menos un producto en la orden.",
            "items.min" => "Debes incluir al menos un producto en la orden.",
            "items.*.product_variant_id.required" =>
                "El identificador del producto es obligatorio.",
            "items.*.product_variant_id.exists" =>
                "Uno de los productos seleccionados no existe.",
            "items.*.quantity.required" => "La cantidad es obligatoria.",
            "items.*.quantity.min" => "La cantidad mínima por producto es 1.",
            "customer_id.integer" => "El Cliente es invalido.",
            "customer_id.exists" => "El Cliente es invalido.",
        ];
    }
}
