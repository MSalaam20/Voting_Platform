<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class AnalyticsController extends Controller
{
    public function electionDashboard($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }

        $election = DB::table('elections')
            ->where('id', $electionId)
            ->first(['id', 'title', 'status', 'start_time', 'end_time']);
        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $summaryRaw = DB::table('election_voters')
            ->selectRaw('COUNT(*) as population, SUM(eligible) as registered, SUM(accredited) as accredited')
            ->where('election_id', $electionId)->first();

        $votesCast = DB::table('votes')->where('election_id', $electionId)->count();
        $accredited = (int) ($summaryRaw->accredited ?? 0);
        $remaining = max(0, $accredited - $votesCast);
        $turnout = $accredited > 0 ? ($votesCast / $accredited) * 100 : 0;

        $summary = [
            'population' => (int) ($summaryRaw->population ?? 0),
            'registered' => (int) ($summaryRaw->registered ?? 0),
            'accredited' => $accredited,
            'votes_cast' => (int) $votesCast,
            'remaining' => (int) $remaining,
            'turnout_percent' => round($turnout, 2),
        ];

        $hourly = DB::table('votes')
            ->selectRaw('DATE_FORMAT(created_at, "%H") as hour, COUNT(*) as count')
            ->where('election_id', $electionId)
            ->groupBy('hour')
            ->orderBy('hour')
            ->get()
            ->map(fn($row) => ['hour' => (int) $row->hour, 'count' => (int) $row->count])
            ->values();

        $timeline = DB::table('votes')
            ->where('election_id', $electionId)
            ->orderBy('created_at')
            ->get(['created_at'])
            ->values();

        $running = 0;
        $trend = $timeline->map(function ($row) use (&$running) {
            $running++;
            return [
                'timestamp' => $row->created_at,
                'cumulative_votes' => $running,
            ];
        })->values();

        $candidateRows = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                    ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name')
            ->orderByDesc(DB::raw('COUNT(v.id)'))
            ->get(['c.id', 'c.name', DB::raw('COUNT(v.id) as votes')]);

        $candidatePerformance = $candidateRows->values()->map(function ($row, $idx) use ($votesCast) {
            $votes = (int) $row->votes;
            return [
                'id' => (int) $row->id,
                'name' => $row->name,
                'votes' => $votes,
                'percentage' => $votesCast > 0 ? round(($votes / $votesCast) * 100, 2) : 0,
                'rank' => $idx + 1,
            ];
        });

        $peakVotingTimes = $hourly
            ->sortByDesc('count')
            ->take(3)
            ->values()
            ->map(fn($row) => [
                'time_label' => str_pad((string) $row['hour'], 2, '0', STR_PAD_LEFT).':00',
                'count' => $row['count'],
            ]);

        $start = $election->start_time ? Carbon::parse($election->start_time) : null;
        $end = $election->end_time ? Carbon::parse($election->end_time) : null;
        $timeRemainingPercent = 0;
        if ($start && $end && $end->gt($start) && now()->between($start, $end)) {
            $totalSeconds = $end->diffInSeconds($start);
            $remainingSeconds = $end->diffInSeconds(now());
            $timeRemainingPercent = $totalSeconds > 0 ? round(($remainingSeconds / $totalSeconds) * 100, 2) : 0;
        }

        $votesLastHour = DB::table('votes')
            ->where('election_id', $electionId)
            ->where('created_at', '>=', now()->subHour())
            ->count();

        $votesPerMinute = 0;
        if ($start && now()->gt($start)) {
            $minutesElapsed = max(1, now()->diffInMinutes($start));
            $votesPerMinute = round($votesCast / $minutesElapsed, 2);
        }

        return [
            'election' => [
                'id' => (int) $election->id,
                'title' => $election->title,
                'status' => $election->status,
                'start_time' => $election->start_time,
                'end_time' => $election->end_time,
            ],
            'summary' => $summary,
            'live_stats' => [
                'election_status' => $election->status,
                'time_remaining_percent' => $timeRemainingPercent,
                'votes_in_last_hour' => (int) $votesLastHour,
                'votes_per_minute_average' => $votesPerMinute,
                'current_leading_candidate' => $candidatePerformance->first(),
            ],
            'turnout' => ['hourly' => $hourly],
            'voting_trend' => $trend,
            'candidate_performance' => $candidatePerformance,
            'peak_voting_times' => $peakVotingTimes,
            // Backward-compatible flat keys consumed by transparency widgets.
            'population' => $summary['population'],
            'registered' => $summary['registered'],
            'accredited' => $summary['accredited'],
            'votes_cast' => $summary['votes_cast'],
            'remaining' => $summary['remaining'],
            'turnout_percent' => $summary['turnout_percent'],
        ];
    }

    public function getTrendingCandidates($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }

        $rows = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                     ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name')
            ->orderByDesc(DB::raw('COUNT(v.id)'))
            ->limit(5)
            ->get(['c.id','c.name', DB::raw('COUNT(v.id) as votes')]);
        return $rows;
    }

    public function getVotingVelocity($electionId)
    {
        if (!$this->canViewElection(request(), (int) $electionId)) {
            return response()->json(['error' => 'This election is private and requires invited access'], 403);
        }

        $rows = DB::table('votes')
            ->selectRaw('DATE_FORMAT(created_at, "%Y-%m-%d %H:00:00") as bucket, COUNT(*) as votes')
            ->where('election_id', $electionId)
            ->groupBy('bucket')
            ->orderBy('bucket')
            ->get();
        return $rows;
    }

    public function getParticipationComparison()
    {
        $rows = DB::table('election_voters')
            ->selectRaw('election_id, COUNT(*) as voters, SUM(has_voted) as voted')
            ->groupBy('election_id')
            ->get();
        return $rows;
    }
}
