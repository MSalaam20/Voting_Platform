<?php

namespace App\Http\Controllers;

use App\Models\Candidate;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CandidateController extends Controller
{
    public function __construct(private AuditLogger $logger) {}

    public function store(Request $request)
    {
        $data = $request->validate([
            'election_id' => 'required|integer|exists:elections,id',
            'name' => 'required|string|max:150',
            'description' => 'nullable|string',
            'party' => 'nullable|string|max:100',
            'position' => 'nullable|string|max:150',
            'photo_url' => 'nullable|string',
            'manifesto' => 'nullable|string',
        ]);
        $orgId = DB::table('elections')->where('id', $data['election_id'])->value('organization_id');
        if ($resp = $this->requireOrgMatch($request, $orgId)) return $resp;
        $candidate = Candidate::create(array_merge($data, ['organization_id' => $orgId]));
        $this->logger->log(null, 'admin_create_candidate', 'candidate', $candidate->id, ['organization_id' => $orgId], $orgId);
        return response()->json($candidate, 201);
    }

    public function update(Request $request, Candidate $candidate)
    {
        if ($resp = $this->requireOrgMatch($request, $candidate->organization_id)) return $resp;
        $data = $request->validate([
            'name' => 'sometimes|string|max:150',
            'description' => 'nullable|string',
            'party' => 'nullable|string|max:100',
        ]);
        $candidate->update($data);
        $this->logger->log(null, 'admin_update_candidate', 'candidate', $candidate->id, ['organization_id' => $candidate->organization_id], $candidate->organization_id);
        return response()->json($candidate);
    }

    public function destroy(Candidate $candidate)
    {
        if ($resp = $this->requireOrgMatch(request(), $candidate->organization_id)) return $resp;
        $id = $candidate->id;
        $orgId = $candidate->organization_id;
        $candidate->delete();
        $this->logger->log(null, 'admin_delete_candidate', 'candidate', $id, ['organization_id' => $orgId], $orgId);
        return response()->json(['deleted' => true]);
    }

    public function byElection($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }
        $orgId = request('organization_id');
        $query = Candidate::where('election_id', $electionId);
        if ($orgId) $query->where('organization_id', $orgId);
        return $query->get();
    }
}
