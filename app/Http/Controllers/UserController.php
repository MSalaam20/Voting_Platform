<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        $user = $this->adminUser(request());
        if ($user && $user->role !== 'superadmin') {
            return User::where('organization_id', $user->organization_id)->get();
        }
        return User::all();
    }

    public function show(User $user)
    {
        return $user;
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:superadmin,orgadmin,election_officer,observer',
            'organization_id' => 'nullable|integer|exists:organizations,id',
        ]);
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin') {
            if ((int) $user->organization_id !== (int) $data['organization_id']) {
                return response()->json(['error' => 'Forbidden: organization mismatch'], 403);
            }
            if ($data['role'] === 'superadmin') {
                return response()->json(['error' => 'Forbidden: cannot create superadmin'], 403);
            }
        }
        $data['password'] = Hash::make($data['password']);
        $user = User::create($data);
        return response()->json($user, 201);
    }

    public function update(Request $request, User $user)
    {
        if ($resp = $this->requireOrgMatch($request, $user->organization_id)) return $resp;
        $data = $request->validate([
            'name' => 'sometimes|string',
            'email' => 'sometimes|email|unique:users,email,'.$user->id,
            'role' => 'sometimes|in:superadmin,orgadmin,election_officer,observer',
            'organization_id' => 'nullable|integer|exists:organizations,id',
        ]);
        $user->update($data);
        return $user;
    }

    public function destroy(User $user)
    {
        if ($resp = $this->requireOrgMatch(request(), $user->organization_id)) return $resp;
        $user->delete();
        return response()->json(['deleted' => true]);
    }

    public function deactivate(User $user)
    {
        if ($resp = $this->requireOrgMatch(request(), $user->organization_id)) return $resp;
        $user->update(['active' => false]);
        return response()->json(['deactivated' => true]);
    }

    public function reactivate(User $user)
    {
        if ($resp = $this->requireOrgMatch(request(), $user->organization_id)) return $resp;
        $user->update(['active' => true]);
        return response()->json(['reactivated' => true]);
    }
}
