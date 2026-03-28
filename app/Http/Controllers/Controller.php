<?php

namespace App\Http\Controllers;

use App\Models\ApiToken;
use Illuminate\Http\Request;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\DB;

class Controller extends BaseController
{
    use AuthorizesRequests, ValidatesRequests;

    protected function adminUser(Request $request)
    {
        return $request->attributes->get('user');
    }

    protected function requireOrgMatch(Request $request, int $orgId)
    {
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin' && (int) $user->organization_id !== (int) $orgId) {
            return response()->json(['error' => 'Forbidden: organization mismatch'], 403);
        }
        return null;
    }

    protected function resolveVoterFromBearer(Request $request)
    {
        $token = $this->resolveApiTokenFromBearer($request);
        return $token?->voter;
    }

    protected function resolveApiTokenFromBearer(Request $request)
    {
        $header = $request->bearerToken();
        if (!$header) {
            return null;
        }
        $hash = hash('sha256', $header);
        return ApiToken::with('voter')->where('token_hash', $hash)->first();
    }

    protected function canViewElection(Request $request, int $electionId): bool
    {
        $election = DB::table('elections')->where('id', $electionId)->first(['organization_id', 'election_mode', 'public_visibility']);
        if (!$election) {
            return false;
        }

        $visibility = $election->public_visibility ?? $election->election_mode ?? 'private';
        if ($visibility === 'public') {
            return true;
        }

        $admin = $this->adminUser($request);
        if ($admin && ($admin->role === 'superadmin' || (int) $admin->organization_id === (int) $election->organization_id)) {
            return true;
        }

        $voter = $this->resolveVoterFromBearer($request);
        if (!$voter) {
            return false;
        }

        return DB::table('election_voters')
            ->where('election_id', $electionId)
            ->where('voter_id', $voter->id)
            ->where('eligible', 1)
            ->exists();
    }
}
