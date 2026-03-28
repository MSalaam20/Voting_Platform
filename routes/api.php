<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\VoterController;
use App\Http\Controllers\ElectionController;
use App\Http\Controllers\CandidateController;
use App\Http\Controllers\VoteController;
use App\Http\Controllers\AuditController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ExportController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\UploadController;
use App\Http\Controllers\InvitationController;

// Health check
Route::get('/health', fn() => ['status' => 'ok', 'time' => now()]);

// Voter Auth endpoints (OTP-based)
Route::post('/auth/request-otp', [AuthController::class, 'requestOtp'])->middleware('throttle:20,1');
Route::post('/auth/login-otp', [AuthController::class, 'loginWithOtp'])->middleware('throttle:20,1');
Route::post('/auth/invite-verify', [AuthController::class, 'verifyInvitation'])->middleware('throttle:30,1');
Route::post('/public/elections/{election}/register', [AuthController::class, 'registerPublicVoter'])->middleware('throttle:20,1');
Route::post('/public/elections/{election}/verify-registration', [AuthController::class, 'verifyPublicRegistration'])->middleware('throttle:30,1');

// Admin Auth endpoints (JWT-based)
Route::post('/admin/auth/login', [AdminAuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/admin/auth/register', [AdminAuthController::class, 'register'])->middleware('throttle:5,1');
Route::get('/admin/auth/profile', [AdminAuthController::class, 'profile'])->middleware('admin.jwt');
Route::post('/admin/auth/logout', [AdminAuthController::class, 'logout'])->middleware('admin.jwt');

// Admin-protected routes via JWT middleware (preferred)
Route::middleware('admin.jwt')->group(function () {
    // User management
    Route::get('/admin/users', [UserController::class, 'index']);
    Route::get('/admin/users/{user}', [UserController::class, 'show']);
    Route::post('/admin/users', [UserController::class, 'store']);
    Route::patch('/admin/users/{user}', [UserController::class, 'update']);
    Route::delete('/admin/users/{user}', [UserController::class, 'destroy']);
    Route::patch('/admin/users/{user}/deactivate', [UserController::class, 'deactivate']);
    Route::patch('/admin/users/{user}/reactivate', [UserController::class, 'reactivate']);

    // Organization management
    Route::post('/organizations', [OrganizationController::class, 'store']);
    Route::get('/organizations', [OrganizationController::class, 'index']);
    Route::patch('/organizations/{organization}', [OrganizationController::class, 'update']);

    // Voter management
    Route::post('/voters', [VoterController::class, 'store']);
    Route::get('/voters', [VoterController::class, 'index']);
    Route::patch('/voters/{voter}/accredit', [VoterController::class, 'updateAccreditation']);
    Route::post('/voters/import', [VoterController::class, 'bulkImport']);

    // Election management
    Route::get('/admin/elections', [ElectionController::class, 'index']);
    Route::post('/elections', [ElectionController::class, 'store']);
    Route::patch('/elections/{election}', [ElectionController::class, 'update']);
    Route::delete('/elections/{election}', [ElectionController::class, 'destroy']);
    Route::post('/elections/{election}/assign-voter', [ElectionController::class, 'assignVoter']);
    Route::get('/admin/elections/{election}/readiness', [ElectionController::class, 'readiness']);
    Route::get('/admin/operations/health', [ElectionController::class, 'operationsHealth']);

    // Candidate management
    Route::post('/candidates', [CandidateController::class, 'store']);
    Route::patch('/candidates/{candidate}', [CandidateController::class, 'update']);
    Route::delete('/candidates/{candidate}', [CandidateController::class, 'destroy']);

    // Reporting and auditing
    Route::get('/audit', [AuditController::class, 'index']);
    Route::get('/votes/tally/{election}', [VoteController::class, 'tally']);
    
    // Export endpoints (multiple formats)
    Route::get('/export/results/{election}', [ExportController::class, 'results']);
    Route::get('/export/results/{election}/csv', [ExportController::class, 'resultsCsv']);
    Route::get('/export/report/{election}', [ExportController::class, 'fullReport']);
    Route::get('/export/participation/{election}', [ExportController::class, 'participationReport']);
    Route::get('/export/bundle/{election}', [ExportController::class, 'bundleCsv']);
    Route::get('/export/audit', [ExportController::class, 'audit']);
    Route::get('/export/options/{election}', [ExportController::class, 'exportOptions']);

    // Analytics (admin only)
    Route::get('/analytics/election/{election}', [AnalyticsController::class, 'electionDashboard']);
    Route::get('/analytics/trends/{election}', [AnalyticsController::class, 'getTrendingCandidates']);
    Route::get('/analytics/velocity/{election}', [AnalyticsController::class, 'getVotingVelocity']);
    Route::get('/analytics/participation', [AnalyticsController::class, 'getParticipationComparison']);

    // Uploads and verification links
    Route::post('/uploads/candidate-photo', [UploadController::class, 'candidatePhoto']);
    Route::post('/uploads/org-logo', [UploadController::class, 'orgLogo']);
    Route::post('/uploads/voter-document', [UploadController::class, 'voterDocument']);
    Route::post('/verification-links/voter', [UploadController::class, 'sendVoterVerificationLink']);
    Route::get('/admin/elections/{election}/results', [VoteController::class, 'adminResults']);

    // Invitation management
    Route::get('/admin/elections/{election}/invitations', [InvitationController::class, 'index']);
    Route::post('/admin/elections/{election}/invitations/send', [InvitationController::class, 'send']);
    Route::post('/admin/elections/{election}/invitations/{voter}/revoke', [InvitationController::class, 'revoke']);
});

// Legacy admin API key routes (keep for backward compatibility under /api/legacy)
Route::prefix('legacy')->middleware('admin.key')->group(function () {
    Route::post('/organizations', [OrganizationController::class, 'store']);
    Route::get('/organizations', [OrganizationController::class, 'index']);
    Route::patch('/organizations/{organization}', [OrganizationController::class, 'update']);

    Route::post('/voters', [VoterController::class, 'store']);
    Route::get('/voters', [VoterController::class, 'index']);
    Route::patch('/voters/{voter}/accredit', [VoterController::class, 'updateAccreditation']);

    Route::post('/elections', [ElectionController::class, 'store']);
    Route::get('/admin/elections', [ElectionController::class, 'index']);
    Route::patch('/elections/{election}', [ElectionController::class, 'update']);
    Route::delete('/elections/{election}', [ElectionController::class, 'destroy']);
    Route::post('/elections/{election}/assign-voter', [ElectionController::class, 'assignVoter']);

    Route::post('/candidates', [CandidateController::class, 'store']);
    Route::patch('/candidates/{candidate}', [CandidateController::class, 'update']);
    Route::delete('/candidates/{candidate}', [CandidateController::class, 'destroy']);

    Route::post('/voters/import', [VoterController::class, 'bulkImport']);

    Route::get('/audit', [AuditController::class, 'index']);
    Route::get('/votes/tally/{election}', [VoteController::class, 'tally']);
    Route::get('/export/results/{election}', [ExportController::class, 'resultsCsv']);
    Route::get('/export/audit', [ExportController::class, 'auditCsv']);
    Route::post('/uploads/candidate-photo', [UploadController::class, 'candidatePhoto']);
    Route::post('/uploads/voter-document', [UploadController::class, 'voterDocument']);
    Route::post('/verification-links/voter', [UploadController::class, 'sendVoterVerificationLink']);
    Route::get('/admin/elections/{election}/results', [VoteController::class, 'adminResults']);
    Route::get('/admin/elections/{election}/invitations', [InvitationController::class, 'index']);
    Route::post('/admin/elections/{election}/invitations/send', [InvitationController::class, 'send']);
    Route::post('/admin/elections/{election}/invitations/{voter}/revoke', [InvitationController::class, 'revoke']);
});

// Public routes
Route::get('/elections', [ElectionController::class, 'index']);
Route::get('/elections/status', [ElectionController::class, 'statusList']);
Route::get('/candidates/election/{election}', [CandidateController::class, 'byElection']);
// Voting requires token authentication (one-person-one-vote)
Route::middleware(['token.auth', 'vote.throttle:8,1'])->group(function () {
    Route::post('/votes', [VoteController::class, 'store']);
});
Route::get('/votes/summary/{election}', [VoteController::class, 'summary']);
Route::get('/elections/{election}/results', [VoteController::class, 'results']);

// Public analytics (transparency dashboard - no auth required, but can be requested with org filter)
Route::get('/analytics/public/{election}', [AnalyticsController::class, 'electionDashboard']);
Route::get('/analytics/public/trends/{election}', [AnalyticsController::class, 'getTrendingCandidates']);
Route::get('/analytics/public/velocity/{election}', [AnalyticsController::class, 'getVotingVelocity']);
