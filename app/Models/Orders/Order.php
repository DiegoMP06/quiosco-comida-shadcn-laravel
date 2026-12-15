<?php

namespace App\Models\Orders;

use App\Enums\Orders\OrderStatusesEnum;
use App\Models\Client\UserAddress;
use App\Models\Products\ProductVariant;
use App\Models\User;
use Database\Factories\Orders\OrderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $code
 * @property int $total
 * @property string|null $customer_name
 * @property bool $home_delivery
 * @property int|null $delivery_time
 * @property OrderStatusesEnum $status
 * @property Carbon|null $completed_at
 * @property int|null $user_id
 * @property int|null $created_by
 * @property int|null $user_address_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    "code",
    "total",
    "customer_name",
    "home_delivery",
    "delivery_time",
    "status",
    "completed_at",
    "user_id",
    "created_by",
    "user_address_id",
])]
class Order extends Model
{
    /** @use HasFactory<OrderFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            "status" => OrderStatusesEnum::class,
            "home_delivery" => "boolean",
            "completed_at" => "datetime",
            "total" => "integer",
            "delivery_time" => "integer",
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, "created_by");
    }

    public function address(): BelongsTo
    {
        return $this->belongsTo(UserAddress::class, "user_address_id");
    }

    public function items(): BelongsToMany
    {
        return $this->belongsToMany(
            ProductVariant::class,
            "orders_products",
            "order_id",
            "product_variant_id",
        )
            ->withPivot(["quantity", "unit_price"])
            ->withTimestamps();
    }

    public function scopeLocal(Builder $query): Builder
    {
        return $query->where("home_delivery", false);
    }

    public function scopeDelivery(Builder $query): Builder
    {
        return $query->where("home_delivery", true);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNotIn("status", [
            OrderStatusesEnum::Complete->value,
            OrderStatusesEnum::Canceled->value,
        ]);
    }
}
