<?php

use App\Models\Products\Product;
use App\Models\Products\ProductCategory;
use App\Models\User;
use Illuminate\Support\Facades\Gate;

test('anyone can view products and categories', function () {
    $client = User::factory()->client()->create();
    $employee = User::factory()->employee()->create();
    $product = Product::factory()->create();
    $category = ProductCategory::factory()->create();

    expect(Gate::forUser($client)->allows('view', $product))->toBeTrue()
        ->and(Gate::forUser($client)->allows('view', $category))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('view', $product))->toBeTrue()
        ->and(Gate::forUser($employee)->allows('view', $category))->toBeTrue();
});

test('only admin can create, update and delete products and categories', function () {
    $admin = User::factory()->admin()->create();
    $employee = User::factory()->employee()->create();
    $client = User::factory()->client()->create();

    $product = Product::factory()->create();
    $category = ProductCategory::factory()->create();

    // Admin can perform CRUD
    expect(Gate::forUser($admin)->allows('create', Product::class))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('update', $product))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('delete', $product))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('create', ProductCategory::class))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('update', $category))->toBeTrue()
        ->and(Gate::forUser($admin)->allows('delete', $category))->toBeTrue();

    // Employee cannot
    expect(Gate::forUser($employee)->allows('create', Product::class))->toBeFalse()
        ->and(Gate::forUser($employee)->allows('update', $product))->toBeFalse()
        ->and(Gate::forUser($employee)->allows('delete', $product))->toBeFalse()
        ->and(Gate::forUser($employee)->allows('create', ProductCategory::class))->toBeFalse();

    // Client cannot
    expect(Gate::forUser($client)->allows('create', Product::class))->toBeFalse()
        ->and(Gate::forUser($client)->allows('update', $product))->toBeFalse()
        ->and(Gate::forUser($client)->allows('delete', $product))->toBeFalse()
        ->and(Gate::forUser($client)->allows('create', ProductCategory::class))->toBeFalse();
});
