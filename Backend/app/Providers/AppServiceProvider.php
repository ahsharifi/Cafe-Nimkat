<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Login Rate Limiter
        |--------------------------------------------------------------------------
        |
        | حداکثر 5 تلاش در دقیقه برای هر IP + ایمیل.
        | این کار جلوی brute-force را بهتر می‌گیرد.
        |
        */

        RateLimiter::for('login', function (Request $request) {
            $email = strtolower(
                trim((string) $request->input('email'))
            );

            return Limit::perMinute(5)
                ->by($request->ip() . '|' . $email);
        });


        /*
        |--------------------------------------------------------------------------
        | Orders Rate Limiter
        |--------------------------------------------------------------------------
        |
        | حداکثر 10 درخواست ایجاد سفارش در دقیقه برای هر IP.
        |
        */

        RateLimiter::for('orders', function (Request $request) {
            return Limit::perMinute(10)
                ->by($request->ip());
        });


        /*
        |--------------------------------------------------------------------------
        | Payment Rate Limiter
        |--------------------------------------------------------------------------
        |
        | حداکثر 10 درخواست در دقیقه برای هر IP.
        |
        */

        RateLimiter::for('payment', function (Request $request) {
            return Limit::perMinute(10)
                ->by($request->ip());
        });


        /*
        |--------------------------------------------------------------------------
        | Admin Rate Limiter
        |--------------------------------------------------------------------------
        |
        | برای APIهای پنل مدیریت.
        |
        */

        RateLimiter::for('admin', function (Request $request) {
            return Limit::perMinute(60)
                ->by(
                    $request->user()?->id
                    ?? $request->ip()
                );
        });


        /*
        |--------------------------------------------------------------------------
        | Public API Rate Limiter
        |--------------------------------------------------------------------------
        |
        | برای endpointهای عمومی مثل categories.
        |
        */

        RateLimiter::for('api-public', function (Request $request) {
            return Limit::perMinute(120)
                ->by($request->ip());
        });
    }
}
