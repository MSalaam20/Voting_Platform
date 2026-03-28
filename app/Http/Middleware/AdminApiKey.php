<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminApiKey
{
    public function handle(Request $request, Closure $next)
    {
        $key = $request->header('x-admin-key');
        $expected = config('app.admin_api_key', env('ADMIN_API_KEY'));
        if (!$expected || $key !== $expected) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        return $next($request);
    }
}
