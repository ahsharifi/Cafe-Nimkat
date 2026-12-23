<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class PaymentController extends Controller
{
    public function payment($orderId) {
        $order = Order::where('id', $orderId)->first();

        if (!$order) {
            return response()->json([
                'message' => 'سفارش مورد نظر پیدا نشد.',
            ], 404);
        }

        // مبلغ‌ها در سایت به تومان ذخیره/نمایش داده می‌شوند؛ درگاه زرین‌پال مبلغ را به ریال دریافت می‌کند.
        $gatewayAmount = ((int) $order->total_price) * 10;

        $payment = Payment::create([
            'order_id' => $order->id,
            'method' => 'online',
            'gateway' => 'zarinpal',
            'amount' => $gatewayAmount,
            'status' => 'pending',
        ]);

        $response = Http::timeout(20)
            ->acceptJson()
            ->asJson()
            ->post(
                'https://sandbox.zarinpal.com/pg/v4/payment/request.json',
                [
                    'merchant_id' => config('services.zarinpal.merchant_id'),
                    'amount' => $gatewayAmount,
                    'description' => "پرداخت سفارش {$order->order_number}",
                    'callback_url' => config('services.zarinpal.callback_url'),
                ]
            );

        $result = $response->json();

        if (
            !$response->successful() ||
            !isset($result['data']['code']) ||
            $result['data']['code'] !== 100
        ) {
            $payment->update([
                'status' => 'failed',
                'gateway_response' => $result,
            ]);

            return response()->json([
                'message' => 'خطا در ایجاد پرداخت زرین‌پال.',
                'order' => $order,
                'payment' => $payment,
                'zarinpal_response' => $result,
            ], 502);
        }

        $authority = $result['data']['authority'];

        $payment->update([
            'authority' => $authority,
            'gateway_response' => $result,
        ]);

        $paymentUrl = 'https://sandbox.zarinpal.com/pg/StartPay/' . $authority;

        return response()->json([
            'message' => 'سفارش با موفقیت ثبت شد و آماده پرداخت است.',
            'order' => $order,
            'payment' => $payment,
            'payment_url' => $paymentUrl,
        ]);
    }

    public function callback(Request $request)
    {
        $authority = $request->query('Authority');
        $status = $request->query('Status');

        if (!$authority) {
            return redirect(
                config('services.frontend.url') . '/?payment=failed'
            );
        }

        $payment = Payment::where('authority', $authority)->first();

        if (!$payment) {
            return redirect(
                config('services.frontend.url') . '/?payment=failed'
            );
        }

        if ($status !== 'OK') {
            $payment->update([
                'status' => 'failed',
            ]);

            $payment->order->update([
                'payment_status' => 'failed',
            ]);

            return redirect(
                config('services.frontend.url') .
                '/?payment=failed&order_id=' .
                $payment->order_id
            );
        }

        $response = Http::timeout(20)
            ->acceptJson()
            ->asJson()
            ->post(
                'https://sandbox.zarinpal.com/pg/v4/payment/verify.json',
                [
                    'merchant_id' => config('services.zarinpal.merchant_id'),
                    'amount' => (int) $payment->amount,
                    'authority' => $payment->authority,
                ]
            );

        $result = $response->json();

        if (
            $response->successful() &&
            isset($result['data']['code']) &&
            in_array($result['data']['code'], [100, 101], true)
        ) {
            $refId = $result['data']['ref_id'] ?? null;
            $cardPan = $result['data']['card_pan'] ?? null;

            $payment->update([
                'status' => 'success',
                'ref_id' => $refId,
                'card_pan' => $cardPan,
                'gateway_response' => $result,
                'verified_at' => now(),
            ]);

            $payment->order->update([
                'payment_status' => 'paid',
            ]);

            return redirect(
                config('services.frontend.url') .
                '/?payment=success&order_id=' .
                $payment->order_id
            );
        }

        $payment->update([
            'status' => 'failed',
            'gateway_response' => $result,
        ]);

        $payment->order->update([
            'payment_status' => 'failed',
        ]);

        return redirect(
            config('services.frontend.url') .
            '/?payment=failed&order_id=' .
            $payment->order_id
        );
    }
}
