<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate(['order_type' => 'required|in:dine_in,takeaway|string', 'table_number' => 'nullable|numeric', 'payment_method' => 'required|in:cash,online|string', 'items' => 'required|array|min:1', 'items.*.menu_item_id' => 'required|integer|exists:menu_items,id', 'items.*.quantity' => 'required|integer|min:1',]);

        $menuItemsId = collect($validated['items'])->pluck('menu_item_id')->unique();

        $menuItems = MenuItem::whereIn('id', $menuItemsId)->get()->keyBy('id');

        $items = [];

        foreach ($validated['items'] as $item) {
            $menuItem = $menuItems->get($item['menu_item_id']);

            $items[] = ['menu_item_id' => $menuItem->id, 'item_title' => $menuItem->title, 'item_price' => $menuItem->price, 'quantity' => $item['quantity'], 'subtotal' => $item['quantity'] * $menuItem->price,];
        }

        $totalPrice = collect($items)->sum('subtotal');

        $orderNumber = 'ORD-' . now()->timestamp . '-' . Str::upper(Str::random(4));

        $order = DB::transaction(function () use ($validated, $totalPrice, $orderNumber, $items) {
            // Prices are stored in toman across the system. Zarinpal conversion (toman -> rial) happens in PaymentController.
            $order = Order::create(['order_number' => $orderNumber, 'order_type' => $validated['order_type'], 'table_number' => $validated['table_number'], 'payment_method' => $validated['payment_method'], 'payment_status' => 'pending', 'total_price' => $totalPrice,]);

            foreach ($items as $item) {
                OrderItem::create(['order_id' => $order->id, 'menu_item_id' => $item['menu_item_id'], 'item_title' => $item['item_title'], 'item_price' => $item['item_price'], 'quantity' => $item['quantity'], 'subtotal' => $item['subtotal'],]);
            }

            return $order;
        });

        if ($order->payment_method == 'cash') {
            return response()->json(['message' => 'سفارش با موفقیت ثبت شد.', 'order' => $order,]);
        }

        return response()->json(['message' => 'سفارش ثبت شد و آماده پرداخت است.', 'order' => $order,]);
    }

    public function adminIndex()
    {
        $orders = Order::query()->with('items')->latest()->get();

        $orders->transform(function ($order) {
            $order->items->transform(function ($item) {
                return ['id' => $item->id, 'name' => $item->item_title, 'quantity' => (int)$item->quantity, 'price' => (int)$item->item_price, 'total' => (int)$item->subtotal,];
            });

            return $order;
        });

        return response()->json(['orders' => $orders,]);
    }


    public function markAsDelivered(Order $order)
    {
        if ($order->order_status === 'delivered') {
            return response()->json(['message' => 'این سفارش قبلاً تحویل داده شده است.', 'order' => $order,], 422);
        }

        $order->update(['order_status' => 'delivered',]);

        return response()->json(['message' => 'سفارش با موفقیت تحویل داده شد.', 'order' => $order->fresh(),]);
    }

    public function markAsPaid(Request $request, Order $order)
    {
        if ($order->payment_status === 'paid') {
            return response()->json(['message' => 'این سفارش قبلاً پرداخت شده است.', 'order' => $order,]);
        }

        if ($order->payment_status === 'cancelled') {
            return response()->json(['message' => 'سفارش لغوشده قابل پرداخت نیست.',], 422);
        }

        $validated = $request->validate([
            'payment_method' => ['nullable', 'in:cash,online'],
        ]);

        $order->update(array_filter([
            'payment_status' => 'paid',
            'payment_method' => $validated['payment_method'] ?? null,
        ], fn ($v) => $v !== null));

        return response()->json(['message' => 'پرداخت سفارش با موفقیت ثبت شد.', 'order' => $order->fresh(),]);
    }

    public function cancel(Order $order)
    {
        if ($order->payment_status === 'paid') {
            return response()->json(['message' => 'سفارش پرداخت‌شده قابل لغو نیست.',], 422);
        }

        if ($order->payment_status === 'cancelled') {
            return response()->json(['message' => 'این سفارش قبلاً لغو شده است.', 'order' => $order,], 422);
        }

        $order->payment_status = 'cancelled';
        $order->save();

        return response()->json(['message' => 'سفارش با موفقیت لغو شد.', 'order' => $order->fresh(),]);
    }

}
