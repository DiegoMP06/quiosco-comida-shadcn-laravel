<?php

namespace App\Models\Client;

use App\Models\User;
use Database\Factories\Client\UserAddressFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property string $name
 * @property string|null $number
 * @property string $street
 * @property string $colony
 * @property string $city
 * @property string|null $zip
 * @property float $lat
 * @property float $lng
 * @property string|null $description
 * @property int $user_id
 */
#[Fillable([
    'name',
    'number',
    'street',
    'colony',
    'city',
    'zip',
    'lat',
    'lng',
    'description',
    'user_id',
])]
class UserAddress extends Model
{
    /** @use HasFactory<UserAddressFactory> */
    use HasFactory, SoftDeletes;

    protected function casts(): array
    {
        return [
            'lat' => 'float',
            'lng' => 'float',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
