<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class VoteRateLimit
{
    public function handle(Request $request, Closure $next, int $maxAttempts = 8, int $decayMinutes = 1)
    {
        $voterId = $request->attributes->get('voter_id');
        $token = $request->bearerToken();
        $identity = $voterId
            ? 'voter:'.$voterId
            : ($token ? 'token:'.hash('sha256', $token) : 'ip:'.$request->ip());

        $key = 'vote-submit:'.$identity;
        $retryAfter = 0;

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            $retryAfter = RateLimiter::availableIn($key);
            $remaining = 0;

            return response()->json([
                'error' => 'Too many vote submission attempts. Please wait before retrying.',
                'retry_after_seconds' => $retryAfter,
            ], 429)
                ->header('Retry-After', (string) $retryAfter)
                ->header('X-RateLimit-Limit', (string) $maxAttempts)
                ->header('X-RateLimit-Remaining', (string) $remaining)
                ->header('X-RateLimit-Reset', (string) (time() + $retryAfter));
        }

        RateLimiter::hit($key, $decayMinutes * 60);
        $remaining = max(0, $maxAttempts - RateLimiter::attempts($key));
        $retryAfter = RateLimiter::availableIn($key);

        $response = $next($request);

        if (method_exists($response, 'header')) {
            $response->header('X-RateLimit-Limit', (string) $maxAttempts);
            $response->header('X-RateLimit-Remaining', (string) $remaining);
            $response->header('X-RateLimit-Reset', (string) (time() + $retryAfter));
        }

        return $response;
    }
}
