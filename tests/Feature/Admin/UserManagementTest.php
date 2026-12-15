<?php

declare(strict_types=1);

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can access user management page', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('admin.users.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/users')
            ->has('users.data')
            ->has('filters')
            ->has('roles')
        );
});

test('employee and client cannot access user management page', function () {
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();

    $this->actingAs($employee)->get(route('admin.users.index'))->assertRedirect(route('admin'));
    $this->actingAs($client)->get(route('admin.users.index'))->assertRedirect(route('dashboard'));
});

test('admin can filter users by search and role together without SQL precedence leak', function () {
    $admin = User::factory()->admin()->create(['name' => 'Admin Principal']);
    $matchingEmployee = User::factory()->employee()->create(['name' => 'Carlos Perez']);
    User::factory()->client()->create(['name' => 'Carlos Cliente']);

    $this->actingAs($admin)
        ->get(route('admin.users.index', [
            'search' => 'Carlos',
            'role' => 'employee',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/users/users')
            ->has('users.data', 1)
            ->where('users.data.0.id', $matchingEmployee->id)
        );
});

test('admin can block and unblock a client user', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create(['blocked_at' => null]);

    // Bloquear
    $this->actingAs($admin)->post(route('admin.users.block', $client))
        ->assertRedirect();

    expect($client->fresh()->isBlocked())->toBeTrue();

    // Desbloquear
    $this->actingAs($admin)->post(route('admin.users.unblock', $client))
        ->assertRedirect();

    expect($client->fresh()->isBlocked())->toBeFalse();
});

test('admin cannot block themselves or another admin', function () {
    $adminA = User::factory()->admin()->create();
    $adminB = User::factory()->admin()->create();

    // Admin A intenta bloquearse a sí mismo
    $this->actingAs($adminA)->post(route('admin.users.block', $adminA))
        ->assertForbidden();

    // Admin A intenta bloquear a Admin B
    $this->actingAs($adminA)->post(route('admin.users.block', $adminB))
        ->assertForbidden();
});

test('admin can suspend a client with future date and reason', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $futureDate = now()->addDays(3)->toIso8601String();

    $this->actingAs($admin)->post(route('admin.users.suspend', $client), [
        'suspended_until' => $futureDate,
        'suspension_reason' => 'Incumplimiento de términos',
    ])->assertRedirect();

    $freshClient = $client->fresh();
    expect($freshClient->isSuspended())->toBeTrue()
        ->and($freshClient->suspension_reason)->toBe('Incumplimiento de términos');
});

test('suspension requires a future date', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $pastDate = now()->subDay()->toIso8601String();

    $this->actingAs($admin)->post(route('admin.users.suspend', $client), [
        'suspended_until' => $pastDate,
    ])->assertSessionHasErrors(['suspended_until']);
});

test('admin can unsuspend a client user', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create([
        'suspended_until' => now()->addWeek(),
        'suspension_reason' => 'Prueba',
    ]);

    $this->actingAs($admin)->post(route('admin.users.unsuspend', $client))
        ->assertRedirect();

    expect($client->fresh()->isSuspended())->toBeFalse()
        ->and($client->fresh()->suspended_until)->toBeNull();
});
