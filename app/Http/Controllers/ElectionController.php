<?php

namespace App\Http\Controllers;

use App\Models\Election;
use App\Models\ElectionVoter;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ElectionController extends Controller
{
    public function __construct(private AuditLogger $logger) {}

    private function readinessMetrics(int $electionId, int $organizationId): array
    {
        $assignmentCounts = DB::table('election_voters')
            ->where('election_id', $electionId)
            ->selectRaw('COUNT(*) as assigned_total')
            ->selectRaw('SUM(eligible) as eligible_total')
            ->selectRaw('SUM(accredited) as accredited_total')
            ->selectRaw('SUM(has_voted) as voted_total')
            ->first();

        $candidateCount = DB::table('candidates')->where('election_id', $electionId)->count();
        $uploadedTotal = DB::table('voters')->where('organization_id', $organizationId)->count();

        $verificationLinksSent = DB::table('election_voters as ev')
            ->join('voters as v', 'v.id', '=', 'ev.voter_id')
            ->where('ev.election_id', $electionId)
            ->whereNotNull('v.verification_link_sent_at')
            ->count();

        $verifiedTotal = DB::table('election_voters as ev')
            ->join('voters as v', 'v.id', '=', 'ev.voter_id')
            ->where('ev.election_id', $electionId)
            ->where('v.verified', 1)
            ->count();

        $invitationsSent = DB::table('invitation_tokens')
            ->where('election_id', $electionId)
            ->distinct('voter_id')
            ->count('voter_id');

        $assigned = (int) ($assignmentCounts->assigned_total ?? 0);
        $eligible = (int) ($assignmentCounts->eligible_total ?? 0);
        $accredited = (int) ($assignmentCounts->accredited_total ?? 0);
        $voted = (int) ($assignmentCounts->voted_total ?? 0);
        $linksThresholdTarget = $assigned > 0 ? (int) ceil($assigned * 0.8) : 0;
        $linksThresholdMet = $assigned > 0 ? $verificationLinksSent >= $linksThresholdTarget : false;

        $checklist = [
            'has_candidates' => $candidateCount > 0,
            'has_assigned_voters' => $assigned > 0,
            'has_eligible_voters' => $eligible > 0,
            'has_accredited_voters' => $accredited > 0,
            'verification_links_sent' => $verificationLinksSent > 0,
            'links_sent_threshold_met' => $linksThresholdMet,
            'invitations_sent' => $invitationsSent > 0,
        ];

        $readyToOpen = $checklist['has_candidates']
            && $checklist['has_assigned_voters']
            && $checklist['has_eligible_voters']
            && $checklist['has_accredited_voters']
            && $checklist['links_sent_threshold_met'];

        return [
            'counts' => [
                'uploaded' => $uploadedTotal,
                'candidates' => $candidateCount,
                'assigned' => $assigned,
                'eligible' => $eligible,
                'accredited' => $accredited,
                'verified' => $verifiedTotal,
                'verification_links_sent' => $verificationLinksSent,
                'links_threshold_target' => $linksThresholdTarget,
                'invitations_sent' => $invitationsSent,
                'voted' => $voted,
            ],
            'checklist' => $checklist,
            'ready_to_open' => $readyToOpen,
        ];
    }

    private function statusTransitionAllowed(string $current, string $next): bool
    {
        if ($current === $next) return true;

        $allowed = [
            'draft' => ['scheduled'],
            'scheduled' => ['open', 'draft'],
            'open' => ['closed', 'scheduled'],
            'closed' => ['archived', 'open'],
            'archived' => [],
        ];

        return in_array($next, $allowed[$current] ?? [], true);
    }

    public function index()
    {
        $orgId = request('organization_id');
        $user = $this->adminUser(request());
        $request = request();
        $query = Election::with('organization')->orderByDesc('start_time');

        if ($user) {
            if ($user->role !== 'superadmin') {
                $orgId = $user->organization_id;
            }
            $adminQuery = DB::table('elections as e')
                ->leftJoin('organizations as o', 'o.id', '=', 'e.organization_id')
                ->select([
                    'e.id',
                    'e.title',
                    'e.description',
                    'e.status',
                    'e.election_mode',
                    'e.public_visibility',
                    'e.position',
                    'e.start_time',
                    'e.end_time',
                    'e.organization_id',
                    'o.name as organization_name',
                    'e.voting_method',
                    'e.voter_cap',
                ])
                ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id) as population')
                ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id AND ev.eligible=1) as registered')
                ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id AND ev.accredited=1) as accredited')
                ->selectRaw('(SELECT COUNT(*) FROM votes v WHERE v.election_id = e.id) as votes_cast')
                ->orderByDesc('e.start_time');

            if ($orgId) {
                $adminQuery->where('e.organization_id', $orgId);
            }

            return $adminQuery->get();
        }

        $token = $this->resolveApiTokenFromBearer($request);
        if ($token && $token->voter_id) {
            $query->whereExists(function ($sub) use ($token) {
                $sub->selectRaw('1')
                    ->from('election_voters as ev')
                    ->whereColumn('ev.election_id', 'elections.id')
                    ->where('ev.voter_id', $token->voter_id)
                    ->where('ev.eligible', 1);
            });
            if ($token->election_id) {
                $query->where('id', $token->election_id);
            }
            return $query->get();
        }

                // Unauthenticated users can only list public elections.
                return $query->where(function ($q) {
                        $q->where('election_mode', 'public')
                            ->orWhere('public_visibility', 'public');
                })->get();
    }

    // Public list with summary stats (no candidate breakdown)
    public function statusList(Request $request)
    {
        $orgId = $request->query('organization_id');
        $query = DB::table('elections as e')
            ->leftJoin('organizations as o', 'o.id', '=', 'e.organization_id')
            ->select([
                'e.id',
                'e.title',
                'e.description',
                'e.status',
                'e.election_mode',
                'e.public_visibility',
                'e.position',
                'e.start_time',
                'e.end_time',
                'e.organization_id',
                'o.name as organization_name',
                'e.voting_method',
                'e.voter_cap',
            ])
            ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id) as population')
            ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id AND ev.eligible=1) as registered')
            ->selectRaw('(SELECT COUNT(*) FROM election_voters ev WHERE ev.election_id = e.id AND ev.accredited=1) as accredited')
            ->selectRaw('(SELECT COUNT(*) FROM votes v WHERE v.election_id = e.id) as votes_cast')
            ->orderByDesc('e.start_time');

        // Public status list shows only public elections.
                $query->where(function ($q) {
                        $q->where('e.election_mode', 'public')
                            ->orWhere('e.public_visibility', 'public');
                });

        if ($orgId) {
            $query->where('e.organization_id', $orgId);
        }

        return $query->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'organization_id' => 'required|integer|exists:organizations,id',
            'organization_name' => 'required|string|max:255',
            'title' => 'required|string|max:200',
            'description' => 'required|string',
            'position' => 'nullable|string|max:150',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
            'election_mode' => 'required|in:public,private',
            'public_visibility' => 'nullable|in:public,private',
            'admin_contact_email' => 'required|email|max:255',
            'status' => 'nullable|in:draft,scheduled,open,closed,archived',
            'eligibility_criteria' => 'nullable|array',
            'voter_cap' => 'nullable|integer',
            'voting_method' => 'nullable|string|max:50',
        ]);
        $visibility = $data['public_visibility'] ?? $data['election_mode'];
        $data['public_visibility'] = $visibility;
        $data['election_mode'] = $visibility;
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin' && (int) $user->organization_id !== (int) $data['organization_id']) {
            return response()->json(['error' => 'Forbidden: organization mismatch'], 403);
        }

        $organizationName = DB::table('organizations')->where('id', $data['organization_id'])->value('name');
        if (!$organizationName || strcasecmp(trim($organizationName), trim($data['organization_name'])) !== 0) {
            return response()->json(['error' => 'Organization name must match selected organization'], 422);
        }

        unset($data['organization_name']);
        $election = Election::create($data);
        $this->logger->log(null, 'admin_create_election', 'election', $election->id, ['title' => $election->title, 'organization_id' => $election->organization_id], $election->organization_id);
        return response()->json($election, 201);
    }

    public function update(Request $request, Election $election)
    {
        if ($resp = $this->requireOrgMatch($request, $election->organization_id)) return $resp;
        $data = $request->validate([
            'title' => 'sometimes|string|max:200',
            'description' => 'sometimes|string',
            'start_time' => 'sometimes|date',
            'end_time' => 'sometimes|date|after:start_time',
            'status' => 'nullable|in:draft,scheduled,open,closed,archived',
            'election_mode' => 'sometimes|in:public,private',
            'public_visibility' => 'sometimes|in:public,private',
            'admin_contact_email' => 'sometimes|email|max:255',
            'eligibility_criteria' => 'nullable|array',
        ]);
        if (array_key_exists('public_visibility', $data) && !array_key_exists('election_mode', $data)) {
            $data['election_mode'] = $data['public_visibility'];
        }
        if (array_key_exists('election_mode', $data) && !array_key_exists('public_visibility', $data)) {
            $data['public_visibility'] = $data['election_mode'];
        }

        if (array_key_exists('status', $data)) {
            $currentStatus = (string) ($election->status ?? 'draft');
            $nextStatus = (string) $data['status'];

            if (!$this->statusTransitionAllowed($currentStatus, $nextStatus)) {
                return response()->json([
                    'error' => "Invalid lifecycle transition: {$currentStatus} -> {$nextStatus}",
                ], 422);
            }

            if ($nextStatus === 'open') {
                $metrics = $this->readinessMetrics((int) $election->id, (int) $election->organization_id);
                if (!$metrics['ready_to_open']) {
                    return response()->json([
                        'error' => 'Election is not ready to open. Complete readiness checklist first.',
                        'checklist' => $metrics['checklist'],
                        'counts' => $metrics['counts'],
                    ], 422);
                }
            }
        }

        $election->update($data);
        $this->logger->log(null, 'admin_update_election', 'election', $election->id, ['organization_id' => $election->organization_id], $election->organization_id);
        return response()->json($election);
    }

    public function destroy(Election $election)
    {
        if ($resp = $this->requireOrgMatch(request(), $election->organization_id)) return $resp;
        $id = $election->id;
        $orgId = $election->organization_id;
        $election->delete();
        $this->logger->log(null, 'admin_delete_election', 'election', $id, ['organization_id' => $orgId], $orgId);
        return response()->json(['deleted' => true]);
    }

    // assign / update a voter for this election
    public function assignVoter(Request $request, Election $election)
    {
        if ($resp = $this->requireOrgMatch($request, $election->organization_id)) return $resp;
        // Org guard
        if ($request->has('organization_id') && $request->organization_id != $election->organization_id) {
            return response()->json(['error' => 'Organization mismatch'], 400);
        }
        $data = $request->validate([
            'voter_id' => 'required|integer|exists:voters,id',
            'eligible' => 'boolean',
            'accredited' => 'boolean',
        ]);
        $assignment = ElectionVoter::updateOrCreate(
            ['election_id' => $election->id, 'voter_id' => $data['voter_id']],
            [
                'eligible' => $data['eligible'] ?? true,
                'accredited' => $data['accredited'] ?? false,
            ]
        );
        $this->logger->log(null, 'admin_assign_voter', 'election', $election->id, ['voter_id' => $data['voter_id'], 'organization_id' => $election->organization_id], $election->organization_id);
        return response()->json($assignment, 201);
    }

    public function readiness(Election $election)
    {
        if ($resp = $this->requireOrgMatch(request(), $election->organization_id)) return $resp;

        $metrics = $this->readinessMetrics((int) $election->id, (int) $election->organization_id);

        return response()->json([
            'election_id' => $election->id,
            'status' => $election->status,
            'counts' => $metrics['counts'],
            'checklist' => $metrics['checklist'],
            'ready_to_open' => $metrics['ready_to_open'],
        ]);
    }

    public function operationsHealth(Request $request)
    {
        $user = $this->adminUser($request);
        $orgId = $request->query('organization_id');
        $electionId = $request->query('election_id');

        if ($user && $user->role !== 'superadmin') {
            $orgId = $user->organization_id;
        }

        $organizations = DB::table('organizations')
            ->when($orgId, fn($q) => $q->where('id', $orgId))
            ->get(['id', 'name', 'slug']);

        $electionsQuery = DB::table('elections')
            ->when($orgId, fn($q) => $q->where('organization_id', $orgId))
            ->when($electionId, fn($q) => $q->where('id', $electionId));

        $elections = $electionsQuery->get(['id', 'organization_id', 'title', 'status', 'start_time', 'end_time']);
        $electionIds = $elections->pluck('id')->all();

        $healthElections = $elections->map(function ($election) {
            $metrics = $this->readinessMetrics((int) $election->id, (int) $election->organization_id);

            return [
                'id' => $election->id,
                'organization_id' => $election->organization_id,
                'title' => $election->title,
                'status' => $election->status,
                'start_time' => $election->start_time,
                'end_time' => $election->end_time,
                'counts' => $metrics['counts'],
                'checklist' => $metrics['checklist'],
                'ready_to_open' => $metrics['ready_to_open'],
            ];
        })->values();

        $alerts = [];
        foreach ($healthElections as $row) {
            if ($row['status'] === 'open' && !$row['ready_to_open']) {
                $alerts[] = 'Election '.$row['id'].' is open but readiness is incomplete.';
            }
            if (($row['counts']['assigned'] ?? 0) > 0 && ($row['counts']['verification_links_sent'] ?? 0) === 0) {
                $alerts[] = 'Election '.$row['id'].' has assigned voters but no verification links sent.';
            }
            if (($row['counts']['verified'] ?? 0) === 0 && ($row['counts']['assigned'] ?? 0) > 0) {
                $alerts[] = 'Election '.$row['id'].' has assigned voters but no verified voter yet.';
            }
        }

        return response()->json([
            'generated_at' => now()->toDateTimeString(),
            'organization_filter' => $orgId ? (int) $orgId : null,
            'election_filter' => $electionId ? (int) $electionId : null,
            'organizations' => $organizations,
            'elections' => $healthElections,
            'alerts' => $alerts,
        ]);
    }
}
