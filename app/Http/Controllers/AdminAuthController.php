<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminAuthController extends Controller
{
    public function register(Request $request)
    {
        if (User::count() > 0) {
            $adminKey = config('app.admin_api_key', env('ADMIN_API_KEY'));
            $headerKey = $request->header('x-admin-key');
            if (!$adminKey || $headerKey !== $adminKey) {
                return response()->json(['error' => 'Forbidden: admin registration closed'], 403);
            }
        }
        $data = $request->validate([
            'name' => 'required|string|max:200',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6|confirmed',
            'role' => 'required|in:superadmin,orgadmin,election_officer,observer',
            'organization_id' => 'nullable|integer|exists:organizations,id',
        ]);
        if (User::count() === 0) {
            // Bootstrap account must be superadmin to initialize organizations.
            $data['role'] = 'superadmin';
        }
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);
        return response()->json(['user' => $user], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);
        $user = User::where('email', $data['email'])->first();
        if (!$user || !$user->active || !Hash::check($data['password'], $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }
        $token = $this->issueToken($user->id);
        return response()->json(['token' => $token, 'token_type' => 'Bearer', 'user' => $user]);
    }

    public function profile(Request $request)
    {
        $user = $request->attributes->get('user');
        if (!$user) return response()->json(['error' => 'Unauthorized'], 401);
        return response()->json(['user' => $user]);
    }

    public function logout()
    {
        return response()->json(['message' => 'Logged out (stateless token)']);
    }

    private function issueToken(int $userId): string
    {
        $payload = [
            'user_id' => $userId,
            'exp' => time() + 60 * 60 * 8,
        ];
        $payloadJson = json_encode($payload);
        $payloadB64 = base64_encode($payloadJson);
        $signature = hash('sha256', $payloadB64 . env('APP_KEY'));
        return $payloadB64 . '.' . $signature;
    }
}
