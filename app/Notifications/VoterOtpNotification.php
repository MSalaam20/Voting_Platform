<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VoterOtpNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(private string $code) {}

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        return (new MailMessage)
            ->subject('Your Voting OTP')
            ->line('Your one-time voting code is: '.$this->code)
            ->line('This code expires in 10 minutes.');
    }
}
