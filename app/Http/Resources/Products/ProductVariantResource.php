<?php

namespace App\Http\Resources\Products;

use App\Http\Resources\Orders\OrderProductResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductVariantResource extends JsonResource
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
            'available' => (bool) $this->available,
            'price' => $this->price,
            'product_id' => $this->product_id,
            'pivot' => $this->whenPivotLoaded(
                'orders_products',
                new OrderProductResource($this->pivot),
            ),
            'product' => ProductResource::make($this->whenLoaded('product')),
        ];
    }
}
