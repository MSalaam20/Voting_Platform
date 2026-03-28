<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Election extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id', 'title', 'description', 'position', 'start_time', 'end_time', 'status', 'eligibility_criteria', 'voter_cap', 'voting_method', 'election_mode', 'public_visibility', 'admin_contact_email',
    ];

    protected $casts = [
        'eligibility_criteria' => 'array',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
    ];

    public function candidates()
    {
        return $this->hasMany(Candidate::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function assignments()
    {
        return $this->hasMany(ElectionVoter::class);
    }

    public function votes()
    {
        return $this->hasMany(Vote::class);
    }
}
