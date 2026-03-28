<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VoterDocumentVerificationLinkNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $verificationUrl,
        private string $documentType
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Action Required: Complete Voter Verification')
            ->greeting('Dear '.$notifiable->name.',')
            ->line('Your voter verification request has been received.')
            ->line('Document type selected: '.$this->documentType)
            ->line('Please complete verification using the secure link below:')
            ->action('Verify My Voter Profile', $this->verificationUrl)
            ->line('Verification steps:')
            ->line('1. Click the verification button above.')
            ->line('2. Confirm your identity details.')
            ->line('3. Submit to complete voter verification.')
            ->line('Security notice: If you did not request this verification, ignore this email and contact your election administrator.')
            ->salutation('Regards, Election Platform Security Team');
    }
}
