<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;

class AuditController extends Controller
{
    public function index()
    {
        $orgId = request('organization_id');
        $user = $this->adminUser(request());
        if ($user && $user->role !== 'superadmin') {
            $orgId = $user->organization_id;
        }
        $query = AuditLog::orderByDesc('created_at')->limit(200);
        if ($orgId) {
            $query->where('details->organization_id', $orgId)
                  ->orWhere('target_type', 'organization')
                  ->orWhere('target_type', 'election')
                  ->orWhere('target_type', 'voter')
                  ->orWhere('target_type', 'candidate');
        }
        return $query->get();
    }
}
