<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Models\User;

class UnsuspendUserAction
{
    public function handle(User $target): User
    {
        $target->suspended_until = null;
        $target->suspension_reason = null;
        $target->save();

        return $target;
    }
}
