<?php

declare(strict_types=1);

namespace App\Actions\Users;

use App\Models\User;

class UnblockUserAction
{
    public function handle(User $target): User
    {
        $target->blocked_at = null;
        $target->save();

        return $target;
    }
}
