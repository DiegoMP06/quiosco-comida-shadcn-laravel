<?php

namespace App\Models\Orders;

use App\Models\Products\ProductVariant;
use Database\Factories\Orders\OrderProductFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $quantity
 * @property int $unit_price
 * @property int|null $product_variant_id
 * @property int $order_id
 */
#[Table('orders_products')]
#[Fillable([
    'quantity',
    'unit_price',
    'product_variant_id',
    'order_id',
])]
class OrderProduct extends Model
{
    /** @use HasFactory<OrderProductFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_price' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
