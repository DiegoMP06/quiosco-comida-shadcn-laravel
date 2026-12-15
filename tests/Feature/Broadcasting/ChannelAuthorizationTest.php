<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

beforeEach(function () {
    config([
        'broadcasting.default' => 'reverb',
        'broadcasting.connections.reverb.key' => 'test-key',
        'broadcasting.connections.reverb.secret' => 'test-secret',
        'broadcasting.connections.reverb.app_id' => 'test-app',
    ]);
    Broadcast::setDefaultDriver('reverb');
    require base_path('routes/channels.php');
});

test('active employee is authorized to listen on orders.admin private channel', function () {
    $employee = User::factory()->employee()->create();

    $response = $this->actingAs($employee)->post('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertOk()
        ->assertJsonStructure(['auth']);
});

test('active admin is authorized to listen on orders.admin private channel', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->postJson('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertOk()
        ->assertJsonStructure(['auth']);
});

test('client is forbidden from listening on orders.admin private channel', function () {
    $client = User::factory()->client()->create();

    $response = $this->actingAs($client)->postJson('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertForbidden();
});

test('blocked employee is rejected by EnsureUserIsActive middleware', function () {
    $employee = User::factory()->employee()->create([
        'blocked_at' => now(),
    ]);

    $response = $this->actingAs($employee)->post('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertRedirect(route('login'));
});

test('suspended employee is rejected by EnsureUserIsActive middleware', function () {
    $employee = User::factory()->employee()->create([
        'suspended_until' => now()->addDay(),
    ]);

    $response = $this->actingAs($employee)->post('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertRedirect(route('login'));
});

test('unauthenticated guest is forbidden from listening on orders.admin channel', function () {
    $response = $this->postJson('/broadcasting/auth', [
        'channel_name' => 'private-orders.admin',
        'socket_id' => '1234.5678',
    ]);

    $response->assertForbidden();
});
