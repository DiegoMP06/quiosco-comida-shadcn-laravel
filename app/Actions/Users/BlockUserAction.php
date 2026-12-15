<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Models\User;
use Illuminate\Validation\ValidationException;

class BlockUserAction
{
    public function handle(User $target, ?User $performedBy = null): User
    {
        if ($performedBy && $performedBy->id === $target->id) {
            throw ValidationException::withMessages([
                'user' => 'No puedes bloquear tu propia cuenta.',
            ]);
        }

        if ($target->isAdmin()) {
            throw ValidationException::withMessages([
                'user' => 'No se puede bloquear a un administrador.',
            ]);
        }

        $target->blocked_at = now();
        $target->save();

        return $target;
    }
}
