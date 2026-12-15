<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Enums\Auth\RolesEnum;
use App\Enums\Users\UserStatusesEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $this->authorize('viewAny', User::class);

        $users = User::query()
            ->when(
                $request->string('search')->trim()->value(),
                fn (Builder $query, string $search) => $query->where(
                    fn (Builder $q) => $q
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%"),
                ),
            )
            ->when(
                $request->string('role')->trim()->value(),
                fn (Builder $query, $role) => $query->where('role', $role),
            )
            ->when($request->string('status')->trim()->value(), function (
                Builder $query,
                string $status,
            ) {
                if ($status === UserStatusesEnum::Blocked->value) {
                    return $query->whereNotNull('blocked_at');
                }

                if ($status === UserStatusesEnum::Suspended->value) {
                    return $query
                        ->whereNull('blocked_at')
                        ->where('suspended_until', '>', now());
                }

                if ($status === UserStatusesEnum::Active->value) {
                    return $query
                        ->whereNull('blocked_at')
                        ->where(function ($q) {
                            $q->whereNull('suspended_until')->orWhere(
                                'suspended_until',
                                '<=',
                                now(),
                            );
                        });
                }

                return $query;
            })
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/users/users', [
            'users' => UserResource::collection($users)->withDetails(),
            'filters' => $request->only(['search', 'role', 'status']),
            'roles' => RolesEnum::options(),
            'statuses' => UserStatusesEnum::options(),
        ]);
    }
}
