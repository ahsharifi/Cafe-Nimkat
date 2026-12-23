<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $period = request()->query('period', 'week');
        $now = now();

        [$start, $end] = match ($period) {
            'today' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            '6months' => [$now->copy()->subMonths(5)->startOfMonth(), $now->copy()->endOfMonth()],
            'year' => [$now->copy()->subMonths(11)->startOfMonth(), $now->copy()->endOfMonth()],
            default => [$now->copy()->subDays(6)->startOfDay(), $now->copy()->endOfDay()], // week (7 days)
        };

        $orderCount = Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->count();

        $pendingCount = Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->where('payment_status', 'pending')
            ->count();

        $totalRevenue = Order::query()
            ->whereBetween('created_at', [$start, $end])
            ->where('payment_status', 'paid')
            ->sum('total_price');

        if (in_array($period, ['6months', 'year'], true)) {
            $monthsCount = $period === 'year' ? 11 : 5;
            $salesTrend = collect(range($monthsCount, 0))->map(function ($monthsAgo) {
                $date = now()->copy()->subMonths($monthsAgo);
                $value = Order::query()
                    ->whereBetween('created_at', [$date->copy()->startOfMonth(), $date->copy()->endOfMonth()])
                    ->where('payment_status', 'paid')
                    ->sum('total_price');
                return [
                    'day' => $this->persianMonthName($date),
                    'value' => (int) $value,
                ];
            })->values();
        } elseif ($period === 'month') {
            $daysInMonth = (int) $now->copy()->startOfMonth()->diffInDays($now->copy()->startOfDay());
            $salesTrend = collect(range($daysInMonth, 0))->map(function ($daysAgo) {
                $date = now()->copy()->subDays($daysAgo);
                $value = Order::query()
                    ->whereBetween('created_at', [$date->copy()->startOfDay(), $date->copy()->endOfDay()])
                    ->where('payment_status', 'paid')
                    ->sum('total_price');
                return [
                    'day' => $this->persianDayLabel($date),
                    'value' => (int) $value,
                ];
            })->values();
        } elseif ($period === 'today') {
            $salesTrend = collect(range(23, 0))->map(function ($hoursAgo) {
                $date = now()->copy()->subHours($hoursAgo);
                $value = Order::query()
                    ->whereBetween('created_at', [$date->copy()->startOfHour(), $date->copy()->endOfHour()])
                    ->where('payment_status', 'paid')
                    ->sum('total_price');
                return [
                    'day' => $date->format('H:00'),
                    'value' => (int) $value,
                ];
            })->values();
        } else {
            // week: last 7 days
            $salesTrend = collect(range(6, 0))->map(function ($daysAgo) {
                $date = now()->copy()->subDays($daysAgo);
                $value = Order::query()
                    ->whereBetween('created_at', [$date->copy()->startOfDay(), $date->copy()->endOfDay()])
                    ->where('payment_status', 'paid')
                    ->sum('total_price');
                return [
                    'day' => $this->persianDayName($date),
                    'value' => (int) $value,
                ];
            })->values();
        }

        return response()->json([
            'stats' => [
                'revenue' => (int) $totalRevenue,
                'orders_count' => $orderCount,
                'pending_count' => $pendingCount,
            ],
            'sales_trend' => $salesTrend,
            'period' => $period,
        ]);
    }

    /**
     * نام فارسی روز هفته
     */
    private function persianDayName(Carbon $date): string
    {
        return match ($date->dayOfWeek) {
            Carbon::SATURDAY => 'شنبه',
            Carbon::SUNDAY => 'یکشنبه',
            Carbon::MONDAY => 'دوشنبه',
            Carbon::TUESDAY => 'سه‌شنبه',
            Carbon::WEDNESDAY => 'چهارشنبه',
            Carbon::THURSDAY => 'پنجشنبه',
            Carbon::FRIDAY => 'جمعه',
        };
    }

    private function persianMonthName(Carbon $date): string
    {
        // Use Gregorian month mapped to Persian month name by calendar approximation via Intl not available in PHP here.
        // Return Persian calendar month name for the month containing this date.
        $formatter = new \IntlDateFormatter('fa_IR@calendar=persian', \IntlDateFormatter::NONE, \IntlDateFormatter::NONE, $date->timezoneName, \IntlDateFormatter::TRADITIONAL, 'LLLL');
        $name = $formatter->format($date);
        return $name ?: $date->format('m');
    }

    private function persianDayLabel(Carbon $date): string
    {
        $formatter = new \IntlDateFormatter('fa_IR@calendar=persian', \IntlDateFormatter::NONE, \IntlDateFormatter::NONE, $date->timezoneName, \IntlDateFormatter::TRADITIONAL, 'd MMM');
        $label = $formatter->format($date);
        return $label ?: $date->format('m/d');
    }
}
