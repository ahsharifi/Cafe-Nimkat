<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::query()
            ->with(['items' => function ($q) {
                $q->orderBy('sort_order')->orderBy('id');
            }])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'categories' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'image_url' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $max = Category::max('sort_order');
        $category = Category::create([
            'title' => $validated['title'],
            'image_url' => $this->normalizeImageUrl($validated['image_url'] ?? null),
            'sort_order' => $validated['sort_order'] ?? (($max ?? 0) + 1),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'message' => 'دسته‌بندی با موفقیت ایجاد شد.',
            'category' => $category->load(['items' => fn($q) => $q->orderBy('sort_order')->orderBy('id')]),
        ], 201);
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'image_url' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $category->update([
            'title' => $validated['title'],
            'image_url' => $this->normalizeImageUrl($validated['image_url'] ?? null),
            'sort_order' => $validated['sort_order'] ?? $category->sort_order,
            'is_active' => $validated['is_active'] ?? $category->is_active,
        ]);

        return response()->json([
            'message' => 'دسته‌بندی با موفقیت ویرایش شد.',
            'category' => $category->fresh()->load(['items' => fn($q) => $q->orderBy('sort_order')->orderBy('id')]),
        ]);
    }

    public function uploadImage(Request $request)
    {
        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'max:1048576'], // KB => 1GB
        ]);

        $path = $validated['image']->store('categories', 'public');

        return response()->json([
            'image_url' => asset('storage/' . $path),
            'path' => $path,
        ], 201);
    }

    private function normalizeImageUrl(?string $value): ?string
    {
        if (!$value) return null;
        // If a data URL was sent, store it as a file to avoid huge DB rows / request issues.
        if (str_starts_with($value, 'data:image/')) {
            if (preg_match('/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/', $value, $m)) {
                $ext = match ($m[1]) {
                    'image/jpeg' => 'jpg',
                    'image/png' => 'png',
                    'image/webp' => 'webp',
                    'image/gif' => 'gif',
                    default => 'bin',
                };
                $data = base64_decode($m[2], true);
                if ($data !== false) {
                    $name = 'categories/' . uniqid('cat_', true) . '.' . $ext;
                    \Illuminate\Support\Facades\Storage::disk('public')->put($name, $data);
                    return asset('storage/' . $name);
                }
            }
        }
        return $value;
    }

    public function destroy(Category $category)
    {
        DB::transaction(function () use ($category) {
            $category->items()->delete();
            $category->delete();
        });

        return response()->json([
            'message' => 'دسته‌بندی و آیتم‌های آن حذف شدند.',
        ]);
    }

    public function reorder(Request $request)
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'distinct', 'exists:categories,id'],
        ]);

        DB::transaction(function () use ($validated) {
            foreach ($validated['ids'] as $index => $id) {
                Category::where('id', $id)->update(['sort_order' => $index + 1]);
            }
        });

        return response()->json([
            'message' => 'ترتیب دسته‌بندی‌ها ذخیره شد.',
        ]);
    }
}
