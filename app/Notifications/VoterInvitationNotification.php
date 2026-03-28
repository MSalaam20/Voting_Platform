<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VoterInvitationNotification extends Notification implements ShouldQueue
{
    use Queueable;

    private string $logoUrl;

    public function __construct(
        private string $electionTitle,
        private string $invitationUrl,
        private string $verificationCode,
        private string $expiresAt,
        string $logoUrl = ''
    ) {
        $this->logoUrl = $logoUrl;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $mail = (new MailMessage)
            ->subject('Secure Voting Invitation');

        if ($this->logoUrl) {
            $mail->line('<img src="'.$this->logoUrl.'" alt="Organization Logo" style="max-width:220px;max-height:80px;margin-bottom:16px;display:block;">');
        }

        $mail->line('Dear '.$notifiable->name.',')
            ->line('')
            ->line('You are invited to participate in the election:')
            ->line('Election: '.$this->electionTitle)
            ->line('')
            ->line('Your secure voting link:')
            ->action('Open Voting Link', $this->invitationUrl)
            ->line('')
            ->line('Verification Code: '.$this->verificationCode)
            ->line('')
            ->line('To cast your vote:')
            ->line('1. Click the voting link')
            ->line('2. Enter your verification code')
            ->line('3. Submit your vote securely')
            ->line('Important:')
            ->line('This link can only be used once and will expire after the election ends.')
            ->line('Invitation expires at: '.$this->expiresAt)
            ->line('VoteLedger Election System.');

        return $mail;
    }
}
