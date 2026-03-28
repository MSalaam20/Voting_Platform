<?php

namespace App\Http\Controllers;

use App\Models\Voter;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class VoterController extends Controller
{
    public function __construct(private AuditLogger $logger) {}

    public function index()
    {
        $user = $this->adminUser(request());
        $query = Voter::select('id','organization_id','name','email','phone','verified','eligible','accredited','verification_link_sent_at','created_at','updated_at')->latest();
        if ($user && $user->role !== 'superadmin') {
            $query->where('organization_id', $user->organization_id);
        }
        return $query->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'organization_id' => 'required|integer|exists:organizations,id',
            'name' => 'required|string|max:150',
            'email' => 'required|email|unique:voters,email',
            'phone' => 'nullable|string|unique:voters,phone',
            'password' => 'required|string|min:6',
            'verified' => 'boolean',
            'eligible' => 'boolean',
            'accredited' => 'boolean',
        ]);
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin' && (int) $user->organization_id !== (int) $data['organization_id']) {
            return response()->json(['error' => 'Forbidden: organization mismatch'], 403);
        }
        $data['password'] = Hash::make($data['password']);
        $data['unique_voter_code'] = 'VTR-'.Str::upper(Str::random(10));
        $voter = Voter::create($data);
        $this->logger->log(null, 'admin_create_voter', 'voter', $voter->id, ['email' => $voter->email, 'organization_id' => $voter->organization_id], $voter->organization_id);
        return response()->json($voter, 201);
    }

    public function updateAccreditation(Request $request, Voter $voter)
    {
        if ($resp = $this->requireOrgMatch($request, $voter->organization_id)) return $resp;
        $data = $request->validate([
            'accredited' => 'required|boolean',
        ]);
        $voter->update($data);
        $this->logger->log(null, 'admin_update_accreditation', 'voter', $voter->id, ['accredited' => $voter->accredited, 'organization_id' => $voter->organization_id], $voter->organization_id);
        return response()->json(['updated' => true]);
    }

    public function bulkImport(Request $request)
    {
        $data = $request->validate([
            'organization_id' => 'required|integer|exists:organizations,id',
            'voters' => 'required|array|min:1',
            'voters.*.name' => 'required|string',
            'voters.*.email' => 'required|email',
            'voters.*.phone' => 'nullable|string',
            'voters.*.password' => 'nullable|string|min:6',
        ]);
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin' && (int) $user->organization_id !== (int) $data['organization_id']) {
            return response()->json(['error' => 'Forbidden: organization mismatch'], 403);
        }
        $created = [];
        foreach ($data['voters'] as $row) {
            $created[] = Voter::updateOrCreate(
                ['email' => $row['email']],
                [
                    'organization_id' => $data['organization_id'],
                    'name' => $row['name'],
                    'phone' => $row['phone'] ?? null,
                    'password' => Hash::make($row['password'] ?? Str::random(18)),
                    'otp_enabled' => true,
                    'eligible' => true,
                    'verified' => false,
                    'accredited' => false,
                    'unique_voter_code' => 'VTR-'.Str::upper(Str::random(10)),
                ]
            );
        }
        $this->logger->log(null, 'admin_bulk_import_voters', 'voter', null, ['count' => count($created), 'organization_id' => $data['organization_id']], $data['organization_id']);
        return response()->json(['imported' => count($created)]);
    }
}
