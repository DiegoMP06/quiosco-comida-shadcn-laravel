<?php

use App\Models\User;

test('guests are redirected to login when accessing protected routes', function (string $route) {
    $this->get($route)->assertRedirect(route('login'));
})->with([
    'dashboard' => fn () => route('dashboard'),
    'admin' => fn () => route('admin'),
    'categories' => fn () => route('product-categories.index'),
]);

test('client can access client dashboard but is forbidden from admin routes', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('dashboard'))->assertOk();
    $this->actingAs($client)->get(route('admin'))->assertForbidden();
    $this->actingAs($client)->get(route('product-categories.index'))->assertForbidden();
});

test('employee can access admin panel but is forbidden from client dashboard and product catalog CRUD', function () {
    $employee = User::factory()->employee()->create();

    $this->actingAs($employee)->get(route('admin'))->assertOk();
    $this->actingAs($employee)->get(route('dashboard'))->assertForbidden();
    $this->actingAs($employee)->get(route('product-categories.index'))->assertForbidden();
});

test('admin can access admin panel and product catalog CRUD but is forbidden from client dashboard', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->get(route('admin'))->assertOk();
    $this->actingAs($admin)->get(route('product-categories.index'))->assertOk();
    $this->actingAs($admin)->get(route('dashboard'))->assertForbidden();
});
