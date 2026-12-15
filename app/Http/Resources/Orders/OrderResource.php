<?php

namespace App\Http\Resources\Orders;

use App\Http\Resources\Client\UserAddressResource;
use App\Http\Resources\Client\UserMaskResource;
use App\Http\Resources\Products\ProductResource;
use App\Http\Resources\Products\ProductVariantResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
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
            "code" => $this->code,
            "total" => $this->total,
            "customer_name" => $this->customer_name,
            "home_delivery" => $this->home_delivery,
            "delivery_time" => $this->delivery_time,
            "status" => $this->status,
            "completed_at" => $this->completed_at,
            "user_id" => $this->user_id,
            "created_by" => $this->created_by,
            "user_address_id" => $this->user_address_id,
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at,
            "address" => new UserAddressResource($this->whenLoaded("address")),
            "items" => ProductVariantResource::collection(
                $this->whenLoaded("items"),
            ),
            "user" => new UserMaskResource($this->whenLoaded("user")),
        ];
    }
}
