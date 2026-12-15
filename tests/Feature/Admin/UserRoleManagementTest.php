<?php

declare(strict_types=1);

use App\Enums\Auth\RolesEnum;
use App\Models\User;

test('admin can promote a client to employee', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $this->actingAs($admin)
        ->patch(route('admin.users.role', $client), [
            'role' => RolesEnum::Employee->value,
        ])
        ->assertRedirect();

    expect($client->fresh()->role)->toBe(RolesEnum::Employee->value)
        ->and($client->fresh()->isEmployee())->toBeTrue();
});

test('admin can demote an employee back to client', function () {
    $admin = User::factory()->admin()->create();
    $employee = User::factory()->employee()->create();

    $this->actingAs($admin)
        ->patch(route('admin.users.role', $employee), [
            'role' => RolesEnum::Client->value,
        ])
        ->assertRedirect();

    expect($employee->fresh()->role)->toBe(RolesEnum::Client->value)
        ->and($employee->fresh()->isClient())->toBeTrue();
});

test('admin cannot change own role or another admin role via endpoint', function () {
    $adminA = User::factory()->admin()->create();
    $adminB = User::factory()->admin()->create();

    $this->actingAs($adminA)
        ->patch(route('admin.users.role', $adminA), [
            'role' => RolesEnum::Employee->value,
        ])
        ->assertForbidden();

    $this->actingAs($adminA)
        ->patch(route('admin.users.role', $adminB), [
            'role' => RolesEnum::Client->value,
        ])
        ->assertForbidden();
});

test('admin cannot assign admin role via endpoint', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $this->actingAs($admin)
        ->patch(route('admin.users.role', $client), [
            'role' => RolesEnum::Admin->value,
        ])
        ->assertSessionHasErrors(['role']);

    expect($client->fresh()->role)->toBe(RolesEnum::Client->value);
});

test('employee and client cannot update user roles', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();
    $target = User::factory()->client()->create();

    $this->actingAs($employee)
        ->patch(route('admin.users.role', $target), [
            'role' => RolesEnum::Employee->value,
        ])
        ->assertRedirect(route('admin'));

    $this->actingAs($client)
        ->patch(route('admin.users.role', $target), [
            'role' => RolesEnum::Employee->value,
        ])
        ->assertRedirect(route('dashboard'));

    expect($target->fresh()->role)->toBe(RolesEnum::Client->value);
});
