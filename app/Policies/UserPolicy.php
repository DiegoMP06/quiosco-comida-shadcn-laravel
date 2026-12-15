<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, User $model): bool
    {
        return $user->isAdmin() || $user->id === $model->id;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, User $model): bool
    {
        return $user->isAdmin() || $user->id === $model->id;
    }

    /**
     * Determine whether the user can block the target user.
     */
    public function block(User $user, User $target): bool
    {
        return $user->isAdmin() && $user->id !== $target->id && ! $target->isAdmin();
    }

    /**
     * Determine whether the user can unblock the target user.
     */
    public function unblock(User $user, User $target): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can suspend the target user.
     */
    public function suspend(User $user, User $target): bool
    {
        return $user->isAdmin() && $user->id !== $target->id && ! $target->isAdmin();
    }

    /**
     * Determine whether the user can unsuspend the target user.
     */
    public function unsuspend(User $user, User $target): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can change the role of the target user.
     */
    public function updateRole(User $user, User $target): bool
    {
        return $user->isAdmin() && $user->id !== $target->id && ! $target->isAdmin();
    }
}
