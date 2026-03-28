<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Voter extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'organization_id', 'name', 'email', 'phone', 'national_id', 'birthdate', 'invite_passcode_hash', 'password', 'otp_enabled', 'verified', 'eligible', 'accredited', 'unique_voter_code', 'verification_link_sent_at',
    ];

    protected $hidden = ['password', 'invite_passcode_hash'];

    protected $casts = [
        'birthdate' => 'date',
        'otp_enabled' => 'boolean',
        'verified' => 'boolean',
        'eligible' => 'boolean',
        'accredited' => 'boolean',
        'verification_link_sent_at' => 'datetime',
    ];

    public function electionAssignments()
    {
        return $this->hasMany(ElectionVoter::class);
    }

    public function votes()
    {
        return $this->hasMany(Vote::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function documents()
    {
        return $this->hasMany(VoterDocument::class);
    }

    public function otpCodes()
    {
        return $this->hasMany(OtpCode::class);
    }

    public function tokens()
    {
        return $this->hasMany(ApiToken::class);
    }

    public function invitationTokens()
    {
        return $this->hasMany(InvitationToken::class);
    }
}
