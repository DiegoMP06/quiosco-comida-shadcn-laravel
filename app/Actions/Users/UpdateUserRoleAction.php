<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Enums\Auth\RolesEnum;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class UpdateUserRoleAction
{
    public function handle(User $target, RolesEnum $newRole, ?User $performedBy = null): User
    {
        if ($performedBy && $performedBy->id === $target->id) {
            throw ValidationException::withMessages([
                'user' => 'No puedes cambiar tu propio rol.',
            ]);
        }

        if ($target->isAdmin()) {
            throw ValidationException::withMessages([
                'user' => 'No se puede modificar el rol de un administrador.',
            ]);
        }

        if ($newRole === RolesEnum::Admin) {
            throw ValidationException::withMessages([
                'role' => 'No se puede asignar el rol de administrador desde esta acción.',
            ]);
        }

        $target->role = $newRole->value;
        $target->save();

        return $target;
    }
}
