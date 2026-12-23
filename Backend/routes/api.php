<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MenuItemController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentication
|--------------------------------------------------------------------------
*/
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login'])
        ->middleware('throttle:login');

    Route::middleware(['auth:sanctum', 'throttle:api-public'])->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('change-password', [AuthController::class, 'changePassword']);
    });
});

/*
|--------------------------------------------------------------------------
| Admin
|--------------------------------------------------------------------------
*/
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'throttle:admin'])
    ->group(function () {
        // Orders
        Route::get('orders', [OrderController::class, 'adminIndex']);
        Route::post('orders/{order}/deliver', [OrderController::class, 'markAsDelivered']);
        Route::post('orders/{order}/pay', [OrderController::class, 'markAsPaid']);
        Route::post('orders/{order}/cancel', [OrderController::class, 'cancel']);

        // Dashboard
        Route::get('dashboard', [DashboardController::class, 'index']);

        // Categories
        Route::post('categories', [CategoryController::class, 'store']);
        Route::post('categories/upload-image', [CategoryController::class, 'uploadImage']);
        Route::put('categories/{category}', [CategoryController::class, 'update']);
        Route::delete('categories/{category}', [CategoryController::class, 'destroy']);
        Route::post('categories/reorder', [CategoryController::class, 'reorder']);

        // Menu Items
        Route::get('menu-items', [MenuItemController::class, 'index']);
        Route::post('menu-items', [MenuItemController::class, 'store']);
        Route::put('menu-items/{menuItem}', [MenuItemController::class, 'update']);
        Route::delete('menu-items/{menuItem}', [MenuItemController::class, 'destroy']);
        Route::post('menu-items/reorder', [MenuItemController::class, 'reorder']);
        // Backward-compatible routes
        Route::delete('menu-items/delete/{menuItem}', [MenuItemController::class, 'destroy']);
        Route::put('menu-items/edit/{menuItem}', [MenuItemController::class, 'update']);

        // Admin users
        Route::get('admins', [AuthController::class, 'index']);
        Route::post('admins', [AuthController::class, 'store']);
        Route::put('admins/{user}', [AuthController::class, 'update']);
        Route::delete('admins/{user}', [AuthController::class, 'destroy']);
    });

/*
|--------------------------------------------------------------------------
| Public
|--------------------------------------------------------------------------
*/
Route::get('/categories', [CategoryController::class, 'index'])->middleware('throttle:api-public');
Route::get('/categories/{id}', [MenuItemController::class, 'show'])->middleware('throttle:api-public');

Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:orders');

Route::get('/payment/callback', [PaymentController::class, 'callback']);
Route::get('/payment/{orderId}', [PaymentController::class, 'payment'])->middleware('throttle:payment');
