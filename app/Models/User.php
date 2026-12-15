<?php

namespace App\Models;

use App\Enums\Auth\RolesEnum;
use App\Models\Client\UserAddress;
use App\Models\Orders\Order;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $phone
 * @property string $role
 * @property Carbon|null $blocked_at
 * @property Carbon|null $suspended_until
 * @property string|null $suspension_reason
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'email',
    'password',
    'phone',
    'role',
    'blocked_at',
    'suspended_until',
    'suspension_reason',
])]
#[Hidden([
    'password',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory,
        Notifiable,
        PasskeyAuthenticatable,
        TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'blocked_at' => 'datetime',
            'suspended_until' => 'datetime',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === RolesEnum::Admin->value;
    }

    public function isEmployee(): bool
    {
        return $this->role === RolesEnum::Employee->value;
    }

    public function isClient(): bool
    {
        return $this->role === RolesEnum::Client->value;
    }

    public function isBlocked(): bool
    {
        return $this->blocked_at !== null;
    }

    public function isSuspended(): bool
    {
        return $this->suspended_until !== null &&
            $this->suspended_until->isFuture();
    }

    public function isActive(): bool
    {
        return ! $this->isBlocked() && ! $this->isSuspended();
    }

    public function isCurrentUser(int $paramUserId): bool
    {
        return auth()?->user() && auth()?->user()->id === $paramUserId;
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function addresses(): HasMany
    {
        return $this->hasMany(UserAddress::class);
    }
}
