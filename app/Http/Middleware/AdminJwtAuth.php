<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\User;

class AdminJwtAuth
{
    public function handle(Request $request, Closure $next)
    {
        $token = $this->extractToken($request);

        if (!$token) {
            return response()->json(['error' => 'Unauthorized - no token'], 401);
        }

        try {
            $payload = $this->validateToken($token);
            
            // Fetch user from database
            $user = User::find($payload['user_id']);
            
            if (!$user || !$user->active) {
                return response()->json(['error' => 'Unauthorized - user not found or inactive'], 401);
            }

            // Attach user to request
            $request->attributes->set('user', $user);
            $request->attributes->set('user_id', $user->id);

            return $next($request);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Unauthorized - invalid token'], 401);
        }
    }

    private function extractToken(Request $request): ?string
    {
        $header = $request->bearerToken();
        return $header ?? $request->query('token');
    }

    private function validateToken(string $token): array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 2) {
            throw new \Exception('Invalid token format');
        }

        $payload = json_decode(base64_decode($parts[0]), true);
        $signature = $parts[1];

        // Verify signature
        $expectedSignature = hash('sha256', $parts[0] . env('APP_KEY'));
        if (!hash_equals($signature, $expectedSignature)) {
            throw new \Exception('Invalid token signature');
        }

        // Check expiration
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            throw new \Exception('Token expired');
        }

        return $payload;
    }
}
