<?php

use App\Actions\Users\BlockUserAction;
use App\Actions\Users\SuspendUserAction;
use App\Actions\Users\UpdateUserRoleAction;
use App\Enums\Auth\RolesEnum;
use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

test('admin cannot block or suspend themselves', function () {
    $admin = User::factory()->admin()->create();

    expect(Gate::forUser($admin)->allows('block', $admin))->toBeFalse()
        ->and(Gate::forUser($admin)->allows('suspend', $admin))->toBeFalse();

    expect(fn () => app(BlockUserAction::class)->handle($admin, $admin))
        ->toThrow(ValidationException::class);

    expect(fn () => app(SuspendUserAction::class)->handle($admin, now()->addDays(1), null, $admin))
        ->toThrow(ValidationException::class);
});

test('admin cannot block or suspend another admin', function () {
    $admin1 = User::factory()->admin()->create();
    $admin2 = User::factory()->admin()->create();

    expect(Gate::forUser($admin1)->allows('block', $admin2))->toBeFalse()
        ->and(Gate::forUser($admin1)->allows('suspend', $admin2))->toBeFalse();

    expect(fn () => app(BlockUserAction::class)->handle($admin2, $admin1))
        ->toThrow(ValidationException::class);

    expect(fn () => app(SuspendUserAction::class)->handle($admin2, now()->addDays(1), null, $admin1))
        ->toThrow(ValidationException::class);
});

test('admin can block and suspend clients and employees', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();
    $employee = User::factory()->employee()->create();

    expect(Gate::forUser($admin)->allows('block', $client))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('suspend', $client))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('block', $employee))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('suspend', $employee))->toBeTrue();
});

test('non-admin users cannot block or suspend anyone', function () {
    $client1 = User::factory()->client()->create();
    $client2 = User::factory()->client()->create();
    $employee = User::factory()->employee()->create();

    expect(Gate::forUser($client1)->allows('block', $client2))->toBeFalse()
        ->and(Gate::forUser($client1)->allows('suspend', $client2))->toBeFalse()
        ->and(Gate::forUser($employee)->allows('block', $client1))->toBeFalse()
        ->and(Gate::forUser($employee)->allows('suspend', $client1))->toBeFalse();
});

test('admin cannot change own role or another admin role', function () {
    $admin1 = User::factory()->admin()->create();
    $admin2 = User::factory()->admin()->create();

    expect(Gate::forUser($admin1)->allows('updateRole', $admin1))->toBeFalse()
        ->and(Gate::forUser($admin1)->allows('updateRole', $admin2))->toBeFalse();

    expect(fn () => app(UpdateUserRoleAction::class)->handle($admin1, RolesEnum::Client, $admin1))
        ->toThrow(ValidationException::class);

    expect(fn () => app(UpdateUserRoleAction::class)->handle($admin2, RolesEnum::Employee, $admin1))
        ->toThrow(ValidationException::class);
});

test('admin can change roles of clients and employees, but cannot promote to admin', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();
    $employee = User::factory()->employee()->create();

    expect(Gate::forUser($admin)->allows('updateRole', $client))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('updateRole', $employee))->toBeTrue();

    expect(fn () => app(UpdateUserRoleAction::class)->handle($client, RolesEnum::Admin, $admin))
        ->toThrow(ValidationException::class);

    expect(Gate::forUser($employee)->allows('updateRole', $client))->toBeFalse()
        ->and(Gate::forUser($client)->allows('updateRole', $employee))->toBeFalse();
});
