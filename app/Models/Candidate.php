<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Candidate extends Model
{
    use HasFactory;

    protected $fillable = [
        'election_id', 'organization_id', 'name', 'description', 'party', 'position', 'photo_url', 'manifesto',
    ];

    public function election()
    {
        return $this->belongsTo(Election::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }

    public function votes()
    {
        return $this->hasMany(Vote::class);
    }
}
