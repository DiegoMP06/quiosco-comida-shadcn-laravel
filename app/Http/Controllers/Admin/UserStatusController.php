<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Users\BlockUserAction;
use App\Actions\Users\SuspendUserAction;
use App\Actions\Users\UnblockUserAction;
use App\Actions\Users\UnsuspendUserAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SuspendUserRequest;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class UserStatusController extends Controller
{
    public function block(
        User $user,
        Request $request,
        BlockUserAction $action,
    ): RedirectResponse {
        $this->authorize("block", $user);

        $action->handle(target: $user, performedBy: $request->user());

        return back()->with(
            "success",
            "El usuario {$user->name} ha sido bloqueado exitosamente.",
        );
    }

    public function unblock(
        User $user,
        Request $request,
        UnblockUserAction $action,
    ): RedirectResponse {
        $this->authorize("unblock", $user);

        $action->handle(target: $user);

        return back()->with(
            "success",
            "Se ha retirado el bloqueo al usuario {$user->name}.",
        );
    }

    public function suspend(
        User $user,
        SuspendUserRequest $request,
        SuspendUserAction $action,
    ): RedirectResponse {
        $this->authorize("suspend", $user);

        $validated = $request->validated();

        $action->handle(
            target: $user,
            until: Carbon::parse($validated["suspended_until"]),
            reason: $validated["suspension_reason"],
            performedBy: $request->user(),
        );

        return back()->with(
            "success",
            "El usuario {$user->name} ha sido suspendido exitosamente.",
        );
    }

    public function unsuspend(
        User $user,
        Request $request,
        UnsuspendUserAction $action,
    ): RedirectResponse {
        $this->authorize("unsuspend", $user);

        $action->handle(target: $user);

        return back()->with(
            "success",
            "Se ha levantado la suspensión al usuario {$user->name}.",
        );
    }
}
