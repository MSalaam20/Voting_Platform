<?php

namespace App\Http\Controllers;

use App\Models\Election;
use App\Models\ElectionVoter;
use App\Models\InvitationToken;
use App\Models\ApiToken;
use App\Models\Vote;
use App\Services\AuditLogger;
use App\Events\VoteCast;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class VoteController extends Controller
{
    public function __construct(private AuditLogger $logger) {}

    private int $metricsCacheTtlSeconds = 10;

    private function summaryCacheKey(int $electionId): string
    {
        return 'election:'.$electionId.':summary';
    }

    private function tallyCacheKey(int $electionId): string
    {
        return 'election:'.$electionId.':tally';
    }

    private function adminResultsCacheKey(int $electionId): string
    {
        return 'election:'.$electionId.':admin-results';
    }

    private function invalidateElectionMetricsCache(int $electionId): void
    {
        Cache::forget($this->summaryCacheKey($electionId));
        Cache::forget($this->tallyCacheKey($electionId));
        Cache::forget($this->adminResultsCacheKey($electionId));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'election_id' => 'required|integer|exists:elections,id',
            'candidate_id' => 'required|integer|exists:candidates,id',
            'voter_id' => 'nullable|integer|exists:voters,id', // optional if token provided
        ]);

        // Use authenticated voter from token if present
        $authVoterId = $request->attributes->get('voter_id');
        $tokenElectionId = $request->attributes->get('token_election_id');
        $voterId = $authVoterId ?? $data['voter_id'] ?? null;
        if (!$voterId) {
            return response()->json(['error' => 'Voter identification required'], 401);
        }

        if ($tokenElectionId && (int) $tokenElectionId !== (int) $data['election_id']) {
            return response()->json(['error' => 'Invitation token is scoped to a different election'], 403);
        }

        $txResult = DB::transaction(function () use ($data, $voterId, $request) {
            $election = Election::find($data['election_id']);
            if (!$election || $election->status !== 'open') {
                return response()->json(['error' => 'Election not open'], 400);
            }
            if (now()->lt($election->start_time) || now()->gt($election->end_time)) {
                return response()->json(['error' => 'Election not in active window'], 400);
            }

            $assignment = ElectionVoter::lockForUpdate()
                ->where('election_id', $data['election_id'])
                ->where('voter_id', $voterId)
                ->first();
            if (!$assignment) return response()->json(['error' => 'Voter not assigned to this election'], 400);
            if (!$assignment->eligible || !$assignment->accredited) {
                return response()->json(['error' => 'Voter not eligible/accredited'], 400);
            }
            if ($assignment->has_voted) {
                return response()->json(['error' => 'Voter already voted'], 409);
            }
            if (!$assignment->voter?->verified) {
                return response()->json(['error' => 'Voter not verified'], 400);
            }
            // org consistency check
            if ($assignment->voter->organization_id !== $election->organization_id) {
                return response()->json(['error' => 'Organization mismatch'], 400);
            }

            // ensure candidate belongs to election
            $candidateOk = DB::table('candidates')
                ->where('id', $data['candidate_id'])
                ->where('election_id', $data['election_id'])
                ->exists();
            if (!$candidateOk) return response()->json(['error' => 'Candidate not in this election'], 400);

            try {
                Vote::create([
                    'election_id' => $data['election_id'],
                    'voter_id' => $voterId,
                    'candidate_id' => $data['candidate_id'],
                ]);
            } catch (\Throwable $e) {
                // unique constraint trip
                return response()->json(['error' => 'Duplicate vote'], 409);
            }

            $assignment->update(['has_voted' => true]);

            // Invalidate invitation and active API tokens so link/session cannot be reused.
            $activeToken = $request->attributes->get('token');
            if ($activeToken && $activeToken->invitation_token_id) {
                InvitationToken::where('id', $activeToken->invitation_token_id)
                    ->whereNull('revoked_at')
                    ->update(['revoked_at' => now(), 'last_used_at' => now()]);
            }

            ApiToken::where('voter_id', $voterId)
                ->where('election_id', $data['election_id'])
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now(), 'last_used_at' => now()]);

            $this->logger->log($voterId, 'cast_vote', 'election', $data['election_id'], ['candidate_id' => $data['candidate_id']]);

            return true;
        });

        if ($txResult !== true) {
            return $txResult;
        }

        $this->invalidateElectionMetricsCache((int) $data['election_id']);

        // Compute live metrics outside transaction to keep write path fast under concurrent load.
        try {
            $votesCast = DB::table('votes')->where('election_id', $data['election_id'])->count();
            $accredited = DB::table('election_voters')->where('election_id', $data['election_id'])->where('accredited', 1)->count();
            $remaining = $accredited - $votesCast;
            $turnout = $accredited > 0 ? round(($votesCast / $accredited) * 100, 2) : 0;

            $tallySummary = DB::table('votes')
                ->select('candidate_id', DB::raw('COUNT(*) as votes'))
                ->where('election_id', $data['election_id'])
                ->groupBy('candidate_id')
                ->pluck('votes', 'candidate_id')
                ->toArray();

            VoteCast::dispatch($data['election_id'], $votesCast, $remaining, $turnout, $tallySummary);
        } catch (\Throwable $e) {
            // Do not fail successful vote writes because live metrics dispatch failed.
        }

        return response()->json(['message' => 'Vote recorded'], 201);
    }

    public function summary($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }
        $cacheKey = $this->summaryCacheKey((int) $electionId);

        return Cache::remember($cacheKey, now()->addSeconds($this->metricsCacheTtlSeconds), function () use ($electionId) {
            $counts = DB::table('election_voters')
                ->selectRaw('COUNT(*) as population')
                ->selectRaw('SUM(eligible) as registered')
                ->selectRaw('SUM(accredited) as accredited')
                ->where('election_id', $electionId)
                ->first();
            $votesCast = DB::table('votes')->where('election_id', $electionId)->count();
            $remaining = ($counts->accredited ?? 0) - $votesCast;
            $turnout = ($counts->accredited ?? 0) > 0 ? ($votesCast / $counts->accredited) * 100 : 0;

            return [
                'population' => (int) ($counts->population ?? 0),
                'registered' => (int) ($counts->registered ?? 0),
                'accredited' => (int) ($counts->accredited ?? 0),
                'votes_cast' => (int) $votesCast,
                'remaining' => (int) $remaining,
                'turnout' => round($turnout, 2),
            ];
        });
    }

    public function tally($electionId)
    {
        $cacheKey = $this->tallyCacheKey((int) $electionId);

        return Cache::remember($cacheKey, now()->addSeconds($this->metricsCacheTtlSeconds), function () use ($electionId) {
            return DB::table('candidates as c')
                ->leftJoin('votes as v', function ($join) use ($electionId) {
                    $join->on('v.candidate_id', '=', 'c.id')
                         ->where('v.election_id', '=', $electionId);
                })
                ->where('c.election_id', $electionId)
                ->groupBy('c.id', 'c.name')
                ->orderByDesc(DB::raw('COUNT(v.id)'))
                ->get([
                    'c.id as candidate_id',
                    'c.name',
                    DB::raw('COUNT(v.id) as votes')
                ]);
        });
    }

    // Combined results for dashboards (counts + percentages)
    public function results($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }
        $orgId = request('organization_id');
        $election = DB::table('elections')->where('id', $electionId)->first(['organization_id','status']);
        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }
        if ($orgId && $election->organization_id && $orgId != $election->organization_id) {
            return response()->json(['error' => 'Organization mismatch'], 400);
        }
        // Public endpoint hides candidate breakdown until election is closed.
        if ($election->status !== 'closed') {
            $candidateList = DB::table('candidates')
                ->where('election_id', $electionId)
                ->orderBy('name')
                ->get(['id as candidate_id', 'name']);

            $summary = $this->summary($electionId);
            $totalVotes = is_array($summary) ? ($summary['votes_cast'] ?? 0) : 0;

            return [
                'summary' => $summary,
                'candidates' => $candidateList,
                'total_votes' => $totalVotes,
                'note' => 'Live leader and per-candidate vote breakdown are admin-only until election closes.',
            ];
        }
        return $this->adminResults($electionId);
    }

    // Admin-only full results
    public function adminResults($electionId)
    {
        $election = DB::table('elections')->where('id', $electionId)->first(['organization_id']);
        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $cacheKey = $this->adminResultsCacheKey((int) $electionId);

        return Cache::remember($cacheKey, now()->addSeconds($this->metricsCacheTtlSeconds), function () use ($electionId) {
            $tally = DB::table('candidates as c')
                ->leftJoin('votes as v', function ($join) use ($electionId) {
                    $join->on('v.candidate_id', '=', 'c.id')
                         ->where('v.election_id', '=', $electionId);
                })
                ->where('c.election_id', $electionId)
                ->groupBy('c.id', 'c.name')
                ->orderByDesc(DB::raw('COUNT(v.id)'))
                ->get([
                    'c.id as candidate_id',
                    'c.name',
                    DB::raw('COUNT(v.id) as votes')
                ]);

            $totalVotes = $tally->sum('votes');
            $withPct = $tally->map(function ($item) use ($totalVotes) {
                $item->percentage = $totalVotes > 0 ? round(($item->votes / $totalVotes) * 100, 2) : 0;
                return $item;
            });

            $summary = $this->summary($electionId);

            return [
                'summary' => $summary,
                'candidates' => $withPct,
                'total_votes' => $totalVotes,
            ];
        });
    }
}
