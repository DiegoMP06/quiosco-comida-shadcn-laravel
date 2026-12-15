<?php

declare(strict_types=1);

namespace App\Http\Requests\Orders;

use App\Enums\Orders\OrderStatusesEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderStatusRequest extends FormRequest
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
            'status' => ['required', Rule::enum(OrderStatusesEnum::class)],
            'delivery_time' => ['nullable', 'integer', 'min:1', 'max:240'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'El estado de la orden es obligatorio.',
            'status.enum' => 'El estado seleccionado no es válido.',
            'delivery_time.integer' => 'El tiempo de entrega debe ser un número entero en minutos.',
            'delivery_time.min' => 'El tiempo de entrega debe ser de al menos 1 minuto.',
            'delivery_time.max' => 'El tiempo de entrega no puede exceder los 240 minutos.',
        ];
    }
}
