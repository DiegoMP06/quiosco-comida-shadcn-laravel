<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\Auth\RolesEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'role' => [
                'required',
                'string',
                Rule::in([
                    RolesEnum::Employee->value,
                    RolesEnum::Client->value,
                ]),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'role.required' => 'El rol es obligatorio.',
            'role.in' => 'Solo se puede asignar el rol de Empleado o Cliente.',
        ];
    }
}
