<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MenuItemController extends Controller
{
    // Public: menu items by category (only available)
    // Keep response as a plain array for existing frontend compatibility.
    public function show($id)
    {
        $menuItems = MenuItem::where('category_id', $id)
            ->where('is_available', 1)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json($menuItems);
    }

    // Admin: list all items (optionally by category)
    public function index(Request $request)
    {
        $query = MenuItem::query()->with('category:id,title');

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }

        $items = $query->orderBy('category_id')->orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'items' => $items,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_available' => ['nullable', 'boolean'],
        ]);

        $max = MenuItem::where('category_id', $validated['category_id'])->max('sort_order');
        $menuItem = MenuItem::create([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'price' => $validated['price'],
            'sort_order' => $validated['sort_order'] ?? (($max ?? 0) + 1),
            'is_available' => $validated['is_available'] ?? true,
        ]);

        return response()->json([
            'message' => 'آیتم با موفقیت ایجاد شد.',
            'item' => $menuItem->load('category:id,title'),
        ], 201);
    }

    public function update(Request $request, MenuItem $menuItem)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_available' => ['nullable', 'boolean'],
        ]);

        $oldCategory = $menuItem->category_id;
        $newCategory = (int) $validated['category_id'];
        $sortOrder = $validated['sort_order'] ?? $menuItem->sort_order;

        // If moved to another category and no explicit sort order, append to end.
        if ($oldCategory !== $newCategory && !array_key_exists('sort_order', $validated)) {
            $sortOrder = ((MenuItem::where('category_id', $newCategory)->max('sort_order')) ?? 0) + 1;
        }

        $menuItem->update([
            'category_id' => $newCategory,
            'title' => $validated['title'],
            'price' => $validated['price'],
            'sort_order' => $sortOrder,
            'is_available' => $validated['is_available'] ?? $menuItem->is_available,
        ]);

        // Normalize source category ordering after move
        if ($oldCategory !== $newCategory) {
            $this->normalizeCategoryOrder($oldCategory);
        }

        return response()->json([
            'message' => 'آیتم با موفقیت ویرایش شد.',
            'item' => $menuItem->fresh()->load('category:id,title'),
        ]);
    }

    public function destroy(MenuItem $menuItem)
    {
        $categoryId = $menuItem->category_id;
        $menuItem->delete();
        $this->normalizeCategoryOrder($categoryId);

        return response()->json([
            'message' => 'آیتم با موفقیت حذف شد.',
        ]);
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:menu_items,id'],
        ]);

        $categoryId = (int) $validated['category_id'];
        $ids = $validated['ids'];

        $count = MenuItem::whereIn('id', $ids)->where('category_id', $categoryId)->count();
        if ($count !== count($ids)) {
            return response()->json([
                'message' => 'برخی آیتم‌ها متعلق به این دسته‌بندی نیستند.'
            ], 422);
        }

        DB::transaction(function () use ($ids, $categoryId) {
            foreach ($ids as $index => $id) {
                MenuItem::where('id', $id)->where('category_id', $categoryId)->update(['sort_order' => $index + 1]);
            }
        });

        return response()->json([
            'message' => 'ترتیب آیتم‌ها ذخیره شد.',
        ]);
    }

    private function normalizeCategoryOrder(int $categoryId): void
    {
        $items = MenuItem::where('category_id', $categoryId)->orderBy('sort_order')->orderBy('id')->get(['id']);
        foreach ($items as $i => $item) {
            MenuItem::where('id', $item->id)->update(['sort_order' => $i + 1]);
        }
    }
}
