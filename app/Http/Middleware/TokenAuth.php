<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\ApiToken;

class TokenAuth
{
    public function handle(Request $request, Closure $next)
    {
        $header = $request->bearerToken();
        if (!$header) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
        $hash = hash('sha256', $header);
        $token = ApiToken::with('voter')->where('token_hash', $hash)->first();
        if (!$token) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if ($token->revoked_at) {
            return response()->json(['error' => 'Token revoked'], 401);
        }
        if ($token->expires_at && now()->greaterThan($token->expires_at)) {
            return response()->json(['error' => 'Token expired'], 401);
        }

        $token->update(['last_used_at' => now()]);
        // attach voter to request for downstream use
        $request->attributes->set('voter', $token->voter);
        $request->attributes->set('voter_id', $token->voter->id);
        $request->attributes->set('token', $token);
        $request->attributes->set('token_election_id', $token->election_id);
        return $next($request);
    }
}
