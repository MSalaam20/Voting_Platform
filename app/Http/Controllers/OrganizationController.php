<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrganizationController extends Controller
{
    public function index()
    {
        $user = $this->adminUser(request());
        if ($user && $user->role !== 'superadmin') {
            return Organization::where('id', $user->organization_id)->orderBy('name')->get();
        }
        return Organization::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin') {
            return response()->json(['error' => 'Only superadmin can create organizations'], 403);
        }
        $data = $request->validate([
            'name' => 'required|string|max:200',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:32',
            'address' => 'nullable|string|max:255',
            'logo_url' => 'nullable|string',
            'invite_domain' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^([a-z0-9-]+\.)+[a-z]{2,}$/i',
                'unique:organizations,invite_domain',
            ],
            'settings' => 'nullable|array',
        ]);
        if (!empty($data['invite_domain'])) {
            $data['invite_domain'] = $this->normalizeDomain($data['invite_domain']);
        }
        $data['slug'] = Str::slug($data['name']).'-'.Str::random(5);
        $org = Organization::create($data);
        return response()->json($org, 201);
    }

    public function update(Request $request, Organization $organization)
    {
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin') {
            return response()->json(['error' => 'Only superadmin can update organizations'], 403);
        }

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:200',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:32',
            'address' => 'nullable|string|max:255',
            'logo_url' => 'nullable|string',
            'invite_domain' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^([a-z0-9-]+\.)+[a-z]{2,}$/i',
                'unique:organizations,invite_domain,'.$organization->id,
            ],
            'settings' => 'nullable|array',
        ]);

        if (array_key_exists('invite_domain', $data) && !empty($data['invite_domain'])) {
            $data['invite_domain'] = $this->normalizeDomain($data['invite_domain']);
        }

        $organization->update($data);

        return response()->json($organization->fresh());
    }

    private function normalizeDomain(string $domain): string
    {
        return strtolower(trim(preg_replace('#^https?://#i', '', $domain), '/ '));
    }
}
