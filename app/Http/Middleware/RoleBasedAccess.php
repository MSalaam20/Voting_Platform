<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleBasedAccess
{
    /**
     * Allow only specific roles
     * Usage: middleware('role:superadmin,orgadmin')
     */
    public function handle(Request $request, Closure $next, ...$allowedRoles)
    {
        $user = auth('admin')->user();

        if (!$user) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if (!in_array($user->role, $allowedRoles, true)) {
            return response()->json([
                'error' => 'Forbidden - insufficient permissions',
                'required_roles' => $allowedRoles,
                'user_role' => $user->role
            ], 403);
        }

        return $next($request);
    }
}
