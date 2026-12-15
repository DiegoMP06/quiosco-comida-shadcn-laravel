<?php

use App\Http\Controllers\Admin\CounterOrderController;
use App\Http\Controllers\Admin\DeliveryQueueController;
use App\Http\Controllers\Admin\OrderBoardController;
use App\Http\Controllers\Admin\OrderHistoryController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\UserRoleController;
use App\Http\Controllers\Admin\UserStatusController;
use App\Http\Controllers\Client\CheckoutController;
use App\Http\Controllers\Client\ClientOrderController;
use App\Http\Controllers\Client\KioskController;
use App\Http\Controllers\Client\OrderConfirmationController;
use App\Http\Controllers\Client\UserAddressController;
use App\Http\Controllers\Display\DisplayScreenController;
use App\Http\Controllers\Orders\SearchCustomerController;
use App\Http\Controllers\Orders\StoreCounterOrderController;
use App\Http\Controllers\Orders\StoreOrderController;
use App\Http\Controllers\Orders\UpdateOrderStatusController;
use App\Http\Controllers\Products\ProductCategoryController;
use App\Http\Controllers\Products\ProductController;
use App\Http\Controllers\Products\ToggleProductStatusController;
use Illuminate\Support\Facades\Route;

Route::get('screen', DisplayScreenController::class)->name('display.screen');

Route::middleware(['checkout'])->group(function () {
    Route::get('/', KioskController::class)->name('home');
    Route::get('kiosk', KioskController::class)->name('kiosk');
    Route::get('checkout', CheckoutController::class)->name('checkout');
    Route::post('orders', StoreOrderController::class)
        ->middleware('throttle:10,1')
        ->name('orders.store');
    Route::get(
        'orders/{order}/confirmation',
        OrderConfirmationController::class,
    )->name('orders.confirmation');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::middleware(['role:client'])->group(function () {
        Route::get('dashboard', ClientOrderController::class)->name(
            'dashboard',
        );
        Route::get('dashboard/orders', ClientOrderController::class)->name(
            'client.orders',
        );
        Route::resource(
            'dashboard/user-addresses',
            UserAddressController::class,
        );
    });

    Route::middleware(['role:admin,employee'])->group(function () {
        Route::get('admin', OrderBoardController::class)->name('admin');
        Route::get('admin/board', OrderBoardController::class)->name(
            'admin.board',
        );
        Route::get('admin/counter', CounterOrderController::class)->name(
            'admin.counter',
        );
        Route::get('admin/delivery', DeliveryQueueController::class)->name(
            'admin.delivery',
        );
        Route::get('admin/history', OrderHistoryController::class)->name(
            'admin.history',
        );

        Route::post(
            'admin/orders/counter',
            StoreCounterOrderController::class,
        )->name('orders.counter.store');
        Route::patch(
            'admin/orders/{order}/status',
            UpdateOrderStatusController::class,
        )->name('orders.status.update');
        Route::get(
            'admin/orders/search-customer',
            SearchCustomerController::class,
        )->name('orders.customer.search');
    });

    Route::middleware(['role:admin'])->group(function () {
        Route::get('admin/users', UserController::class)->name(
            'admin.users.index',
        );
        Route::post('admin/users/{user}/block', [
            UserStatusController::class,
            'block',
        ])->name('admin.users.block');
        Route::post('admin/users/{user}/unblock', [
            UserStatusController::class,
            'unblock',
        ])->name('admin.users.unblock');
        Route::post('admin/users/{user}/suspend', [
            UserStatusController::class,
            'suspend',
        ])->name('admin.users.suspend');
        Route::post('admin/users/{user}/unsuspend', [
            UserStatusController::class,
            'unsuspend',
        ])->name('admin.users.unsuspend');
        Route::patch(
            'admin/users/{user}/role',
            UserRoleController::class,
        )->name('admin.users.role');

        Route::resource(
            'admin/product-categories',
            ProductCategoryController::class,
        )->except(['show']);
        Route::resource('admin/products', ProductController::class)->except([
            'show',
        ]);
        Route::patch(
            'admin/products/{product}/status',
            ToggleProductStatusController::class,
        )->name('products.status');
    });
});

require __DIR__.'/settings.php';
