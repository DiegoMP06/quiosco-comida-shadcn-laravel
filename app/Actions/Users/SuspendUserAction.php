<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Models\User;
use DateTimeInterface;
use Illuminate\Validation\ValidationException;

class SuspendUserAction
{
    public function handle(
        User $target,
        DateTimeInterface $until,
        ?string $reason = null,
        ?User $performedBy = null
    ): User {
        if ($performedBy && $performedBy->id === $target->id) {
            throw ValidationException::withMessages([
                'user' => 'No puedes suspender tu propia cuenta.',
            ]);
        }

        if ($target->isAdmin()) {
            throw ValidationException::withMessages([
                'user' => 'No se puede suspender a un administrador.',
            ]);
        }

        $target->suspended_until = $until;
        $target->suspension_reason = $reason;
        $target->save();

        return $target;
    }
}
