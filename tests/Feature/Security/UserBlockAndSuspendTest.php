<?php

use App\Actions\Users\BlockUserAction;
use App\Actions\Users\SuspendUserAction;
use App\Actions\Users\UnblockUserAction;
use App\Actions\Users\UnsuspendUserAction;
use App\Models\User;

test('blocked user with an active session is logged out by middleware and redirected to login', function () {
    $user = User::factory()->client()->create([
        'blocked_at' => now(),
        'suspension_reason' => 'Violación grave de términos',
    ]);

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();
});

test('suspended user with an active session is logged out by middleware and redirected to login with date and reason', function () {
    $user = User::factory()->client()->create([
        'suspended_until' => now()->addDays(5),
        'suspension_reason' => 'Comportamiento inapropiado',
    ]);

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();
});

test('blocked user cannot log in with password', function () {
    $user = User::factory()->client()->create([
        'password' => bcrypt('secret123'),
        'blocked_at' => now(),
    ]);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'secret123',
    ]);

    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();
});

test('suspended user cannot log in with password until suspension expires', function () {
    $user = User::factory()->client()->create([
        'password' => bcrypt('secret123'),
        'suspended_until' => now()->addDays(2),
        'suspension_reason' => 'Falta de pago',
    ]);

    // Intento durante la suspensión -> rechazado
    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'secret123',
    ]);

    $response->assertSessionHasErrors(['email']);
    $this->assertGuest();

    // Viajamos en el tiempo 3 días al futuro (suspensión vencida)
    test()->travel(3)->days();

    // Ahora puede iniciar sesión exitosamente
    $successResponse = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'secret123',
    ]);

    $successResponse->assertRedirect();
    $this->assertAuthenticatedAs($user);
});

test('user block and unblock actions work properly', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $blockAction = app(BlockUserAction::class);
    $unblockAction = app(UnblockUserAction::class);

    $blockAction->handle($client, $admin);
    expect($client->refresh()->isBlocked())->toBeTrue();

    $unblockAction->handle($client);
    expect($client->refresh()->isBlocked())->toBeFalse();
});

test('user suspend and unsuspend actions work properly', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();

    $suspendAction = app(SuspendUserAction::class);
    $unsuspendAction = app(UnsuspendUserAction::class);

    $suspendAction->handle($client, now()->addDays(7), 'Motivo de prueba', $admin);
    expect($client->refresh()->isSuspended())->toBeTrue()
        ->and($client->suspension_reason)->toBe('Motivo de prueba');

    $unsuspendAction->handle($client);
    expect($client->refresh()->isSuspended())->toBeFalse()
        ->and($client->suspension_reason)->toBeNull();
});
