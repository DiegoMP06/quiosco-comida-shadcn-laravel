<?php

namespace App\Http\Requests\Settings;

use App\Concerns\ProfileValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class ProfileUpdateRequest extends FormRequest
{
    use ProfileValidationRules;

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $merge = [];

        if (config('fortify.lowercase_usernames') && is_string($this->input('email'))) {
            $merge['email'] = Str::lower($this->input('email'));
        }

        if ($this->has('phone')) {
            $rawPhone = (string) $this->input('phone');
            // Normalizar: dejar solo dígitos
            $cleaned = preg_replace('/\D+/', '', $rawPhone);
            $merge['phone'] = $cleaned === '' ? null : $cleaned;
        }

        if (! empty($merge)) {
            $this->merge($merge);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            ...$this->profileRules($this->user()->id),
            'phone' => ['nullable', 'string', 'regex:/^[0-9]{10}$/'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'phone.regex' => 'El teléfono debe contener 10 dígitos numéricos (ej. 5512345678).',
        ];
    }
}
