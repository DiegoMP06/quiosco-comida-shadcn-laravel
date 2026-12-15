<?php

namespace App\Http\Resources\Products;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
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
            'with_variants' => (bool) $this->with_variants,
            'product_category_id' => $this->product_category_id,
            'main_image_url' => $this->getFirstMediaUrl('main_image', 'card') ?: null,
            'thumb_url' => $this->getFirstMediaUrl('main_image', 'thumb') ?: null,
            'category' => new ProductCategoryResource(
                $this->whenLoaded('category'),
            ),
            'variants' => ProductVariantResource::collection(
                $this->whenLoaded('variants'),
            ),
        ];
    }
}
