<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Users\UpdateUserRoleAction;
use App\Enums\Auth\RolesEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserRoleRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;

class UserRoleController extends Controller
{
    public function __invoke(
        User $user,
        UpdateUserRoleRequest $request,
        UpdateUserRoleAction $action,
    ): RedirectResponse {
        $this->authorize('updateRole', $user);

        $role = RolesEnum::from($request->validated('role'));

        $action->handle(
            target: $user,
            newRole: $role,
            performedBy: $request->user(),
        );

        return back()->with(
            'success',
            "El rol de {$user->name} ha sido actualizado a {$role->label()}.",
        );
    }
}
