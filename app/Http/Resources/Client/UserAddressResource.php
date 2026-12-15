<?php

namespace App\Http\Resources\Client;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserAddressResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'number' => $this->number ?? null,
            'street' => $this->street,
            'colony' => $this->colony,
            'city' => $this->city,
            'zip' => $this->zip ?? null,
            'lat' => $this->lat,
            'lng' => $this->lng,
            'description' => $this->description ?? null,
            'user_id' => $this->user_id,
        ];
    }
}
