<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InvitationToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'election_id',
        'voter_id',
        'token_hash',
        'device_hash',
        'delivery_channel',
        'expires_at',
        'consumed_at',
        'revoked_at',
        'last_used_at',
        'created_by',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'consumed_at' => 'datetime',
        'revoked_at' => 'datetime',
        'last_used_at' => 'datetime',
    ];

    public function election()
    {
        return $this->belongsTo(Election::class);
    }

    public function voter()
    {
        return $this->belongsTo(Voter::class);
    }
}
