<?php

namespace App\Http\Controllers;

use App\Models\Election;
use App\Models\InvitationToken;
use App\Models\Voter;
use App\Notifications\VoterInvitationNotification;
use App\Services\AuditLogger;
use App\Services\SmsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    public function __construct(private AuditLogger $logger, private SmsService $sms) {}

    public function index(Election $election)
    {
        if ($resp = $this->requireOrgMatch(request(), $election->organization_id)) return $resp;

        $voters = $election->assignments()
            ->with('voter:id,name,email,phone')
            ->get()
            ->map(function ($assignment) use ($election) {
                $token = InvitationToken::where('election_id', $election->id)
                    ->where('voter_id', $assignment->voter_id)
                    ->latest('created_at')
                    ->first(['id', 'created_at', 'last_used_at', 'expires_at', 'revoked_at']);

                return [
                    'voter_id' => $assignment->voter_id,
                    'name' => $assignment->voter?->name,
                    'email' => $assignment->voter?->email,
                    'phone' => $assignment->voter?->phone,
                    'eligible' => (bool) $assignment->eligible,
                    'accredited' => (bool) $assignment->accredited,
                    'has_voted' => (bool) $assignment->has_voted,
                    'invitation' => [
                        'sent_at' => $token?->created_at,
                        'last_used_at' => $token?->last_used_at,
                        'expires_at' => $token?->expires_at,
                        'revoked_at' => $token?->revoked_at,
                    ],
                ];
            });

        return response()->json($voters);
    }

    public function send(Request $request, Election $election)
    {
        if ($resp = $this->requireOrgMatch($request, $election->organization_id)) return $resp;

        $data = $request->validate([
            'voter_id' => 'nullable|integer|exists:voters,id',
            'channels' => 'nullable|array',
            'channels.*' => 'in:email,sms',
            'expires_minutes' => 'nullable|integer|min:5|max:10080',
        ]);

        $channels = $data['channels'] ?? ['email', 'sms'];
        $expiresMinutes = $data['expires_minutes'] ?? 30;

        $assignments = $election->assignments()
            ->where('eligible', 1)
            ->when(isset($data['voter_id']), fn($q) => $q->where('voter_id', $data['voter_id']))
            ->with('voter')
            ->get();

        $results = [];
        foreach ($assignments as $assignment) {
            $voter = $assignment->voter;
            if (!$voter) {
                continue;
            }
            $results[] = $this->issueAndSendInvitation($election, $voter, $channels, $expiresMinutes);
        }

        $this->logger->log(null, 'admin_send_invitations', 'election', $election->id, [
            'count' => count($results),
            'channels' => $channels,
            'organization_id' => $election->organization_id,
        ], $election->organization_id);

        return response()->json([
            'sent' => count($results),
            'results' => $results,
        ]);
    }

    public function revoke(Election $election, Voter $voter)
    {
        if ($resp = $this->requireOrgMatch(request(), $election->organization_id)) return $resp;

        $updated = InvitationToken::where('election_id', $election->id)
            ->where('voter_id', $voter->id)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now()]);

        $this->logger->log(null, 'admin_revoke_invitation', 'election', $election->id, [
            'voter_id' => $voter->id,
            'revoked_count' => $updated,
            'organization_id' => $election->organization_id,
        ], $election->organization_id);

        return response()->json(['revoked' => $updated]);
    }

    private function issueAndSendInvitation(Election $election, Voter $voter, array $channels, int $expiresMinutes): array
    {
        InvitationToken::where('election_id', $election->id)
            ->where('voter_id', $voter->id)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now()]);

        $plainToken = Str::random(64);
        $candidateExpiry = now()->addMinutes($expiresMinutes);
        $expiresAt = $candidateExpiry->lessThan($election->end_time) ? $candidateExpiry : $election->end_time;
        $verificationCode = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $channelLabel = in_array('email', $channels, true) && in_array('sms', $channels, true)
            ? 'both'
            : (in_array('sms', $channels, true) ? 'sms' : 'email');

        $adminUser = $this->adminUser(request());

        InvitationToken::updateOrCreate(
            [
                'election_id' => $election->id,
                'voter_id' => $voter->id,
            ],
            [
                'token_hash' => hash('sha256', $plainToken),
                'device_hash' => null,
                'delivery_channel' => $channelLabel,
                'expires_at' => $expiresAt,
                'consumed_at' => null,
                'revoked_at' => null,
                'last_used_at' => null,
                'created_by' => $adminUser?->id,
            ]
        );

        // Per-invitation code used on login verification step.
        $voter->update([
            'invite_passcode_hash' => Hash::make($verificationCode),
        ]);

        $appUrl = $this->brandedBaseUrl($election);
        $signature = hash_hmac('sha256', $plainToken.'|'.$election->id.'|'.$voter->id, (string) config('app.key'));
        $inviteUrl = $appUrl.'/vote/'.$plainToken;


        $emailSent = false;
        $smsSent = false;

        // Get organization logo_url if available
        $orgLogoUrl = $election->organization && $election->organization->logo_url ? $election->organization->logo_url : '';

        if (in_array('email', $channels, true) && $voter->email) {
            $voter->notify(new VoterInvitationNotification(
                $election->title,
                $inviteUrl,
                $verificationCode,
                $expiresAt->toDateTimeString(),
                $orgLogoUrl
            ));
            $emailSent = true;
        }

        if (in_array('sms', $channels, true) && $voter->phone) {
            $smsSent = $this->sms->send($voter->phone, "VoteLedger invite: {$election->title}. Link: {$inviteUrl}. Code: {$verificationCode}. Expires: {$expiresAt->toDateTimeString()}");
        }

        return [
            'voter_id' => $voter->id,
            'name' => $voter->name,
            'email' => $voter->email,
            'phone' => $voter->phone,
            'invite_url' => $inviteUrl,
            'verification_code' => $verificationCode,
            'email_sent' => $emailSent,
            'sms_sent' => $smsSent,
            'expires_at' => $expiresAt->toDateTimeString(),
            'signature' => $signature,
        ];
    }

    private function brandedBaseUrl(Election $election): string
    {
        $base = rtrim((string) config('app.url'), '/');
        $org = $election->organization;
        if (!$org) {
            return $base;
        }

        $parts = parse_url($base);
        $scheme = $parts['scheme'] ?? 'https';
        $host = $parts['host'] ?? '';
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';

        if (!$host || in_array($host, ['127.0.0.1', 'localhost', '::1'], true)) {
            return $base;
        }

        if (!empty($org->invite_domain)) {
            return $scheme.'://'.strtolower(trim((string) $org->invite_domain)).$port;
        }

        if (!$org->slug) {
            return $base;
        }

        $rootHost = preg_replace('/^www\./i', '', $host);
        $brandedHost = $org->slug.'.'.$rootHost;

        return $scheme.'://'.$brandedHost.$port;
    }
}
