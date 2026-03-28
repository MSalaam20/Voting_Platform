<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\{Voter, OtpCode, ApiToken, InvitationToken, Election, ElectionVoter};
use App\Services\AuditLogger;
use App\Notifications\VoterOtpNotification;
use App\Services\SmsService;

class AuthController extends Controller
{
    public function __construct(private AuditLogger $logger, private SmsService $sms) {}

    // Request an OTP via email/phone (delivery stub)
    public function requestOtp(Request $request)
    {
        $data = $request->validate([
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
        ]);
        $voter = Voter::when($data['email'] ?? null, fn($q) => $q->where('email', $data['email']))
                      ->when($data['phone'] ?? null, fn($q) => $q->orWhere('phone', $data['phone']))
                      ->first();
        if (!$voter) return response()->json(['error' => 'Voter not found'], 404);
        if (!$voter->otp_enabled) return response()->json(['error' => 'OTP disabled for this account'], 400);

        // Rate limiting: max 3 OTPs per voter per 10 minutes, and 10 per day
        $recentCount = OtpCode::where('voter_id', $voter->id)
            ->where('created_at', '>=', now()->subMinutes(10))
            ->count();
        if ($recentCount >= 3) {
            return response()->json(['error' => 'Too many OTP requests. Try again later.'], 429);
        }
        $dailyCount = OtpCode::where('voter_id', $voter->id)
            ->where('created_at', '>=', now()->startOfDay())
            ->count();
        if ($dailyCount >= 10) {
            return response()->json(['error' => 'Daily OTP limit reached.'], 429);
        }

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        OtpCode::create([
            'voter_id' => $voter->id,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(10),
        ]);
        $this->logger->log($voter->id, 'request_otp', 'voter', $voter->id);

        // Send OTP via email and SMS (if phone present).
        $voter->notify(new VoterOtpNotification($code));
        if ($voter->phone) {
            $this->sms->send($voter->phone, "Your voting OTP is {$code}. Expires in 10 minutes.");
        }
        return response()->json(['message' => 'OTP sent'], 201);
    }

    // Verify OTP and issue bearer token
    public function loginWithOtp(Request $request)
    {
        $data = $request->validate([
            'email' => 'nullable|email',
            'phone' => 'nullable|string',
            'code' => 'required|string|min:4|max:6',
        ]);

        $voter = Voter::when($data['email'] ?? null, fn($q) => $q->where('email', $data['email']))
                      ->when($data['phone'] ?? null, fn($q) => $q->orWhere('phone', $data['phone']))
                      ->first();
        if (!$voter) return response()->json(['error' => 'Voter not found'], 404);

        $otp = OtpCode::where('voter_id', $voter->id)
            ->whereNull('consumed_at')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();
        if (!$otp || !Hash::check($data['code'], $otp->code_hash)) {
            return response()->json(['error' => 'Invalid or expired code'], 401);
        }

        $otp->update(['consumed_at' => now()]);

        // Issue API token (sha256 hash stored, plain returned once)
        $plain = Str::random(60);
        ApiToken::create([
            'voter_id' => $voter->id,
            'name' => 'otp',
            'token_hash' => hash('sha256', $plain),
        ]);

        $this->logger->log($voter->id, 'login_otp', 'voter', $voter->id);

        return response()->json(['token' => $plain, 'token_type' => 'Bearer'], 201);
    }

    // Verify invitation link + simple identity factor and issue short-lived session token
    public function verifyInvitation(Request $request)
    {
        $data = $request->validate([
            'invite_token' => 'required|string|min:20',
            'invite_signature' => 'required|string|size:64',
            'election_id' => 'required|integer|exists:elections,id',
            'voter_id' => 'required|integer|exists:voters,id',
            'birthdate' => 'nullable|date',
            'passcode' => 'nullable|string|min:4|max:20',
            'phone_last4' => 'nullable|string|min:4|max:4',
            'browser_fingerprint' => 'nullable|string|max:128',
        ]);

        $providedFactors = collect([
            $data['birthdate'] ?? null,
            $data['passcode'] ?? null,
            $data['phone_last4'] ?? null,
        ])->filter()->count();

        if ($providedFactors < 1) {
            return response()->json(['error' => 'Provide at least one verification factor'], 422);
        }

        $expectedSignature = hash_hmac('sha256', $data['invite_token'].'|'.$data['election_id'].'|'.$data['voter_id'], (string) config('app.key'));
        if (!hash_equals($expectedSignature, $data['invite_signature'])) {
            return response()->json(['error' => 'Invitation signature is invalid'], 401);
        }

        $tokenHash = hash('sha256', $data['invite_token']);
        $invite = InvitationToken::where('token_hash', $tokenHash)->first();
        if (!$invite) {
            return response()->json(['error' => 'Invalid invitation link'], 401);
        }
        if ((int) $invite->election_id !== (int) $data['election_id'] || (int) $invite->voter_id !== (int) $data['voter_id']) {
            return response()->json(['error' => 'Invitation metadata mismatch'], 403);
        }
        if ($invite->revoked_at) {
            return response()->json(['error' => 'Invitation has been revoked'], 401);
        }
        if ($invite->consumed_at) {
            return response()->json(['error' => 'Invitation has already been used'], 401);
        }
        if (now()->greaterThan($invite->expires_at)) {
            return response()->json(['error' => 'Invitation has expired'], 401);
        }

        $voter = Voter::find($data['voter_id']);
        if (!$voter) {
            return response()->json(['error' => 'Voter not found'], 404);
        }

        if (!DB::table('election_voters')->where('election_id', $invite->election_id)->where('voter_id', $voter->id)->where('eligible', 1)->exists()) {
            return response()->json(['error' => 'Voter is not eligible for this election'], 403);
        }

        if (DB::table('votes')->where('election_id', $invite->election_id)->where('voter_id', $voter->id)->exists()) {
            return response()->json(['error' => 'Vote already cast for this election'], 409);
        }

        $verified = false;
        if (!empty($data['birthdate']) && $voter->birthdate && $voter->birthdate->toDateString() === $data['birthdate']) {
            $verified = true;
        }
        if (!$verified && !empty($data['passcode']) && $voter->invite_passcode_hash && Hash::check($data['passcode'], $voter->invite_passcode_hash)) {
            $verified = true;
        }
        if (!$verified && !empty($data['phone_last4']) && $voter->phone) {
            $digits = preg_replace('/\D+/', '', $voter->phone);
            if (strlen($digits) >= 4 && substr($digits, -4) === $data['phone_last4']) {
                $verified = true;
            }
        }

        if (!$verified) {
            return response()->json(['error' => 'Verification failed'], 401);
        }

        $plain = Str::random(60);
        $sessionTtlMinutes = (int) config('session.lifetime', 120);
        $candidateExpiry = now()->addMinutes($sessionTtlMinutes);
        $finalExpiry = $candidateExpiry->lessThan($invite->expires_at) ? $candidateExpiry : $invite->expires_at;

        ApiToken::create([
            'voter_id' => $voter->id,
            'election_id' => $invite->election_id,
            'invitation_token_id' => $invite->id,
            'name' => 'invitation-session',
            'browser_fingerprint' => $data['browser_fingerprint'] ?? null,
            'token_hash' => hash('sha256', $plain),
            'expires_at' => $finalExpiry,
        ]);

        $invite->update([
            'consumed_at' => now(),
            'last_used_at' => now(),
            'device_hash' => !empty($data['browser_fingerprint']) ? hash('sha256', $data['browser_fingerprint']) : null,
        ]);

        $this->logger->log($voter->id, 'verify_invitation', 'election', $invite->election_id, [
            'voter_id' => $voter->id,
            'invitation_token_id' => $invite->id,
        ]);

        return response()->json([
            'token' => $plain,
            'token_type' => 'Bearer',
            'election_id' => $invite->election_id,
            'expires_at' => $finalExpiry,
        ], 201);
    }

    // Public election self-registration (OTP challenge)
    public function registerPublicVoter(Request $request, int $electionId)
    {
        $election = Election::find($electionId);
        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $isPublic = ($election->election_mode === 'public') || ($election->public_visibility === 'public');
        if (!$isPublic) {
            return response()->json(['error' => 'Registration is not available for private elections'], 403);
        }

        if (now()->greaterThan($election->end_time)) {
            return response()->json(['error' => 'Election registration is closed'], 400);
        }

        $data = $request->validate([
            'full_name' => 'required|string|max:150',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:30',
            'national_id' => 'required|string|max:80',
            'verification_method' => 'required|in:email_otp,sms_otp',
        ]);

        $existingByEmail = Voter::where('email', $data['email'])->first();
        $existingByNationalId = Voter::where('national_id', $data['national_id'])->first();

        $voter = $existingByEmail ?: $existingByNationalId;

        if ($voter && (int) $voter->organization_id !== (int) $election->organization_id) {
            return response()->json(['error' => 'Voter identity belongs to another organization'], 409);
        }

        $payload = [
            'organization_id' => $election->organization_id,
            'name' => $data['full_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'national_id' => $data['national_id'],
            'password' => Hash::make(Str::random(18)),
            'otp_enabled' => true,
            'verified' => false,
            'eligible' => false,
            'accredited' => false,
            'unique_voter_code' => 'PUB-'.Str::upper(Str::random(10)),
        ];

        if ($voter) {
            $voter->update([
                'name' => $payload['name'],
                'phone' => $payload['phone'],
                'national_id' => $payload['national_id'],
            ]);
        } else {
            $voter = Voter::create($payload);
        }

        ElectionVoter::updateOrCreate(
            ['election_id' => $election->id, 'voter_id' => $voter->id],
            ['eligible' => false, 'accredited' => false, 'has_voted' => false]
        );

        $recentCount = OtpCode::where('voter_id', $voter->id)
            ->where('created_at', '>=', now()->subMinutes(10))
            ->count();
        if ($recentCount >= 3) {
            return response()->json(['error' => 'Too many OTP requests. Try again later.'], 429);
        }

        $code = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        OtpCode::create([
            'voter_id' => $voter->id,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(10),
        ]);

        $voter->notify(new VoterOtpNotification($code));
        if ($data['verification_method'] === 'sms_otp') {
            $this->sms->send($voter->phone, "Your VoteLedger OTP is {$code}. Expires in 10 minutes.");
        }

        $this->logger->log($voter->id, 'public_registration_otp_requested', 'election', $election->id, [
            'verification_method' => $data['verification_method'],
            'organization_id' => $election->organization_id,
        ], $election->organization_id);

        return response()->json([
            'message' => 'Registration initiated. OTP sent for verification.',
            'voter_id' => $voter->id,
            'election_id' => $election->id,
        ], 201);
    }

    // Verify OTP for public registration and issue election-scoped voting token
    public function verifyPublicRegistration(Request $request, int $electionId)
    {
        $election = Election::find($electionId);
        if (!$election) {
            return response()->json(['error' => 'Election not found'], 404);
        }

        $isPublic = ($election->election_mode === 'public') || ($election->public_visibility === 'public');
        if (!$isPublic) {
            return response()->json(['error' => 'Verification is not available for private elections'], 403);
        }

        $data = $request->validate([
            'email' => 'required|email|max:255',
            'otp_code' => 'required|string|min:4|max:6',
            'browser_fingerprint' => 'nullable|string|max:128',
        ]);

        $voter = Voter::where('email', $data['email'])
            ->where('organization_id', $election->organization_id)
            ->first();

        if (!$voter) {
            return response()->json(['error' => 'Registration record not found'], 404);
        }

        $assignment = ElectionVoter::where('election_id', $election->id)
            ->where('voter_id', $voter->id)
            ->first();
        if (!$assignment) {
            return response()->json(['error' => 'Voter is not linked to this election'], 404);
        }

        $otp = OtpCode::where('voter_id', $voter->id)
            ->whereNull('consumed_at')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if (!$otp || !Hash::check($data['otp_code'], $otp->code_hash)) {
            return response()->json(['error' => 'Invalid or expired OTP'], 401);
        }

        $otp->update(['consumed_at' => now()]);

        $voter->update([
            'verified' => true,
            'eligible' => true,
            'accredited' => true,
        ]);

        $assignment->update([
            'eligible' => true,
            'accredited' => true,
        ]);

        $plain = Str::random(60);
        $sessionTtlMinutes = (int) config('session.lifetime', 120);
        $candidateExpiry = now()->addMinutes($sessionTtlMinutes);
        $finalExpiry = $candidateExpiry->lessThan($election->end_time) ? $candidateExpiry : $election->end_time;

        ApiToken::create([
            'voter_id' => $voter->id,
            'election_id' => $election->id,
            'name' => 'public-registration-session',
            'browser_fingerprint' => $data['browser_fingerprint'] ?? null,
            'token_hash' => hash('sha256', $plain),
            'expires_at' => $finalExpiry,
        ]);

        $this->logger->log($voter->id, 'public_registration_verified', 'election', $election->id, [
            'organization_id' => $election->organization_id,
        ], $election->organization_id);

        return response()->json([
            'message' => 'Verification successful. Voting access granted.',
            'token' => $plain,
            'token_type' => 'Bearer',
            'election_id' => $election->id,
            'expires_at' => $finalExpiry,
        ], 201);
    }
}
