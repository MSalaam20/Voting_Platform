<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\Voter;
use App\Models\VoterDocument;
use App\Notifications\VoterDocumentVerificationLinkNotification;
use App\Services\AuditLogger;
use Throwable;

class UploadController extends Controller
{
    public function __construct(private AuditLogger $logger) {}

    public function candidatePhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|file|mimes:jpg,jpeg,png,webp|max:2048', // 2MB
        ]);

        $path = $request->file('photo')->store('candidate-photos', config('filesystems.default'));
        $url = Storage::url($path);

        $this->logger->log(null, 'admin_upload_candidate_photo', 'candidate', null, ['path' => $path]);

        return response()->json(['url' => $url], 201);
    }

    public function sendVoterVerificationLink(Request $request)
    {
        $request->validate([
            'voter_id' => 'nullable|integer|exists:voters,id|required_without:voter_email',
            'voter_email' => 'nullable|email|exists:voters,email|required_without:voter_id',
            'doc_type' => 'required|string|max:80',
            'force_resend' => 'nullable|boolean',
        ]);

        $voter = $request->filled('voter_id')
            ? Voter::findOrFail((int) $request->input('voter_id'))
            : Voter::where('email', $request->input('voter_email'))->firstOrFail();

        if ($resp = $this->requireOrgMatch($request, $voter->organization_id)) return $resp;

        $isResend = (bool) $voter->verification_link_sent_at;
        $forceResend = (bool) $request->boolean('force_resend');

        if ($isResend && !$forceResend) {
            return response()->json(['error' => 'Verification link already sent to this voter'], 409);
        }

        $baseUrl = rtrim((string) config('app.url'), '/');
        $verificationUrl = $baseUrl.'/app/login?entry=verify-document&email='.urlencode((string) $voter->email);

        try {
            $voter->notify(new VoterDocumentVerificationLinkNotification($verificationUrl, (string) $request->input('doc_type')));
        } catch (Throwable $e) {
            return response()->json([
                'error' => 'Email delivery failed: '.$e->getMessage(),
            ], 502);
        }

        $voter->update(['verification_link_sent_at' => now()]);
        $mailer = (string) config('mail.default', 'smtp');

        $record = VoterDocument::create([
            'organization_id' => $voter->organization_id,
            'voter_id' => $voter->id,
            'doc_type' => $request->input('doc_type'),
            'file_path' => 'verification-link-sent',
            'original_name' => null,
            'mime_type' => null,
            'file_size' => null,
        ]);

        $this->logger->log(null, 'admin_send_voter_verification_link', 'voter', $voter->id, [
            'doc_type' => $record->doc_type,
            'document_id' => $record->id,
            'is_resend' => $isResend,
            'delivery' => 'email_verification_link',
            'organization_id' => $voter->organization_id,
        ], $voter->organization_id);

        return response()->json([
            'id' => $record->id,
            'message' => ($isResend ? 'Verification link resent to ' : 'Verification link sent to ').$voter->email,
            'verification_url' => $verificationUrl,
            'verification_link_sent_at' => $voter->verification_link_sent_at,
            'delivery_mode' => $mailer,
            'delivery_note' => $mailer === 'log'
                ? 'Mail driver is LOG mode. Email was written to storage/logs/laravel.log, not delivered to inbox.'
                : 'Email dispatched using '.$mailer.' mail driver.',
        ], 201);
    }

    public function voterDocument(Request $request)
    {
        return $this->sendVoterVerificationLink($request);
    }
}
