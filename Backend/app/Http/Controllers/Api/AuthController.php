<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('username', $credentials['username'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'نام کاربری یا رمز عبور اشتباه است.'
            ], 401);
        }

        // Keep a single active token per admin panel session style login.
        $user->tokens()->where('name', 'admin-panel')->delete();
        $token = $user->createToken('admin-panel')->plainTextToken;

        return response()->json([
            'message' => 'ورود با موفقیت انجام شد.',
            'token' => $token,
            'user' => $this->userPayload($user),
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $this->userPayload($request->user()),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'خروج با موفقیت انجام شد.'
        ]);
    }

    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ]);

        $user = $request->user();

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json([
                'message' => 'رمز عبور فعلی صحیح نیست.',
                'errors' => ['current_password' => ['رمز عبور فعلی صحیح نیست.']]
            ], 422);
        }

        $user->password = $validated['password'];
        $user->save();

        // Revoke other tokens, keep current session alive.
        $currentId = $request->user()->currentAccessToken()?->id;
        $user->tokens()->when($currentId, fn ($q) => $q->where('id', '!=', $currentId))->delete();

        return response()->json([
            'message' => 'رمز عبور با موفقیت تغییر کرد.'
        ]);
    }

    public function index()
    {
        $users = User::query()->orderBy('id')->get()->map(fn ($u) => $this->userPayload($u));

        return response()->json([
            'admins' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'unique:users,username'],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', Rule::in(['owner', 'staff'])],
        ]);

        $user = User::create([
            'name' => $validated['name'] ?? $validated['username'],
            'username' => $validated['username'],
            'password' => $validated['password'],
            'role' => $validated['role'],
        ]);

        return response()->json([
            'message' => 'مدیر جدید با موفقیت ایجاد شد.',
            'admin' => $this->userPayload($user),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', Rule::unique('users', 'username')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:6'],
            'role' => ['required', Rule::in(['owner', 'staff'])],
        ]);

        $user->name = $validated['name'] ?? $user->name ?? $validated['username'];
        $user->username = $validated['username'];
        $user->role = $validated['role'];
        if (!empty($validated['password'])) {
            $user->password = $validated['password'];
        }
        $user->save();

        return response()->json([
            'message' => 'اطلاعات مدیر با موفقیت ذخیره شد.',
            'admin' => $this->userPayload($user),
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'نمی‌توانید حساب فعال خود را حذف کنید.'
            ], 422);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json([
            'message' => 'مدیر با موفقیت حذف شد.'
        ]);
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name ?? $user->username,
            'username' => $user->username,
            'role' => $user->role,
            'created_at' => $user->created_at,
        ];
    }
}
