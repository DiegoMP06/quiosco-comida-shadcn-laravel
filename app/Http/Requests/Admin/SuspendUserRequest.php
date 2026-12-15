<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SuspendUserRequest extends FormRequest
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
            'suspended_until' => ['required', 'date', 'after:now'],
            'suspension_reason' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'suspended_until.required' => 'La fecha de fin de suspensión es obligatoria.',
            'suspended_until.after' => 'La fecha de fin de suspensión debe ser una fecha futura.',
            'suspension_reason.max' => 'El motivo de suspensión no puede exceder los 500 caracteres.',
        ];
    }
}
