<?php

namespace App\Http\Resources\Orders;

use App\Http\Resources\Client\UserAddressResource;
use App\Http\Resources\Client\UserMaskResource;
use App\Http\Resources\Products\ProductVariantResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    protected bool $publicDisplay = false;

    public function forPublicDisplay(bool $public = true): self
    {
        $this->publicDisplay = $public;

        return $this;
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'total' => $this->when(! $this->publicDisplay, $this->total),
            'customer_name' => $this->customer_name,
            'home_delivery' => $this->home_delivery,
            'delivery_time' => $this->delivery_time,
            'status' => $this->status,
            'completed_at' => $this->completed_at,
            'user_id' => $this->when(! $this->publicDisplay, $this->user_id),
            'created_by' => $this->when(! $this->publicDisplay, $this->created_by),
            'user_address_id' => $this->when(! $this->publicDisplay, $this->user_address_id),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'address' => $this->when(
                ! $this->publicDisplay,
                fn () => new UserAddressResource($this->whenLoaded('address')),
            ),
            'items' => ProductVariantResource::collection(
                $this->whenLoaded('items'),
            ),
            'user' => $this->whenLoaded(
                'user',
                fn () => (new UserMaskResource($this->user))->withPhone(! $this->publicDisplay),
            ),
        ];
    }

    protected static function newCollection($resource): AnonymousResourceCollection
    {
        return new class($resource, static::class) extends AnonymousResourceCollection
        {
            public function forPublicDisplay(bool $public = true): static
            {
                $this->collection->each->forPublicDisplay($public);

                return $this;
            }
        };
    }
}
