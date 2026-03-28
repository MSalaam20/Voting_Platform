<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApiToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'voter_id', 'election_id', 'invitation_token_id', 'name', 'browser_fingerprint', 'token_hash', 'last_used_at', 'expires_at', 'revoked_at',
    ];

    protected $casts = [
        'last_used_at' => 'datetime',
        'expires_at' => 'datetime',
        'revoked_at' => 'datetime',
    ];

    public function voter()
    {
        return $this->belongsTo(Voter::class);
    }

    public function election()
    {
        return $this->belongsTo(Election::class);
    }

    public function invitationToken()
    {
        return $this->belongsTo(InvitationToken::class);
    }
}
