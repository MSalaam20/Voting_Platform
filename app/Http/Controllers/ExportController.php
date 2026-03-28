<?php

namespace App\Http\Controllers;

use App\Services\ExportService;
use Illuminate\Http\Request;

class ExportController extends Controller
{
    public function __construct(private ExportService $exportService) {}

    /**
     * Export election results in specified format
     * Formats: csv, json, html
     */
    public function results($electionId, Request $request)
    {
        $format = $request->query('format', 'csv');
        return $this->exportService->exportElectionResults($electionId, $format);
    }

    /**
     * Legacy CSV endpoint
     */
    public function resultsCsv($electionId)
    {
        return $this->exportService->exportElectionResults($electionId, 'csv');
    }

    /**
     * Export audit logs in specified format
     * Formats: csv, json, html
     */
    public function audit(Request $request)
    {
        $format = $request->query('format', 'csv');
        $organizationId = $request->query('organization_id');
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin') {
            $organizationId = $user->organization_id;
        }
        return $this->exportService->exportAuditLogs($organizationId, $format);
    }

    /**
     * Legacy CSV endpoint
     */
    public function auditCsv()
    {
        $organizationId = request('organization_id');
        $user = $this->adminUser(request());
        if ($user && $user->role !== 'superadmin') {
            $organizationId = $user->organization_id;
        }
        return $this->exportService->exportAuditLogs($organizationId, 'csv');
    }

    /**
     * Export comprehensive election report
     * Includes: header, summary, candidates, vote trends
     * Formats: csv, json, html
     */
    public function fullReport($electionId, Request $request)
    {
        $format = $request->query('format', 'csv');
        return $this->exportService->exportFullElectionReport($electionId, $format);
    }

    /**
     * Export voter participation report
     * Shows all voters with their participation status
     * Formats: csv, json, html
     */
    public function participationReport($electionId, Request $request)
    {
        $format = $request->query('format', 'csv');
        return $this->exportService->exportVoterParticipationReport($electionId, $format);
    }

    /**
     * Export all key CSV reports in a single ZIP bundle.
     */
    public function bundleCsv($electionId, Request $request)
    {
        $organizationId = $request->query('organization_id');
        $user = $this->adminUser($request);
        if ($user && $user->role !== 'superadmin') {
            $organizationId = $user->organization_id;
        }

        return $this->exportService->exportElectionBundleZip($electionId, $organizationId);
    }

    /**
     * List available export formats for an election
     */
    public function exportOptions($electionId)
    {
        return response()->json([
            'election_id' => $electionId,
            'formats' => ['csv', 'json', 'html'],
            'reports' => [
                'results' => '/export/results/'.$electionId.'?format=csv',
                'full_report' => '/export/report/'.$electionId.'?format=csv',
                'participation' => '/export/participation/'.$electionId.'?format=csv',
                'audit' => '/export/audit?organization_id=1&format=csv',
            ]
        ]);
    }
}
