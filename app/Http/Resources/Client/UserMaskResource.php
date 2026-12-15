<?php

namespace App\Http\Resources\Client;

use App\Support\MaskEmail;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserMaskResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "name" => $this->name,
            "email" => MaskEmail::mask($this->email),
            "phone" => $this->phone,
        ];
    }
}
