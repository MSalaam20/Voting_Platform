<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ElectionVoter extends Model
{
    use HasFactory;

    protected $fillable = [
        'election_id', 'voter_id', 'eligible', 'accredited', 'has_voted',
    ];

    protected $casts = [
        'eligible' => 'boolean',
        'accredited' => 'boolean',
        'has_voted' => 'boolean',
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
