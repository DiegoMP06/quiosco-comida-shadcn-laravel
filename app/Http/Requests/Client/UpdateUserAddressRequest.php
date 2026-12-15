<?php

declare(strict_types=1);

namespace App\Http\Requests\Client;

use App\Concerns\Client\Addresses\CommonUserAddressRequest;
use Illuminate\Foundation\Http\FormRequest;

class UpdateUserAddressRequest extends FormRequest
{
    use CommonUserAddressRequest;

    public function authorize(): bool
    {
        return $this->user()?->isClient() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->update();
    }
}
