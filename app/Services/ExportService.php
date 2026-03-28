<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportService
{
    /**
     * Export election results in specified format
     */
    public function exportElectionResults($electionId, $format = 'csv')
    {
        $rows = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                    ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name', 'c.party')
            ->selectRaw('c.id as id, c.name, c.party, COUNT(v.id) as votes')
            ->orderByDesc('votes')
            ->get()
            ->toArray();

        switch ($format) {
            case 'csv':
                return $this->toCsv($rows, 'results_election_'.$electionId.'.csv', 
                    ['id', 'name', 'party', 'votes']);
            case 'json':
                return response()->json($rows);
            case 'html':
                return $this->toHtml($rows, 'Election Results');
            default:
                return $this->toCsv($rows, 'results_election_'.$electionId.'.csv', 
                    ['id', 'name', 'party', 'votes']);
        }
    }

    /**
     * Export audit logs in specified format
     */
    public function exportAuditLogs($organizationId = null, $format = 'csv')
    {
        $query = DB::table('audit_logs');

        if ($organizationId) {
            $query->where(function ($q) use ($organizationId) {
                $q->where('details->organization_id', $organizationId)
                  ->orWhere('target_type', 'organization')
                  ->orWhere('target_type', 'election')
                  ->orWhere('target_type', 'voter')
                  ->orWhere('target_type', 'candidate');
            });
        }

        $rows = $query->orderByDesc('created_at')
            ->limit(10000)
            ->get()
            ->toArray();

        switch ($format) {
            case 'csv':
                return $this->toCsv($rows, 'audit_logs.csv',
                    ['id', 'user_id', 'action', 'target_type', 'target_id', 'details', 'created_at']);
            case 'json':
                return response()->json($rows);
            case 'html':
                return $this->toHtml($rows, 'Audit Logs');
            default:
                return $this->toCsv($rows, 'audit_logs.csv',
                    ['id', 'user_id', 'action', 'target_type', 'target_id', 'details', 'created_at']);
        }
    }

    /**
     * Export comprehensive election report
     */
    public function exportFullElectionReport($electionId, $format = 'csv')
    {
        $election = DB::table('elections')->where('id', $electionId)->first();

        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        // Gather all data
        $summary = $this->getElectionSummary($electionId);
        $candidates = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                    ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name', 'c.party')
            ->selectRaw('c.id, c.name, c.party, COUNT(v.id) as votes')
            ->orderByDesc('votes')
            ->get()
            ->toArray();

        $votesByHour = DB::table('votes')
            ->where('election_id', $electionId)
            ->selectRaw('HOUR(created_at) as hour, COUNT(*) as count')
            ->groupBy('hour')
            ->orderBy('hour')
            ->get()
            ->toArray();

        $report = [
            'header' => [
                'Election Title' => $election->title,
                'Election ID' => $election->id,
                'Status' => $election->status,
                'Created At' => $election->created_at,
                'Start Time' => $election->start_time,
                'End Time' => $election->end_time,
            ],
            'summary' => $summary,
            'candidates' => $candidates,
            'votes_by_hour' => $votesByHour,
        ];

        switch ($format) {
            case 'json':
                return response()->json($report);
            case 'csv':
                return $this->generateDetailedCsvReport($report, 'election_report_'.$electionId.'.csv');
            case 'html':
                return $this->generateHtmlReport($report, 'Election Report: '.$election->title);
            default:
                return $this->generateDetailedCsvReport($report, 'election_report_'.$electionId.'.csv');
        }
    }

    /**
     * Export voter participation report
     */
    public function exportVoterParticipationReport($electionId, $format = 'csv')
    {
        $voters = DB::table('election_voters as ev')
            ->join('voters as v', 'ev.voter_id', '=', 'v.id')
            ->where('ev.election_id', $electionId)
            ->select(
                'v.id',
                'v.email',
                'v.name',
                'ev.eligible',
                'ev.accredited',
                'ev.has_voted',
                'v.created_at'
            )
            ->orderBy('v.name')
            ->get()
            ->toArray();

        switch ($format) {
            case 'csv':
                return $this->toCsv($voters, 'voter_participation_'.$electionId.'.csv',
                    ['id', 'email', 'name', 'eligible', 'accredited', 'has_voted', 'created_at']);
            case 'json':
                return response()->json($voters);
            case 'html':
                return $this->toHtml($voters, 'Voter Participation Report');
            default:
                return $this->toCsv($voters, 'voter_participation_'.$electionId.'.csv',
                    ['id', 'email', 'name', 'eligible', 'accredited', 'has_voted', 'created_at']);
        }
    }

    public function exportElectionBundleZip($electionId, $organizationId = null)
    {
        $results = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                    ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name', 'c.party')
            ->selectRaw('c.id as id, c.name, c.party, COUNT(v.id) as votes')
            ->orderByDesc('votes')
            ->get()
            ->toArray();

        $participation = DB::table('election_voters as ev')
            ->join('voters as v', 'ev.voter_id', '=', 'v.id')
            ->where('ev.election_id', $electionId)
            ->select(
                'v.id',
                'v.email',
                'v.name',
                'ev.eligible',
                'ev.accredited',
                'ev.has_voted',
                'v.created_at'
            )
            ->orderBy('v.name')
            ->get()
            ->toArray();

        $electionReport = $this->buildElectionReportRows($electionId);
        if (!$electionReport) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $auditQuery = DB::table('audit_logs');
        if ($organizationId) {
            $auditQuery->where(function ($q) use ($organizationId) {
                $q->where('details->organization_id', $organizationId)
                    ->orWhere('target_type', 'organization')
                    ->orWhere('target_type', 'election')
                    ->orWhere('target_type', 'voter')
                    ->orWhere('target_type', 'candidate');
            });
        }
        $auditRows = $auditQuery->orderByDesc('created_at')->limit(10000)->get()->toArray();

        $tempPath = tempnam(sys_get_temp_dir(), 'evoting_reports_');
        $zipPath = $tempPath.'.zip';
        @unlink($tempPath);

        $zip = new \ZipArchive();
        if ($zip->open($zipPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE) !== true) {
            return response()->json(['error' => 'Unable to generate report bundle'], 500);
        }

        $zip->addFromString('results_election_'.$electionId.'.csv', $this->arrayToCsvString($results, ['id', 'name', 'party', 'votes']));
        $zip->addFromString('voter_participation_'.$electionId.'.csv', $this->arrayToCsvString($participation, ['id', 'email', 'name', 'eligible', 'accredited', 'has_voted', 'created_at']));
        $zip->addFromString('election_report_'.$electionId.'.csv', $this->detailedReportToCsvString($electionReport));
        $zip->addFromString('audit_logs.csv', $this->arrayToCsvString($auditRows, ['id', 'user_id', 'action', 'target_type', 'target_id', 'details', 'created_at']));
        $zip->close();

        return response()->download($zipPath, 'election_reports_'.$electionId.'.zip')->deleteFileAfterSend(true);
    }

    // Helper Methods

    private function toCsv($rows, $filename, $columns)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ];

        return new StreamedResponse(function () use ($rows, $columns) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $columns);
            foreach ($rows as $row) {
                $row = (array) $row;
                $values = [];
                foreach ($columns as $col) {
                    $values[] = $row[$col] ?? '';
                }
                fputcsv($handle, $values);
            }
            fclose($handle);
        }, 200, $headers);
    }

    private function arrayToCsvString($rows, $columns)
    {
        $handle = fopen('php://temp', 'w+');
        fputcsv($handle, $columns);
        foreach ($rows as $row) {
            $row = (array) $row;
            $values = [];
            foreach ($columns as $col) {
                $values[] = $row[$col] ?? '';
            }
            fputcsv($handle, $values);
        }
        rewind($handle);
        $csv = stream_get_contents($handle);
        fclose($handle);
        return $csv ?: '';
    }

    private function toHtml($rows, $title = 'Report')
    {
        $html = '<html><head><title>'.$title.'</title>';
        $html .= '<style>table { border-collapse: collapse; width: 100%; }';
        $html .= 'th, td { padding: 8px; text-align: left; border: 1px solid #ddd; }';
        $html .= 'th { background-color: #f2f2f2; }</style></head><body>';
        $html .= '<h1>'.$title.'</h1>';
        $html .= '<table>';

        if (count($rows) > 0) {
            $firstRow = (array) $rows[0];
            $html .= '<thead><tr>';
            foreach (array_keys($firstRow) as $key) {
                $html .= '<th>'.htmlspecialchars($key).'</th>';
            }
            $html .= '</tr></thead>';
            $html .= '<tbody>';

            foreach ($rows as $row) {
                $row = (array) $row;
                $html .= '<tr>';
                foreach ($row as $value) {
                    $html .= '<td>'.htmlspecialchars((string) $value).'</td>';
                }
                $html .= '</tr>';
            }

            $html .= '</tbody>';
        }

        $html .= '</table></body></html>';

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    private function generateDetailedCsvReport($reportData, $filename)
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ];

        return new StreamedResponse(function () use ($reportData) {
            $handle = fopen('php://output', 'w');

            // Write header section
            if (isset($reportData['header'])) {
                foreach ($reportData['header'] as $key => $value) {
                    fputcsv($handle, [$key, $value]);
                }
                fputcsv($handle, ['']);
            }

            // Write summary section
            if (isset($reportData['summary'])) {
                fputcsv($handle, ['SUMMARY']);
                foreach ($reportData['summary'] as $key => $value) {
                    fputcsv($handle, [$key, $value]);
                }
                fputcsv($handle, ['']);
            }

            // Write candidates section
            if (isset($reportData['candidates'])) {
                fputcsv($handle, ['CANDIDATE RESULTS']);
                fputcsv($handle, ['ID', 'Name', 'Party', 'Votes']);
                foreach ($reportData['candidates'] as $candidate) {
                    $candidate = (array) $candidate;
                    fputcsv($handle, [$candidate['id'], $candidate['name'], $candidate['party'], $candidate['votes']]);
                }
                fputcsv($handle, ['']);
            }

            // Write hourly votes section
            if (isset($reportData['votes_by_hour'])) {
                fputcsv($handle, ['VOTES BY HOUR']);
                fputcsv($handle, ['Hour', 'Count']);
                foreach ($reportData['votes_by_hour'] as $hour) {
                    $hour = (array) $hour;
                    fputcsv($handle, [$hour['hour'], $hour['count']]);
                }
            }

            fclose($handle);
        }, 200, $headers);
    }

    private function detailedReportToCsvString($reportData)
    {
        $handle = fopen('php://temp', 'w+');

        if (isset($reportData['header'])) {
            foreach ($reportData['header'] as $key => $value) {
                fputcsv($handle, [$key, $value]);
            }
            fputcsv($handle, ['']);
        }

        if (isset($reportData['summary'])) {
            fputcsv($handle, ['SUMMARY']);
            foreach ($reportData['summary'] as $key => $value) {
                fputcsv($handle, [$key, $value]);
            }
            fputcsv($handle, ['']);
        }

        if (isset($reportData['candidates'])) {
            fputcsv($handle, ['CANDIDATE RESULTS']);
            fputcsv($handle, ['ID', 'Name', 'Party', 'Votes']);
            foreach ($reportData['candidates'] as $candidate) {
                $candidate = (array) $candidate;
                fputcsv($handle, [$candidate['id'], $candidate['name'], $candidate['party'], $candidate['votes']]);
            }
            fputcsv($handle, ['']);
        }

        if (isset($reportData['votes_by_hour'])) {
            fputcsv($handle, ['VOTES BY HOUR']);
            fputcsv($handle, ['Hour', 'Count']);
            foreach ($reportData['votes_by_hour'] as $hour) {
                $hour = (array) $hour;
                fputcsv($handle, [$hour['hour'], $hour['count']]);
            }
        }

        rewind($handle);
        $csv = stream_get_contents($handle);
        fclose($handle);

        return $csv ?: '';
    }

    private function buildElectionReportRows($electionId)
    {
        $election = DB::table('elections')->where('id', $electionId)->first();
        if (!$election) {
            return null;
        }

        $summary = $this->getElectionSummary($electionId);
        $candidates = DB::table('candidates as c')
            ->leftJoin('votes as v', function ($join) use ($electionId) {
                $join->on('v.candidate_id', '=', 'c.id')
                    ->where('v.election_id', '=', $electionId);
            })
            ->where('c.election_id', $electionId)
            ->groupBy('c.id', 'c.name', 'c.party')
            ->selectRaw('c.id, c.name, c.party, COUNT(v.id) as votes')
            ->orderByDesc('votes')
            ->get()
            ->toArray();

        $votesByHour = DB::table('votes')
            ->where('election_id', $electionId)
            ->selectRaw('HOUR(created_at) as hour, COUNT(*) as count')
            ->groupBy('hour')
            ->orderBy('hour')
            ->get()
            ->toArray();

        return [
            'header' => [
                'Election Title' => $election->title,
                'Election ID' => $election->id,
                'Status' => $election->status,
                'Created At' => $election->created_at,
                'Start Time' => $election->start_time,
                'End Time' => $election->end_time,
            ],
            'summary' => $summary,
            'candidates' => $candidates,
            'votes_by_hour' => $votesByHour,
        ];
    }

    private function generateHtmlReport($reportData, $title = 'Report')
    {
        $html = '<html><head><title>'.$title.'</title>';
        $html .= '<style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            h2 { color: #666; margin-top: 30px; border-bottom: 2px solid #ddd; padding-bottom: 10px; }
            table { border-collapse: collapse; width: 100%; margin: 20px 0; }
            th, td { padding: 12px; text-align: left; border: 1px solid #ddd; }
            th { background-color: #f2f2f2; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .summary { background-color: #f0f7ff; padding: 15px; border-radius: 5px; margin: 20px 0; }
            .summary div { margin: 10px 0; }
        </style></head><body>';
        
        $html .= '<h1>'.$title.'</h1>';

        if (isset($reportData['header'])) {
            $html .= '<div class="summary">';
            foreach ($reportData['header'] as $key => $value) {
                $html .= '<div><strong>'.$key.':</strong> '.htmlspecialchars($value).'</div>';
            }
            $html .= '</div>';
        }

        if (isset($reportData['summary'])) {
            $html .= '<h2>Summary</h2>';
            $html .= '<div class="summary">';
            foreach ($reportData['summary'] as $key => $value) {
                $html .= '<div><strong>'.$key.':</strong> '.htmlspecialchars($value).'</div>';
            }
            $html .= '</div>';
        }

        if (isset($reportData['candidates'])) {
            $html .= '<h2>Candidate Results</h2>';
            $html .= '<table>';
            $html .= '<thead><tr><th>ID</th><th>Name</th><th>Party</th><th>Votes</th></tr></thead>';
            $html .= '<tbody>';
            foreach ($reportData['candidates'] as $candidate) {
                $candidate = (array) $candidate;
                $html .= '<tr>';
                $html .= '<td>'.$candidate['id'].'</td>';
                $html .= '<td>'.$candidate['name'].'</td>';
                $html .= '<td>'.$candidate['party'].'</td>';
                $html .= '<td>'.$candidate['votes'].'</td>';
                $html .= '</tr>';
            }
            $html .= '</tbody></table>';
        }

        $html .= '</body></html>';

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }

    private function getElectionSummary($electionId)
    {
        $counts = DB::table('election_voters')
            ->selectRaw('COUNT(*) as population')
            ->selectRaw('SUM(eligible) as registered')
            ->selectRaw('SUM(accredited) as accredited')
            ->where('election_id', $electionId)
            ->first();

        $votesCast = DB::table('votes')->where('election_id', $electionId)->count();
        $accredited = (int)($counts->accredited ?? 0);
        $remaining = $accredited - $votesCast;
        $turnout = $accredited > 0 ? ($votesCast / $accredited) * 100 : 0;

        return [
            'population' => (int)($counts->population ?? 0),
            'registered' => (int)($counts->registered ?? 0),
            'accredited' => $accredited,
            'votes_cast' => (int)$votesCast,
            'remaining' => (int)$remaining,
            'turnout_percent' => round($turnout, 2),
        ];
    }
}
